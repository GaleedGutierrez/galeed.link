# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Recruiters and hiring companies evaluating Galeed as a frontend developer, and
prospective freelance clients looking for someone to build their site or
product. They usually arrive from a bio link (LinkedIn, GitHub, a CV or an
application) and decide quickly, often on a phone, whether to dig further.

## Product Purpose

galeed.link is Galeed Gutierrez's personal link hub: one compressed page that
says who he is, what he has built, and where to go next. Success is any of four
actions, with no single primary one:

- contacting him (email);
- continuing to the portfolio, galeedgutierrez.com, for the detail;
- opening his projects, repositories or open-source contributions;
- following him on his social profiles.

## Positioning

The page itself is the proof. A generic link-in-bio service lists links; this
hub demonstrates frontend craft in its own build: its own design system, WCAG
2.2 AAA in both themes, performance budgets, and attention to detail. A visitor
judging a frontend developer is judging this page.

## Operating Context

- A link hub, linktree-style: information stays compressed. Longer copy and
  project write-ups live on galeedgutierrez.com, not here.
- Sections, in order: hero, freelance work, side projects, open-source
  contributions, education (studies and recent courses), bio, contact. A section
  without data is left out of the page and the navigation.
- A 404 page.

## Capabilities and Constraints

- Static Astro site on Cloudflare Pages; a light and a dark theme that follow
  the OS, with a manual toggle.
- UI copy is Spanish (`lang="es"`).
- Project, study and certificate content comes from the
  `@galeedgutierrez/shared-assets` package; content changes belong there.
- Structured data (JSON-LD), `/llms.txt` and the meta tags are built from the
  same data as the page, so the markup never claims more than the page shows.
- Lighthouse CI budgets: performance 0.9, other categories 1, LCP 2.5 s, CLS
  0.1, TBT 200 ms, 500 KB in all.

## Brand Commitments

- Name spelled "Galeed Gutierrez" (alternates: Galeed, Galeed Gutiérrez).
- Role: frontend developer, based in Jujuy, Argentina.
- Public contact email: `galeedgutierrez@hotmail.com`.
- `DESIGN_SYSTEM.md` is the binding visual authority for this project.

## Evidence on Hand

- Real projects from shared-assets: freelance work, side projects, and
  open-source contributions (pull requests).
- Studies and certificates (the Formación section).
- A portrait photograph (`src/assets/images/me/`).
- No testimonials, client logos, metrics or press exist: never fabricate them.

## Product Principles

1. The page is the portfolio piece: every detail is evidence of craft.
2. Compressed, not thin: one glance answers who, what, and where next.
3. Every exit is a real destination: contact, portfolio, projects, profiles.
4. Show only what is true: no claim the data does not back.

## Accessibility & Inclusion

WCAG 2.2 AAA in both themes: text at 7:1, UI boundaries and focus at 3:1, touch
targets of at least 44px, motion only under
`prefers-reduced-motion: no-preference`, and color never the only signal.
