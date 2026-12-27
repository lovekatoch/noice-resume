# NoiceResume — Free Resume Builder with AI Enhancement

> I found an abandoned open-source resume project and turned it into a free, AI-powered tool. No sign-up. No paywall. Just a better resume in minutes.

[![Live](https://img.shields.io/badge/Live-noiceresume.pages.dev-2563EB?style=flat-square&logo=cloudflare)](https://noiceresume.pages.dev)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)](https://github.com/lovekatoch/noice-resume/blob/main/CONTRIBUTING.md)
[![License](https://img.shields.io/github/license/lovekatoch/noice-resume?style=flat-square)](LICENSE)

---

## The Backstory

I'm a Product Manager with zero intent to become a software engineer. But I got tired of paying for resume tools that put my data behind a paywall, force account creation, or watermark my PDFs.

So when I stumbled on this open-source project, I decided to take it over and rebuild it — with AI enhancement features that actually make your resume *better*, not just prettier.

The catch? I don't write code. I work with AI agents.

This project is built entirely through conversations with coding agents — a Telegram bot that routes tasks to autonomous coding and design agents, which write, review, and deploy code on their own. I'm essentially the product manager for a team of AI agents.

---

## What It Does

- **Resume Builder** — Fill in your details, see a live PDF preview updating in real-time
- **Import Existing Resume** — Drop a text-based PDF and the parser fills the form fields on your device. Best on single-column English resumes; scanned/image PDFs are not OCR'd
- **Optional AI Enhancement** — Ask for a stronger summary or rewritten bullet points from any description field, review the suggestion, then accept or cancel
- **Export** — Download PDF, DOCX, TXT or JSON with no watermarks and no sign-up
- **Templates** — 13 layouts, including Classic, Modern, Stack Overflow, Harvard, Ink, Onyx, Rhyhorn, Azurill, Gengar, Porygon, Lapras, Ditto and Leafish
- **Private by default** — Resume data stays in your browser's local storage; only AI requests leave the device

---

## Demo

Try it live at [noiceresume.pages.dev](https://noiceresume.pages.dev)

---

## The Stack

Built and deployed entirely with modern AI tooling:

| Layer | Tool | Why |
|---|---|---|
| **AI Coding Agent** | [OpenCode](https://opencode.ai) | Autonomous coding — writes, refactors, and reviews code from natural language prompts |
| **AI Design Agent** | [OpenDesign](https://github.com/lovekatoch/open-design) | Generates UI prototypes and screens from design descriptions; 130+ design systems |
| **Frontend Framework** | Next.js 13 (TypeScript) | React-based, handles routing, API routes, and static generation |
| **UI Library** | React 18 + TypeScript | Type-safe, component-based architecture |
| **Styling** | Tailwind CSS | Utility-first; fast iteration without context switching |
| **State Management** | Redux Toolkit | Centralized state for the complex resume data model |
| **PDF Rendering** | @react-pdf/renderer + pdfjs-dist | Client-side PDF generation in the browser |
| **AI Proxy** | Cloudflare Workers | Serverless layer; keeps API keys out of the browser |
| **AI Model** | DeepSeek | Powers optional resume rewrite suggestions |
| **Hosting** | Cloudflare Pages | Edge-deployed static export |
| **Analytics** | Cloudflare Worker + D1 | First-party, cookieless page views and funnel events |
| **Design System** | Linear-derived dark interface | Clean, minimal, professional with playful accents |
| **Command Center** | Hermes Agent (Telegram) | Human-in-the-loop interface — routes tasks to OpenCode and OpenDesign |

---

## How I Built This Without Writing Code

Traditional development: write code, test, deploy, repeat.

My development loop: describe what I want, AI agent writes the code, AI agent reviews it, AI agent deploys it, I test and give feedback.

A typical feature session looks like this:

1. **Telegram message to Hermes** — "Add a dark mode toggle to the resume builder"
2. **Hermes routes to OpenCode** — OpenCode reads the codebase, writes the implementation, opens a PR
3. **Hermes reviews the PR** — checks for regressions, verifies the build passes
4. **PR merged, Cloudflare Pages deploys** — live in under 2 minutes

The design workflow is similar — I describe a screen to OpenDesign, it generates prototype HTML files, I review visually, and we iterate until it matches what I had in mind.

---

## Development

```bash
# Clone
git clone https://github.com/lovekatoch/noice-resume.git
cd noice-resume

# Install dependencies
npm install

# Start dev server
npm run dev

# Build static export
npm run build

# Run tests
npm test
```

---

## Tech Philosophy

- **No resume backend** — resume data stays in browser local storage; nothing is uploaded when you edit or export
- **Client-side PDF** — @react-pdf/renderer generates PDFs in-browser, no server round-trip
- **API keys are server-side only** — Cloudflare Worker proxy means the AI API key is never exposed to the browser
- **Cookieless analytics** — anonymous page views and product events are counted by a first-party Cloudflare Worker using D1; no tracking cookies or personal identifiers
- **Design with constraints** — Linear-derived dark interface keeps the UI focused and consistent

---

## Contributor Program

NoiceResume is open-source and community-driven. Whether you're a developer, designer, or resume enthusiast, there's a place for you.

| Tier | Who | Reward |
|---|---|---|
| **Bug Fixer** | Anyone fixing a verified bug | Listed in [CONTRIBUTORS.md](CONTRIBUTORS.md) |
| **Template Designer** | Anyone submitting a production-quality template | Featured on the template showcase + creator credit |
| **Feature Contributor** | Anyone adding a major feature or improvement | Featured contributor credit + maintainer consideration |

👉 **[See all contributors](CONTRIBUTORS.md)** · **[Read contribution guidelines](CONTRIBUTING.md)**

---

## Join the Community

- **GitHub Discussions** — Feature requests, Q&A, and ideas. [Open a discussion](https://github.com/lovekatoch/noice-resume/discussions).
- **Issues** — Report bugs or request features. [Open an issue](https://github.com/lovekatoch/noice-resume/issues).

---

## Built With NoiceResume

Using NoiceResume for your resume? Add the badge to your exported PDF or fork:

[![Built with NoiceResume](public/built-with-noiceresume.svg)](https://noiceresume.pages.dev)

```markdown
[![Built with NoiceResume](https://noiceresume.pages.dev/built-with-noiceresume.svg)](https://noiceresume.pages.dev)
```

---

*Built with AI agents. Deployed to the edge. No code written by hand.*
