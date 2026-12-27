---
version: 2.0
name: noiceresume-interface-system
description: >-
  NoiceResume's dark interface design system, adopted from the verified Linear
  marketing system. Near-black canvas, Inter-only voice at 510/590, hairline
  geometry, inverted light primary pills, and restrained accent color. Product
  truth and copy remain NoiceResume's own.

colors:
  canvas: "#08090A"
  canvas-soft: "#0F1011"
  preview-bg: "#0B0C0D"
  surface: "#0F1011"
  surface-2: "#141516"
  surface-3: "#191A1B"
  surface-elevated: "#141516"
  fg: "#F7F8F8"
  body: "#D0D6E0"
  muted: "#8A8F98"
  muted-subtle: "#62666D"
  border: "rgba(255,255,255,0.08)"
  border-strong: "rgba(255,255,255,0.14)"
  accent: "#7170FF"
  accent-hover: "#828FFF"
  accent-light: "rgba(113,112,255,0.14)"
  accent-tint: "#18182F"
  brand-fill: "#5E6AD2"
  link: "#828FFF"
  focus-ring: "#5E69D1"
  invert-bg: "#E5E5E6"
  invert-bg-hover: "#FFFFFF"
  invert-fg: "#08090A"
  on-accent: "#08090A"
  success: "#68CC58"
  error: "#EB5757"
  warning: "#F0BF00"
  orange: "#FC7840"

typography:
  font-family: "'Inter Variable', Inter, 'SF Pro Display', -apple-system, BlinkMacSystemFont, sans-serif"
  mono-family: "'Berkeley Mono', ui-monospace, 'SF Mono', Menlo, monospace"
  hero-desktop:
    fontSize: 44px
    lineHeight: 44px
    fontWeight: 590
    letterSpacing: -0.01em
  hero-mobile:
    fontSize: 24px
    lineHeight: 31.92px
    fontWeight: 590
    letterSpacing: -0.012em
  section-title-desktop:
    fontSize: 32px
    lineHeight: 40px
    fontWeight: 590
    letterSpacing: -0.005em
  section-title-mobile:
    fontSize: 20px
    lineHeight: 28px
    fontWeight: 590
    letterSpacing: -0.005em
  pre-footer-display-desktop:
    fontSize: 72px
    lineHeight: 72px
    fontWeight: 510
    letterSpacing: -0.02em
  pre-footer-display-mobile:
    fontSize: 32px
    lineHeight: 36px
    fontWeight: 510
    letterSpacing: -0.022em
  title-md:
    fontSize: 19px
    lineHeight: 24px
    fontWeight: 590
  title-sm:
    fontSize: 15px
    lineHeight: 20px
    fontWeight: 510
  body-md:
    fontSize: 16px
    lineHeight: 24px
    fontWeight: 400
  body-sm:
    fontSize: 15px
    lineHeight: 24px
    fontWeight: 400
  ui-label:
    fontSize: 13px
    lineHeight: 20px
    fontWeight: 400
  mono-label:
    fontFamily: "'Berkeley Mono', ui-monospace, 'SF Mono', Menlo, monospace"
    fontSize: 11px
    lineHeight: 16.8px
    fontWeight: 400
    letterSpacing: 0.04em
    textTransform: uppercase
  weights:
    regular: 400
    medium: 510
    semibold: 590
    bold: 680

rounded:
  none: 0px
  sm: 6px
  md: 8px
  lg: 12px
  xl: 16px
  window: 20px
  pill: 9999px
  circle: 50%

spacing:
  base-unit: 4px
  announcement-height: 44px
  header-height-desktop: 72px
  header-height-mobile: 64px
  section-padding-block: 128px
  section-padding-inline: 24px
  homepage-max-width: 1344px
  page-max-width: 1024px
  prose-max-width: 624px
  card-gap: 1px
  quote-card-padding: 24px 32px

shadow:
  card: "none"
  lifted: "0px 4px 24px rgba(0,0,0,0.2)"
  cta: "rgba(0,0,0,0) 0px 8px 2px 0px, rgba(0,0,0,0.01) 0px 5px 2px 0px, rgba(0,0,0,0.04) 0px 3px 2px 0px, rgba(0,0,0,0.07) 0px 1px 1px 0px, rgba(0,0,0,0.08) 0px 0px 1px 0px"
  secondary-cta-inset: "rgba(255,255,255,0.03) 0px 0px 0px 1px inset, rgba(255,255,255,0.04) 0px 1px 0px 0px inset, rgba(0,0,0,0.6) 0px 0px 0px 1px, rgba(0,0,0,0.1) 0px 4px 4px 0px"

motion:
  quick: 100ms
  regular: 250ms
  ease-out: "cubic-bezier(0.22, 1, 0.36, 1)"
---

# NoiceResume Interface Design System

NoiceResume uses the **Linear design language** as its interface system: a
near-black canvas, a single Inter voice with tight tracking, hairline borders,
layered dark surfaces, inverted light primary pills, and color used only where
it carries meaning. The product's own truth — free, no sign-up, browser-only
storage, local PDF import, optional AI suggestions, nine templates — is never
replaced with another brand's claims or copy.

This replaces the earlier warm-ivory / Deep Navy / EB Garamond identity (v1.0).
The PDF export templates keep their own paper-white presentation and theme
color picker; the site chrome, marketing pages, and builder workspace use this
dark system.

## Visual Direction

### Canvas & surfaces

Depth comes from stacked near-black steps and hairlines, not from blur, glow, or
drop shadows.

| Token | Value | Usage |
|-------|-------|-------|
| `--canvas` | `#08090A` | Page ground, builder form column |
| `--bg` | `#08090A` | Base background |
| `--canvas-soft` | `#0F1011` | Alternate dark ground |
| `--preview-bg` | `#0B0C0D` | Builder preview column behind the paper sheet |
| `--surface` | `#0F1011` | Panels, cards, dropdowns, modal body |
| `--surface-2` | `#141516` | Raised step, table headers, inner cards |
| `--surface-3` | `#191A1B` | Highest interior step |
| `--glass-bg` | `#0F1011` | `.glass-panel` fill (`--glass-border` hairline) |
| `--glass-bg-strong` | `#141516` | `.glass-panel.glass-strong` fill |
| `--glass-bg-soft` | `#0B0C0D` | Recessed panel fill |

### Text & borders

| Token | Value | Usage |
|-------|-------|-------|
| `--fg` | `#F7F8F8` | Headings, primary labels, control text |
| `--body` | `#D0D6E0` | Body copy in secondary pages and dialogs |
| `--muted` | `#8A8F98` | Supporting copy, inactive nav, helper text |
| `--muted-subtle` | `#62666D` | Mono overlines, metadata, placeholder text |
| `--border` | `rgba(255,255,255,0.08)` | Default hairline, panel edges, dividers |
| `--border-strong` | `rgba(255,255,255,0.14)` | Focused/hovered borders, modal ring |
| `--line-primary` | `#37393A` | Strong structural rule (verified Linear step) |

### Restrained color moments

Color appears as a small accent, never as decoration or a gradient field.

| Token | Value | Usage |
|-------|-------|-------|
| `--accent` | `#7170FF` | Links, active icons, focus accent, verification badges |
| `--accent-hover` | `#828FFF` | Link hover |
| `--accent-light` | `rgba(113,112,255,0.14)` | Soft accent fills, badge backgrounds |
| `--accent-tint` | `#18182F` | Accent panel tint; numbered step circles |
| `--link` | `#828FFF` | Inline prose links |
| `--focus-ring` | `#5E69D1` | 1px keyboard focus outline, 2px offset |
| `--success` | `#68CC58` | Saved status, check marks, positive scores |
| `--warning` | `#F0BF00` | "Depends" badges, mid scores |
| `--error` | `#EB5757` | Destructive actions, errors, error rings |
| `--brand-fill` | `#5E6AD2` | Brand mark fills where solid color is needed |

The white announcement strip at the top of the landing page is the one
intentional light surface (`#FFFFFF`, text `#282A30`, support `#6F6E77`). It is
44px tall (64px verified Linear spec is desktop announcement; implementation
uses `min-h-11` = 44px) and sits above the dark header.

### Typography

Everything visible is **Inter** (Next.js `next/font/google`, variable
`--font-inter`, aliased as `--font-display` and `--font-body`). There is no
serif display face. `font-feature-settings: "cv01", "ss03"` is enabled.

Weights in use: **400** body, **510** UI labels and display CTA, **590** headings
and wordmark, **680** reserved for rare emphasis. Use `font-[510]` /
`font-[590]` rather than Tailwind's `font-medium` / `font-semibold` where
precision matters.

| Role | Desktop | Mobile |
|------|---------|--------|
| Hero H1 | 44px / 44px, 590, tracking -0.44px | 24px / 31.92px, 590, tracking -0.288px |
| Section H2 | 32px / 40px, 590, tracking -0.16px | 20px / 28px, 590, tracking -0.1px |
| Card H3 | 19px / 24px, 590 | same |
| Pre-footer display | 72px / 72px, 510, tracking -1.44px | 32px / 36px, 510, tracking -0.704px |
| Body | 15-17px / 24-27px, 400 | 15px / 24px |
| UI label / nav | 13px / 20px, 400-510 | 13px |
| Mono overline | 11px uppercase, Berkeley Mono, tracking 0.04em | same |

Headlines use `text-wrap: balance`; paragraphs use `text-wrap: pretty` where
supported. Prose columns cap at 72ch / `624px` (`--prose-max-width`).

### Geometry & spacing

- Page container: max `1344px`, 24px inline padding (`46px` outer padding
  verified on Linear desktop, adapted to 24px on mobile).
- Section vertical rhythm: 64-96px on mobile, 128px on desktop (`py-16 md:py-24`).
- Header: 72px desktop / 64px mobile, sticky, translucent
  `rgba(11,11,11,0.8)` with `backdrop-filter: blur(20px)`, bottom hairline.
- Radius: **8px** cards/panels/inputs, **12px** dialogs and builder chrome,
  **9999px** every button/badge/pill, 50% for status circles.
- Joined grids use a 1px gap filled with `var(--border)` and `var(--canvas)`
  cells, with an 8px outer radius.
- Shadows are absent on cards (`--shadow-card: none`). Dialogs and floating
  controls use one dark lift (`0 24px 64px rgba(0,0,0,0.6)`), never colored
  shadows.

### Motion

- Quick interactions: `100-160ms`; regular UI transitions `250ms`; entrance
  animations `300-400ms`.
- Curves: `cubic-bezier(0.22, 1, 0.36, 1)` (`--ease-glass`) and ease-out for
  entrances. Primary/secondary pills scale to `0.98` on press.
- No bouncy spring overshoots beyond existing drawer/FAB entrances, no pulsing
  background gradients, no continuous decorative loops.
- All motion respects `prefers-reduced-motion: reduce`.

## Components & Classes

These live in `src/app/globals.css` and are the canonical hooks for new work.

### Primary CTA — `.cta-primary`

Inverted light pill on the dark canvas.

- Fill `var(--invert-bg)` (`#E5E5E6`), text `var(--invert-fg)` (`#08090A`).
- Hover `#FFFFFF`; active `scale(0.98)`.
- Full Linear edge stack:
  `rgba(0,0,0,0) 0 8px 2px, rgba(0,0,0,0.01) 0 5px 2px, rgba(0,0,0,0.04) 0 3px 2px, rgba(0,0,0,0.07) 0 1px 1px, rgba(0,0,0,0.08) 0 0 1px`.
- Height 32px compact / 40px standard, horizontal padding 12-16px, radius
  9999px, 13-15px weight 510.
- Never add `text-white` over `.cta-primary` — utilities override the dark ink.

### Secondary CTA — `.cta-secondary`

- Fill `rgba(255,255,255,0.05)`, text `var(--fg)`, `backdrop-filter: blur(4px)`.
- Inset top highlight + outer 1px dark edge:
  `rgba(255,255,255,0.03) 0 0 0 1px inset, rgba(255,255,255,0.04) 0 1px 0 0 inset, rgba(0,0,0,0.6) 0 0 0 1px, rgba(0,0,0,0.1) 0 4px 4px 0`.
- Hover `rgba(255,255,255,0.09)`; active `scale(0.98)`.

### Panels — `.glass-panel`, `.glass-strong`, `.glass-nav`

- `.glass-panel`: `var(--surface)` fill, 1px `rgba(255,255,255,0.08)` border,
  no shadow, no blur.
- `.glass-strong` raises to `var(--surface-2)` (`#141516`).
- `.glass-nav`: compact sticky/capsule bar, `rgba(11,11,11,0.8)` +
  `blur(20px)`, hairline border, 8px radius.
- Prefer hairline borders and 8px/12px radii; avoid large floating glass orbs.

### Inputs — `.form-input`

- Fill `rgba(255,255,255,0.04)`, hairline `rgba(255,255,255,0.08)`, 8px
  radius, `var(--fg)` text, placeholder `var(--muted-subtle)`.
- Hover border `rgba(255,255,255,0.14)`; focus border `var(--accent)` plus
  1px `var(--focus-ring)` ring.
- Selects/options use `#141516` background with `#F7F8F8` text.

### Dropzone — `.glass-dropzone`, `.glass-dropzone-active`

- Base: `rgba(255,255,255,0.015)` fill, 1px dashed
  `rgba(255,255,255,0.14)`, no shadow.
- Active drop: `rgba(113,112,255,0.08)` fill, accent dashed border, subtle
  `rgba(113,112,255,0.35)` ring.

### Focus, selection, scrollbars

- Keyboard focus: `outline: 1px solid #5E69D1; outline-offset: 2px` on all
  interactive elements via `:focus-visible`.
- Selection: `rgba(156,157,161,0.36)`.
- Scrollbars: 8px, track `var(--bg)`, thumb `#2A2B2E`, hover `#3A3B3F`.

### Landing composition (`src/app/page.tsx`)

1. White announcement strip (product truth: free, no sign-up, browser-only).
2. 72px sticky translucent header with wordmark, section anchors, Import PDF
   (secondary pill), Open builder (inverted primary pill).
3. Hero: left-aligned H1, restrained supporting copy, inverted primary button,
   translucent Import PDF button, text link, optional monthly download count.
4. Mono uppercase trust line + 4-cell joined hairline stat grid.
5. Templates carousel: hairline panel controls with 1px bordered joined cards,
   white paper preview thumbnails inside dark frames.
6. How it works: 3-column joined card grid, mono step numbers 01-03.
7. Import panel: single hairline surface with copy and Import PDF pill.
8. Optional AI: two-column copy + before/suggestion panel (suggestion uses
   `--surface-2` and accent label).
9. Privacy panel + FAQ accordion (hairline dividers, muted answers, accent
   inline links).
10. Pre-footer display CTA centered at 72px, inverted + secondary pills.
11. Dark footer with 4 columns and hairline baseline.

### Builder workspace

- Form column on `--canvas`; stacked 8px-radius form cards (`BaseForm`), each
  with 1px `--border` and interior inputs on `rgba(255,255,255,0.04)`.
- Section cards (`FormSection`) use hairlines and hover border, no shadow.
- Preview column on `--preview-bg` (`#0B0C0D`); page paper stays white inside
  its own frame. Preview frame: 8px radius, hairline white ring, dark lift.
- Control bar: hairline surface panel, pill controls; Download PDF is the
  inverted light split button (main + chevron), dropdown in `.glass-panel`.
- Mobile: 64px header, sticky segmented `.glass-nav` tabs at `top-16`
  ("Edit details" / "Preview") with inverted active tab; FAB uses raised dark
  surface + strong hairline.
- Dialogs: 12px radius `var(--surface)` panel, `--border-strong` ring, dark
  backdrop `rgba(0,0,0,0.62)` + blur, inverted primary action pill.
- AI bottom sheet: 12px top radius, surface fill, white 18% drag handle,
  hairline sections, inverted Accept pill, secondary Cancel/Regenerate pills.
- AI Roast modal: dark surface with accent ring score, surface-2 cards, dark
  share pill buttons; the downloadable share card uses the dark canvas with
  Inter-only typography.

### Secondary pages

- `/resume-import`: centered mono overline, Inter hero, large `.glass-panel`
  containing dropzone and inverted/ secondary pills.
- `/resources`, `/guides/role`, `/compare`, `/templates/[slug]`: dark canvas,
  hairline cards at 8px radius, blue-violet accent glow only as a faint top
  radial tint (`rgba(113,112,255,0.10)`), inverted primary CTA pills, step
  circles in accent tint with accent ink.
- `/privacy`, `/terms`: narrow prose column, Inter 590 heading, muted body.
- `/resume-parser`: dark canvas, documentation primitives mapped to tokens,
  surface-2 table headers, accent borders on selected examples.
- `/roast/preview`: centered dark surface card with inverted CTA.

## Do's and Don'ts

### Do

- Start on `#08090A` and build depth with `#0F1011` / `#141516` /
  `rgba(255,255,255,0.08)` hairlines.
- Use Inter at 510/590 with negative tracking for headings and UI.
- Use `.cta-primary` (inverted light pill) for the main action and
  `.cta-secondary` for the companion action.
- Keep color to small meaning-bearing moments: accent links/icons, success
  saved state, error destructive actions, winner badges.
- Use 8px radii for cards/inputs, 12px for dialogs/chrome, 9999px for pills.
- Preserve NoiceResume's product copy and truth (free, no account, local
  storage, local PDF parsing, optional AI that sends selected text only).
- Use the mono uppercase label sparingly for overlines and metadata.
- Use `.glass-panel` for panels and `--border` for dividers; avoid shadows on
  resting cards.

### Don't

- Don't reintroduce `#F5F5F7` ivory canvases, Deep Navy `#1E3A5F` site chrome,
  `EB_Garamond`, or `font-light` display headings.
- Don't place `text-white` on light/inverted/accent buttons where dark ink is
  required for contrast.
- Don't use large blurred gradient blobs, glow shadows, colored card shadows,
  or purple gradient text.
- Don't use Linear's brand name, product claims, or taglines in NoiceResume
  copy (for example "Built for the future. Available today.").
- Don't invent testimonials, user counts, or superlatives.
- Don't use emoji in marketing copy or UI labels (the plain "✓" saved status
  and arrow glyphs are functional marks).
- Don't ship production deploys without explicit Board (Love) approval; use
  `npm run deploy` for the `v2` preview only.

## Landing fun layer

The landing page adds a playful layer on top of the Linear-derived system for a
Gen Z audience. It stays opt-in per section and keeps product copy truthful.

- **Palette tokens:** `--fun-lime #C9F25C`, `--fun-yellow #FFD84D`,
  `--fun-coral #FF7A66`, `--fun-sky #74D7FF`, `--fun-violet #B69CFF`,
  `--fun-pink #FF8FC8`. Use these as fills behind dark ink for stickers, marquee
  pills, step icons and small accents, never as text on canvas.
- **Stickers and marquee:** pill-shaped labels with `#15130C` ink and slight
  rotation; the marquee band pauses on hover and holds still under reduced
  motion. One marquee, one hero deck: don't stack more tickers.
- **Hero resume deck:** lightweight HTML/CSS resume mockups (Porygon, Lapras,
  Ditto, Leafish) in a tilted paper card. Auto-cycles every 3.6s, pauses on
  hover/focus, supports dot selection and shuffle, and stays static under
  reduced motion. No `<iframe>` PDF embed.
- **Surfaces:** `Reveal` scroll entrances (opacity + translate), `SpotlightCard`
  pointer glow, template card lift + preview zoom, `Mascot` paper-sheet
  character before the final CTA.
- **Motion rules:** animate `transform` and `opacity` only, disable tilt/glow
  hover effects on touch (`@media (hover: hover)`), pause/disable all looping
  animation under `prefers-reduced-motion`, and keep focus states intact. This
  layer is the sanctioned exception to the "no glow shadows / gradient blobs"
  rule, which still applies to product chrome and builder surfaces.

## Builder fun layer

The resume builder reuses the landing fun tokens sparingly, only on chrome and
feedback; the form fields and the resume paper stay quiet and readable.

- **Section stickers:** `SectionBadge` tiles (lime personal details, yellow
  settings, sky work experience, yellow education, coral projects, violet
  skills, pink custom) sit beside every form heading with a slight tilt that
  straightens on card hover/focus-within. "Add" buttons carry a matching tinted
  plus chip.
- **Settings:** `Resume Settings` shows a template chip and a **Surprise me**
  button that rolls a random template + theme colour + suggested font (same
  logic as the landing shuffle). Theme swatches and font/size chips lift on
  hover.
- **Onboarding + feedback:** the builder onboarding banner uses the `Mascot`
  at 40px with balanced copy; the celebration overlay reuses the mascot;
  `AutoSaveIndicator` is a lime-dot "Saved on this device" pill; the control
  bar shows a pulsing lime "Live preview" dot.
- **Preview stage:** the preview column gets a faint indigo dot grid and paper
  settle animation; the resume sheet lifts on hover (`hover: hover` only).
- **Menus:** export format rows and the floating actions menu use tinted icon
  chips (PDF lime, DOCX sky, TXT yellow, JSON violet; Clear coral, Import sky,
  Download lime) and a short scale/fade entrance.
- **Motion rules:** same as the landing layer — `transform`/`opacity` only,
  hover effects gated by `@media (hover: hover)`, all animations/transitions
  disabled under `prefers-reduced-motion`. Avoid adding looping motion inside
  the form or preview paper.

## Migration Notes

- Legacy `.notion-*` aliases in `globals.css` now map to dark tokens
  (`--notion-white` → surface, `--notion-blue` → accent,
  `--notion-warm-white` → canvas, etc.).
- `tailwind.config.js` exposes `canvas`, `surface`, `surface-2`, `fg`, `body`,
  `muted`, `muted-subtle`, `border`, `border-strong`, `accent` for utilities.
- The PDF resume theme picker (`ThemeForm/constants.ts`, default Deep Navy
  `#1E3A5F`) is intentionally separate: it styles the exported resume, while
  the site UI follows this dark system.
- All pages are static-exported (`output: export`); preview clean URLs are
  served with `.html` fallback.

---

*Last updated: 2026-12-27*
*Interface system v2.0 — Linear-derived dark system adopted for NoiceResume*
