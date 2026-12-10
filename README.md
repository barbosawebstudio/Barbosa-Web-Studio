# Barbosa Web Studio

A responsive digital studio portfolio and interactive project estimator. This is a new AI-assisted implementation of the studio website, not a recovery of its previous Hostinger source code.

## Features

- Responsive layouts, semantic page structure and custom CSS design system.
- Seven project listings with category filters and screen-reader status messages.
- Live pricing estimator with three packages, additional pages and optional features.
- Reusable quote calculation module with automated unit tests.
- Contact form with native validation and an email draft handoff.
- Visible keyboard focus, skip link, accessible labels, and reduced-motion styles.
- No third-party runtime dependencies, tracking, or server-side data collection.

## Run locally

Clone this repository and serve it using a local HTTP server:

```bash
git clone https://github.com/barbosawebstudio/Barbosa-Web-Studio.git
cd Barbosa-Web-Studio
python3 -m http.server 8000
```

Open http://localhost:8000. Use a server rather than opening the HTML file directly because the browser loads JavaScript modules.

## Tests

With Node.js 20 or newer installed:

```bash
node --test quote.test.mjs
```

Tests cover package prices, add-ons, boundary values, invalid selections, and all 504 valid pricing combinations.

Browser regression tests (Python 3.12 and Playwright):

```bash
python3 -m pip install playwright==1.51.0
python3 -m playwright install chromium
python3 browser_test.py
```

The browser suite exercises project filtering, pricing controls, repeated quote transfers, long inquiries, form validation, no-JavaScript behavior, and viewport widths from 320px to 1280px. GitHub Actions runs the pricing and browser suites on pushes and pull requests using Ubuntu 24.04. See the [Actions tab](https://github.com/barbosawebstudio/Barbosa-Web-Studio/actions) for actual run results.

## Project structure

| File | Purpose |
| --- | --- |
| index.html | Semantic page structure and native form controls |
| styles.css | Responsive layouts and visual design |
| app.js | User interactions and browser integration |
| quote.mjs | Pure pricing calculation |
| quote.test.mjs | Automated pricing tests |
| browser_test.py | Playwright browser regression tests |
| .github/workflows/tests.yml | Continuous integration workflow |

## Deployment

[Live portfolio](https://barbosawebstudio.github.io/Barbosa-Web-Studio/)

In repository Settings > Pages, choose Deploy from a branch, select main and / (root), then save. The static site requires no build step or secrets.

## Selected studio projects

Summit Builders, McAuliffe Contractors, Powell's Roofing, Fruit Republique, PrimePullsCards, Avivamento Church and Lion of Judah Cup.

The project previews in this new website are illustrative design concepts, not screenshots of the original client work. Verified live links and shareable client source code can be added later. No client-owned source code is included.

## Engineering decisions and limitations

- Native HTML/CSS/JavaScript keeps the site easy to deploy and inspect. JavaScript modules separate business logic from the interface.
- The contact form opens a mailto draft; it does not send messages automatically or store customer data. Personal-information fields are disabled until the submit handler is registered, and are deliberately unnamed to prevent native form serialization.
- Quote totals are estimates and do not represent final contracts.
- Accessibility-oriented features are implemented, but formal WCAG 2.2 AA compliance is not claimed. Manual keyboard/screen-reader testing and automated audits should be performed before such a claim.
- This implementation was developed with ChatGPT assistance. Review and understand the code before presenting it in an interview.

## Contact

- Business email: barbosawebstudio@gmail.com
- LinkedIn: [Brendan Barbosa](https://www.linkedin.com/in/brendan-barbosa-96949222b)
- Studio GitHub: [barbosawebstudio](https://github.com/barbosawebstudio)
