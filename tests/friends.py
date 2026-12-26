from pathlib import Path
from playwright.sync_api import sync_playwright
from _paths import URL
SHOTS=Path(__file__).resolve().parents[1]/"shots"
H="window.__hearth"
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    page=browser.new_context(viewport={"width":1600,"height":1000}, device_scale_factor=1).new_page()
    logs=[]; page.on("pageerror",lambda e: logs.append(str(e)))
    page.goto(URL); page.evaluate("localStorage.clear()"); page.reload(); page.locator("#beginBtn").click(); page.wait_for_timeout(250)
    page.evaluate(f"(()=>{{const s={H}.G.state; s.story={{tavi:3,bramble:3,marigold:3,pim:3}}; {H}.nextDay();}})()")
    page.wait_for_timeout(250)
    # Force the random event generator to choose a dear friend, then invite Tavi for a post-story visit.
    actor=page.evaluate(f"""(()=>{{const H={H}; const mr=Math.random; Math.random=()=>0; const ok=H.inviteNext(); Math.random=mr; const G=H.G; const a=G.actors[G.actors.length-1]; return {{ok,name:a.name,isFriend:!!a.isFriend,isRegular:!!a.isRegular,want:a.want,soft:a.soft,arch:a.arch}};}})()""")
    print("friend actor", actor); assert actor["ok"] and actor["isFriend"] and actor["name"]=="Tavi" and not actor["isRegular"]
    page.evaluate(f"""(()=>{{const G={H}.G; const a=G.wishes[0]; a.x=558;a.y=330;a.path=[];a.moving=false;a.state='toCounter';}})()""")
    page.wait_for_timeout(250)
    txt=page.locator('#dock').inner_text(); print("dock first lines", txt[:180].replace("\n"," | "))
    assert "Old friend" in txt and "Tavi" in txt and "page 1 of 3" not in txt
    page.wait_for_timeout(200)
    page.screenshot(path=str(SHOTS/"56_old_friend.png"))
    before=page.evaluate(f"{H}.snapshot()")
    # Tavi drops by with an everyday wish from her own taste; give the fair sale.
    ok=page.evaluate(f"""(()=>{{const H={H},G=H.G; const a=G.wishes[0]; if(!G.state.stock[a.want]) H.orderItem(a.want); return H.serveWish(a,null);}})()""")
    page.wait_for_timeout(350); after=page.evaluate(f"{H}.snapshot()")
    print("friend sale", ok, "coins", before["coins"], "->", after["coins"], "warmth", after["warmth"], "story", after["story"])
    assert ok and after["coins"]>before["coins"] and after["story"]["tavi"]==3
    assert page.locator('.story-card').count()==0  # no new chapter; just a warm everyday hello
    print("logs", logs)
    browser.close()
