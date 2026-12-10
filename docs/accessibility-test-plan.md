# Accessibility and interview QA plan

Scope: home, estimator, portfolio filters, contact form, local content editor, accessibility statement. Target WCAG 2.2 AA; no formal conformance claim.

| Manual check | Procedure | Status |
| --- | --- | --- |
| Keyboard / focus | Tab and Shift+Tab through all controls; verify skip link, visible focus, logical order and no trap. | Pending manual review |
| Screen reader | Use VoiceOver on macOS or NVDA on Windows; check headings, links, forms, filter counts and estimate announcements. | Pending |
| Reflow | Check 320 CSS px, zoom to 200% and 400%, and verify no loss of content or interaction. | Automated viewport checks; manual zoom pending |
| Reduced motion | Enable OS preference; verify smooth scrolling is disabled. | Pending manual review |
| Error feedback | Try invalid page counts, empty required inputs, invalid email and malformed JSON imports. | Automated coverage; manual review pending |
| Contact | Open an inquiry in a configured email client; verify recipient and body without sending. | Pending |
| Cross-browser | Repeat core flows on Safari, Firefox, Chrome and a real mobile device. | Pending |
| Accessibility rules | Run axe-core in CI and inspect any violations or incomplete checks. | See Actions results |
| Performance | Run Lighthouse on mobile and desktop in a clean Chrome profile; save report with date and revision. | Previous user-supplied 100/100 scores; retest current revision |

## Interview demonstration

1. Explain the separation of presentation, pricing logic, and validated content.
2. Filter the portfolio and use keyboard navigation.
3. Build and download a quote.
4. Create a local project draft, preview it, export JSON, and explain the Git review/publish process.
5. Show regression tests, Actions history, and the limitations of automated accessibility audits.
6. Describe the contact form privacy protections and explain how a future authenticated backend could extend the demo.

This is AI-assisted software. Review the actual source and be clear about your contribution, tests you personally ran, and remaining limitations.
