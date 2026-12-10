# Summit Builders — independent construction website concept

[Open the portfolio demo](https://barbosawebstudio.github.io/Barbosa-Web-Studio/demos/summit-builders/)

This AI-assisted website demonstration is not affiliated with or endorsed by a construction company. Exact company identity, services, licensing, locations and authentic photos remain unverified. No actual quotes, bookings, inquiries or claims of completed work are made.

## Visual identity
A distinct construction-industry design: photo-led full-width hero, heavyweight sans-serif headings, white navigation, charcoal panels, safety-orange accents, sharp corners and numbered service sections. Unlike the studio's editorial design, this concept uses an industrial visual system.

## Features
Responsive accessible navigation, filterable reference gallery, native modal with Escape/focus restoration, user-defined budget estimator, downloadable budget and consultation drafts, native validation, FAQs, no-JavaScript fallbacks, automated unit/browser/axe tests.

## Images
Third-party reference photography under the Unsplash License, not Summit Builders projects:
- [Contemporary exterior](https://unsplash.com/photos/modern-white-house-with-glass-garage-doors-and-plants-MUiv6OcHoto) — GoodLifeConstruction
- [Warm modern kitchen](https://unsplash.com/photos/modern-kitchen-with-wood-cabinets-and-large-windows-7PTnAE1DK4k) — GoodLifeConstruction
- [Open living space](https://unsplash.com/photos/modern-kitchen-and-living-area-with-natural-light-YC-TOvwaj4Y) — Kailun Zhang

The images are loaded from Unsplash's CDN. Their availability is not verified by the offline browser tests. Replace with authorized company photos once confirmed.

## Run
From repository root: `python3 -m http.server 8000`, then open http://localhost:8000/demos/summit-builders/.

`node --test demos/summit-builders/model.test.mjs` and `python demos/summit-builders/browser_test.py` (requires Playwright Chromium and axe-core installed at the repository root).

Budget assumptions are user inputs, not market prices. The demo does not collect personal information or send anything. Manual accessibility and actual device/third-party asset testing remain required.
