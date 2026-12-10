"""Browser regression tests. Run: python3 browser_test.py"""
from pathlib import Path
import os
import unittest
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
URL = "https://studio.test/"
TYPES = {".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css"}

class StudioTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.p = sync_playwright().start()
        args = {"headless": True}
        if os.environ.get("CHROMIUM_PATH"):
            args["executable_path"] = os.environ["CHROMIUM_PATH"]
        cls.browser = cls.p.chromium.launch(**args)

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.p.stop()

    def open_site(self, js=True, width=1280):
        context = self.browser.new_context(java_script_enabled=js, viewport={"width": width, "height": 900})
        self.addCleanup(context.close)
        page = context.new_page()
        def serve(route):
            path = route.request.url.removeprefix(URL).split("?")[0] or "index.html"
            file = ROOT / path
            if path in ("index.html", "styles.css", "app.js", "quote.mjs") and file.is_file():
                route.fulfill(status=200, content_type=TYPES[file.suffix], body=file.read_bytes())
            else:
                route.fulfill(status=404, body="Not found")
        page.route(URL + "**", serve)
        page.goto(URL)
        return page

    def test_filters(self):
        page = self.open_site()
        for category, count in (("business", 3), ("retail", 2), ("community", 2), ("all", 7)):
            button = page.locator('[data-filter="' + category + '"]')
            button.click()
            self.assertEqual(page.locator("[data-category]:visible").count(), count)
            self.assertEqual(button.get_attribute("aria-pressed"), "true")
            self.assertEqual(page.locator("#results").inner_text(), f"Showing {count} projects")

    def test_pricing_and_invalid_values(self):
        page = self.open_site()
        page.locator('[value="premium"]').check()
        page.locator("#pages").fill("3")
        for name in ("ordering", "commerce", "logo"):
            page.locator('[name="' + name + '"]').check()
        self.assertEqual(page.locator("#upfront").inner_text(), "$3,199")
        self.assertEqual(page.locator("#monthly").inner_text(), "$99/mo")
        for invalid in ("-1", "21", "1.5", ""):
            page.locator("#pages").fill(invalid)
            self.assertTrue(page.locator("#use-quote").is_disabled())
        page.locator("#pages").fill("0")
        self.assertTrue(page.locator("#use-quote").is_enabled())

    def test_repeat_quote_and_preserve_notes(self):
        page = self.open_site()
        button = page.locator("#use-quote")
        message = page.locator("#message")
        button.click()
        first = message.input_value()
        button.click()
        self.assertEqual(message.input_value(), first)
        message.fill("My website needs a redesign.\n\n" + first + "\n\nPlease contact me.")
        page.locator('[value="business"]').check()
        button.click()
        result = message.input_value()
        self.assertEqual(result.count("--- Estimate ---"), 1)
        self.assertIn("$999", result)
        self.assertNotIn("$499", result)
        self.assertIn("My website needs a redesign.", result)
        self.assertIn("Please contact me.", result)

    def test_contact_privacy_and_validation(self):
        page = self.open_site()
        self.assertTrue(page.locator("#name").is_enabled())
        page.locator("#name").fill("Test user")
        page.locator("#email").fill("not-an-email")
        page.locator("#message").fill("Test inquiry")
        self.assertFalse(page.locator("#contact-form").evaluate("(form) => form.checkValidity()"))
        page.locator("#email").fill("test@example.com")
        self.assertTrue(page.locator("#contact-form").evaluate("(form) => form.checkValidity()"))
        self.assertEqual(page.locator("#contact-form").evaluate("(form) => [...new FormData(form).entries()]"), [])
        self.assertEqual(page.locator("#contact-form").get_attribute("method"), "post")

    def test_no_javascript_fallback(self):
        page = self.open_site(js=False)
        for selector in ("#name", "#email", "#message", "#contact-form button", "#use-quote"):
            self.assertTrue(page.locator(selector).is_disabled())
        self.assertEqual(page.locator("[data-category]:visible").count(), 7)
        self.assertEqual(page.locator('a[href="mailto:barbosawebstudio@gmail.com"]').count(), 1)

    def test_responsive_layout_and_links(self):
        for width in (320, 390, 768, 1280):
            page = self.open_site(width=width)
            self.assertTrue(page.evaluate("document.documentElement.scrollWidth <= innerWidth"), f"Horizontal overflow at {width}px")
            self.assertTrue(page.evaluate("Array.from(document.querySelectorAll('a[href^=\"#\"]')).every(a => document.getElementById(a.hash.slice(1)))"))
            page.locator('a[href="#estimate"]').first.click()
            self.assertEqual(page.locator("#upfront").inner_text(), "$499")

    def test_long_inquiry_preserved(self):
        page = self.open_site()
        message = page.locator("#message")
        original = "x" * 1950
        message.fill(original)
        page.locator("#use-quote").click()
        self.assertEqual(message.input_value(), original)
        self.assertIn("too long", page.locator("#contact-status").inner_text())

if __name__ == "__main__":
    unittest.main(verbosity=2)
