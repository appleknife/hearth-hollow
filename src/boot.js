// ---------- Startup, input, the animation loop, and the title screen ----------
function initStaticIcons() {
  document.querySelectorAll('img[data-icon]').forEach(img => { img.src = iconURL(img.dataset.icon); });
}
function configureTitle(saved) {
  const begin = $id('beginBtn'), cont = $id('continueBtn'), foot = $id('titleFoot');
  if (saved) {
    cont.hidden = false; cont.textContent = `Continue · Day ${saved.day}`; cont.style.order = '-1';
    cont.className = 'btn-big btn-gold'; begin.className = 'btn-big btn-ghost'; begin.textContent = 'Begin a new shop';
    foot.textContent = 'A saved little shop is waiting for you';
  } else {
    cont.hidden = true; cont.style.order = ''; cont.className = 'btn-big btn-ghost';
    begin.className = 'btn-big btn-gold'; begin.textContent = 'Open the Shop';
    foot.textContent = 'No timers  ·  no rent  ·  no losing';
  }
}
function hideTitle() {
  const ts = $id('titleScreen');
  ts.classList.add('hide');
  setTimeout(() => { if (G.started) ts.style.display = 'none'; }, 60);
}
function beginTheMorning(isNew) {
  const s = G.state;
  G.started = true; G.paused = false; G.modal = null; G.viewportDusk = false;
  $id('modalRoot').classList.add('hidden'); $id('modalRoot').innerHTML = '';
  $id('app').dataset.started = 'true';
  G.particles = []; G.floaters = []; G.catPurr = 0; G.nextId = 1; G._orderPop = null; G._popUpgrade = null; G.hover = { kind: null, actor: null };
  G.audio.start(); G.audio.setMuted(!!s.settings.muted);
  hideTitle();
  document.body.classList.remove('title-open');
  G.tab = 'goods'; switchTab('goods');
  beginDaySchedule();
  hideWalkHint(false); G.walkHintHidden = false;
  refreshAll();
  saveState();
  G.audio.morning();
  if (isNew) showToast('Day 1 · First Light — open the door and take your time.', 'dream', 3800);
  else showToast(`Welcome back · Day ${s.day} · ${dayTitle(s.day)}`, 'dream', 3000);
}
function hideWalkHint(permanent) {
  const el = $id('walkHint'); if (!el) return;
  if (permanent) { G.walkHintHidden = true; el.classList.add('fade'); }
  else if (!G.walkHintHidden) el.classList.remove('fade');
}
function goToOffering(itemId) {
  const cat = ITEMS[itemId].cat, upId = CATEGORIES[cat].offer;
  if (!upId) return;
  switchTab('dreams');
  if (G.audio) G.audio.click();
  setTimeout(() => scrollDreamTo(upId), 30);
  showToast(`The ${UPGRADE_MAP[upId].name} in Dreams is the little shelf that holds ${ITEMS[itemId].name}.`, 'quiet', 3000);
}
function currentWish() { const a = G.wishes[0]; return a && a.state === 'atCounter' ? a : null; }
function wishPrimaryAction() {
  const a = currentWish(); if (!a || G.paused) return;
  const s = G.state;
  if (!isItemUnlocked(s, a.want)) { goToOffering(a.want); return; }
  if (s.stock[a.want] <= 0) { if (orderItem(a.want)) serveWish(a, null); return; }
  serveWish(a, null);
}
function handleAction(action, id) {
  const s = G.state; if (!s) return;
  switch (action) {
    case 'order': orderItem(id); break;
    case 'auto': toggleAuto(id); break;
    case 'buy-upgrade': buyUpgrade(id); break;
    case 'offer-base': { const a = currentWish(); if (a) serveWish(a, null); break; }
    case 'offer-plus': { const a = currentWish(); if (a) serveWish(a, id); break; }
    case 'quick-order': {
      const a = currentWish();
      if (orderItem(id) && a && G.wishes[0] === a) serveWish(a, null);
      break;
    }
    case 'quick-order-plus': orderItem(id); break;
    case 'goto-offering': goToOffering(id); break;
    case 'bargain': { const a = currentWish(); if (a) askBargain(a); break; }
    case 'checkout': checkoutAny(); break;
    case 'invite': inviteNext(); break;
    case 'open-parcel': if (!s.parcelOpened) { if (G.audio) G.audio.click(); showParcelModal(null); } break;
    case 'untie-parcel': parcelRevealModal(); break;
    case 'parcel-later': hideModal(); refreshAll(); break;
    case 'parcel-close': hideModal(); if (G.audio) G.audio.storyChime(); showToast('One more small wonder on the journal shelf. ✦', 'dream', 2200); refreshAll(); break;
    case 'story-close': closeStory(); break;
    case 'next-day': nextDay(); break;
    case 'cert-close': closeCertificate(); break;
    case 'show-certificate': if (warmthGoalMet() || s.certificateSeen) showCertificateModal(); break;
    case 'help-close': hideModal(); refreshAll(); break;
  }
}
function bindUI() {
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-action]');
    if (el) { if (el.disabled) return; handleAction(el.dataset.action, el.dataset.id); return; }
    if (e.target && e.target.id === 'modalRoot' && G.modal) {
      if (G.modal.type === 'help') { hideModal(); refreshAll(); }
      else if (G.modal.type === 'story') closeStory();
    }
  });
  document.querySelectorAll('.tab').forEach(btn => {
    btn.addEventListener('click', () => {
      if (G.audio && G.started) G.audio.click();
      switchTab(btn.dataset.tab);
    });
  });
  $id('soundBtn').addEventListener('click', () => toggleSound());
  $id('helpBtn').addEventListener('click', () => { if (G.audio) G.audio.click(); showHelpModal(); });
  $id('closeBtn').addEventListener('click', () => { if (!G.paused) closeShop(); });
  $id('beginBtn').addEventListener('click', () => {
    if (G.started) return;
    if (G.saveExists) {
      if (!G.armedReset) {
        G.armedReset = true;
        $id('beginBtn').textContent = 'Begin anew? Click again';
        $id('titleFoot').textContent = 'This clears the saved shop and starts a fresh first morning';
        clearTimeout(G._resetTimer);
        G._resetTimer = setTimeout(() => { if (!G.started) { G.armedReset = false; configureTitle(G.saveExists ? G.state : null); } }, 4200);
        return;
      }
      clearTimeout(G._resetTimer);
    }
    clearSave(); G.armedReset = false;
    G.state = newState();
    beginTheMorning(true);
  });
  $id('continueBtn').addEventListener('click', () => {
    if (G.started) return;
    if (!G.saveExists) { configureTitle(null); return; }
    beginTheMorning(false);
  });
  // Gentle keyboard shortcuts.
  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const key = (e.key || '').toLowerCase();
    if (key === 'escape' && G.modal) {
      e.preventDefault();
      if (G.modal.type === 'story') closeStory();
      else if (G.modal.type === 'certificate') closeCertificate();
      else if (G.modal.type === 'help' || G.modal.type === 'parcel') { hideModal(); refreshAll(); }
      return;
    }
    if (!G.started || G.paused) return;
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's'].includes(key)) {
      G.keys.add(key); e.preventDefault(); return;
    }
    if (key === '1') { e.preventDefault(); wishPrimaryAction(); return; }
    if (key === '2') {
      e.preventDefault(); const a = currentWish(); if (!a) return;
      const matches = matchingExtras(a.want, a.soft);
      const inStock = matches.filter(id => G.state.stock[id] > 0);
      if (inStock.length) serveWish(a, inStock[0]); else if (matches.length) orderItem(matches[0]);
      return;
    }
    if (key === 'b') { e.preventDefault(); const a = currentWish(); if (a && a.bargain) askBargain(a); return; }
    if (key === 'n') { e.preventDefault(); inviteNext(); return; }
    if (e.code === 'Space' || key === ' ') { e.preventDefault(); checkoutAny(); return; }
  });
  window.addEventListener('keyup', e => { if (G.keys) G.keys.delete((e.key || '').toLowerCase()); });
  window.addEventListener('blur', () => { if (G.keys) G.keys.clear(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && G.keys) G.keys.clear(); });
}
function updatePlayer(dt) {
  const p = G.player; if (G.paused || !G.started) { p.moving = false; return; }
  let dx = 0, dy = 0, k = G.keys || new Set();
  if (k.has('a') || k.has('arrowleft')) dx -= 1;
  if (k.has('d') || k.has('arrowright')) dx += 1;
  if (k.has('w') || k.has('arrowup')) dy -= 1;
  if (k.has('s') || k.has('arrowdown')) dy += 1;
  if (dx || dy) { p.path = []; movePlayerWASD(dx, dy, dt); return; }
  if (p.path.length) {
    let remaining = 104 * dt; p.moving = true;
    while (remaining > 0 && p.path.length) {
      const tgt = p.path[0], ddx = tgt.x - p.x, ddy = tgt.y - p.y, dist = Math.hypot(ddx, ddy);
      if (dist <= remaining + 0.02) { p.x = tgt.x; p.y = tgt.y; remaining -= dist; p.path.shift(); }
      else { p.x += ddx / dist * remaining; p.y += ddy / dist * remaining; remaining = 0; }
    }
    if (!p.path.length) p.moving = false;
  } else p.moving = false;
}
function updateGame(dt) {
  G.catPurr = Math.max(0, G.catPurr - dt);
  if (!G.started || G.paused) return;
  updateEffects(dt);
  G.spawnTimer -= dt;
  if (G.spawnTimer <= 0) {
    if (canSpawnNext()) { spawnNext(false); G.spawnTimer = G.spawnEvery + (Math.random() * 0.8 - 0.4); }
    else G.spawnTimer = 0.65;
  }
  updateActors(dt);
  updatePlayer(dt);
}
function drawGame(t) {
  const view = { actors: G.actors, player: G.player, particles: G.particles, floaters: G.floaters, motes: G.motes, catPurr: G.catPurr };
  drawScene(G.ctx, view, G.state, t);
}

// ---------- Canvas pointing, hovering, and walking ----------
function eventToShop(e) {
  const r = G.canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * ROOM.w, y: (e.clientY - r.top) / r.height * ROOM.h, vx: e.clientX - r.left, vy: e.clientY - r.top, w: r.width, h: r.height };
}
function catHit(x, y) {
  if (!G.state.upgrades.cat) return false;
  return x >= ROOM.cat.x - 27 && x <= ROOM.cat.x + 30 && y >= ROOM.cat.y - 45 && y <= ROOM.cat.y + 5;
}
function hitTest(x, y) {
  if (catHit(x, y)) return { kind: 'cat', actor: null };
  const activeWish = currentWish();
  for (let i = G.actors.length - 1; i >= 0; i--) {
    const a = G.actors[i]; if (a.removed) continue;
    let clickable = false, kind = null;
    if (a.kind === 'browse' && a.state === 'atRegister' && !a.paid) { clickable = true; kind = 'checkout'; }
    if (a.kind === 'wish' && a === activeWish) { clickable = true; kind = 'wish'; }
    if (!clickable) continue;
    const top = a.y - 86, bottom = a.y + 4;
    if (Math.abs(x - a.x) <= 19 && y >= top && y <= bottom) return { kind, actor: a };
  }
  return null;
}
function tooltipForHit(hit) {
  if (!hit) return '';
  if (hit.kind === 'cat') return `<strong>Mochi</strong><small>Click to give him a little fuss · he’s purring</small>`;
  const a = hit.actor, s = G.state;
  if (hit.kind === 'checkout') {
    const id = actorHeldReplacement(a); if (!id) return '';
    const pay = ITEMS[id].price + featuredBonusFor(id) + (s.upgrades.rug ? 1 : 0) + (s.upgrades.wren ? 1 : 0);
    return `<strong>${escHtml(a.name)} is ready at the till</strong><small>Click to ring up ${escHtml(ITEMS[id].name)} · +${pay} coins</small>`;
  }
  if (hit.kind === 'wish') {
    const it = ITEMS[a.want];
    if (!isItemUnlocked(s, a.want)) return `<strong>${escHtml(a.name)} is hoping for ${escHtml(it.name)}</strong><small>Not on your shelves yet — click to find its little shelf in Dreams</small>`;
    if (s.stock[a.want] <= 0) return `<strong>${escHtml(a.name)} is hoping for ${escHtml(it.name)}</strong><small>Out of stock — click to order one for ${it.cost}c</small>`;
    return `<strong>${escHtml(a.name)} · ${escHtml(a.role)}</strong><small>Click to offer ${escHtml(it.name)} · +${it.price} coins</small>`;
  }
  return '';
}
function bindCanvas() {
  G.canvas.addEventListener('mousemove', e => {
    if (!G.started || G.paused) { hideHoverTip(); G.canvas.style.cursor = 'default'; return; }
    const p = eventToShop(e); const hit = hitTest(p.x, p.y);
    G.hover = hit ? { kind: hit.kind, actor: hit.actor || null } : { kind: null, actor: null };
    G.canvas.style.cursor = hit ? 'pointer' : 'default';
    const tip = $id('hoverTip');
    if (!hit) { tip.classList.remove('show'); return; }
    tip.innerHTML = tooltipForHit(hit);
    const left = Math.max(8, Math.min(p.w - 205, p.vx + 14));
    const top = Math.max(8, Math.min(p.h - 58, p.vy - 47));
    tip.style.left = left + 'px'; tip.style.top = top + 'px';
    tip.classList.add('show');
  });
  G.canvas.addEventListener('mouseleave', () => { hideHoverTip(); if (G.canvas) G.canvas.style.cursor = 'default'; });
  G.canvas.addEventListener('click', e => {
    if (!G.started || G.paused) return;
    const p = eventToShop(e); const hit = hitTest(p.x, p.y);
    if (hit) {
      if (hit.kind === 'cat') petCat();
      else if (hit.kind === 'checkout') completeBrowseSale(hit.actor);
      else if (hit.kind === 'wish') wishPrimaryAction();
      hideHoverTip();
      return;
    }
    movePlayerTo(p.x, p.y);
  });
}
let _lastFrameTs = 0;
function frame(ts) {
  requestAnimationFrame(frame);
  if (!_lastFrameTs) _lastFrameTs = ts;
  const dt = Math.min(0.05, Math.max(0.001, (ts - _lastFrameTs) / 1000));
  _lastFrameTs = ts;
  if (!G.ctx) return;
  updateGame(dt);
  drawGame(ts / 1000);
}
function boot() {
  G.canvas = $id('gameCanvas');
  G.ctx = G.canvas.getContext('2d');
  G.ctx.imageSmoothingEnabled = false;
  G.keys = new Set();
  G.motes = makeMotes();
  initStaticIcons();
  bindUI();
  bindCanvas();
  window.addEventListener('resize', () => { if (typeof syncSidebarHeight === 'function') syncSidebarHeight(); });
  const saved = loadSave();
  G.state = saved || newState();
  G.saveExists = !!saved;
  G.started = false; G.paused = true; G.tab = 'goods';
  configureTitle(saved);
  document.body.classList.add('title-open');
  refreshAll();
  drawGame(0);
  requestAnimationFrame(frame);
}
// Small read-only debug handle for tests and the curious shopkeeper.
window.__hearth = {
  G,
  get state() { return G.state; },
  snapshot() { return JSON.parse(JSON.stringify(G.state)); },
  startFresh() { clearSave(); G.state = newState(); beginTheMorning(true); },
  continueGame() { beginTheMorning(false); },
  spawnNext, serveWish, orderItem, buyUpgrade, closeShop, nextDay, inviteNext, checkoutAny, askBargain, revealParcel, petCat,
  matchingExtras
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
