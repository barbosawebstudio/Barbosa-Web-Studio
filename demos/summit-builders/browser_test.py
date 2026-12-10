from pathlib import Path
import unittest
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent
URL="https://summit.test/"
class SummitTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.p=sync_playwright().start()
        cls.browser=cls.p.chromium.launch()
    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.p.stop()
    def site(self, width=1280, js=True):
        context=self.browser.new_context(viewport={"width":width,"height":900},java_script_enabled=js)
        self.addCleanup(context.close)
        page=context.new_page()
        # Third-party image availability is not asserted by these offline tests.
        page.route("https://images.unsplash.com/**", lambda r:r.fulfill(status=200,content_type="image/svg+xml",body='<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="650"/>'))
        def serve(route):
            file=ROOT/(route.request.url.removeprefix(URL).split("?")[0] or "index.html")
            if file.name not in ("index.html","style.css","app.mjs","model.mjs","mark.svg") or not file.is_file():
                route.fulfill(status=404,body="Not found");return
            route.fulfill(status=200,content_type={".html":"text/html",".css":"text/css",".mjs":"text/javascript",".svg":"image/svg+xml"}[file.suffix],body=file.read_bytes())
        page.route(URL+"**",serve)
        page.goto(URL)
        return page
    def test_gallery_and_dialog(self):
        p=self.site()
        p.locator('[data-filter="renovation"]').click()
        self.assertEqual(p.locator('[data-category]:visible').count(),2)
        p.locator('.photo-open:visible').first.click()
        self.assertTrue(p.locator('dialog').is_visible())
        p.keyboard.press('Escape')
        self.assertFalse(p.locator('dialog').is_visible())
        self.assertTrue(p.locator('.photo-open:visible').first.evaluate('(e)=>e===document.activeElement'))
    def test_estimate_download_and_invalid(self):
        p=self.site()
        self.assertIn('$155,250',p.locator('#range').inner_text())
        p.locator('#area').fill('49')
        self.assertTrue(p.locator('#download').is_disabled())
        p.locator('#area').fill('500')
        with p.expect_download() as d:
            p.locator('#download').click()
        self.assertIn('$77,625',Path(d.value.path()).read_text())
    def test_transfer_and_consultation(self):
        p=self.site()
        p.locator('#details').fill('Kitchen redesign')
        p.locator('#transfer').click()
        p.locator('#transfer').click()
        value=p.locator('#details').input_value()
        self.assertEqual(value.count('--- Budget scenario ---'),1)
        self.assertIn('Kitchen redesign',value)
        with p.expect_download() as d:
            p.locator('#contact-form button').click()
        self.assertIn('not sent',Path(d.value.path()).read_text())
    def test_no_js_and_responsive(self):
        p=self.site(js=False)
        self.assertTrue(p.locator('#download').is_disabled())
        self.assertEqual(p.locator('[data-category]:visible').count(),3)
        for width in (320,390,768,1280):
            p=self.site(width)
            self.assertTrue(p.evaluate('document.documentElement.scrollWidth<=innerWidth'),str(width))
    def test_accessibility(self):
        p=self.site()
        p.keyboard.press('Tab');p.keyboard.press('Enter')
        self.assertTrue(p.locator('#main').evaluate('(e)=>e===document.activeElement'))
        p.add_script_tag(path=str(ROOT.parent.parent/'node_modules'/'axe-core'/'axe.min.js'))
        violations=p.evaluate("""async()=> (await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))""")
        self.assertEqual(violations,[])
if __name__=="__main__": unittest.main(verbosity=2)
