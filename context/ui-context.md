# UI Context

`ui-context.md` is the design-language specification for the project. It answers a single question: **what should the interface look and feel like, and why?** It defines the visual system — color, typography, spacing, radius, motion, components, and layout — as a set of reusable, machine-readable tokens and rules that a developer (or an agent) can implement without re-deciding design on every screen.

## 1. Theme

Dark technical workspace as the primary language: near-black base, layered surfaces, vivid accents for interactive elements. **Light mode is also required** (system detection + `localStorage`, no flash before first paint). Surfaces stack by _lightness_, not by ad-hoc colors — each surface/border layer is the base shifted by a fixed lightness delta so both themes share one math.

- Dark base `HSL(240, 15%, 8%)`; surface = base +3% lightness, border = base +11% lightness.
- Light base `HSL(60, 9%, 98%)`; surface = base +2% lightness, border = base −14% lightness.
- Text and accent roles **invert** between themes (see table).
- In light mode, surfaces _float_ above the page (lighter than base), mirroring dark mode.

## 2. Colors

Token values are stored as **HSL** — the color domain of the spec. Split by theme below.

### Dark theme (primary base)

| Role                  | CSS variable            | HSL                                                           |
| --------------------- | ----------------------- | ------------------------------------------------------------- |
| Page background       | `--bg-base`             | `HSL(240, 15%, 8%)`                                           |
| Surface (cards, nav)  | `--bg-surface`          | `HSL(240, 13%, 11%)`                                          |
| Text (primary)        | `--text-primary`        | `HSL(60, 9%, 98%)`                                            |
| Text (muted)          | `--text-muted`          | `HSL(240, 5%, 65%)`                                           |
| Primary accent (CTAs) | `--accent-primary`      | `HSL(49, 95%, 47%)`                                           |
| Secondary accent      | `--accent-secondary`    | `HSL(221, 83%, 53%)`                                          |
| Text _on_ primary CTA | `--accent-primary-text` | `HSL(240, 15%, 8%)`                                           |
| Border                | `--border-default`      | `HSL(240, 12%, 19%)`                                          |
| State error           | `--state-error`         | `HSL(0, 84%, 60%)`                                            |
| State success         | `--state-success`       | `HSL(142, 90%, 46%)`                                          |
| Overlay / backdrop    | `--overlay`             | `hsla(0, 0%, 0%, 0.5)`                                        |
| Focus ring            | `--focus-ring`          | `color-mix(in srgb, var(--accent-primary), 40%, transparent)` |

### Light theme

| Role                  | CSS variable            | HSL                                                           |
| --------------------- | ----------------------- | ------------------------------------------------------------- |
| Page background       | `--bg-base`             | `HSL(60, 9%, 98%)`                                            |
| Surface (cards, nav)  | `--bg-surface`          | `HSL(0, 0%, 100%)`                                            |
| Text (primary)        | `--text-primary`        | `HSL(240, 15%, 8%)`                                           |
| Text (muted)          | `--text-muted`          | `HSL(240, 5%, 34%)`                                           |
| Primary accent (CTAs) | `--accent-primary`      | `HSL(221, 83%, 53%)`                                          |
| Secondary accent      | `--accent-secondary`    | `HSL(48, 91%, 41%)`                                           |
| Text _on_ primary CTA | `--accent-primary-text` | `HSL(224, 76%, 48%)`                                          |
| Border                | `--border-default`      | `HSL(240, 5%, 84%)`                                           |
| State error           | `--state-error`         | `HSL(356, 74%, 53%)`                                          |
| State success         | `--state-success`       | `HSL(142, 77%, 32%)`                                          |
| Overlay / backdrop    | `--overlay`             | `hsla(0, 0%, 0%, 0.35)`                                       |
| Focus ring            | `--focus-ring`          | `color-mix(in srgb, var(--accent-primary), 40%, transparent)` |

Apply via `:root` (light) and `[data-theme="dark"]` (dark) selectors. Text-on-accent must always pass WC AA contrast — **verify before finalizing; do not assume** the table values pass.

### How layers compute (the HSL rule — R-model note)

Every surface/border token is `HSL(h, s, L + δ)` where `L` is the theme base and `δ` is fixed per role (surface +3, border +11 on dark; surface −0, border −14 on light). Add/change a token by shifting the base lightness — do not eyeball new hex codes.

> **Tokens are literal values** (HSL). Use `hsl(from …)` / `color-mix()` _only where a token must be tracked by name_ — e.g. the focus ring scaling the accent. Do not derive every surface/border via `hsl(from ...)`.

### Alpha conventions

- Solid colors → `HSL(h, s%, l%)` (HSL-token domain).
- Translucent / blending → `color-mix()` for anything that must _track_ a token (e.g. the focus ring scales the accent by name); `hsla()` for fixed tints where no decoupling is needed (e.g. the overlay and shadows). `color-mix` is preferred over `hsl(from ...)` for browser support and DRY; `hsla()` is preferred over `rgba()` to stay in the HSL domain.

## 3. Typography

### Typeface

| Role                                       | Font           | Variable      | Fallback stack                                                                                             |
| ------------------------------------------ | -------------- | ------------- | ---------------------------------------------------------------------------------------------------------- |
| UI / body                                  | Inter          | `--font-sans` | `Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif`               |
| Accents (name, headings, skill tags, code) | JetBrains Mono | `--font-mono` | `'JetBrains Mono', 'SF Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace` |

### Type scale (semantics → px)

| Token            | Size                       | Weight   | Line height | Letter-spacing | Used for                       |
| ---------------- | -------------------------- | -------- | ----------- | -------------- | ------------------------------ |
| `--text-caption` | 14px                       | medium   | 1.5         | 0              | captions, metadata, alt text   |
| `--text-body`    | 16px                       | medium   | 1.6         | 0              | body paragraphs                |
| `--text-lead`    | 18px                       | medium   | 1.6         | 0              | About intro, CTA descriptions  |
| `--text-h3`      | 24px                       | semibold | 1.25        | 0              | section subtitles, card titles |
| `--text-h2`      | 32px                       | bold     | 1.25        | 0              | section headings               |
| `--text-h1`      | `clamp(2.5rem, 6vw, 4rem)` | bold     | 1.25        | 0              | Hero name / page heading       |

## Weights as tokens

| Token             | Weight |
| ----------------- | ------ |
| `--font-regular`  | 400    |
| `--font-medium`   | 500    |
| `--font-semibold` | 600    |
| `--font-bold`     | 700    |

- Mono accents use `0.02em` letter-spacing; everything else `0`.
- Heading accent convention: section headings use JetBrains Mono to reinforce the "technical workspace" identity.
- **Load: Google Fonts `<link>` + `preconnect` + `media="print"` trick** (CSS loads async, no flash before first paint). _(Google Fonts preferred; self-hosted `assets/fonts/` is the optional fallback.)_

## 4. Border radius

| Context                             | Token           | Value              |
| ----------------------------------- | --------------- | ------------------ |
| Inline / small (skill tags, badges) | `--radius-sm`   | `4px` / `0.25rem`  |
| Buttons, inputs                     | `--radius-md`   | `6px` / `0.375rem` |
| Cards                               | `--radius-lg`   | `12px` / `0.75rem` |
| Panels / nav                        | `--radius-xl`   | `16px` / `1rem`    |
| Modals / overlays                   | `--radius-2xl`  | `24px` / `1.5rem`  |
| Chips / pills                       | `--radius-pill` | `9999px`           |

## 5. Spacing

4px base grid. Named tokens `--space-1` … `--space-10`:

| Token        | Value     | px  |
| ------------ | --------- | --- |
| `--space-1`  | `0.25rem` | 4   |
| `--space-2`  | `0.5rem`  | 8   |
| `--space-3`  | `0.75rem` | 12  |
| `--space-4`  | `1rem`    | 16  |
| `--space-5`  | `1.5rem`  | 24  |
| `--space-6`  | `2rem`    | 32  |
| `--space-7`  | `3rem`    | 48  |
| `--space-8`  | `4rem`    | 64  |
| `--space-9`  | `5rem`    | 80  |
| `--space-10` | `6rem`    | 96  |

- Section padding: `space-6` (32px) top/bottom, `space-4` (16px) sides on mobile → `space-8` (64px) top/bottom, `space-9` (80px) sides at the content breakpoint.
- Card gap: `space-4` mobile → `space-6` desktop.
- Container: single max-width `1200px`, centered, moderate density.

## 6. Shadows + transitions

| Token                  | Value                                                                   |
| ---------------------- | ----------------------------------------------------------------------- |
| `--shadow-sm`          | `0 1px 2px hsla(0, 0%, 0%, .30)`                                        |
| `--shadow-md`          | `0 4px 12px hsla(0, 0%, 0%, .35)`                                       |
| `--shadow-lg`          | `0 12px 28px hsla(0, 0%, 0%, .45)`                                      |
| `--transition-fast`    | `150ms`                                                                 |
| `--transition-default` | `250ms`                                                                 |
| `--easing`             | `cubic-bezier(0.4, 0, 0.2, 1)`                                          |
| `--transitionable`     | `transform, background-color, color, border-color, box-shadow, opacity` |

## 7. Component library conventions

Vanilla (no framework). Convention:

- One pair per component: `Component.ts` (render/behavior) + `Component.css` (styles), co-located in `components/`.
- CSS classes scoped with a `c-<component>` prefix (e.g. `c-card`, `c-card__title`, `c-card--active` for states).
- Reusable primitives: `Button`, `Card` (project card), `Badge` (tech chips), `Input`/`Field` (form), `NavItem` (sticky nav).
- Form state via explicit classes on the form root: `is-loading` / `is-success` / `is-error` — the TS layer toggles them; CSS reads them. No hardcoded hex in CSS.
- Contact form fields: Name, Email, Message (subject is generated deterministically by the Cloudflare Workers endpoint).
- Interactive surface: min tap target **44×44px**, visible `--focus-ring` on all `:focus-visible`.

## 8. Layout patterns

- **Single page, moderate density.** Sections: Hero → About → Skills → Featured projects → Contact.
- **Sticky nav** (top, bottom border `--border-default`) with scroll-spy `is-active` on the current section.
  - **Scroll-spy contract:** nav anchors match section IDs; active state switches when a section's top enters the sticky band accounting for the header height (~50px); CTA uses `scroll-behavior: smooth`.
- **Project cards grid:** 1 column mobile → 2 tablet → 3 desktop; image `screenshots[0]` on top, badges below.
- **Contact form:** stacked labels; at the desktop breakpoint, a 2-column grid (Name | Email, Subject full-width, Message full-width).
- **Buttons:** full-width on mobile, content-width on desktop.
- **Resume:** reachable in ≤ 2 clicks from the **sticky nav** (a **Resume** nav item is added; also from the Hero/Contact CTAs).

## 9. Icons

| Token       | Size | Usage           |
| ----------- | ---- | --------------- |
| `--icon-sm` | 16px | inline          |
| `--icon-md` | 20px | buttons         |
| `--icon-lg` | 24px | hero / sections |

Vanilla → **inline SVGs only** (markup written directly in the HTML; no React library, no icon font, no bundle).

- Style: stroke-based, feather/lucide visual parity, `24×24`, `stroke: currentColor`, `stroke-width: 1.5`, `fill: none`.
- Keep a single curated set — hand-pick, don't import a mega package.

## 10. Motion

Subtle, "barely-there":

| Element                                        | Animation                                           | Duration / easing                     |
| ---------------------------------------------- | --------------------------------------------------- | ------------------------------------- |
| Page load (hero)                               | Fade + `translateY` up                              | `250ms` / `cubic-bezier(0.4,0,0.2,1)` |
| Scroll reveal (cards, sections) **(deferred)** | Fade + `translateY(16px)` → `0`, staggered by index | `300ms`                               |
| Card hover                                     | `translateY(16px) → 0` **and** `scale(1 → 1.02)`    | `150ms`                               |
| Focus-visible                                  | outline via `--focus-ring`                          | `150ms`                               |

All motion gated by `@media (prefers-reduced-motion: reduce)` → disables scroll-reveal, hero intro, and `scale`/`translateY` transitions; keeps only color/opacity changes.

> **scroll-reveal: deferred to v2.** (`// TODO v2:` implement `IntersectionObserver`-based scroll-reveal on cards/sections with index-based stagger.) The motion table documents the target behavior for later.
