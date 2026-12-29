# Personal Developer Portfolio — Project Overview

## Overview

Personal Developer Portfolio is a single-developer portfolio website whose job is to get its
author hired for entry-level web development roles. It is a framework-free, single-page site
built with vanilla TypeScript (HTML + CSS + TS) and a data-driven content model: projects data
live in a type-checked JSON file, so content is edited in source rather than in a CMS or
dashboard. The site is deployed to Cloudflare Pages (auto-deploying on every push) with a
Cloudflare Workers endpoint powering the contact form; there is no runtime authentication, and
the GitHub repository acts as the access control. It is mobile-first, accessible, themeable
(light/dark), and SEO-aware. The voice is confident and sharp; the author is an AI-Native web
developer.

## Goals

1. Get the author hired for entry-level web development roles — every design and content
   decision serves this goal.
2. Give recruiters, HR, and tech leads fast proof of fundamentals and craft, in a single page
   of scroll.
3. Demonstrate an "AI-Native" workflow: the site itself is built using spec driven agentic
   development, using only local language models running on constrained hardware (`8GB VRAM`,
   `32GB Sys. RAM`).
4. Keep content editable in source (no CMS, no dashboard); the GitHub repo = access control;
   no runtime authentication.
5. Ship a fast, responsive, accessible single page with a working light/dark theme and a
   functioning Cloudflare-Workers contact form.
6. Keep the build data-driven: every new project is added by editing the JSON `Project` model
   — never by hand-editing markup — so the site grows as content grows.

## Core User Flow

1. Visitor lands on the **Hero**: sees the author's name, the title _Web Developer (AI-Native)_,
   and a primary CTA.
2. Clicks **View Work** → loads to **Featured projects**.
3. Browses **project cards** — each shows a screenshot, a brief description, and tech badges.
4. Clicks a card → opens the project's **live demo** (falling back to the GitHub repo, then to
   nothing, per the card link logic).
5. Scrolls to **Contact** → fills in and submits the form.
6. The form shows the correct **loading → success / error** state and validates input.
7. Throughout, the **sticky nav with scroll-spy** keeps every section reachable.

## Features

### Sections & Layout

- Single-page layout: Hero · About · Skills · Featured projects · Contact.
- Sticky navigation with scroll-spy to keep the long single page navigable.
- Project-card section is **dynamic** (CSS Grid with `auto-fill` / `minmax()`), so it re-flows
  automatically as new projects are added to the JSON — no markup changes required.
- **Resume** reachable in ≤ 2 clicks from the sticky nav (a Resume nav item) and the Hero/Contact CTAs.

### Theming

- Light / dark theme: detect system preference, persist to `localStorage`, render before first
  paint (no flash).
- HSL-based color model so tints/shades of the background are computable from one color.

### Project Cards

- Rendered from the `Project` data model, never hand-coded in markup.
- Card shows `screenshots[0]`, a brief description, and tech-stack badges.
- Card link logic (`liveUrl` → `repoUrl` → none) lives in render code, not in the markup.

### Contact Form

- Backed by a Cloudflare Workers endpoint that parses JSON, validates, returns loading / success /
  error states as UI, and auto-generates a Subject line so submissions are recognizable in inbox.
- **Detailed spec:** [`specs/components/contact-form.md`](../specs/components/contact-form.md) (Phase 8 refinement — email delivery, optional Phone, single dynamic status message, columnized fields, always-visible submit button).

### Responsive & Accessibility

- Mobile-first CSS; keyboard-navigable interactive elements; visible focus states; proper contrast;
  descriptive alt text. Honors `prefers-reduced-motion`.
- **A11y v1 scope:** core structure now — skip link, landmark/region roles, heading hierarchy,
  focus order. Live-region + extensive ARIA deferred to v2.

### SEO

- Light SEO: meta, Open Graph, `sitemap.xml`, and `robots.txt` for fast, indexable first load.

### Resume

- PDF resume reachable in ≤ 2 clicks from any point on the page (Hero / Contact buttons).

### Quality Layer

- TypeScript typecheck (`tsc --noEmit`), ESLint, Prettier, and Vitest, all enforced in a green
  GitHub Actions CI on every push.

## Scope

### In Scope

- Single-page layout: Hero · About · Skills · Featured projects · Contact.
- Light/dark theme (system detection + `localStorage`, no flash before first paint).
- Data-driven project cards (image + brief description + tech badges) with the correct link fallback.
- Contact form via Cloudflare Workers with loading / success / error states + validation.
- Mobile-first responsive layout and accessibility (keyboard, contrast, alt text, focus states).
- Light SEO: meta, Open Graph, `sitemap.xml`, `robots.txt`.
- PDF resume button reachable from Hero / Contact (no dedicated resume section).
- Quality layer: `tsc --noEmit`, ESLint, Prettier, Vitest, GitHub Actions CI.

### Out of Scope

- Blog / writing section.
- Testimonials / social proof.
- Full experience/timeline resume section.
- Scroll-reveal animations (deferred to v2).
- Multi-screenshot slideshow with hover + focus (deferred to v2).
- Autoplay slideshow (deferred to v3).
- Authentication / user accounts / CMS dashboard.
- Third-party UI / animation / state libraries — the build is vanilla TypeScript, no framework.
- Hand-written project markup — projects render from the JSON `Project` model, never from static DOM.

## Success Criteria

1. **Build:** the pipeline is green — `tsc --noEmit`, ESLint, Prettier, and Vitest pass; deploys
   to Cloudflare Pages on push.
2. **Data-driven:** every section renders from the JSON `Project` model; no content hard-coded in
   markup; new projects are added by editing the JSON, not the DOM.
3. **Flow:** a visitor can reach every section via the sticky nav; mobile layout is usable (tap
   targets ≥ 44px, no scroll-jank).
4. **Theme:** light/dark toggle works with no flash before first paint.
5. **Contact:** form submit returns a success state; the Workers endpoint returns the correct HTTP
   status.
6. **A11y:** keyboard reaches and activates every interactive element; `prefers-reduced-motion` is
   honored; images have descriptive alt text.
7. **Resume:** the PDF resume is reachable in ≤ 2 clicks from any page.
8. **Performance (v1 focus):** LCP ≤ 2.5s on 4G, with an image + JS asset budget.

## Deferred to other documents

- **Content placeholders** (project links + screenshots) → to be provided; cards render
  structurally until then.
