from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys

from _paths import URL
SHOTS = Path(__file__).resolve().parents[1] / "shots"
ITEMS_COST = {"spiced_tea":4,"honey_cake":5,"warm_buns":3,"travel_rations":4,"lucky_button":3,"stitched_charm":4,"rain_whistle":5,"puzzle_box":5,"dreamleaf_tea":5,"glow_tonic":6,"courage_cordial":7,"storm_sip":7,"local_legends":6,"star_chart":7,"blank_journal":5,"recipe_scroll":6,"whetstone":4,"runed_whetstone":7,"small_shield":8,"adventurers_lantern":7,"paper_dragon":4,"music_box":8,"knitted_scarf":6,"moon_globe":8}
ITEM_ORDER=list(ITEMS_COST.keys())

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_context(viewport={"width":1600,"height":1000}, device_scale_factor=1).new_page()
    problems=[]
    page.on("pageerror", lambda e: problems.append(f"PAGEERROR: {e}"))
    page.on("console", lambda m: problems.append(f"CONSOLE {m.type}: {m.text}") if m.type in ("error","warning") else None)
    page.goto(URL); page.evaluate("localStorage.clear()"); page.reload(); page.locator("#beginBtn").click(); page.wait_for_timeout(250)
    H = "window.__hearth"
    def snap(): return page.evaluate(f"{H}.snapshot()")
    def ev(js, arg=None): return page.evaluate(js, arg) if arg is not None else page.evaluate(js)
    def close_story_if_any(screenshot=None, wait=330):
        if page.locator('.story-card').count():
            page.wait_for_timeout(wait)
            if screenshot: page.screenshot(path=str(SHOTS / screenshot))
            page.locator('[data-action="story-close"]').click()
            page.wait_for_timeout(320)
            return True
        return False
    def close_cert_if_any(screenshot=None):
        if page.locator('.certificate-modal').count():
            page.wait_for_timeout(420)
            if screenshot: page.screenshot(path=str(SHOTS / screenshot))
            page.locator('[data-action="cert-close"]').click()
            page.wait_for_timeout(300)
            return True
        return False
    def buy(uid):
        s=snap()
        if uid in s["upgrades"]: return True
        ok=ev(f"({H}.buyUpgrade)({json.dumps(uid)})")
        page.wait_for_timeout(80)
        return ok
    def ensure_bought(uid):
        s=snap(); cost=ev(f"(()=>{{const G={H}.G;return G.state.coins}})()")
        if uid not in s["upgrades"]:
            ok=buy(uid); print(f"  buy {uid}: {ok} (coins now {snap()['coins']})")
            return ok
        return True
    def order_one(item):
        s=snap(); cost=ITEMS_COST[item]
        if s["coins"] < cost: return False
        ok=ev(f"({H}.orderItem)({json.dumps(item)})")
        page.wait_for_timeout(40)
        return ok
    def spawn_next():
        # Invite the next scheduled visitor and bring them instantly to their place.
        ok=ev(f"({H}.inviteNext)()")
        if not ok:
            page.wait_for_timeout(200)
            ok=ev(f"({H}.inviteNext)()")
        page.wait_for_timeout(70)
        actor=ev(f"(()=>{{const G={H}.G; if(!G.actors.length) return null; const a=G.actors[G.actors.length-1]; return {{kind:a.kind,isRegular:!!a.isRegular,regularId:a.regularId||null,name:a.name,desired:a.desired||null,arch:a.arch}};}})()")
        return actor
    def teleport_to_counter():
        ev(f"""(()=>{{const G={H}.G; const a=G.wishes[0]; if(!a) return; a.x=558; a.y=330; a.path=[]; a.moving=false; a.state='toCounter';}})()""")
        page.wait_for_timeout(90)
    def force_browse_pay():
        # For the simulation only: bring the browsing guest straight to the till and let the real till code run.
        t=ev(f"""(()=>{{const G={H}.G; const a=G.actors[G.actors.length-1]; if(!a||a.kind!=='browse') return null; const order={json.dumps(ITEM_ORDER)}; let id=a.desired; if(!id||G.state.stock[id]<=0){{id=order.find(i=>G.state.stock[i]>0)||null;}} if(!id)return null; a.heldItem=id; a.x=421; a.y=284; a.path=[]; a.moving=false; a.regSlot=0; a.state='atRegister'; a.paid=false; a.timer=null; return id;}})()""")
        page.wait_for_timeout(80)
        before=snap()
        if page.locator('#dock [data-action="checkout"]').count():
            page.locator('#dock [data-action="checkout"]').click()
        else:
            ev(f"{H}.checkoutAny()")
        page.wait_for_timeout(200)
        after=snap()
        return t, before["coins"], after["coins"], after["dayStats"]["browse"]
    def serve_active(plus=True, screenshot=None):
        # Returns result info. Uses the engine's real sale code, then dismisses its journal letter through the UI.
        info=ev(f"""(()=>{{const H={H},G=H.G; const a=G.wishes[0]; if(!a||a.state!=='atCounter') return {{error:'no active wish', dbg:{{wishes:G.wishes.map(x=>[x.name,x.state])}}}}; const s=G.state; const data={{name:a.name,isRegular:!!a.isRegular,regularId:a.regularId||null,want:a.want,soft:a.soft,bargain:!!a.bargain}}; if(!s.stock[a.want]){{ if(s.coins >= {json.dumps(ITEMS_COST)}[a.want]) H.orderItem(a.want); else return {{error:'cannot order want',data}}; }} let bonusId=null; if({json.dumps(bool(plus))} && s.stock[a.want]>0){{ let cands=H.matchingExtras(a.want,a.soft); cands=cands.filter(id=>s.stock[id]>0); if(cands.length) bonusId=cands[0]; else {{ const all=H.matchingExtras(a.want,a.soft); for(const id of all){{ if(G.state.coins >= {json.dumps(ITEMS_COST)}[id]) {{ H.orderItem(id); bonusId=id; break; }} }} }} }} const ok=H.serveWish(a, bonusId); return {{ok,bonusId,data,dbg:{{wishes:G.wishes.map(x=>[x.name,x.state]),paused:G.paused,wantStock:s.stock[a.want],bonusStock:bonusId?s.stock[bonusId]:null,stockW_Want:s.stock[a.want],coins:s.coins}}}};}})()""")
        page.wait_for_timeout(90)
        if info and info.get("ok"):
            if screenshot:
                page.wait_for_timeout(300); page.screenshot(path=str(SHOTS / screenshot))
            got_story=close_story_if_any()
            close_cert_if_any()
            return info
        return info
    def maybe_buy_priority(priority, reserve=8):
        bought=[]
        for uid in priority:
            s=snap()
            costs={"apothecary":26,"storyteller":34,"wandering":40,"toymaker":32,"lantern":22,"rug":24,"tea":28,"cat":30,"prism":36,"self_refill":26,"wren":48,"ribbon":28}
            if uid in s["upgrades"]: continue
            if s["coins"] >= costs[uid] + reserve:
                if buy(uid): bought.append(uid)
        return bought

    # -------- Day 1: meet everyone, give every Plus One, keep little pages --------
    print("=== DAY 1 ===")
    target_regs=["tavi","bramble","marigold","pim"]
    handled=0
    story_shots={"tavi":"30_story_tavi.png"}
    while True:
        s=snap(); pending=[r for r in target_regs if s["story"][r]<1]
        if not pending: break
        actor=spawn_next()
        if not actor: print(" spawn failed", ev(f"({H}.inviteNext)()")); break
        if actor["kind"]=="wish":
            teleport_to_counter()
            info=serve_active(True, screenshot=("30_story_tavi.png" if actor["isRegular"] and actor["regularId"]=="tavi" else None))
            print(" served", info)
        else:
            print(" browse", force_browse_pay())
            handled+=1
        if handled>20: break
    s=snap(); print("end day1:", {k:s[k] for k in ["coins","warmth","story","dayStats"]})
    page.screenshot(path=str(SHOTS / "31_day1_finished.png"))
    # Last regular story may have opened receipt? no. Buy the shelves needed for Day 2.
    for uid in ["apothecary","wandering","lantern","cat"]:
        ensure_bought(uid)
    s=snap(); print("after first dreams:", s["coins"], list(s["upgrades"].keys()))

    def run_remaining_day(day):
        print(f"=== DAY {day} ===")
        guard=0
        while guard<30:
            guard+=1
            s=snap()
            pending=[r for r in target_regs if s["story"][r]<day]
            # ensure offerings required for next unmet beats are bought when affordable
            if day==2:
                if s["story"]["bramble"]<2: ensure_bought("wandering")
                if s["story"]["marigold"]<2: ensure_bought("apothecary")
            if day==3:
                if s["story"]["tavi"]<3 or s["story"]["marigold"]<3: ensure_bought("storyteller")
                if s["story"]["bramble"]<3 or s["story"]["pim"]<3: ensure_bought("toymaker")
            if not pending: break
            actor=spawn_next()
            if not actor: print("spawn failed"); break
            if actor["kind"]=="wish":
                teleport_to_counter()
                info=serve_active(True)
                print(" served", info.get("ok"), info.get("data"), "bonus", info.get("bonusId"), info.get("dbg"), info.get("error"))
                close_cert_if_any()
            else:
                print(" browse", force_browse_pay())
            # snapshots can leave pending computed; loop ends when all
        # keep collecting a few news/extra visitors until coin reserve comfortable for next day, or all events done
        for extra in range(4):
            s=snap(); actor=spawn_next()
            if not actor: break
            if actor["kind"]=="wish":
                teleport_to_counter(); info=serve_active(True); print(" extra wish", info.get("ok"), info.get("data"))
                close_cert_if_any()
            else:
                print(" extra browse", force_browse_pay())
        s=snap(); print(f"end day{day}:", {k:s[k] for k in ["coins","warmth","story","todayRegulars"]}); print(" daystats", s["dayStats"])
        return s

    # Open first receipt and go to next morning through the real modal button.
    page.locator('#closeBtn').click(); page.wait_for_selector('.receipt-card', timeout=3000); page.wait_for_timeout(450)
    page.screenshot(path=str(SHOTS / "32_receipt_day1.png"))
    print("receipt day1 text:", page.locator('.receipt-card').inner_text()[:500].replace("\n", " | "))
    page.locator('[data-action="next-day"]').click(); page.wait_for_timeout(600)
    s=snap(); print("day2 begins:", s["day"], day_title:=ev(f"(()=>document.getElementById('dayLabel').textContent)()"), s["dayStats"])
    # Day 2
    run_remaining_day(2)
    # Surplus dreams, if affordable
    # Keep at least the next two shelves' worth plus a little stock budget for tomorrow's three story threads.
    print("buying extra comforts:", maybe_buy_priority(["self_refill","prism","tea","rug","ribbon","wren"], reserve=74))
    page.locator('#closeBtn').click(); page.wait_for_selector('.receipt-card', timeout=3000); page.wait_for_timeout(450)
    page.screenshot(path=str(SHOTS / "33_receipt_day2.png"))
    print("receipt day2 text:", page.locator('.receipt-card').inner_text()[:500].replace("\n", " | "))
    page.locator('[data-action="next-day"]').click(); page.wait_for_timeout(600)
    s=snap(); print("day3 begins:", s["day"], s["dayStats"])
    # Day 3
    run_remaining_day(3)
    # certificate should have appeared after the final story; capture if still not dismissed somehow
    if page.locator('.certificate-modal').count():
        close_cert_if_any(screenshot="34_certificate.png")
    s=snap(); print("after day3:", {k:s[k] for k in ["coins","warmth","story","certificateSeen","upgrades"]})
    page.wait_for_timeout(500)
    page.screenshot(path=str(SHOTS / "35_day3_shop.png"))
    # certificate can be reviewed from Journal
    page.locator('.tab[data-tab="journal"]').click(); page.wait_for_timeout(300)
    page.screenshot(path=str(SHOTS / "36_journal_complete.png"))
    print("problems:", problems)
    print("final stats", snap()["totals"], "certificate", snap()["certificateSeen"])
    browser.close()
