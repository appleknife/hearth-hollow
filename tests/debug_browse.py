from pathlib import Path
from playwright.sync_api import sync_playwright
import json
from _paths import URL
SHOTS = Path(__file__).resolve().parents[1] / "shots"
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_context(viewport={"width":1600,"height":1000}).new_page()
    page.on("pageerror", lambda e: print("PAGEERROR", e))
    page.goto(URL); page.evaluate("localStorage.clear()"); page.reload(); page.locator("#beginBtn").click()
    page.wait_for_selector('#dock .btn-plus[data-action="offer-plus"]', timeout=12000)
    page.locator('#dock .btn-plus[data-action="offer-plus"][data-id="lucky_button"]').click()
    page.wait_for_selector('.story-card'); page.locator('[data-action="story-close"]').click(); page.wait_for_timeout(700)
    def dump(tag):
        d = page.evaluate("""() => { const G = window.__hearth.G; return ({t:G.spawnTimer, ev:G.eventIndex, evs:G.events, wishes:G.wishes.map(a=>[a.name,a.state,a.x,a.y]), actors:G.actors.map(a=>[a.kind,a.name,a.state,a.x.toFixed(0),a.y.toFixed(0),a.heldItem,a.regSlot,a.path.length,a.timer]), dock:document.getElementById('dock').innerText.slice(0,80)}); }""")
        print(tag, json.dumps(d))
    dump("after story")
    if page.locator('[data-action="invite"]:not([disabled])').count():
        print("clicking invite"); page.locator('[data-action="invite"]').click()
    for i in range(10):
        page.wait_for_timeout(1500)
        dump(f"t+{(i+1)*1.5:.1f}")
    page.screenshot(path=str(SHOTS / "debug_browse.png"))
    browser.close()
