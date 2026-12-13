# Barbosa Web Studio

A responsive digital studio portfolio and interactive project estimator. This is a new AI-assisted implementation of the studio website, not a recovery of its previous Hostinger source code.

## Features

- Responsive layouts, semantic page structure and custom CSS design system.
- Four curated project listings with category filters and screen-reader status messages.
- Live pricing estimator with three packages, additional pages and optional features.
- Reusable quote calculation module with automated unit tests.
- Contact form with native validation and an email draft handoff.
- Visible keyboard focus, skip link, accessible labels, and reduced-motion styles.
- No third-party runtime dependencies, tracking, or server-side data collection.
- Shared URLs automatically remove UTM referral tags and numeric refresh markers while retaining functional query parameters and section anchors.

- Git-backed published content (projects.json) and browser-local CMS demo with create, edit, delete, import, export, and preview.
- Downloadable plain-text estimate; no personal data included.
- Automated accessibility checks using axe-core and an accessibility statement.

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
node --test quote.test.mjs content.test.mjs
```

Tests cover package prices, add-ons, boundary values, invalid selections, and all 504 valid pricing combinations.

Browser regression tests (Python 3.12 and Playwright):

```bash
python3 -m pip install playwright==1.51.0
python3 -m playwright install chromium
npm install --no-save --package-lock=false axe-core@4.10.3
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
| projects.json | Published portfolio content |
| content.mjs | Validation, local draft storage, export |
| editor.html / editor.js | CMS demonstration |
| content.test.mjs | Content model unit tests |
| browser_test.py | Playwright browser regression tests |
| .github/workflows/tests.yml | Continuous integration workflow |

## Content management demo

Open [the content editor](https://barbosawebstudio.github.io/Barbosa-Web-Studio/editor.html). It uses localStorage for browser-local drafts and validates schema, IDs, categories and field lengths. Create or edit projects, preview drafts explicitly, and export projects.json. To publish, a repository maintainer reviews the JSON and commits it to main. No login or server-backed database is implemented; this is intentionally a local demo and not a protected production administration system. Public pages do not read drafts unless preview mode is explicitly requested. Untrusted content is rendered with textContent, not innerHTML.

## Accessibility

See [accessibility statement](accessibility.html) and [manual test plan](docs/accessibility-test-plan.md). Automated axe checks run in Chromium for the homepage, editor and accessibility statement. Automated results do not prove WCAG compliance.

## Deployment

[Live portfolio](https://barbosawebstudio.github.io/Barbosa-Web-Studio/)

In repository Settings > Pages, choose Deploy from a branch, select main and / (root), then save. The static site requires no build step or secrets.

## Selected studio projects

Summit Builders and McAuliffe Contractors (website demos), Powell's Roofing ([website demo](https://barbosawebstudio.github.io/Powells-Roofing/), [source code](https://github.com/barbosawebstudio/Powells-Roofing)), and Road-to-Pro V7.1 ([live beta](https://road-to-pro.onrender.com/), [public source code](https://github.com/barbosawebstudio/Road-to-Pro)): full-stack athlete training platform with email/password and six-digit code authentication, responsive soccer imagery, weekly volume charts, readiness cards and readability-focused typography; 127 automated tests passed in the [V7.1 verification run](https://github.com/barbosawebstudio/Road-to-Pro/actions/runs/49168134772).

The project previews in this new website are illustrative design concepts, not screenshots of the original client work. The CMS accepts optional public HTTPS website URLs. Project cards become clickable when a valid live URL or GitHub repository URL is supplied; development status is explicitly labeled. Unconfirmed live URLs are left blank. Verified live links and shareable client source code can be added later. No client-owned source code is included.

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

## Featured construction demo

[Summit Builders concept](https://barbosawebstudio.github.io/Barbosa-Web-Studio/demos/summit-builders/) — independent reconstruction, not an official company site. See [technical details and image credits](demos/summit-builders/README.md).

## Standalone contracting demo

[McAuliffe Contractors website](https://barbosawebstudio.github.io/McAuliffe-Contractors/) · [Source code and independent tests](https://github.com/barbosawebstudio/McAuliffe-Contractors). Independent portfolio reconstruction, not an official company site.
