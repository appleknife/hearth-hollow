from pathlib import Path
from playwright.sync_api import sync_playwright
from _paths import URL
SHOTS=Path(__file__).resolve().parents[1]/"shots"
H="window.__hearth"
def snap(page): return page.evaluate(f"{H}.snapshot()")

with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    page=browser.new_context(viewport={"width":1600,"height":1000}, device_scale_factor=1).new_page()
    logs=[]; page.on("pageerror",lambda e: logs.append(str(e)))
    page.goto(URL); page.evaluate("localStorage.clear()"); page.reload(); page.locator("#beginBtn").click()
    page.wait_for_selector('#dock [data-action="offer-base"]', timeout=12000)
    # Make Tavi a marked bargain visitor for this test, then refresh the live dock by welcoming the next scheduled visitor.
    page.evaluate(f"(()=>{{const G={H}.G; G.wishes[0].bargain=true; {H}.spawnNext(true);}})()")
    page.wait_for_selector('#dock [data-action="bargain"]', timeout=3000)
    print("bargain chip shown:", "Up for a little banter" in page.locator('#dock').inner_text())
    page.wait_for_timeout(150)
    before=snap(page); assert before["coins"]==24
    page.locator('#dock [data-action="bargain"]').click(); page.wait_for_timeout(200)
    a=page.evaluate(f"(()=>{{const a={H}.G.wishes[0]; return {{success:a.bargainSuccess,bonus:a.bargainBonus,failed:a.bargainFailed,line:a.bargainLast,coins:{H}.G.state.coins}};}})()")
    print("after first banter:", a); assert a["success"]==1 and a["bonus"]==2 and not a["failed"] and a["coins"]==24
    assert page.locator('#dock [data-action="bargain"]').count()==1
    page.screenshot(path=str(SHOTS/"50_bargain_after_yes.png"))
    # Make the daring second try fail deterministically.
    page.evaluate("window.__mr = Math.random; Math.random = () => 0.999;")
    page.locator('#dock [data-action="bargain"]').click(); page.wait_for_timeout(220)
    page.evaluate("Math.random = window.__mr;")
    b=page.evaluate(f"(()=>{{const a={H}.G.wishes[0]; return {{success:a.bargainSuccess,bonus:a.bargainBonus,failed:a.bargainFailed,line:a.bargainLast,note:a.bargainFailLine}};}})()")
    print("after second banter:", b); assert b["success"]==1 and b["bonus"]==2 and b["failed"] and b["line"]=="no"
    assert page.locator('#dock [data-action="bargain"]').count()==0
    assert "Fair" in page.locator('#dock .service-foot').inner_text() or "fair" in page.locator('#dock .service-foot').inner_text()
    page.screenshot(path=str(SHOTS/"51_bargain_failed_soft.png"))
    # A failed ask still guarantees the base sale, including the +2 bonus promised by the first ask.
    page.locator('#dock [data-action="offer-base"]').click()
    page.wait_for_selector('.story-card', timeout=3000); page.wait_for_timeout(350)
    s=snap(page)
    # 9 price + 1 featured (Stitched Charm is Comfort on Day 1) + 2 bargained bonus = 12
    print("base after banter:", s["coins"], s["dayStats"]["earned"], s["story"]["tavi"], s["warmth"]); assert s["coins"]==24+12
    page.locator('[data-action="story-close"]').click(); page.wait_for_timeout(400)
    # Buy a few upgrades directly for behaviour tests; buttons were already UI-tested in showcase.
    page.evaluate(f"(()=>{{const H={H}; H.G.state.coins=1200; H.buyUpgrade('self_refill'); H.buyUpgrade('wren'); H.buyUpgrade('rug'); H.buyUpgrade('cat'); H.buyUpgrade('ribbon');}})()")
    page.wait_for_timeout(300)
    assert snap(page)["upgrades"].get("wren") and snap(page)["upgrades"].get("self_refill")
    # Find the browsing guest who was invited alongside Tavi and let Wren handle the till automatically.
    actor=page.evaluate(f"(()=>{{const G={H}.G; let i=G.actors.findIndex(a=>a.kind==='browse'); if(i<0){{ {H}.spawnNext(true); i=G.actors.findIndex(a=>a.kind==='browse'); }} if(i<0) return null; const a=G.actors[i]; return {{name:a.name,desired:a.desired,state:a.state,held:a.heldItem}};}})()")
    print("browse actor before Wren's magic:", actor)
    if actor is None:
        page.wait_for_timeout(1000)
        assert page.evaluate(f"{H}.inviteNext()")
        page.wait_for_timeout(200)
    # Ensure the browsing guest is actually present and speed only the walk: place her at the shop floor near the counter.
    ok=page.evaluate(f"""(()=>{{const G={H}.G; const a=G.actors.find(x=>x.kind==='browse'); if(!a) return false; if(a.state==='toShelf'){{ a.x=336; a.y=300; a.path=[{{x:336,y:300}}]; }} return true;}})()""")
    print("browse present", ok)
    # Wait for her natural browse and automatic Wren payment.
    beforeAuto=snap(page); stock0=beforeAuto["stock"].copy() if False else None
    import copy
    stock_before=copy.deepcopy(beforeAuto["stock"]); spent_before=beforeAuto["dayStats"]["spent"]; coins_before=beforeAuto["coins"]
    page.wait_for_function(f"{H}.state.dayStats.browse >= 1", timeout=18000)
    page.wait_for_timeout(300)
    afterAuto=snap(page); stock_after=afterAuto["stock"]; spent_after=afterAuto["dayStats"]["spent"]
    print("auto Wren: coins", coins_before, "->", afterAuto["coins"], "browse", afterAuto["dayStats"]["browse"], "restock spend delta", spent_after-spent_before)
    print("stock changes", {k:(stock_before[k],stock_after[k]) for k in stock_before if stock_before[k]!=stock_after[k]})
    assert afterAuto["dayStats"]["browse"]>=1 and afterAuto["coins"]>coins_before
    assert spent_after>spent_before, "Self-refill should have reordered the sold favourite automatically"
    changed=[k for k in stock_before if stock_before[k]!=stock_after[k]]
    # The sold ware is topped back up to 2, just as promised; count can stay equal after reorder.
    assert all(stock_after[k]==stock_before[k] for k in changed), "stock should be back at its resting level after auto-reorder"
    page.wait_for_timeout(300)
    page.screenshot(path=str(SHOTS/"52_wren_auto.png"))
    # Mochi lives here now: hover and pet.
    box=page.locator('#gameCanvas').bounding_box()
    def cathit(lx,ly): page.mouse.move(box["x"]+lx/640*box["width"], box["y"]+ly/400*box["height"])
    cathit(304,285); page.wait_for_timeout(250)
    tip=page.locator('#hoverTip').inner_text(); print("cat tooltip:", tip); assert "Mochi" in tip
    beforep=snap(page)["totals"]["purrs"]
    page.mouse.click(box["x"]+304/640*box["width"], box["y"]+285/400*box["height"])
    page.wait_for_timeout(220)
    sp=snap(page); print("purrs", beforep, "->", sp["totals"]["purrs"], "catPurr", page.evaluate(f"{H}.G.catPurr"))
    assert sp["totals"]["purrs"]==beforep+1
    page.screenshot(path=str(SHOTS/"53_mochi_purr.png"))
    print("logs", logs)
    browser.close()
