from pathlib import Path
from playwright.sync_api import sync_playwright
from _paths import URL
SHOTS=Path(__file__).resolve().parents[1]/"shots"
H="window.__hearth"
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    page=browser.new_context(viewport={"width":1600,"height":1000}, device_scale_factor=1).new_page()
    logs=[]; page.on("pageerror",lambda e: logs.append(str(e)))
    page.goto(URL); page.evaluate("localStorage.clear()"); page.reload(); page.locator("#beginBtn").click(); page.wait_for_timeout(180)
    box=page.locator('#gameCanvas').bounding_box()
    def shopxy(lx,ly): return (box["x"]+lx/640*box["width"], box["y"]+ly/400*box["height"])
    start=page.evaluate(f"(()=>{{const p={H}.G.player; return {{x:p.x,y:p.y}};}})()")
    print("start", start, "box", box)
    # Click-to-walk across the room.
    page.mouse.click(*shopxy(230,335)); page.wait_for_timeout(800)
    p1=page.evaluate(f"(()=>{{const G={H}.G;const p=G.player;return {{x:p.x,y:p.y,path:p.path.length,moving:p.moving,keys:[...G.keys]}};}})()")
    print("after floor click", p1); assert abs(p1["x"]-start["x"])>25 or abs(p1["y"]-start["y"])>25
    hint_faded=page.locator('#walkHint').evaluate("el=>el.classList.contains('fade')"); print("hint faded", hint_faded); assert hint_faded
    # Walking with WASD.
    page.keyboard.down("d"); page.wait_for_timeout(380); page.keyboard.up("d"); page.wait_for_timeout(100)
    p2=page.evaluate(f"(()=>{{const p={H}.G.player;return {{x:p.x,y:p.y,path:p.path.length}};}})()")
    print("after D", p2); assert p2["x"]>p1["x"]+8
    # Click-to-walk cannot tunnel through the counter: aim at its front face; arrival is beside it, never inside.
    tgt=shopxy(530,290); page.mouse.click(*tgt); page.wait_for_timeout(2600)
    p3=page.evaluate(f"(()=>{{const p={H}.G.player; const c={{l:430,r:620,t:260,b:316}}; const inside=p.x>c.l&&p.x<c.r&&p.y>c.t&&p.y<c.b; return {{x:p.x,y:p.y,inside,path:p.path.length}};}})()")
    print("counter path", p3); assert not p3["inside"]
    page.screenshot(path=str(SHOTS/"54_walking.png"))
    # Wait for Tavi and click her sprite on the canvas to make the fair sale directly.
    if not page.locator('#dock .who-name').count():
        page.wait_for_selector('#dock [data-action="offer-base"]', timeout=12000)
    page.wait_for_timeout(250)
    page.mouse.click(*shopxy(558,300)); page.wait_for_timeout(300)
    modal=page.locator('.story-card').count()
    s=page.evaluate(f"{H}.snapshot()")
    print("clicked Tavi on canvas -> story", modal, "coins", s["coins"], "story", s["story"], "warmth", s["warmth"], "stock charm", s["stock"]["stitched_charm"])
    assert modal and s["story"]["tavi"]==1 and s["coins"]==24+10  # price 9 + featured 1; base sale includes no Plus One warmth
    page.wait_for_timeout(350); page.screenshot(path=str(SHOTS/"55_canvas_service_bubble.png"))
    # Keyboard closes the journal page, then hotkey 1 works on the next guest.
    page.keyboard.press("Escape"); page.wait_for_timeout(350)
    page.wait_for_function(f"{H}.G.paused === false")
    # The next order or visitor can arrive; invite until a wish reaches the counter or handle a browser with Space.
    page.evaluate(f"(()=>{{const G={H}.G; G.spawnTimer=0.05;}})()")
    page.wait_for_timeout(500)
    print("logs", logs)
    browser.close()
