// ---------- The shop ledger, counter cards, letters, and gentle UI ----------
const $id = id => document.getElementById(id);
function escHtml(s) {
  return String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
function tagSpan(tag, extra = '') {
  const T = TAGS[tag];
  return `<span class="tag ${extra}" style="background:${T.bg};color:${T.fg}">${T.label}</span>`;
}
function coinImg(sizeClass = '') { return `<img src="${iconURL('coin')}" alt="" class="${sizeClass}">`; }
function showToast(text, tone = 'info', ms = 2600) {
  const el = $id('toast'); if (!el) return;
  el.textContent = text;
  el.classList.remove('show', 'tone-delight', 'tone-dream', 'tone-quiet');
  if (tone === 'delight') el.classList.add('tone-delight');
  if (tone === 'dream') el.classList.add('tone-dream');
  if (tone === 'quiet') el.classList.add('tone-quiet');
  void el.offsetWidth;
  el.classList.add('show');
  clearTimeout(G._toastTimer);
  G._toastTimer = setTimeout(() => { el.classList.remove('show'); }, ms);
}
function switchTab(tab) {
  if (!['goods', 'dreams', 'journal'].includes(tab)) return;
  G.tab = tab;
  document.querySelectorAll('.tab').forEach(btn => {
    const active = btn.dataset.tab === tab;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + tab));
  refreshActiveTab();
}
function refreshActiveTab() {
  if (!G.state) return;
  if (G.tab === 'goods') refreshGoods();
  else if (G.tab === 'dreams') refreshDreams();
  else refreshJournal();
}
function setHTMLPreserveScroll(el, html) {
  const st = el.scrollTop; el.innerHTML = html; el.scrollTop = st;
}
function refreshTop() {
  const s = G.state; if (!s) return;
  $id('dayLabel').textContent = `Day ${s.day} · ${dayTitle(s.day)}`;
  $id('coinCount').textContent = s.coins;
  $id('warmthCount').textContent = Math.min(WARMTH_GOAL, s.warmth);
  const sb = $id('soundBtn'), sg = $id('soundGlyph');
  const muted = !!s.settings.muted;
  sb.classList.toggle('muted', muted);
  sb.setAttribute('aria-label', muted ? 'Turn sound on' : 'Rest sound');
  sb.title = muted ? 'Sound is resting · click to turn it on' : 'Sound on · click to let it rest';
  sb.setAttribute('aria-pressed', muted ? 'false' : 'true');
  sg.textContent = muted ? '♪' : '♪';
  $id('viewport').classList.toggle('dusk', !!G.viewportDusk);
  if (G.flashCoin) { flashCoins(); G.flashCoin = false; }
  document.querySelectorAll('.topbar [data-icon="coin"]').forEach(n => { if (!n.src) n.src = iconURL('coin'); });
}
function refreshGoods() {
  const s = G.state, panel = $id('panel-goods');
  if (!s || !panel) return;
  const feat = currentFeatured();
  const discoveredCount = ITEM_ORDER.filter(id => s.discovered[id]).length;
  const unlockedCats = Object.keys(CATEGORIES).filter(cat => isCategoryUnlocked(s, cat));
  const lockedCats = Object.keys(CATEGORIES).filter(cat => !isCategoryUnlocked(s, cat));
  const parcel = s.parcelOpened;
  const parcelHtml = `<button class="parcel-btn ${parcel ? 'opened' : ''}" type="button" data-action="open-parcel" title="${parcel ? 'Opened today. A pleasant little parcel.' : "Open today's peddler's parcel"}" aria-label="${parcel ? "Peddler's parcel, opened today" : "Open today's peddler's parcel"}">
    <img src="${iconURL('parcel')}" alt=""><span class="parcel-txt"><strong>Peddler’s parcel</strong><small>${parcel ? 'opened today · tucked in your journal' : 'one little wonder and a sample ware'}</small></span><span class="parcel-open">${parcel ? '✓ Opened' : 'Open it ✦'}</span>
  </button>`;
  let html = `<div class="panel-heading"><div><div class="panel-kicker">Morning deliveries</div><h2>Goods</h2></div><span class="count-badge" title="Wares you have kept on your shelves at least once">${discoveredCount} / 24 wares kept</span></div>
  <p class="panel-desc">Click <b>+</b> to order a ware. Deliveries arrive in a twinkle — no waiting around.</p>
  <div class="whisper-card"><div class="whisper-title"><span class="whisper-star">✦</span> Today’s village whisper</div><p>Folk are longing for ${feat.map(t => tagSpan(t)).join(' ')}. A sale carrying either earns <b>+1 coin</b>.</p></div>
  ${parcelHtml}`;
  for (const cat of unlockedCats) {
    const C = CATEGORIES[cat];
    const items = itemsInCategory(cat);
    html += `<div class="market-group"><div class="market-group-head"><h3>${escHtml(C.name)}</h3><span class="group-line"></span></div>`;
    for (const id of items) {
      const it = ITEMS[id], qty = s.stock[id], low = qty === 0;
      const autoOn = s.upgrades.self_refill && !s.autoOff[id];
      const afford = s.coins >= it.cost;
      const popClass = G._orderPop === id ? ' pop' : '';
      html += `<div class="ware-row${popClass}" data-ware="${id}">
        <div class="ware-icon"><img src="${iconURL(id)}" alt="${escHtml(it.name)}"></div>
        <div class="ware-copy">
          <div class="ware-name-row"><strong>${escHtml(it.name)}</strong><span class="stock-pill ${qty === 0 ? 'zero' : qty <= 1 ? 'low' : ''}" title="${qty} ready to sell">×${qty}</span>${s.upgrades.self_refill ? `<button class="auto-pill ${autoOn ? 'on' : ''}" type="button" data-action="auto" data-id="${id}" title="${autoOn ? 'Auto-reorder is on. Click to manage restocking yourself.' : 'Auto-reorder is off. Click to let the shelves refill themselves.'}" aria-pressed="${autoOn ? 'true' : 'false'}">↻ Auto</button>` : ''}</div>
          <div class="ware-tags">${it.tags.map(t => tagSpan(t)).join('')}</div>
        </div>
        <div class="ware-buy" title="Wholesale price ${it.cost} coins">
          <div class="ware-price">${coinImg()}${it.cost}</div>
          <button class="order-btn" type="button" data-action="order" data-id="${id}" ${afford ? '' : 'disabled'} aria-label="Order one ${escHtml(it.name)} for ${it.cost} coins" title="${afford ? `Order 1 for ${it.cost} coins · sells for ${it.price}` : `Needs ${it.cost} coins — save a few more`}">+<span class="plus-one">1</span></button>
        </div>
      </div>`;
    }
    html += `</div>`;
  }
  if (lockedCats.length) {
    const imgs = lockedCats.map(cat => `<img src="${iconURL(itemsInCategory(cat)[0])}" alt="">`).join('');
    html += `<div class="locked-teaser">${imgs}<span>${lockedCats.length} more little shelf${lockedCats.length > 1 ? 's are' : ' is'} waiting in <b>Dreams</b> — new wares, new reasons to visit.</span></div>`;
  }
  html += `<div class="ledger-footnote"><span class="foot-leaf">✿</span><span>${s.upgrades.self_refill ? 'Auto is on for every ware unless you switch it off. It buys replacements from the market up to 2 in stock.' : 'The little shelves in the picture keep tally too: sold-out wares fade like ghosts until you order more.'}</span></div>`;
  setHTMLPreserveScroll(panel, html);
  if (G._orderPop) setTimeout(() => { G._orderPop = null; }, 420);
}
function refreshDreams() {
  const s = G.state, panel = $id('panel-dreams');
  if (!s || !panel) return;
  let html = `<div class="panel-heading"><div><div class="panel-kicker">What the shop could become</div><h2>Little Dreams</h2></div><span class="dreams-wallet">${coinImg()}${s.coins}</span></div>
  <p class="panel-desc">Every little dream adds something you can <b>see</b> in the room — and something you’ll feel at the counter. Nothing expires; nothing is rent.</p>`;
  for (const gkey of ['offerings', 'nest', 'counter']) {
    const g = GROUPS[gkey];
    html += `<section class="dream-group"><div class="dream-group-head"><h3>${g.label}</h3><span>${g.note}</span></div>`;
    for (const u of UPGRADES.filter(u => u.group === gkey)) {
      const owned = !!s.upgrades[u.id], afford = s.coins >= u.cost;
      const previewItems = u.adds ? itemsInCategory(u.adds) : null;
      const effect = u.adds ? `${u.effect} Comes with one of each to try.` : u.effect;
      html += `<div class="dream-card ${owned ? 'owned' : ''} ${G._popUpgrade === u.id ? 'just-bought' : ''}" data-upgrade="${u.id}">
        <div class="dream-ic"><img src="${iconURL(u.icon)}" alt=""></div>
        <div class="dream-body">
          <div class="dream-titleline"><h4>${escHtml(u.name)}</h4>${owned ? `<span class="dream-owned">✓ Yours</span>` : `<button class="dream-buy" type="button" data-action="buy-upgrade" data-id="${u.id}" ${afford ? '' : 'disabled'} title="${afford ? `Bring ${escHtml(u.name)} home for ${u.cost} coins` : `Needs ${u.cost} coins. Keep serving little kindnesses.`}" aria-label="Bring ${escHtml(u.name)} home for ${u.cost} coins">${coinImg()}<b>${u.cost}</b>&nbsp;Bring it home</button>`}</div>
          <p class="dream-blurb">${escHtml(u.blurb)}</p>
          <p class="dream-effect">${escHtml(effect)}</p>
          <p class="dream-visible"><b>${owned ? 'Seen in your shop:' : 'In the room:'}</b> ${escHtml(u.visible)}</p>
          ${previewItems ? `<div class="dream-wares-preview">${previewItems.map(id => `<img src="${iconURL(id)}" alt="${escHtml(ITEMS[id].name)}" title="${escHtml(ITEMS[id].name)}">`).join('')}<span>${owned ? 'on your shelves' : 'included as samples when the shelf arrives'}</span></div>` : ''}
        </div>
      </div>`;
    }
    html += `</section>`;
  }
  html += `<div class="dream-footnote"><span>✦</span><span><b>No rent, no rush.</b> Your shop grows at whatever pace feels like play. You can always close the day and come back.</span></div>`;
  setHTMLPreserveScroll(panel, html);
  if (G._popUpgrade) setTimeout(() => { G._popUpgrade = null; }, 600);
}
function regularPortrait(rid) {
  const r = REGULARS[rid];
  return actorPortraitURL({ isRegular: true, kind: 'wish', regularId: rid, arch: r.arch, look: { ...REG_LOOKS[rid] }, lookId: rid, phase: 0 });
}
function refreshJournal() {
  const s = G.state, panel = $id('panel-journal');
  if (!s || !panel) return;
  const discoveredCount = ITEM_ORDER.filter(id => s.discovered[id]).length;
  const knownCurios = CURIOS.filter(c => (s.curios[c.id] || 0) > 0).length;
  const storyDone = REGULAR_ORDER.reduce((n, r) => n + (s.story[r] || 0), 0);
  const beaten = REGULAR_ORDER.filter(r => s.story[r] >= 3).length;
  let warmthLine;
  if (warmthGoalMet() || s.certificateSeen) warmthLine = 'The whole street knows your little shop. Lanterns seem to burn a little brighter on this corner.';
  else if (s.warmth >= 12) warmthLine = 'The street has started to feel like a neighbour. A few more small kindnesses will make it home.';
  else if (s.warmth >= 6) warmthLine = 'The neighbourhood is warming to you. Familiar faces are beginning to linger at the window.';
  else if (s.warmth >= 1) warmthLine = 'A small glow on the corner. Someone will remember that little extra.';
  else warmthLine = 'Every neighbourhood begins with a first hello. A fair sale is lovely; a well-aimed Plus One warms things a little more.';
  let html = `<div class="panel-heading"><div><div class="panel-kicker">Kept by the shopkeeper</div><h2>Keeper’s Journal</h2></div><span class="count-badge">${storyDone} / 12 story pages</span></div>
  <p class="panel-desc">Small moments worth keeping. New pages fill as you listen, serve, and notice.</p>
  <div class="warmth-card"><div class="warmth-top"><strong>Warmth in the street</strong><span>${Math.min(WARMTH_GOAL, s.warmth)} / ${WARMTH_GOAL}</span></div>
    <div class="warmth-pips" aria-label="Warmth ${s.warmth} of ${WARMTH_GOAL}">${Array.from({ length: WARMTH_GOAL }, (_, i) => `<span class="warmth-pip ${i < s.warmth ? 'on' : ''}"></span>`).join('')}</div>
    <p class="warmth-note">${warmthLine}</p></div>
  <section class="journal-block"><div class="journal-section-title"><h3>Kindred Faces</h3><span class="mini-count">${beaten} of 4 stories complete</span></div>`;
  for (const rid of REGULAR_ORDER) {
    const reg = REGULARS[rid], done = s.storyJournal[rid], beatCount = s.story[rid];
    const complete = beatCount >= 3;
    let memories = '';
    if (done.length) {
      memories = done.map((entry, i) => `<details class="memory-entry" ${i === done.length - 1 ? 'open' : ''}><summary>Chapter ${entry.beat + 1} · ${escHtml(entry.title)}</summary>${entry.story.map(p => `<p>${escHtml(p)}</p>`).join('')}</details>`).join('');
    }
    const empty = beatCount === 0 ? 'Chapter one is waiting for a familiar knock.' : (complete ? 'All three chapters are safely pressed between these pages.' : 'The next chapter arrives with another visit.');
    html += `<div class="regular-card ${complete ? 'complete' : ''}">
      <div class="regular-head"><div class="regular-pic"><img src="${regularPortrait(rid)}" alt="${escHtml(reg.name)}"></div><div class="regular-id"><strong>${escHtml(reg.name)}</strong><span>${escHtml(reg.role)}</span></div><span class="story-count">${complete ? 'Story complete' : `${beatCount} / 3 pages`}</span></div>
      <div class="story-blossoms">${[0, 1, 2].map(i => `<span class="${i < beatCount ? 'on' : ''}">${i < beatCount ? '✿' : '·'}</span>`).join('')}<em>${complete ? 'A friendship in full bloom' : (beatCount ? 'A story unfolding' : 'A new face on the street')}</em></div>
      ${memories ? `<div class="story-memories">${memories}</div>` : `<p class="story-empty">${empty}</p>`}
    </div>`;
  }
  html += `</section>
  <section class="journal-block"><div class="journal-section-title"><h3>Cabinet of Wares</h3><span class="mini-count">${discoveredCount} / 24 discovered</span></div>
    <div class="ware-grid">${ITEM_ORDER.map(id => {
      const known = !!s.discovered[id];
      if (known) return `<div class="collection-slot known" title="${escHtml(ITEMS[id].name)} · ${escHtml(ITEMS[id].flavor)}"><img src="${iconURL(id)}" alt="${escHtml(ITEMS[id].name)}"></div>`;
      return `<div class="collection-slot unknown" title="A ware yet to be discovered"><img src="${iconURL(id)}" alt=""></div>`;
    }).join('')}</div>
    <p class="ledger-footnote" style="margin-top:2px;padding-top:0;border-top:0"><span class="foot-leaf">✿</span><span>Order a ware for the first time, and its little portrait blooms into colour here.</span></p>
  </section>
  <section class="journal-block"><div class="journal-section-title"><h3>Small Wonders</h3><span class="mini-count">${knownCurios} / 10 curios</span></div>
    <div class="curio-grid">${CURIOS.map(c => {
      const owned = (s.curios[c.id] || 0) > 0;
      return owned ? `<div class="curio-slot" title="${escHtml(c.name)} · ${escHtml(c.flavor)}"><img src="${iconURL(c.id)}" alt="${escHtml(c.name)}"></div>` : `<div class="curio-slot unknown" title="A curio yet to wander in">?</div>`;
    }).join('')}</div>
    <p class="ledger-footnote" style="margin-top:7px;padding-top:5px"><span class="foot-leaf">✦</span><span>One peddler’s parcel may be opened each day. Each curio is equally likely; a duplicate trades for 3 coins.</span></p>
  </section>
  <div class="cert-teaser ${warmthGoalMet() ? 'ready' : ''}">
    <span class="cert-seal">✦</span>
    <div class="cert-copy"><strong>Neighbourhood Favourite</strong>${s.certificateSeen ? '<p>Granted with a full heart. The shop stays open for as long as you like.</p>' : (warmthGoalMet() ? '<p>You have earned it — the certificate is waiting to be framed.</p>' : `<p>Finish all four regulars’ stories (<b>${storyDone}/12 pages</b>) and reach <b>16 Warmth</b> (<b>${s.warmth}/16</b>). There is no deadline.</p>`)}${(s.certificateSeen || warmthGoalMet()) ? '<button class="btn-cert" type="button" data-action="show-certificate">Review the certificate</button>' : ''}</div>
  </div>`;
  setHTMLPreserveScroll(panel, html);
}

// ---------- The counter dock ----------
function softLabel(soft) { return TAGS[soft] ? TAGS[soft].label : soft; }
function renderDock() {
  const s = G.state, dock = $id('dock'); if (!dock || !s) return;
  const active = G.wishes[0] && G.wishes[0].state === 'atCounter' ? G.wishes[0] : null;
  let html = '';
  if (active) {
    const it = ITEMS[active.want], unlocked = isItemUnlocked(s, active.want);
    const qty = s.stock[active.want] || 0;
    const matches = matchingExtras(active.want, active.soft);
    const inStockExtras = matches.filter(id => s.stock[id] > 0);
    const tip = plusTip(), gain = 1 + (s.upgrades.tea ? 1 : 0);
    let baseBtn = '';
    if (!unlocked) {
      const offer = UPGRADE_MAP[CATEGORIES[it.cat].offer];
      baseBtn = `<button class="btn btn-offer btn-locked" type="button" data-action="goto-offering" data-id="${active.want}" title="This ware is not on your shelves yet. Dreams will show you the little shelf that holds it.">
        <span class="offer-ic"><img src="${iconURL(active.want)}" alt="" style="opacity:.55"></span>
        <span class="offer-copy"><span class="offer-kicker">Not on your shelves yet</span><strong>Visit Dreams: ${escHtml(offer.name)} →</strong></span>
      </button>`;
    } else if (qty <= 0) {
      baseBtn = `<button class="btn btn-offer btn-order" type="button" data-action="quick-order" data-id="${active.want}" title="Out of stock. Click to order one from the market and offer it straight away.">
        <span class="offer-ic"><img src="${iconURL(active.want)}" alt=""></span>
        <span class="offer-copy"><span class="offer-kicker">Out of stock · order &amp; offer</span><strong>${escHtml(it.name)}</strong></span>
        <span class="offer-pay">−${it.cost}c ${coinImg()}</span><kbd>1</kbd>
      </button>`;
    } else {
      baseBtn = `<button class="btn btn-offer" type="button" data-action="offer-base" title="Offer ${escHtml(it.name)} on its own for the fair price. A sale is guaranteed.">
        <span class="offer-ic"><img src="${iconURL(active.want)}" alt=""></span>
        <span class="offer-copy"><span class="offer-kicker">Offer their wish</span><strong>${escHtml(it.name)}</strong></span>
        <span class="offer-pay">+${it.price}c ${coinImg()}</span><kbd>1</kbd>
      </button>`;
    }
    const labelCore = `<span class="plus-glyph">＋</span> Add a Plus One <span style="opacity:.5">·</span> soft spot <b>${escHtml(softLabel(active.soft))}</b> <span style="opacity:.5">·</span> <b>+${tip}c tip</b> &amp; <b>+${gain} Warmth</b>`;
    let plusBtns = '';
    if (inStockExtras.length) {
      plusBtns = inStockExtras.map((id, i) => `<button class="btn btn-plus" type="button" data-action="offer-plus" data-id="${id}" title="Offer ${escHtml(it.name)} and ${escHtml(ITEMS[id].name)} together. ${escHtml(ITEMS[id].name)} matches their soft spot for ${escHtml(softLabel(active.soft))}.">
        <span class="plus-plus">+</span><img src="${iconURL(id)}" alt=""><strong>${escHtml(ITEMS[id].name)}</strong><em>+${ITEMS[id].price}c</em>${i === 0 ? '<kbd>2</kbd>' : ''}
      </button>`).join('');
    } else if (matches.length) {
      const id = matches[0];
      plusBtns = `<button class="btn btn-plus btn-plus-order" type="button" data-action="quick-order-plus" data-id="${id}" title="Nothing matching is on the shelf yet. Click to order ${escHtml(ITEMS[id].name)} for ${ITEMS[id].cost} coins, then add it as a Plus One.">
        <span class="plus-plus">+</span><img src="${iconURL(id)}" alt=""><strong>${escHtml(ITEMS[id].name)}</strong><em>Out of stock · order ${ITEMS[id].cost}c</em>
      </button>`;
    } else {
      plusBtns = `<span class="no-extra">Nothing else on your shelves shares that soft spot yet — a simple gift is still lovely.</span>`;
    }
    let bargainHtml = '', footHtml = '';
    if (active.bargain) {
      let mood = '';
      if (active.bargainFailed) {
        bargainHtml = `<span class="bargain-note meh">“${escHtml(active.bargainFailLine || BARGAIN_NO[0])}”</span>`;
        if (active.bargainBonus > 0) bargainHtml += ` <span class="bargain-note yay">+${active.bargainBonus}c cheeky bonus still yours.</span>`;
      } else if (active.bargainSuccess >= 2) {
        bargainHtml = `<span class="bargain-note yay">Thoroughly charmed! +4c bonus will be tucked into this sale.</span>`;
      } else if (active.bargainSuccess === 1) {
        bargainHtml = `<button class="btn-bargain" type="button" data-action="bargain" title="Try your luck once more. Even a no still gets the fair sale — you only risk the extra +2.">Ask once more for <b>+2</b> <kbd>B</kbd></button><span class="mood">Mood: wavering</span><span class="bargain-note yay">+2c promised for this sale</span>`;
      } else {
        bargainHtml = `<button class="btn-bargain" type="button" data-action="bargain" title="This visitor enjoys a little banter. Ask for 2 extra coins. This first ask always lands; a later try might not.">Ask for a little more <b>+2</b> <kbd>B</kbd></button><span class="mood">Mood: generous</span>`;
      }
      footHtml = `<span class="foot-hint"><span class="tick">✓</span> Their fair sale is always guaranteed — a failed ask only forfeits the extra bonus.</span>`;
    } else {
      footHtml = `<span class="foot-hint"><span class="tick">✓</span> Fair price guaranteed. A Plus One is always optional — just a little more delight.</span>`;
    }
    let tillHint = '';
    if (!s.upgrades.wren) {
      const waiting = G.actors.find(x => x.kind === 'browse' && x.state === 'atRegister' && !x.paid);
      if (waiting) {
        const bid = actorHeldReplacement(waiting);
        if (bid) {
          const pay = ITEMS[bid].price + featuredBonusFor(bid) + (s.upgrades.rug ? 1 : 0);
          tillHint = `<button class="btn btn-till btn-till-mini" type="button" data-action="checkout" title="A browsing guest is waiting at the left end of the counter. Click them, or press Space, to ring up their find."><img src="${iconURL(bid)}" alt=""><span>Ring up ${escHtml(ITEMS[bid].name)}</span><span class="till-pay">+${pay}c</span><kbd>Space</kbd></button>`;
        }
      }
    }
    const portrait = actorPortraitURL(active);
    html = `<div class="dock-service">
      <div class="service-head">
        <div class="portrait-wrap ${(active.isRegular || active.isFriend) ? 'regular' : ''}"><img src="${portrait}" alt="${escHtml(active.name)}"></div>
        <div class="service-copy">
          <div class="who-row"><span class="who-name">${escHtml(active.name)}</span><span class="who-role">${escHtml(active.role)}</span>${active.isRegular ? `<span class="chip regular-chip">✦ Regular · page ${active.beatIndex + 1} of 3</span>` : ''}${active.isFriend ? '<span class="chip regular-chip">✦ Old friend</span>' : ''}${active.bargain ? '<span class="chip banter-chip">☼ Up for a little banter</span>' : ''}<span class="want-mini">hoping for <img src="${iconURL(active.want)}" alt=""><b>${escHtml(it.name)}</b></span></div>
          <p class="wish-line">“${escHtml(active.line)}”</p>
          <div class="soft-row"><span class="soft-label">A soft spot for</span>${tagSpan(active.soft, 'big')}<span class="soft-note">A matching extra makes a Plus One.</span></div>
        </div>
      </div>
      <div class="service-actions">${baseBtn}<div class="plus-area"><div class="plus-label">${labelCore}</div><div class="plus-buttons">${plusBtns}</div></div></div>
      <div class="service-foot">${bargainHtml}${footHtml}${tillHint}</div>
    </div>`;
  } else {
    const walking = G.wishes[0];
    const pending = G.actors.filter(a => a.kind === 'browse' && a.state === 'atRegister' && !a.paid);
    const till = !s.upgrades.wren ? pending[0] : null;
    const doable = canSpawnNext();
    let title = 'The shop is open.', kicker = 'A quiet moment', copy = 'Restock the shelves or dream about a new corner. Visitors will wander in whenever you’re ready.';
    if (walking) {
      kicker = 'Someone’s coming over';
      copy = `A visitor is just stepping in from the street. Take a breath, pet the cat, or straighten a shelf.`;
    }
    let tillBtn = '';
    if (till) {
      const id = actorHeldReplacement(till);
      if (id) {
        const pay = ITEMS[id].price + featuredBonusFor(id) + (s.upgrades.rug ? 1 : 0) + (s.upgrades.wren ? 1 : 0);
        tillBtn = `<button class="btn btn-till" type="button" data-action="checkout" title="Ring up this browsing guest's find. You can also click them, or press Space."><img src="${iconURL(id)}" alt=""><span>Ring up ${escHtml(ITEMS[id].name)}</span><span class="till-pay">+${pay}c ${coinImg()}</span><kbd>Space</kbd></button>`;
      }
    }
    const inviteLabel = doable ? 'Ring the door chime' : (G.wishes.length >= 3 ? 'Three guests are waiting' : 'The shop is full of guests');
    html = `<div class="dock-idle-inner">
      <div class="doorbell-badge"><img src="${iconURL(till ? (till.heldItem || 'coin') : 'bell')}" alt=""></div>
      <div class="idle-copy"><div class="dock-kicker">${kicker}</div><h2 class="idle-title">${walking ? 'A visitor is on the way to the counter.' : (till ? 'A browsing guest is ready at the till.' : title)}</h2><p class="idle-line">${copy}${walking && walking.kind === 'wish' ? `<span class="idle-wait"><span class="wander-name">${escHtml(walking.name)}</span> is walking over.</span>` : ''}</p></div>
      <div class="idle-actions">${tillBtn}<button class="btn btn-invite" type="button" data-action="invite" ${doable ? '' : 'disabled'} title="${doable ? 'Welcome the next visitor in right away. A gentle door chime rings as they enter.' : 'Serve a visitor at the counter before inviting more.'}"><span class="btn-glyph">✦</span> ${inviteLabel} <kbd>N</kbd></button></div>
    </div>`;
  }
  dock.innerHTML = html;
}

// ---------- Letters over the counter: story pages, receipts, parcel, certificate, help ----------
function openModal(type, html) {
  const root = $id('modalRoot');
  G.modal = { type };
  G.paused = true;
  if (G.keys) G.keys.clear();
  G._lastFocus = document.activeElement;
  root.innerHTML = html;
  root.classList.remove('hidden');
  root.setAttribute('aria-label', type === 'story' ? 'A page for the journal' : type === 'receipt' ? 'Evening ledger' : type === 'parcel' ? 'Peddler’s parcel' : type === 'certificate' ? 'Neighbourhood Favourite certificate' : 'How to run a little magic shop');
  setTimeout(() => {
    const btn = root.querySelector('.modal-actions .btn-modal') || root.querySelector('button:not(.modal-close-x)');
    if (btn && btn.focus) btn.focus({ preventScroll: true });
  }, 40);
  hideHoverTip();
}
function hideModal() {
  const root = $id('modalRoot'); if (!root) return;
  root.classList.add('hidden'); root.innerHTML = '';
  G.modal = null; G.paused = false;
  if (G._lastFocus && G._lastFocus.focus && document.contains(G._lastFocus)) {
    try { G._lastFocus.focus({ preventScroll: true }); } catch (_) {}
  }
  G._lastFocus = null;
}
function showStoryModal(info) {
  const s = G.state;
  const html = `<div class="modal-card story-card">
    <div class="dialog-flourish">✦ &nbsp;✦&nbsp; ✦</div>
    <div class="story-head">
      <div class="story-pic"><img src="${info.portrait}" alt="${escHtml(info.name)}"></div>
      <div class="story-headline"><div class="modal-kicker">A page for the journal · Chapter ${info.beat + 1} of 3</div><h2>${escHtml(info.title)}</h2><div class="story-byline">${escHtml(info.name)} · ${escHtml(info.role)}</div></div>
    </div>
    <div class="story-body">${info.lines.map(p => `<p>${escHtml(p)}</p>`).join('')}<p class="story-stamp">Written on Day ${s.day}, with a little care. ✦</p></div>
    <div class="modal-actions"><button class="btn-modal" type="button" data-action="story-close">Tuck this memory away <span aria-hidden="true">✿</span></button></div>
  </div>`;
  openModal('story', html);
  if (G.audio) G.audio.storyChime();
}
function closeStory() {
  hideModal();
  if (!maybeCelebrateCertificate()) {
    showToast('A new page for the journal. ✦', 'quiet', 2200);
    refreshAll();
  } else refreshAll();
}
function showReceiptModal(info) {
  const tags = info.nextFeatured.map(t => tagSpan(t)).join(' ');
  const pagesLine = info.pages > 0 ? `<p class="receipt-mini">✿ ${info.pages} new journal page${info.pages === 1 ? '' : 's'} today — stories, small wonders, and wares that found their place.</p>` : '';
  const html = `<div class="modal-card receipt-card"><div class="receipt-paper">
    <div class="receipt-top"><img class="receipt-little" src="${iconURL('lamp')}" alt=""><h2 class="receipt-title">Until tomorrow</h2><div class="receipt-day">Day ${info.day} · ${escHtml(info.title)} · evening ledger</div></div>
    <div class="receipt-divider"></div>
    <div class="receipt-row"><span class="label">Coins earned by the shop</span><span class="value gain">+${info.earned}</span></div>
    <div class="receipt-row"><span class="label">Spent on wares &amp; little dreams</span><span class="value">−${info.spent}</span></div>
    <div class="receipt-row"><span class="label">Wishes granted</span><span class="value">${info.wish}</span></div>
    <div class="receipt-row"><span class="label">Browsing sales gently wrapped</span><span class="value">${info.browse}</span></div>
    <div class="receipt-row"><span class="label">Little extras loved</span><span class="value">${info.delighted}</span></div>
    <div class="receipt-divider"></div>
    <div class="receipt-row big"><span class="label">Warmth grown today</span><span class="value warm">+${info.warmthGained}</span></div>
    ${pagesLine}
    <p class="receipt-note">${escHtml(info.note)}</p>
    <p class="receipt-whisper">Tomorrow’s village whisper: folk are longing for ${tags}.</p>
    <div class="receipt-row" style="margin-top:11px;justify-content:center"><span class="label" style="font-family:var(--serif);font-style:italic;font-size:12px">Coins tucked safely in the till: <b style="font-style:normal;color:#94702f">${info.coins}</b></span></div>
  </div>
  <div class="modal-actions receipt-actions"><button class="btn-modal" type="button" data-action="next-day">Draw the curtains until morning <span aria-hidden="true">☾</span></button></div>
  </div>`;
  openModal('receipt', html);
}
function parcelUnopenedHtml() {
  return `<div class="modal-card parcel-card">
    <div class="parcel-art"><img src="${iconURL('parcel')}" alt="A brown paper parcel tied with sage ribbon"></div>
    <div class="modal-kicker">A small surprise by the door</div>
    <h2>Peddler’s parcel</h2>
    <p>A travelling peddler left a parcel tied with sage ribbon. It is far too interesting to save for later.</p>
    <div class="parcel-unopened"><span class="ribbon-whisper">One small curio, one sample ware, and no peeking until you untie it.</span></div>
    <div class="modal-actions"><button class="btn-modal" type="button" data-action="untie-parcel">Untie the ribbon <span aria-hidden="true">✦</span></button><button class="btn-modal secondary" type="button" data-action="parcel-later">Leave it by the door</button></div>
  </div>`;
}
function showParcelModal(reveal) {
  if (!reveal) { openModal('parcel', parcelUnopenedHtml()); return; }
  const { curio, had, dupeCoins, sample, firstSample } = reveal;
  const html = `<div class="modal-card parcel-card">
    <div class="parcel-art"><img src="${iconURL('parcel')}" alt="The opened peddler's parcel"></div>
    <div class="modal-kicker">A small surprise, unwrapped</div>
    <h2>Look what was inside</h2>
    <div class="parcel-reveal">
      <div class="curio-art"><img src="${iconURL(curio.id)}" alt="${escHtml(curio.name)}"></div>
      <div class="reveal-copy"><span class="reveal-kicker">A curio for the journal shelf</span><strong>${escHtml(curio.name)}</strong><p>${escHtml(curio.flavor)}</p>${had ? `<p class="parcel-dupe">A duplicate — traded for ${dupeCoins} lovely coins. ✓</p>` : `<p class="parcel-dupe">New to your collection of small wonders. ✦</p>`}</div>
    </div>
    <div class="parcel-sample"><img src="${iconURL(sample)}" alt=""><span><b>+1 ${escHtml(ITEMS[sample].name)}</b> was also tucked inside for your shelf — ready for a visitor.${firstSample ? ' A new ware blooms in the journal.' : ''}</span></div>
    <small class="odds">Every curio is equally likely. Duplicates trade for 3 coins. Come back tomorrow for another parcel.</small>
    <div class="modal-actions"><button class="btn-modal" type="button" data-action="parcel-close">Tuck it into the journal <span aria-hidden="true">✿</span></button></div>
  </div>`;
  openModal('parcel', html);
}
function showCertificateModal() {
  const s = G.state;
  s.certificateSeen = true;
  saveState();
  const cols = ['#eab45f', '#df7f88', '#68aa92', '#ad98e3', '#f3d277', '#e59372'];
  const confetti = Array.from({ length: 26 }, (_, i) => `<span class="confetti-bit" style="left:${3 + (i * 37) % 94}%;background:${cols[i % cols.length]};height:${8 + (i % 3) * 3}px;animation-delay:${((i * 13) % 30) / 10}s;animation-duration:${4 + (i % 4) * 0.8}s"></span>`).join('');
  const totalSales = s.totals.wishServed + s.totals.browseServed;
  const html = `<div class="modal-card certificate-modal"><div class="certificate">
    ${confetti}
    <div class="cert-watermark"><img src="${iconURL('lamp')}" alt=""></div>
    <div class="cert-kicker">By warm regard of the whole street</div>
    <h2>Neighbourhood Favourite</h2>
    <div class="cert-for">granted to Hearth &amp; Hollow on Day ${s.day}</div>
    <div class="cert-seal-big" aria-hidden="true">✦</div>
    <p class="cert-body">For a little shop that remembers what people need, and always seems to have one more warm thing on the shelf.</p>
    <div class="cert-stats">${s.totals.regularBeats} story pages · ${s.totals.delighted} little extras · ${totalSales} happy customers</div>
    <div class="cert-signatures">
      <div class="cert-signature">Tavi, Apprentice Mage<small>ink still drying</small></div>
      <div class="cert-signature">Bramble, Night Watch<small>with crumbs on the seal</small></div>
      <div class="cert-signature">Marigold &amp; the Garden<small>by order of the fireflies</small></div>
      <div class="cert-signature">Pim, Courier<small>Here, on the map ✦</small></div>
    </div>
  </div>
  <div class="modal-actions"><button class="btn-modal" type="button" data-action="cert-close">Keep the shop open <span aria-hidden="true">✦</span></button></div>
  </div>`;
  openModal('certificate', html);
  if (G.audio) { G.audio.upgrade(); }
  saveState();
  refreshAll();
}
function closeCertificate() {
  hideModal();
  if (G.audio) G.audio.storyChime();
  showToast('Endless lanterns await. Hearth & Hollow stays open for as long as you like.', 'dream', 3500);
  refreshAll();
}
function showHelpModal() {
  const s = G.state;
  const html = `<div class="modal-card help-card">
    <button class="modal-close-x" type="button" data-action="help-close" aria-label="Close how to play">×</button>
    <div class="modal-kicker">A little guide to a cozy shop</div>
    <h2>How to keep a magic shop</h2>
    <p class="help-lead">You never lose here, and nothing expires. There are only three little pleasures: <b>notice what someone needs</b>, <b>offer the right thing</b>, and <b>watch your room become yours</b>.</p>
    <div class="help-grid">
      <div class="help-tip"><div class="help-num">1</div><strong>Read the wish</strong><p>A visitor at the counter shows the ware they hope for, an expressive little face, and a <b>soft spot</b> tag. Offering the wished-for ware always makes a fair sale.</p></div>
      <div class="help-tip"><div class="help-num">2</div><strong>Add a little extra</strong><p>If you also stock something <b>sharing their soft spot</b>, offer a <b>Plus One</b> for a warm tip, extra coins and Warmth. The little colored tags on each ware are your clue. It is always optional.</p></div>
      <div class="help-tip"><div class="help-num">3</div><strong>Make it yours</strong><p>Browsing guests pay at the left end of the counter — click them or press <kbd>Space</kbd>. Spend coins in <b>Dreams</b> on new shelves and small comforts. Every dream visibly changes the room.</p></div>
    </div>
    <div class="help-shortcuts">
      <span><kbd>Click</kbd> the floor to walk</span><span><kbd>W A S D</kbd> / arrows also walk</span><span><kbd>1</kbd> offer the wish</span><span><kbd>2</kbd> first Plus One</span><span><kbd>Space</kbd> ring up a browsing guest</span><span><kbd>N</kbd> chime the next visitor</span><span><kbd>B</kbd> try a marked bargain</span><span><kbd>Esc</kbd> tuck a letter away</span>
    </div>
    <p class="help-footnote">A marked visitor with a coin-chip enjoys a little banter: the first “Ask for a little more” always earns +2 coins, and a daring second try may fail without harming the fair sale. Regulars carry three short chapters each. Reach <b>16 Warmth</b> and finish all four to earn <b>Neighbourhood Favourite</b> — then keep going as long as you like.</p>
    <p class="help-footnote" style="margin-top:7px">Your shop saves on its own in this browser. <b>Goods</b> shows the market, the daily whisper, the peddler’s parcel, and little <b>↻ Auto</b> switches once you own Self-Refilling Shelves. Close shop whenever you feel like it — there is no clock.</p>
    <div class="modal-actions"><button class="btn-modal" type="button" data-action="help-close">Back to the shop <span aria-hidden="true">✦</span></button></div>
  </div>`;
  openModal('help', html);
}
function scrollDreamTo(id) {
  const el = document.querySelector(`.dream-card[data-upgrade="${id}"]`);
  if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
}
function updateTabDots() {
  const s = G.state; const goods = document.querySelector('.tab[data-tab="goods"]');
  if (!goods || !s) return;
  let dot = goods.querySelector('.tab-dot');
  if (!s.parcelOpened) { if (!dot) { dot = document.createElement('span'); dot.className = 'tab-dot'; goods.appendChild(dot); } }
  else if (dot) dot.remove();
  const journal = document.querySelector('.tab[data-tab="journal"]');
  if (journal) {
    let jd = journal.querySelector('.tab-dot');
    const wants = warmthGoalMet() && !s.certificateSeen;
    if (wants) { if (!jd) { jd = document.createElement('span'); jd.className = 'tab-dot'; journal.appendChild(jd); } }
    else if (jd) jd.remove();
  }
}
function refreshAll() {
  if (!G.state) return;
  refreshTop();
  refreshActiveTab();
  renderDock();
  updateTabDots();
  syncSidebarHeight();
}
function refreshLive() {
  if (!G.state) return;
  refreshTop();
  renderDock();
  updateTabDots();
  syncSidebarHeight();
}
function syncSidebarHeight() {
  const stage = document.querySelector('.stage'), side = document.querySelector('.sidebar');
  if (!stage || !side) return;
  if (window.matchMedia('(max-width: 920px)').matches) { side.style.height = ''; return; }
  const vp = stage.querySelector('.viewport'), dock = stage.querySelector('.dock');
  if (!vp || !dock) return;
  const gap = parseFloat(getComputedStyle(stage).rowGap || '10') || 10;
  // Measure the stage's own content, not its stretched grid row (which would feed back into the sidebar).
  side.style.height = Math.ceil(vp.getBoundingClientRect().height + dock.getBoundingClientRect().height + gap) + 'px';
}
function hideHoverTip() {
  const tip = $id('hoverTip'); if (tip) tip.classList.remove('show');
  if (G.hover) G.hover = { kind: null, actor: null };
}
