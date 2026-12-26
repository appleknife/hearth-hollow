"""Regression check for scrolling the ledger on short and narrow windows.

The panel is a nested scroller. Once it reaches its end, the wheel must be
allowed to continue scrolling the page so the rest of the ledger becomes
visible. Reversing the wheel must hand scrolling back just as smoothly.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

from _paths import URL


def open_shop(browser, width, height, scale=1):
    context = browser.new_context(
        viewport={"width": width, "height": height}, device_scale_factor=scale
    )
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(URL)
    page.evaluate("localStorage.clear()")
    page.reload()
    page.locator("#beginBtn").click()
    page.wait_for_selector('#dock [data-action="offer-base"]', timeout=12000)
    return context, page, errors


with sync_playwright() as playwright:
    chromium = playwright.chromium.launch(headless=True)

    # These are the CSS viewports produced by a 1366x768 or 1280x720 laptop at
    # 125% zoom. Both the ledger and the page can scroll, so the hand-off matters.
    for width, height, tab in ((1093, 614, "dreams"), (1024, 576, "journal")):
        context, page, errors = open_shop(chromium, width, height, 1.25)
        page.locator(f'.tab[data-tab="{tab}"]').click()
        page.wait_for_timeout(300)
        box = page.locator(f"#panel-{tab}").bounding_box()
        page.mouse.move(box["x"] + box["width"] / 2, min(height - 12, box["y"] + box["height"] / 2))

        def position():
            return page.evaluate(
                """(tab) => {
                    const p = document.getElementById('panel-' + tab);
                    const r = document.querySelector('.sidebar').getBoundingClientRect();
                    const root = document.documentElement;
                    return [scrollY, root.scrollHeight - innerHeight, p.scrollTop,
                            p.scrollHeight - p.clientHeight, Math.round(r.bottom)];
                }""",
                tab,
            )

        start = position()
        assert start[0] == 0 and start[1] > 0 and start[3] > 0, start
        for _ in range(30):
            page.mouse.wheel(0, 120)
            page.wait_for_timeout(45)
        bottom = position()
        # At the panel's bottom, continued downward wheel reaches the page's
        # bottom and brings the ledger's final rows inside the viewport.
        assert bottom[0] == bottom[1], (width, tab, "page stayed pinned", bottom)
        assert bottom[2] == bottom[3], (width, tab, "panel did not reach end", bottom)
        assert bottom[4] <= height, (width, tab, "sidebar still clipped", bottom)

        for _ in range(50):
            page.mouse.wheel(0, -120)
            page.wait_for_timeout(40)
        top = position()
        # Upward wheel returns the menu to its start, then gives the remaining
        # scroll back to the page instead of leaving it stuck below.
        assert top[0] == 0 and top[2] == 0, (width, tab, "upward scroll stuck", top)
        assert not errors, errors
        print(f"PASS zoomed laptop {width}x{height} {tab}:", start, "->", bottom, "->", top)
        context.close()

    # Portrait phones scroll the whole dashboard; the ledger starts partly
    # below the fold. Its own scroll must hand off to the page at the bottom.
    for width, height in ((390, 844), (430, 932)):
        context, page, errors = open_shop(chromium, width, height, 1.15)
        for tab in ("goods", "dreams", "journal"):
            page.locator(f'.tab[data-tab="{tab}"]').click()
            page.wait_for_timeout(250)
            box = page.locator(f"#panel-{tab}").bounding_box()
            page.mouse.move(box["x"] + box["width"] / 2, min(height - 12, box["y"] + box["height"] / 2))
            for _ in range(36):
                page.mouse.wheel(0, 120)
                page.wait_for_timeout(35)
            bottom = page.evaluate(
                """(tab) => {
                    const p = document.getElementById('panel-' + tab);
                    const root = document.documentElement;
                    return [scrollY, root.scrollHeight - innerHeight, p.scrollTop,
                            p.scrollHeight - p.clientHeight];
                }""",
                tab,
            )
            assert bottom[0] == bottom[1], (width, tab, "phone page stuck", bottom)
            assert bottom[2] >= bottom[3] - 1, (width, tab, "phone panel not at end", bottom)
            for _ in range(50):
                page.mouse.wheel(0, -120)
                page.wait_for_timeout(30)
            top = page.evaluate(
                "(tab) => [scrollY, document.getElementById('panel-' + tab).scrollTop]", tab
            )
            assert top == [0, 0], (width, tab, "phone upward scroll stuck", top)
            print(f"PASS phone {width}x{height} {tab}:", bottom, "->", top)
        assert not errors, errors
        context.close()

    chromium.close()
