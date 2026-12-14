"""Exercise the recruiter-facing artifact path, including actual PDF responses."""
import json
import os
from pathlib import Path
import fitz
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get("VERIFY_BASE", "http://127.0.0.1:4173").rstrip("/")
OUT = Path(os.environ.get("VERIFY_OUT", str(Path(__file__).resolve().parents[2] / "artifacts/site")))
OUT.mkdir(parents=True, exist_ok=True)
report = {"base": BASE, "headers": [], "artifacts": [], "case_links": [], "errors": []}

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={"width": 1440, "height": 1000})
    page.on("pageerror", lambda error: report["errors"].append(str(error)))
    for width in [1440, 1100, 1024, 900, 768, 760, 701, 700, 390, 320]:
        page.set_viewport_size({"width": width, "height": 900})
        page.goto(BASE + "/", wait_until="networkidle")
        resume = page.locator(".a-header-resume")
        expect(resume).to_be_visible()
        box = resume.bounding_box()
        assert box["height"] >= 44
        assert box["x"] >= 0 and box["x"] + box["width"] <= width
        header_fits = page.locator(".a-header-inner").evaluate("el => { const items=[el.querySelector('.a-brand'),el.querySelector('nav'),...el.querySelectorAll('.a-header-tools > *')]; const boxes=items.filter(n=>n.getClientRects().length&&getComputedStyle(n).position!='absolute').map(n=>n.getBoundingClientRect()); return boxes.every((b,i)=>b.left>=0&&b.right<=innerWidth&&(!i||b.left>=boxes[i-1].right)); }")
        assert header_fits, f"Header controls overlap at {width}"
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
        resume.focus()
        expect(resume).to_be_focused()
        report["headers"].append({"width": width, "resume_visible": True, "touch_target_height": box["height"], "controls_fit": header_fits})
        if width in [1440, 390, 320]:
            page.screenshot(path=str(OUT / f"home-{width}.png"))
    page.set_viewport_size({"width": 1440, "height": 1000})
    for route in ["/", "/about/", "/research/customization/"]:
        page.goto(BASE + route, wait_until="networkidle")
        for link in page.locator('a[href$=".pdf"]').all():
            href = link.get_attribute("href")
            response = page.request.get(BASE + href if href.startswith("/") else href)
            assert response.ok, href
            assert "application/pdf" in response.headers.get("content-type", ""), href
            body = response.body()
            assert body.startswith(b"%PDF"), href
            doc = fitz.open(stream=body, filetype="pdf")
            assert len(doc) >= 1 and all(p.get_text().strip() for p in doc)
            report["artifacts"].append({"route": route, "href": href, "pages": len(doc), "bytes": len(body)})
    for route, repo in [("customization", "personalized-model-portfolios"), ("pure-news", "pure-news-intelligence-demo")]:
        page.goto(BASE + f"/research/{route}/", wait_until="networkidle")
        code = page.locator(".a-case-tools").get_by_role("link", name="Code & methods", exact=True)
        expect(code).to_be_visible()
        assert code.get_attribute("href") == f"https://github.com/JoshGutierrez56/{repo}"
        assert code.get_attribute("target") == "_blank"
        assert page.locator(".a-case-tools a a").count() == 0
        report["case_links"].append({"case": route, "code": code.get_attribute("href")})
        if route == "customization":
            page.screenshot(path=str(OUT / "customization-1440.png"))
    page.goto(BASE + "/methods/", wait_until="networkidle")
    followup = page.locator(".a-upstream-followup")
    expect(followup.get_by_role("link")).to_have_count(2)
    expect(followup).to_contain_text("acceptance are pending")
    for width in [1440, 390]:
        page.set_viewport_size({"width": width, "height": 1000})
        followup.scroll_into_view_if_needed()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        followup.screenshot(path=str(OUT / f"upstream-{width}.png"))
    assert not report["errors"], report["errors"]
    browser.close()

(OUT / "evidence-access.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
print(json.dumps({"header_widths": len(report["headers"]), "pdf_checks": len(report["artifacts"]), "paired_case_links": len(report["case_links"]), "errors": report["errors"]}, indent=2))
