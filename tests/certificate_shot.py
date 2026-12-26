from pathlib import Path
from playwright.sync_api import sync_playwright
from _paths import URL
SHOTS=Path(__file__).resolve().parents[1]/"shots"
H="window.__hearth"
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    page=browser.new_context(viewport={"width":1600,"height":1000}, device_scale_factor=1).new_page()
    logs=[]; page.on("pageerror", lambda e: logs.append(str(e)))
    page.goto(URL); page.evaluate("localStorage.clear()"); page.reload(); page.locator("#beginBtn").click(); page.wait_for_timeout(300)
    page.evaluate(f"""(()=>{{const H={H},s=H.G.state; s.story={{tavi:3,bramble:3,marigold:3,pim:3}}; s.warmth=16; s.certificateSeen=false; s.totals={{coinsEarned:709,wishServed:21,delighted:21,browseServed:10,regularBeats:12,daysClosed:2,purrs:3}};}})()""")
    page.locator('.tab[data-tab="journal"]').click(); page.wait_for_timeout(350)
    page.locator('#panel-journal').evaluate("el=>el.scrollTop=el.scrollHeight")
    page.wait_for_timeout(250)
    btn=page.locator('[data-action="show-certificate"]'); print("review button", btn.count()); btn.click(); page.wait_for_timeout(700)
    page.screenshot(path=str(SHOTS/"37_certificate.png"))
    txt=page.locator('.certificate-modal').inner_text(); print(txt[:400].replace("\n"," | "))
    assert "Neighbourhood Favourite" in txt and "granted to Hearth & Hollow" in txt
    page.locator('[data-action="cert-close"]').click(); page.wait_for_timeout(350)
    assert page.evaluate(f"{H}.state.certificateSeen") is True
    # The journal now shows the full celebration card and review button.
    assert "Granted with a full heart" in page.locator('#panel-journal').inner_text()
    print("logs", logs)
    browser.close()
