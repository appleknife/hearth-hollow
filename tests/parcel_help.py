from pathlib import Path
from playwright.sync_api import sync_playwright
from _paths import URL
SHOTS=Path(__file__).resolve().parents[1]/"shots"
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    page=browser.new_context(viewport={"width":1600,"height":1000}, device_scale_factor=1).new_page()
    logs=[]; page.on("pageerror",lambda e: logs.append(str(e)))
    page.goto(URL); page.evaluate("localStorage.clear()"); page.reload(); page.locator("#beginBtn").click(); page.wait_for_timeout(300)
    # Help screen.
    page.locator("#helpBtn").click(); page.wait_for_selector('.help-card'); page.wait_for_timeout(400)
    page.screenshot(path=str(SHOTS/"42_help.png"))
    assert "Read the wish" in page.locator('.help-card').inner_text()
    page.keyboard.press("Escape"); page.wait_for_timeout(250); assert page.locator('.help-card').count()==0
    # Today's parcel: unopened letter.
    page.locator('.tab[data-tab="goods"]').click(); page.wait_for_timeout(200)
    assert page.locator('#panel-goods .tab-panel').count() >= 0
    page.locator('[data-action="open-parcel"]').click(); page.wait_for_selector('.parcel-card'); page.wait_for_timeout(420)
    page.screenshot(path=str(SHOTS/"43_parcel_unopened.png"))
    before=page.evaluate("window.__hearth.snapshot()")
    page.locator('[data-action="untie-parcel"]').click(); page.wait_for_timeout(400)
    page.screenshot(path=str(SHOTS/"44_parcel_revealed.png"))
    after=page.evaluate("window.__hearth.snapshot()")
    print("curios", before["curios"], "->", after["curios"], "parcel", after["parcelOpened"], "coins", before["coins"], "->", after["coins"], "pages", before["dayStats"]["pages"], "->", after["dayStats"]["pages"])
    assert after["parcelOpened"] and sum(after["curios"].values())==1
    assert sum(after["stock"].values()) == sum(before["stock"].values()) + 1 or after["coins"]>before["coins"]  # sample ware increased by one
    assert sum(after["stock"].values()) == sum(before["stock"].values()) + 1
    txt=page.locator('.parcel-card').inner_text(); assert "curio" in txt.lower() and "tucked" in txt.lower()
    page.locator('[data-action="parcel-close"]').click(); page.wait_for_timeout(350)
    assert page.locator('.parcel-card').count()==0
    # Opened status in Goods.
    goods_text=page.locator('#panel-goods').inner_text()
    assert "opened" in goods_text.lower() and "opened today" in goods_text.lower(), goods_text[:500]
    # It should not reopen the same day.
    page.locator('[data-action="open-parcel"]').click(); page.wait_for_timeout(250)
    assert page.locator('.parcel-card').count()==0
    # Journal records the curio.
    page.locator('.tab[data-tab="journal"]').click(); page.wait_for_timeout(250)
    page.locator('#panel-journal').evaluate("el=>el.scrollTop=el.scrollHeight")
    page.wait_for_timeout(200)
    page.screenshot(path=str(SHOTS/"45_journal_curio.png"))
    # Next day resets parcel; check duplicate conversion with deterministic draws by calling engine repeatedly across days.
    if hasattr(page, "noop"): pass
    page.evaluate("window.__hearth.nextDay()")  # from morning idle, just advances for test
    page.wait_for_timeout(300)
    page.locator('.tab[data-tab="goods"]').click(); page.wait_for_timeout(250)
    assert "open it" in page.locator('#panel-goods').inner_text().lower()
    # Directly reveal parcels across several days and assert duplicates trade for 3 coins.
    found_dupe=False
    for i in range(14):
        r=page.evaluate("""(() => { const H=window.__hearth; const s=H.G.state; if(s.parcelOpened) H.nextDay(); const before=s.coins; let res=null; try { res=H.revealParcel(); } catch(e) { return {err:String(e)}; } return res ? {name:res.curio.name, had:res.had, dupeCoins:res.dupeCoins, before, after:H.G.state.coins} : {none:true}; })()""")
        if r.get("had"):
            found_dupe=True
            print("dupe:", r)
            assert r["dupeCoins"]==3 and r["after"]-r["before"]==3, r
        page.evaluate("window.__hearth.nextDay()")
        page.wait_for_timeout(30)
    print("found duplicate", found_dupe)
    assert found_dupe
    s=page.evaluate("window.__hearth.snapshot()"); print("curios total", sum(s["curios"].values()), "unique", len(s["curios"]), "day", s["day"], "logs", logs)
    browser.close()
