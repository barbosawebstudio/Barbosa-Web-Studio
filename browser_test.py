"""Browser regression tests. Run: python3 browser_test.py"""
from pathlib import Path
import os
import json
import unittest
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
URL = "https://studio.test/"
TYPES = {".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg":"image/svg+xml"}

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

    def open_site(self, js=True, width=1280, path=""):
        context = self.browser.new_context(java_script_enabled=js, viewport={"width": width, "height": 900})
        self.addCleanup(context.close)
        page = context.new_page()
        def serve(route):
            path = route.request.url.removeprefix(URL).split("?")[0] or "index.html"
            file = ROOT / path
            if path in ("index.html", "styles.css", "app.js", "quote.mjs", "content.mjs", "projects.json", "editor.html", "editor.js", "accessibility.html", "favicon.svg") and file.is_file():
                route.fulfill(status=200, content_type=TYPES[file.suffix], body=file.read_bytes())
            else:
                route.fulfill(status=404, body="Not found")
        page.route(URL + "**", serve)
        page.goto(URL + path)
        return page

    def test_filters(self):
        page = self.open_site()
        for category, count in (("business", 3), ("community", 1), ("all", 4)):
            button = page.locator('[data-filter="' + category + '"]')
            button.click()
            self.assertEqual(page.locator("[data-category]:visible").count(), count)
            self.assertEqual(button.get_attribute("aria-pressed"), "true")
            self.assertEqual(page.locator("#results").inner_text(), f"Showing {count} project" + ("" if count==1 else "s"))

    def test_clean_shared_url(self):
        page=self.open_site(path="?utm_source=chatgpt.com&utm_medium=referral&v=11")
        self.assertEqual(page.url,URL)
        self.assertTrue(page.locator("#project-grid").is_visible())
        page.goto(URL+"?preview=1&utm_source=chatgpt.com&example=keep#work")
        self.assertEqual(page.url,URL+"?preview=1&example=keep#work")
        self.assertTrue(page.locator("#preview-banner").is_visible())

    def test_published_content_cache_busting(self):
        page=self.open_site()
        with page.expect_request(lambda r: "projects.json?v=20261213-12" in r.url):
            page.reload()
        page.get_by_role("link",name="View Powell's Roofing live website").wait_for()
        self.assertEqual(page.locator(".project-status").all_text_contents(),["In development"])

    def test_curated_portfolio(self):
        for js in (True,False):
            page=self.open_site(js=js)
            self.assertEqual(page.locator("#project-grid h3").all_text_contents(),["Summit Builders","McAuliffe Contractors","Powell's Roofing","Road-to-Pro"])
            self.assertFalse(page.locator('[data-filter="retail"]').is_visible())
            road=page.locator(".project").filter(has=page.get_by_role("heading",name="Road-to-Pro"))
            self.assertTrue(road.get_by_text("In development",exact=True).is_visible())
            self.assertEqual(road.get_by_role("link",name="View Road-to-Pro source code").get_attribute("href"),"https://github.com/barbosawebstudio/Road-to-Pro")
            roof=page.locator(".project").filter(has=page.get_by_role("heading",name="Powell's Roofing"))
            self.assertEqual(roof.get_by_role("link").get_attribute("href"),"https://barbosawebstudio.github.io/Powells-Roofing/")
            self.assertEqual(roof.locator(".project-status").count(),0)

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
        self.assertEqual(page.locator("[data-category]:visible").count(), 4)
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

    def test_download_estimate(self):
        page = self.open_site()
        page.locator('[value="business"]').check()
        page.locator("#pages").fill("2")
        with page.expect_download() as info:
            page.locator("#download-quote").click()
        download = info.value
        self.assertEqual(download.suggested_filename, "barbosa-web-studio-estimate.txt")
        body = Path(download.path()).read_text()
        self.assertIn("$1,199", body)
        self.assertIn("$79/mo", body)

    def test_keyboard_skip_link(self):
        page = self.open_site()
        page.keyboard.press("Tab")
        self.assertTrue(page.locator(".skip").evaluate("(e) => e === document.activeElement"))
        page.keyboard.press("Enter")
        self.assertTrue(page.locator("#main").evaluate("(e) => e === document.activeElement"))

    def test_editor_crud_preview_and_export(self):
        page = self.open_site(path="editor.html")
        page.locator("#new-project").click()
        for key, value in (("title","Interview demo"),("sector","Software"),("description","Example project"),("brand","DEMO"),("headline","Build better.")):
            page.locator("#project-"+key).fill(value)
        page.locator("#project-liveUrl").fill("https://example.com/demo")
        page.locator("#editor-form button[type=submit]").click()
        self.assertIn("saved", page.locator("#editor-status").inner_text())
        page.reload()
        item = page.get_by_role("button", name="Interview demo Software / business")
        item.click()
        page.locator("#project-title").fill("Updated interview demo")
        page.locator("#editor-form button[type=submit]").click()
        with page.expect_download() as info:
            page.locator("#export-projects").click()
        exported = json.loads(Path(info.value.path()).read_text())
        self.assertEqual(len(exported["projects"]),5)
        self.assertEqual(exported["projects"][-1]["title"],"Updated interview demo")
        page.locator("#preview-link").click()
        page.get_by_role("heading", name="Updated interview demo").wait_for()
        self.assertTrue(page.locator("#preview-banner").is_visible())
        link=page.get_by_role("link",name="View Updated interview demo live website")
        self.assertEqual(link.get_attribute("href"),"https://example.com/demo")
        page.goto(URL)
        page.locator("#project-grid [data-category]").first.wait_for()
        self.assertEqual(page.get_by_role("heading", name="Updated interview demo").count(),0)
        page.goto(URL+"editor.html")
        page.get_by_role("button",name="Updated interview demo Software / business").click()
        page.once("dialog",lambda dialog:dialog.accept())
        page.locator("#delete-project").click()
        self.assertEqual(page.get_by_role("button",name="Updated interview demo Software / business").count(),0)

    def test_editor_import_and_literal_markup(self):
        page = self.open_site(path="editor.html")
        control=page.locator("#import-projects")
        control.set_input_files({"name":"bad.json","mimeType":"application/json","buffer":b'{"version":2,"projects":[]}'})
        page.wait_for_function("document.querySelector('#editor-status').textContent.includes('Import rejected')")
        data=json.loads((ROOT/"projects.json").read_text())
        data["projects"][0]["title"]="<img src=x onerror=alert(1)>"
        control.set_input_files({"name":"projects.json","mimeType":"application/json","buffer":json.dumps(data).encode()})
        page.wait_for_function("document.querySelector('#editor-status').textContent.includes('Imported')")
        page.locator("#preview-link").click()
        page.get_by_role("heading",name="<img src=x onerror=alert(1)>").wait_for()
        self.assertEqual(page.locator("#project-grid img").count(),0)

    def test_editor_reset(self):
        page=self.open_site(path="editor.html")
        page.locator("#import-projects").set_input_files({"name":"empty.json","mimeType":"application/json","buffer":b'{"version":1,"projects":[]}'})
        page.wait_for_function("document.querySelector('#project-total').textContent === '(0)'")
        page.once("dialog",lambda dialog:dialog.accept())
        page.locator("#reset-draft").click()
        self.assertEqual(page.locator("#editor-item").count(),0)
        self.assertEqual(page.locator(".editor-item").count(),4)

    def test_automated_accessibility(self):
        axe=ROOT/"node_modules"/"axe-core"/"axe.min.js"
        self.assertTrue(axe.is_file(),"Install axe-core before running browser tests")
        for path in ("","editor.html","accessibility.html"):
            page=self.open_site(path=path)
            if path=="editor.html":
                page.locator("#new-project").wait_for()
                page.wait_for_function("!document.querySelector('#new-project').disabled")
            page.add_script_tag(path=str(axe))
            violations=page.evaluate("""async () => (await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)}))""")
            self.assertEqual(violations,[],f"{path or 'homepage'}: {violations}")

if __name__ == "__main__":
    unittest.main(verbosity=2)
