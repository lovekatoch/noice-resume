# NoiceResume — Agent Notes

Static-export Next.js 13 resume builder hosted on Cloudflare Pages, with browser-only resume state and Cloudflare Workers for AI/analytics.

## Workflow & deploys

- Work on **`v2`**. Preview URL: `https://v2.noiceresume.pages.dev`.
- Verify before pushing: `npm run lint` → `npm run build` → `npm run test:ci`; run `npx tsc --noEmit` when changing TS (no npm script for it).
- `npm run build` triggers `prebuild` (`scripts/generate-sitemap.mjs`) and outputs static files to `out/`.
- Preview deploy: `npm run deploy` — runs build, then `wrangler pages deploy out --project-name=noiceresume --branch=v2`.
- `scripts/deploy.sh` hardcodes Node **v25.8.0** on PATH. If running Wrangler manually, prefix `export PATH=~/.nvm/versions/node/v25.8.0/bin:$PATH`.
- Production (`noiceresume.pages.dev`) deploys only from `main` and requires explicit approval. Never merge/deploy production without it.
- Use **npm** (`package-lock.json`), not pnpm (CONTRIBUTING.md is stale on this).
- CI (`.github/workflows/ci.yml`) uses Node 18 and runs `npm ci` → `lint` → `build` → `test:ci`.

## Architecture

- `next.config.js` sets `output: 'export'` — **no API routes exist in production**. `src/app/api/enhance/route.ts` is a dev-only legacy reference; browser code calls Workers directly.
- App Router pages: `/` (`page.tsx`), `/resume-builder`, `/resume-import`, `/resume-parser`, `/resources`, `/compare`, `/guides/role`, dynamic template pages under `src/app/templates/[slug]`.
- Redux Toolkit slices: `resumeSlice`, `settingsSlice`, `userSlice`; persisted to localStorage key `open-resume-state` and deep-merged on load.
- Path aliases (baseUrl `./src/app`): `components/*`, `lib/*`, `home/*`, `resume-parser/*`, `public/*`.
- Resume PDF preview is rendered inside `react-frame-component` (`ResumeIFrame`) with `@react-pdf/renderer`; template/layout code is under `src/app/components/Resume/ResumePDF/`.
- Design system: Linear-derived dark tokens in `src/app/globals.css` (`--canvas`, `--surface`, `--fg`, `--muted`, `--border`, `--accent`, `--invert-bg`, etc.). Use existing classes (`cta-primary`, `cta-secondary`, `form-input`, `builder-card`, `glass-nav`) and `DESIGN.md`; avoid hardcoded colors.

## PDF import / parser gotchas

- Pipeline: `src/app/lib/parse-resume-from-pdf/` — `read-pdf` → `groupTextItemsIntoLines` → `groupLinesIntoSections` → feature-scoring extractors.
- Parser is heuristic and regression-prone (wrapped bullets, hyphenation, page footers, ₹/smart-quote spacing, nested roles, education splits, GPA, skills). Keep/extend `src/app/lib/parse-resume-from-pdf/__tests__/parser-fixes.test.ts`.
- Every import path (`ResumeDropzone`, `ImportButton`, `FloatingDownloadButton`) must set `settings.formToShow` from parsed resume lengths; otherwise imported resume body sections stay hidden in preview.
- New resume import must clear JobMatch session state (`noiceresume_jd_text`, `noiceresume_jobmatch_analysis`) to avoid stale JD leakage.

## JobMatch AI / Enhance AI

- JobMatch UI: `src/app/components/JdTailor/` (`JdTailorPanel.tsx`, `StrategistReport.tsx`, `AiDiffReview.tsx`). Pure helpers: `src/app/lib/jd-tailor/`.
  - `score.ts`: deterministic score from resume + JD (same inputs must give same score; do not replace with LLM fitScore).
  - `readiness.ts`: blocks analysis on empty/partial resumes.
  - `limits.ts`: hard caps — **≤8 skills**, **≤4 work-experience bullets**.
  - `strategist.ts`: parses AI JSON report/changes and enforces `meetsMinimum` gate (clears changes when explicit JD minimum requirements are unmet).
  - `diff.ts` / `apply.ts`: word/bullet diffing and pure resume transforms.
- `components/JdTailor/JdTailorPanel.tsx` calls the `ai-enhance` worker directly with `section: "jobmatch"`; workflow is input → analysis → review; persist state in `sessionStorage` (`noiceresume_jobmatch_analysis`).
- Enhance-with-AI (`useAIPanel.ts`) must send an explicit mapped `section` (`skills`, `objective`, `description`, `project`, `education`). Omitting it can make the worker misclassify content containing words like "skill"/"project" and strip metrics.
- Worker `workers/ai-enhance/src/index.ts`:
  - Shared by production and v2 — deploying the worker affects live prod AI too.
  - Origin allowlist: `noiceresume.pages.dev`, `v2.noiceresume.pages.dev`, `localhost:3000` (plus admin bypass with Bearer secret + `X-Admin: true`). Update this if adding origins.
  - `normalizeOutput` caps skills at 8 (preserve `A/B testing`, `Node.js`, `C++`) and description bullets at 4 (preserve metrics like `60%`, `₹1.1 Cr`, `300+`). Prompts and client validators mirror these caps; keep them in sync and add tests in `src/app/lib/jd-tailor/__tests__/`.
- Other sessionStorage keys: `noiceresume_ai_count`, `noiceresume_builder_tab`, `noiceresume_resumeUpdated`.

## Workers & testing

- Workers live in `workers/` (`ai-enhance`, `resume-share`, `download-counter`, `devrel-badge`, `referral-webhook`); each has its own `wrangler.toml`, deploy separately.
  - AI worker: `cd workers/ai-enhance && npx wrangler deploy` (needs `AI_SECRET`, `DEEPSEEK_API_KEY`, etc. from env/CF secrets).
- `workers/` and `services/` are excluded from `tsconfig.json`; the Next build/typecheck does **not** check Worker code.
- Jest via `next/jest` (jsdom); run `npm run test:ci`, or a single file with `npx jest <path> --runInBand`. `jest.setup.js` polyfills `structuredClone`.
- `.env.local` holds secrets (`AI_ENHANCE_SECRET`, etc.) — never print or commit it; `.env.example` lists the public Worker URLs.
