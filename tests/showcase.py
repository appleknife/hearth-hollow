from pathlib import Path
from playwright.sync_api import sync_playwright
import json

from _paths import URL
SHOTS = Path(__file__).resolve().parents[1] / "shots"

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_context(viewport={"width":1600,"height":1000}, device_scale_factor=1).new_page()
    problems = []
    page.on("pageerror", lambda e: problems.append(str(e)))
    page.goto(URL); page.evaluate("localStorage.clear()"); page.reload(); page.locator("#beginBtn").click()
    page.wait_for_timeout(250)
    # Set a comfortable testing budget, then purchase every little dream through the real buttons.
    page.evaluate("window.__hearth.G.state.coins = 9999")
    page.locator('.tab[data-tab="dreams"]').click()
    page.wait_for_timeout(300)
    order = ["lantern","rug","tea","cat","prism","self_refill","wren","ribbon","apothecary","teller_placeholder"]
    ids = ["apothecary","storyteller","wandering","toymaker","lantern","rug","tea","cat","prism","self_refill","wren","ribbon"]
    for uid in ids:
        btn = page.locator(f'[data-action="buy-upgrade"][data-id="{uid}"]')
        btn.scroll_into_view_if_needed()
        btn.click()
        page.wait_for_timeout(160)
    s = page.evaluate("window.__hearth.snapshot()")
    print("owned", list(s["upgrades"].keys()))
    assert len(s["upgrades"]) == 12
    page.wait_for_timeout(1400)
    page.screenshot(path=str(SHOTS / "20_every_dream.png"))
    # Let the purchase toast settle so the final room portrait is clean.
    page.wait_for_timeout(3600)
    page.screenshot(path=str(SHOTS / "21_every_dream_after.png"))
    # Journal, lower sections.
    page.locator('.tab[data-tab="journal"]').click()
    page.wait_for_timeout(300)
    page.screenshot(path=str(SHOTS / "22_journal_top.png"))
    page.locator('#panel-journal').evaluate("el => el.scrollTop = 440")
    page.wait_for_timeout(150)
    page.screenshot(path=str(SHOTS / "23_journal_wares.png"))
    page.locator('#panel-journal').evaluate("el => el.scrollTop = el.scrollHeight")
    page.wait_for_timeout(150)
    page.screenshot(path=str(SHOTS / "24_journal_bottom.png"))
    page.locator('.tab[data-tab="dreams"]').click()
    page.wait_for_timeout(250)
    page.locator('#panel-dreams').evaluate("el => el.scrollTop = 830")
    page.wait_for_timeout(120)
    page.screenshot(path=str(SHOTS / "25_dreams_owned.png"))
    print("problems:", problems)
    browser.close()
