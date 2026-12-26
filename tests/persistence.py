from pathlib import Path
from playwright.sync_api import sync_playwright
import json
from _paths import URL
SHOTS=Path(__file__).resolve().parents[1]/"shots"

with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    ctx=browser.new_context(viewport={"width":1600,"height":1000}, device_scale_factor=1)
    page=ctx.new_page()
    logs=[]; page.on("pageerror", lambda e: logs.append(str(e)))
    page.goto(URL); page.evaluate("localStorage.clear()"); page.reload(); page.locator("#beginBtn").click()
    page.wait_for_selector('#dock [data-action="offer-base"]', timeout=12000)
    page.locator('#dock [data-action="offer-plus"][data-id="lucky_button"]').click()
    page.wait_for_selector('.story-card'); page.wait_for_timeout(380)
    page.locator('[data-action="story-close"]').click(); page.wait_for_timeout(500)
    s1=page.evaluate("window.__hearth.snapshot()"); print("saved state after sale", s1["coins"], s1["warmth"], s1["story"], s1["stock"]["stitched_charm"])
    page.locator("#closeBtn").click(); page.wait_for_selector('.receipt-card'); page.wait_for_timeout(500)
    page.locator('[data-action="next-day"]').click(); page.wait_for_timeout(800)
    s2=page.evaluate("window.__hearth.snapshot()"); print("day2", s2["day"], s2["coins"], s2["warmth"], s2["todayRegulars"], s2["parcelOpened"], s2["dayStats"]["startCoins"])
    assert s2["day"]==2 and s2["coins"]==s1["coins"] and s2["story"]["tavi"]==1 and s2["todayRegulars"]==[]
    # Reload: title must offer Continue and remember the shop.
    page.reload(); page.wait_for_timeout(700)
    page.screenshot(path=str(SHOTS/"40_title_saved.png"))
    print("title buttons saved:", page.locator("#beginBtn").inner_text(), "|", page.locator("#continueBtn").inner_text(), "| visible", page.locator("#continueBtn").is_visible(), "| foot", page.locator("#titleFoot").inner_text())
    assert page.locator("#continueBtn").is_visible()
    page.locator("#continueBtn").click(); page.wait_for_timeout(1100)
    s3=page.evaluate("window.__hearth.snapshot()")
    print("continued", page.locator("#dayLabel").inner_text(), s3["coins"], s3["warmth"], s3["story"], "parcelOpened", s3["parcelOpened"], "upgrades", list(s3["upgrades"].keys()))
    assert s3["day"]==2 and s3["coins"]==s1["coins"] and s3["warmth"]==s1["warmth"]
    page.screenshot(path=str(SHOTS/"41_continued_day2.png"))
    # Open goods to verify market count persisted.
    page.locator('.tab[data-tab="goods"]').click(); page.wait_for_timeout(250)
    assert "×1" in page.locator('#panel-goods').inner_text()
    # Reload and test two-step "Begin a new shop" reset confirmation.
    page.reload(); page.wait_for_timeout(500)
    page.locator("#beginBtn").click(); page.wait_for_timeout(160)
    assert not page.locator("#titleScreen").evaluate("el=>el.classList.contains('hide')")
    print("reset armed label", page.locator("#beginBtn").inner_text(), "| foot", page.locator("#titleFoot").inner_text())
    assert page.locator("#beginBtn").inner_text().startswith("Begin anew")
    page.locator("#beginBtn").click(); page.wait_for_timeout(1300)
    s4=page.evaluate("window.__hearth.snapshot()"); print("fresh", s4["day"], s4["coins"], s4["warmth"], s4["story"], list(s4["upgrades"].keys()))
    assert s4["day"]==1 and s4["coins"]==24 and s4["story"]["tavi"]==0
    # Autosave persists the fresh start too.
    saved=json.loads(page.evaluate("localStorage.getItem('hearth-hollow-save-v1')")); assert saved["day"]==1 and saved["coins"]==24
    print("logs", logs)
    browser.close()
