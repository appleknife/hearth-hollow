from pathlib import Path
from playwright.sync_api import sync_playwright
import json

from _paths import URL
SHOTS = Path(__file__).resolve().parents[1] / "shots"
SHOTS.mkdir(exist_ok=True)

def snap(page):
    return page.evaluate("window.__hearth.snapshot()")

def brief(s):
    return {k: s[k] for k in ["day","coins","warmth","story","todayRegulars","upgrades","dayStats"]}

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    ctx = browser.new_context(viewport={"width": 1600, "height": 1000}, device_scale_factor=1)
    page = ctx.new_page()
    problems = []
    page.on("pageerror", lambda e: problems.append(f"PAGEERROR: {e}"))
    page.on("console", lambda m: problems.append(f"CONSOLE {m.type}: {m.text}") if m.type in ("error", "warning") else None)
    page.goto(URL)
    page.evaluate("localStorage.clear()")
    page.reload()
    page.locator("#beginBtn").click()
    # Wait for Tavi at the counter.
    page.wait_for_selector('#dock .btn-plus[data-action="offer-plus"]', timeout=12000)
    assert page.locator('#dock .who-name').inner_text() == "Tavi"
    page.screenshot(path=str(SHOTS / "10_tavi_ready.png"))
    page.locator('#dock .btn-plus[data-action="offer-plus"][data-id="lucky_button"]').click()
    page.wait_for_selector('.story-card', timeout=4000)
    s = snap(page)
    print("after plus one:", brief(s))
    assert s["coins"] == 44, s["coins"]
    assert s["warmth"] == 2  # one for the Plus One, one for a regular's story page
    assert s["story"]["tavi"] == 1
    assert s["stock"]["stitched_charm"] == 1 and s["stock"]["lucky_button"] == 1
    assert s["dayStats"]["earned"] == 20 and s["dayStats"]["delighted"] == 1
    page.screenshot(path=str(SHOTS / "11_story_page.png"))
    page.locator('[data-action="story-close"]').click()
    page.wait_for_timeout(600)
    page.screenshot(path=str(SHOTS / "12_after_story.png"))
    assert page.locator('.story-card').count() == 0
    # A trophy for later: journal records the chapter.
    page.locator('.tab[data-tab="journal"]').click()
    page.wait_for_timeout(350)
    assert "A Stitch of Courage" in page.locator('#panel-journal').inner_text()
    page.screenshot(path=str(SHOTS / "13_journal_first_page.png"))
    page.locator('.tab[data-tab="dreams"]').click()
    page.wait_for_timeout(350)
    page.screenshot(path=str(SHOTS / "14_dreams_before_buy.png"))
    page.locator('.tab[data-tab="goods"]').click()
    page.wait_for_timeout(300)
    # The second visitor browses; wait until she reaches the till, then press Space.
    page.wait_for_function("window.__hearth.G.actors.some(a => a.kind==='browse' && a.state==='atRegister')", timeout=16000)
    page.wait_for_timeout(350)
    page.screenshot(path=str(SHOTS / "15_browse_till.png"))
    before = snap(page)
    print("before space:", brief(before))
    page.keyboard.press("Space")
    page.wait_for_function("window.__hearth.state.dayStats.browse >= 1", timeout=3000)
    after = snap(page)
    print("browse sale coins", before["coins"], "->", after["coins"], "browse", before["dayStats"]["browse"], "->", after["dayStats"]["browse"])
    assert after["coins"] > before["coins"] and after["dayStats"]["browse"] == 1
    page.wait_for_timeout(220)
    page.screenshot(path=str(SHOTS / "16_browse_paid.png"))
    # Bramble is the third event and should now be arriving or waiting.
    page.wait_for_function("window.__hearth.G.wishes.length && window.__hearth.G.wishes[0].name === 'Bramble' && window.__hearth.G.wishes[0].state === 'atCounter'", timeout=12000)
    page.wait_for_timeout(300)
    page.screenshot(path=str(SHOTS / "17_bramble_ready.png"))
    print("bramble plus chips", page.locator('#dock [data-action="offer-plus"]').count())
    # Wait until the warm extra (Spiced Tea) is in stock and shown.
    page.locator('#dock [data-action="offer-plus"][data-id="spiced_tea"]').click()
    page.wait_for_selector('.story-card', timeout=4000)
    s = snap(page)
    print("after bramble:", brief(s))
    assert s["story"]["bramble"] == 1 and s["dayStats"]["delighted"] == 2
    page.screenshot(path=str(SHOTS / "18_bramble_story.png"))
    page.locator('[data-action="story-close"]').click()
    page.wait_for_timeout(700)
    page.screenshot(path=str(SHOTS / "19_more_progress.png"))
    print("problems:", problems)
    page.evaluate("localStorage.getItem('hearth-hollow-save-v1')")
    print("saved:", json.loads(page.evaluate("localStorage.getItem('hearth-hollow-save-v1')"))["story"])
    browser.close()
