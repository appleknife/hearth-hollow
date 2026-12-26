from pathlib import Path
from playwright.sync_api import sync_playwright
import sys, time

from _paths import URL
SHOTS = Path(__file__).resolve().parents[1] / "shots"
SHOTS.mkdir(exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, args=["--disable-gpu-sandbox"])
    ctx = browser.new_context(viewport={"width": 1600, "height": 1000}, device_scale_factor=1)
    page = ctx.new_page()
    logs = []
    page.on("console", lambda m: logs.append(f"CONSOLE {m.type}: {m.text}"))
    page.on("pageerror", lambda e: logs.append(f"PAGEERROR: {e}"))
    page.goto(URL)
    page.evaluate("localStorage.clear()")
    page.reload()
    page.wait_for_timeout(700)
    page.screenshot(path=str(SHOTS / "01_title.png"))
    print("title", page.title())
    print("title buttons", page.locator("#beginBtn").inner_text(), "|", page.locator("#continueBtn").inner_text(), page.locator("#continueBtn").is_visible())
    page.locator("#beginBtn").click()
    page.wait_for_timeout(1700)
    page.screenshot(path=str(SHOTS / "02_first_look.png"))
    print("started", page.locator("#app").get_attribute("data-started"))
    print("dock", page.locator("#dock").inner_text()[:500])
    page.wait_for_timeout(2300)
    page.screenshot(path=str(SHOTS / "03_tavi_counter.png"))
    print("dock", page.locator("#dock").inner_text()[:700])
    print("state", page.evaluate("window.__hearth.snapshot()"))
    print("logs", "\n".join(logs))
    browser.close()
