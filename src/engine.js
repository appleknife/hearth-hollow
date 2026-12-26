// ---------- Game state, actors, economy, and save data ----------
const G = {
  state: null,
  audio: new CozyAudio(),
  started: false, paused: true, tab: 'goods',
  actors: [], wishes: [],
  events: [], eventIndex: 0, spawnTimer: 1.0, spawnEvery: 5.1,
  lastRandomKind: 'wish',
  player: { x: ROOM.keeper.x, y: ROOM.keeper.y, path: [], moving: false, expr: 'calm' },
  particles: [], floaters: [], motes: [],
  catPurr: 0, hover: { kind: null, actor: null },
  modal: null, armedReset: false, walkHintHidden: false,
  cardDeck: [], recentCards: [], nextId: 1,
  canvas: null, ctx: null, visualT: 0, lastTs: 0
};
WISH_CARDS.forEach((c, i) => c.id = i);

function newDayStats(state) {
  return { startCoins: state ? state.coins : START_COINS, startWarmth: state ? state.warmth : 0, earned: 0, spent: 0, wish: 0, browse: 0, delighted: 0, regular: 0, pages: 0, parcels: 0, warmthStart: state ? state.warmth : 0 };
}
function newState() {
  const s = {
    version: 1, day: 1, coins: START_COINS, warmth: 0, stock: {}, upgrades: {}, autoOff: {},
    story: { tavi: 0, bramble: 0, marigold: 0, pim: 0 },
    storyJournal: { tavi: [], bramble: [], marigold: [], pim: [] },
    discovered: {}, curios: {}, parcelOpened: false, certificateSeen: false,
    todayRegulars: [], dayStats: null, totals: { coinsEarned: 0, wishServed: 0, delighted: 0, browseServed: 0, regularBeats: 0, daysClosed: 0, purrs: 0 },
    settings: { muted: false }
  };
  for (const id of ITEM_ORDER) s.stock[id] = START_ITEMS.includes(id) ? 2 : 0;
  for (const id of START_ITEMS) s.discovered[id] = true;
  s.dayStats = newDayStats(s);
  return s;
}
function normalizeLoaded(raw) {
  if (!raw || raw.version !== 1) return null;
  const base = newState();
  const s = Object.assign(base, raw);
  s.stock = Object.assign({}, base.stock, raw.stock || {});
  s.upgrades = Object.assign({}, raw.upgrades || {});
  s.autoOff = Object.assign({}, raw.autoOff || {});
  s.story = Object.assign({}, base.story, raw.story || {});
  s.storyJournal = Object.assign({}, base.storyJournal, raw.storyJournal || {});
  s.discovered = Object.assign({}, base.discovered, raw.discovered || {});
  s.curios = Object.assign({}, raw.curios || {});
  s.todayRegulars = Array.isArray(raw.todayRegulars) ? raw.todayRegulars : [];
  s.totals = Object.assign({}, base.totals, raw.totals || {});
  s.settings = Object.assign({}, base.settings, raw.settings || {});
  if (!Array.isArray(s.dayStats) && s.dayStats) Object.assign(s.dayStats, newDayStats(s), raw.dayStats || {});
  if (!s.dayStats) s.dayStats = newDayStats(s);
  s.day = Math.max(1, Math.floor(s.day || 1));
  s.coins = Math.max(0, Math.floor(s.coins || 0));
  s.warmth = Math.max(0, Math.min(WARMTH_GOAL, Math.floor(s.warmth || 0)));
  for (const id of ITEM_ORDER) s.stock[id] = Math.max(0, Math.floor(s.stock[id] || 0));
  for (const r of REGULAR_ORDER) { s.story[r] = Math.max(0, Math.min(3, Math.floor(s.story[r] || 0))); if (!Array.isArray(s.storyJournal[r])) s.storyJournal[r] = []; }
  s.version = 1;
  return s;
}
function loadSave() {
  try { const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); return normalizeLoaded(raw); } catch (_) { return null; }
}
function saveState() {
  if (!G.state || !G.started) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(G.state)); } catch (_) {}
  G.saveExists = true;
}
function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (_) {} G.saveExists = false; }
function featuredBonusFor(...ids) {
  const f = featuredForDay(G.state.day);
  return ids.some(id => ITEMS[id].tags.some(t => f.includes(t))) ? 1 : 0;
}
function plusTip() { return 3 + (G.state.upgrades.cat ? 1 : 0) + (G.state.upgrades.ribbon ? 2 : 0); }
function warmthGoalMet() { return REGULAR_ORDER.every(r => G.state.story[r] >= 3) && G.state.warmth >= WARMTH_GOAL; }
function totalStock() { return ITEM_ORDER.reduce((n, id) => n + G.state.stock[id], 0); }
function discoverItem(id) {
  if (G.state.discovered[id]) return false;
  G.state.discovered[id] = true;
  G.state.dayStats.pages++;
  return true;
}
function currentFeatured() { return featuredForDay(G.state.day); }
function motifForSoft(soft) { return soft; }

// ---------- Tiny particles & floating text ----------
function spawnFloater(x, y, text, color = '#ffe391', maxLife = 1.25) {
  G.floaters.push({ x, y, text, color, vy: -16, life: maxLife, maxLife });
}
function spawnHearts(x, y, n = 6, colors = ['#f17f83', '#ffa19e', '#f5b0c2']) {
  for (let i = 0; i < n; i++) {
    G.particles.push({ type: 'heart', x: x + (Math.random() - 0.5) * 28, y: y + (Math.random() - 0.5) * 16, vx: (Math.random() - 0.5) * 32, vy: -24 - Math.random() * 38, gravity: 30, life: 1.1 + Math.random() * 0.5, fade: 0.75, color: colors[Math.floor(Math.random() * colors.length)] });
  }
}
function spawnStars(x, y, n = 6, colors = ['#ffe38a', '#fff0b4', '#9beece', '#f5b4c4']) {
  for (let i = 0; i < n; i++) {
    G.particles.push({ type: Math.random() < 0.55 ? 'star' : 'diamond', x: x + (Math.random() - 0.5) * 34, y: y + (Math.random() - 0.5) * 26, vx: (Math.random() - 0.5) * 46, vy: -20 - Math.random() * 34, gravity: 18, life: 0.9 + Math.random() * 0.5, fade: 0.65, size: 1 + Math.floor(Math.random() * 2), color: colors[Math.floor(Math.random() * colors.length)] });
  }
}
function spawnCoins(x, y, n = 8) {
  for (let i = 0; i < n; i++) {
    G.particles.push({ type: 'coin', x: x + (Math.random() - 0.5) * 22, y: y + Math.random() * 10, vx: 14 + Math.random() * 58, vy: -58 - Math.random() * 85, gravity: 90, life: 0.9 + Math.random() * 0.5, fade: 0.55, color: '#f3cf6d' });
  }
}
function spawnConfetti(x, y, n = 18) {
  const colors = ['#f6c36d', '#ef9ea8', '#8ed5c0', '#b3a1e8', '#ffeab0', '#e78979'];
  for (let i = 0; i < n; i++) {
    G.particles.push({ type: 'confetti', x: x + (Math.random() - 0.5) * 22, y: y + (Math.random() - 0.5) * 16, vx: (Math.random() - 0.5) * 92, vy: -24 - Math.random() * 86, gravity: 90, life: 1.25 + Math.random() * 0.7, fade: 0.9, size: 3 + Math.floor(Math.random() * 3), sy: 2 + Math.floor(Math.random() * 3), color: colors[i % colors.length] });
  }
}
function spawnPurrFx(x, y) {
  for (let i = 0; i < 6; i++) {
    G.particles.push({ type: i % 2 ? 'heart' : 'purr', x: x + (Math.random() - 0.5) * 24, y: y + (Math.random() - 0.5) * 12, vx: i % 2 ? (Math.random() - 0.5) * 16 : 12 + Math.random() * 20, vy: -11 - Math.random() * 17, gravity: -3, life: 0.95 + Math.random() * 0.45, fade: 0.7, color: i % 2 ? '#ffa19e' : '#fff0cb' });
  }
}
const UPGRADE_FX_SPOTS = { apothecary: [466, 96], storyteller: [568, 96], wandering: [466, 130], toymaker: [568, 130], lantern: [226, 42], rug: [282, 268], tea: [70, 334], cat: [304, 274], prism: [320, 36], self_refill: [130, 100], wren: [497, 312], ribbon: [575, 277] };
function updateEffects(dt) {
  for (const p of G.particles) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.gravity || 0) * dt; if (p.type === 'purr') p.vx += 12 * dt; }
  G.particles = G.particles.filter(p => p.life > 0);
  for (const f of G.floaters) { f.life -= dt; f.y += (f.vy || -12) * dt; }
  G.floaters = G.floaters.filter(f => f.life > 0);
}
function makeMotes() {
  const arr = [];
  let seed = 4821;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const cols = ['#ffe3a2', '#caedd9', '#fff1c5', '#a4d9cc', '#f6c690'];
  for (let i = 0; i < 26; i++) {
    arr.push({ x: 34 + Math.floor(rnd() * 570), y: 80 + Math.floor(rnd() * 290), sway: 4 + rnd() * 12, ph: rnd() * 6.28, sp: 0.45 + rnd() * 0.9, big: i % 5 === 0, col: cols[Math.floor(rnd() * cols.length)] });
  }
  return arr;
}

// ---------- Route helpers (the flight paths of little customers) ----------
function entryRoute(target) {
  const r = [{ x: ROOM.inner.x, y: ROOM.inner.y }];
  if (target.x <= 330) { r.push({ x: 336, y: 174 }); }
  else if (target.y >= 278) { r.push({ x: 336, y: 312 }); }
  else { r.push({ x: 416, y: 244 }); }
  r.push({ x: target.x, y: target.y });
  return r;
}
function exitPath() { return [{ x: 336, y: 246 }, { x: 336, y: 350 }, { x: 336, y: 414 }]; }
function shelfToRegister(target) { return [{ x: 336, y: 250 }, { x: target.x, y: target.y }]; }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function shuffle(arr) { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }

// ---------- Card decks & visitor creation ----------
function cardEligible(c) {
  if (!isItemUnlocked(G.state, c.want)) return false;
  return ITEM_ORDER.some(id => id !== c.want && isItemUnlocked(G.state, id) && ITEMS[id].tags.includes(c.soft));
}
function refillCardDeck() {
  let pool = WISH_CARDS.filter(cardEligible);
  const fresh = pool.filter(c => !G.recentCards.includes(c.id));
  if (fresh.length) pool = fresh;
  shuffle(pool);
  G.cardDeck = pool.slice();
}
function drawWishCard() {
  for (let tries = 0; tries < 12; tries++) {
    if (!G.cardDeck.length) refillCardDeck();
    if (!G.cardDeck.length) return null;
    const c = G.cardDeck.pop();
    if (!cardEligible(c)) continue;
    G.recentCards.push(c.id); if (G.recentCards.length > 4) G.recentCards.shift();
    return c;
  }
  return null;
}
function pickFriendCard(arch) {
  // After a regular's three chapters are written, they still drop by as dear friends with everyday wishes.
  const pool = WISH_CARDS.filter(c => c.arch === arch && cardEligible(c));
  if (!pool.length) return null;
  const fresh = pool.filter(c => !G.recentCards.includes(c.id));
  const c = pick(fresh.length ? fresh : pool);
  G.recentCards.push(c.id); if (G.recentCards.length > 4) G.recentCards.shift();
  return c;
}
function chooseBrowseItem(arch) {
  if (!arch || !G.state) return null;
  const fav = ARCHETYPES[arch].favorite, feat = currentFeatured();
  let best = null, total = 0;
  for (const id of ITEM_ORDER) {
    if (G.state.stock[id] <= 0 || !isItemUnlocked(G.state, id)) continue;
    let w = 1;
    for (const t of ITEMS[id].tags) { if (fav.includes(t)) w += 2.5; if (feat.includes(t)) w += 3.3; }
    total += w;
    if (!best || Math.random() * total < w) best = id;
  }
  return best;
}
function makeBrowseActor(arch) {
  const A = ARCHETYPES[arch];
  const palette = pick(A.palettes);
  const desired = chooseBrowseItem(arch);
  const target = desired ? CATEGORIES[ITEMS[desired].cat].spot : CATEGORIES[pick(Object.keys(CATEGORIES).filter(cat => isCategoryUnlocked(G.state, cat)))].spot;
  const jx = ((G.nextId * 7) % 13) - 6, jy = ((G.nextId * 3) % 5) - 2;
  const spot = { x: target[0] + jx, y: target[1] + jy };
  const actor = {
    id: G.nextId++, kind: 'browse', arch, name: pick(A.names), role: A.label, lookId: arch, look: { ...palette },
    lookKey: arch + JSON.stringify(palette), x: ROOM.spawn.x, y: ROOM.spawn.y, phase: Math.random() * 6.28, speed: 94 + Math.random() * 8,
    state: 'toShelf', path: entryRoute(spot), targetSpot: spot, heldItem: null, desired, regSlot: null, paid: false,
    expression: 'calm', moving: true, timer: 0, phaseTime: 0
  };
  return actor;
}
function makeWishActorFromCard(card, regularId) {
  let arch = card.arch, name, role, look, lookId, isRegular = false, beatIndex = -1, storyTitle = null, storyLines = null;
  if (regularId) {
    const reg = REGULARS[regularId], bi = G.state.story[regularId], beat = reg.beats[bi];
    arch = reg.arch; name = reg.name; role = reg.role; look = { ...REG_LOOKS[regularId] }; lookId = regularId; isRegular = true; beatIndex = bi;
    storyTitle = beat.title; storyLines = beat.story;
    card = { arch, want: beat.want, soft: beat.soft, line: beat.line };
  } else {
    const A = ARCHETYPES[arch]; const palette = pick(A.palettes);
    name = pick(A.names); role = A.label; look = { ...palette }; lookId = arch;
  }
  const bargainChance = arch === 'knight' ? 0.7 : arch === 'collector' ? 0.62 : arch === 'hedge' ? 0.28 : arch === 'courier' ? 0.22 : 0.1;
  const actor = {
    id: G.nextId++, kind: 'wish', arch, name, role, isRegular, regularId: regularId || null, beatIndex, storyTitle, storyLines, lookId, look,
    lookKey: arch + JSON.stringify(look), x: ROOM.spawn.x, y: ROOM.spawn.y, phase: Math.random() * 6.28, speed: 102 + Math.random() * 8,
    want: card.want, soft: card.soft, line: card.line, state: 'toCounter', path: [], moving: true, expression: 'calm',
    bargain: !isRegular && Math.random() < bargainChance, bargainSuccess: 0, bargainBonus: 0, bargainFailed: false, bargainLast: null,
    reactionTimer: 0, thanks: '', paid: false
  };
  if (isRegular) actor.expression = 'calm';
  return actor;
}
function ensureNextEvent() {
  while (G.eventIndex >= G.events.length) {
    const friends = REGULAR_ORDER.filter(id => G.state.story[id] >= 3);
    let kind;
    if (friends.length && Math.random() < 0.24) kind = 'friend';
    else {
      kind = Math.random() < 0.56 ? 'wish' : 'browse';
      if (kind === G.lastRandomKind && Math.random() < 0.3) kind = kind === 'wish' ? 'browse' : 'wish';
      if (kind === 'wish' && !G.cardDeck.length && !WISH_CARDS.some(cardEligible)) kind = 'browse';
    }
    G.lastRandomKind = kind;
    G.events.push(kind === 'friend' ? { type: 'friend', reg: pick(friends) } : { type: kind });
  }
  return G.events[G.eventIndex];
}
function buildDayEvents() {
  const pending = REGULAR_ORDER.filter(id => G.state.story[id] < 3 && !G.state.todayRegulars.includes(id));
  const events = [];
  pending.forEach((rid, idx) => {
    events.push({ type: 'regular', reg: rid });
    if (idx < pending.length - 1) events.push({ type: idx % 2 === 0 ? 'browse' : 'wish' });
    else events.push({ type: 'browse' });
  });
  G.events = events; G.eventIndex = 0; G.lastRandomKind = 'browse';
}
function canSpawnNext() {
  return G.started && !G.paused && G.wishes.length < 3 && G.actors.length < 24;
}
function spawnNext(manual = false) {
  if (!G.started || G.paused) return false;
  if (G.wishes.length >= 3) { if (manual) showToast('The counter is cozy with three visitors already. Serve someone first.', 'quiet', 2100); return false; }
  if (G.actors.length >= 24) { if (manual) showToast('The shop is wonderfully full just now. Give everyone a moment.', 'quiet', 2100); return false; }
  const ev = ensureNextEvent();
  let actor = null;
  if (ev.type === 'regular') {
    const rid = ev.reg;
    if (G.state.story[rid] >= 3) { G.eventIndex++; return spawnNext(manual); }
    const bi = G.state.story[rid], beat = REGULARS[rid].beats[bi];
    actor = makeWishActorFromCard({ arch: REGULARS[rid].arch, want: beat.want, soft: beat.soft, line: beat.line }, rid);
  } else if (ev.type === 'wish') {
    const card = drawWishCard();
    if (!card) { G.eventIndex++; return spawnNext(manual); }
    actor = makeWishActorFromCard(card, null);
  } else if (ev.type === 'friend') {
    const reg = REGULARS[ev.reg];
    if (!reg || G.state.story[ev.reg] < 3) { G.eventIndex++; return spawnNext(manual); }
    const card = pickFriendCard(reg.arch);
    if (!card) { G.eventIndex++; return spawnNext(manual); }
    actor = makeWishActorFromCard(card, null);
    actor.name = reg.name; actor.role = reg.role; actor.isFriend = true;
    actor.look = { ...REG_LOOKS[ev.reg] }; actor.lookId = ev.reg;
    actor.lookKey = reg.arch + JSON.stringify(actor.look);
    actor.expression = 'pleased';
  } else {
    const arch = pick(Object.keys(ARCHETYPES));
    actor = makeBrowseActor(arch);
  }
  G.eventIndex++;
  G.actors.push(actor);
  if (actor.kind === 'wish') {
    G.wishes.push(actor);
    const idx = G.wishes.length - 1;
    const target = idx === 0 ? ROOM.active : ROOM.wait[idx - 1];
    actor.queueIndex = idx;
    actor.path = entryRoute(target);
    actor.state = 'toCounter';
  }
  if (manual) { G.spawnTimer = Math.max(G.spawnTimer, 1.6); }
  if (G.audio) G.audio.doorBell();
  G._popDock = true;
  refreshLive();
  return true;
}
function inviteNext() { return spawnNext(true); }
function promoteWishes() {
  G.wishes.forEach((a, i) => {
    const target = i === 0 ? ROOM.active : ROOM.wait[i - 1];
    if (a.state === 'atCounter' && i === 0) return;
    if (a.state === 'toCounter' && i === 0 && !a.path.length) { a.state = 'atCounter'; return; }
    // The wish queue lives on the sunny side of the counter; every slot is a clear stroll to the next.
    a.path = [{ x: target.x, y: target.y }];
    a.state = 'toCounter'; a.moving = true; a.queueIndex = i;
  });
}
function freeRegSlot() {
  const used = new Set(G.actors.filter(a => a.regSlot != null && !a.paid && a.state !== 'leaving' && a.state !== 'react').map(a => a.regSlot));
  for (let i = 0; i < ROOM.register.length; i++) if (!used.has(i)) return i;
  return -1;
}
function promoteRegisters() {
  for (const a of G.actors) {
    if (a.kind !== 'browse' || a.state !== 'regFull') continue;
    const slot = freeRegSlot(); if (slot < 0) break;
    const target = ROOM.register[slot];
    a.regSlot = slot; a.path = shelfToRegister(target); a.state = 'toRegister'; a.moving = true;
  }
}

// ---------- Actor movement & state machines ----------
function moveActor(a, dt, speed) {
  if (!a.path || !a.path.length) { a.moving = false; return true; }
  a.moving = true;
  let remaining = (speed || a.speed || 86) * dt;
  while (remaining > 0 && a.path.length) {
    const tgt = a.path[0], dx = tgt.x - a.x, dy = tgt.y - a.y, dist = Math.hypot(dx, dy);
    if (dist <= remaining + 0.02) { a.x = tgt.x; a.y = tgt.y; remaining -= dist; a.path.shift(); }
    else { a.x += dx / dist * remaining; a.y += dy / dist * remaining; remaining = 0; }
  }
  if (!a.path.length) { a.moving = false; return true; }
  return false;
}
function onWishArrived(a) {
  const idx = G.wishes.indexOf(a);
  if (idx === 0) {
    a.state = 'atCounter';
    if (a.isRegular) a.expression = 'calm';
    refreshLive();
  } else a.state = 'waiting';
}
function actorHeldReplacement(a) {
  if (a.heldItem && G.state.stock[a.heldItem] > 0 && isItemUnlocked(G.state, a.heldItem)) return a.heldItem;
  return chooseBrowseItem(a.arch);
}
function updateActor(a, dt) {
  if (a.state === 'react') {
    a.reactionTimer -= dt; a.moving = false;
    if (a.reactionTimer <= 0) {
      a.state = 'leaving'; a.expression = 'calm'; a.path = exitPath(); a.moving = true;
    }
    return;
  }
  if (a.state === 'leaving') {
    if (moveActor(a, dt, 94) && a.path.length === 0) a.removed = true;
    return;
  }
  if (a.kind === 'wish') {
    if (a.state === 'toCounter') {
      if (moveActor(a, dt)) onWishArrived(a);
    } else if (a.state === 'waiting') { a.moving = false; }
    return;
  }
  // Browsing guest
  if (a.state === 'toShelf') {
    if (moveActor(a, dt)) { a.state = 'browsing'; a.moving = false; a.timer = 1.25 + Math.random() * 0.85; }
  } else if (a.state === 'browsing') {
    a.timer -= dt; a.moving = false;
    if (a.timer <= 0) {
      const id = actorHeldReplacement(a);
      if (!id) { a.state = 'leaving'; a.path = exitPath(); a.moving = true; a.expression = 'shy'; return; }
      a.heldItem = id;
      const slot = freeRegSlot();
      if (slot >= 0) {
        a.regSlot = slot; a.path = shelfToRegister(ROOM.register[slot]); a.state = 'toRegister'; a.moving = true;
      } else a.state = 'regFull';
      refreshLive();
    }
  } else if (a.state === 'toRegister') {
    if (moveActor(a, dt)) {
      a.state = 'atRegister'; a.moving = false;
      if (G.state.upgrades.wren) a.timer = 0.62;
      refreshLive();
    }
  } else if (a.state === 'atRegister') {
    a.moving = false;
    if (G.state.upgrades.wren) {
      if (a.timer == null) a.timer = 0.62;
      a.timer -= dt;
      if (a.timer <= 0) completeBrowseSale(a);
    }
  } else if (a.state === 'regFull') {
    a.moving = false;
  }
}
function updateActors(dt) {
  if (G.state.upgrades.wren) {
    for (const a of G.actors) if (a.kind === 'browse' && a.state === 'atRegister' && a.timer == null) a.timer = 0.62;
  }
  for (const a of G.actors) updateActor(a, dt);
  const before = G.actors.length;
  G.actors = G.actors.filter(a => !a.removed);
  if (G.actors.length !== before) promoteRegisters();
}

// ---------- Sales & kindness ----------
function matchingExtras(wantId, soft) {
  return ITEM_ORDER.filter(id => id !== wantId && isItemUnlocked(G.state, id) && ITEMS[id].tags.includes(soft));
}
function completeBrowseSale(actor) {
  if (actor.paid || actor.state !== 'atRegister') return;
  const id = actorHeldReplacement(actor);
  if (!id) { actor.state = 'leaving'; actor.path = exitPath(); actor.expression = 'shy'; refreshAll(); return; }
  actor.heldItem = id;
  G.state.stock[id]--;
  const featured = featuredBonusFor(id);
  const rug = G.state.upgrades.rug ? 1 : 0;
  const wren = G.state.upgrades.wren ? 1 : 0;
  const total = ITEMS[id].price + featured + rug + wren;
  G.state.coins += total;
  G.state.dayStats.earned += total;
  G.state.totals.coinsEarned += total;
  G.state.dayStats.browse++;
  G.state.totals.browseServed++;
  discoverItem(id);
  autoRestock(id);
  actor.paid = true; actor.regSlot = null; actor.path = []; actor.moving = false;
  actor.state = 'react'; actor.reactionTimer = 0.72; actor.expression = 'pleased';
  spawnCoins(actor.x, actor.y - 35, 7);
  spawnFloater(actor.x, actor.y - 58, `+${total} coins`, '#ffe391');
  if (G.audio) G.audio.coin(0);
  G.flashCoin = true;
  promoteRegisters();
  saveState();
  refreshAll();
}
function checkoutAny() {
  if (!G.started || G.paused) return false;
  const a = G.actors.find(a => a.kind === 'browse' && a.state === 'atRegister' && !a.paid);
  if (!a) return false;
  completeBrowseSale(a);
  return true;
}
function checkoutActorAt(x, y) { return null; } // placeholder, canvas hover handled in boot.js
function serveWish(actor, bonusId = null) {
  if (!G.started || G.paused) return false;
  if (!actor || G.wishes[0] !== actor || actor.state !== 'atCounter') return false;
  const s = G.state;
  const want = actor.want;
  if (!isItemUnlocked(s, want) || s.stock[want] <= 0) return false;
  if (bonusId) {
    if (bonusId === want || !isItemUnlocked(s, bonusId) || s.stock[bonusId] <= 0 || !ITEMS[bonusId].tags.includes(actor.soft)) return false;
  }
  const sold = bonusId ? [want, bonusId] : [want];
  for (const id of sold) { s.stock[id]--; discoverItem(id); }
  const itemsPay = sold.reduce((n, id) => n + ITEMS[id].price, 0);
  const feat = featuredBonusFor(...sold);
  const rose = s.upgrades.prism ? 1 : 0;
  const dusk = (actor.isRegular || actor.isFriend) && s.upgrades.lantern ? 1 : 0;
  const tip = bonusId ? plusTip() : 0;
  const bargainBonus = actor.bargainBonus || 0;
  const total = itemsPay + tip + feat + rose + dusk + bargainBonus;
  s.coins += total; s.dayStats.earned += total; s.totals.coinsEarned += total;
  s.dayStats.wish++; s.totals.wishServed++;
  if (bonusId) { s.dayStats.delighted++; s.totals.delighted++; }
  let gainedWarmth = bonusId ? 1 + (s.upgrades.tea ? 1 : 0) : 0;
  let storyInfo = null;
  if (actor.isRegular) {
    const reg = actor.regularId, bi = actor.beatIndex;
    if (s.story[reg] === bi) {
      s.story[reg]++;
      s.storyJournal[reg].push({ beat: bi, title: actor.storyTitle, story: actor.storyLines.slice(), day: s.day });
      if (!s.todayRegulars.includes(reg)) s.todayRegulars.push(reg);
      gainedWarmth += 1; s.dayStats.regular++; s.dayStats.pages++; s.totals.regularBeats++;
      storyInfo = { reg, name: actor.name, role: actor.role, title: actor.storyTitle, lines: actor.storyLines, beat: bi, portrait: actorPortraitURL(actor) };
    }
  }
  const oldWarmth = s.warmth;
  s.warmth = Math.min(WARMTH_GOAL, s.warmth + gainedWarmth);
  const actualWarmth = s.warmth - oldWarmth;
  // Shelves can quietly reorder the sold goods after the coins arrive.
  for (const id of sold) autoRestock(id);
  // Remove the served guest from the wish queue and welcome the next one forward.
  const idx = G.wishes.indexOf(actor);
  if (idx >= 0) G.wishes.splice(idx, 1);
  promoteWishes();
  actor.state = 'react'; actor.path = []; actor.moving = false;
  actor.expression = bonusId ? 'delighted' : 'pleased';
  actor.reactionTimer = actor.isRegular ? 2.5 : 1.65;
  actor.paid = true;
  actor.thanks = REACTIONS[actor.arch] ? REACTIONS[actor.arch][bonusId ? 'plus' : 'base'] : 'Oh, thank you!';
  G.flashCoin = true;
  // Juice!
  spawnCoins(actor.x, actor.y - 48, bonusId ? 15 : 8);
  spawnFloater(actor.x + 2, actor.y - 72, `+${total} coins`, '#ffe391');
  if (actualWarmth > 0) spawnFloater(actor.x + 2, actor.y - 89, `+${actualWarmth} Warmth`, '#ffd0bd');
  if (bonusId) {
    spawnHearts(actor.x, actor.y - 38, actor.isRegular ? 10 : 8);
    spawnStars(actor.x, actor.y - 52, actor.isRegular ? 7 : 5);
    if (G.audio) { G.audio.delight(); G.audio.coin(1); }
  } else {
    spawnStars(actor.x, actor.y - 46, 4, ['#ffe38a', '#fff0b4', '#9beece']);
    if (G.audio) { G.audio.happy(); G.audio.coin(0); }
  }
  if (bonusId) {
    for (let i = 0; i < 3; i++) G.particles.push({ type: 'note', x: actor.x - 18 + i * 17, y: actor.y - 54 - i * 4, vx: -8 + i * 8, vy: -26 - Math.random() * 12, gravity: 4, life: 1.2, fade: 0.8, color: '#ffe6a0' });
  }
  saveState();
  if (storyInfo) {
    showStoryModal(storyInfo);
  } else {
    showToast(`${actor.name} beams. “${actor.thanks}”`, bonusId ? 'delight' : 'info', 2700);
    maybeCelebrateCertificate();
  }
  refreshAll();
  return true;
}
function askBargain(actor) {
  if (!actor || G.wishes[0] !== actor || actor.state !== 'atCounter') return false;
  if (!actor.bargain || actor.bargainFailed || actor.bargainSuccess >= 2) return false;
  let ok;
  if (actor.bargainSuccess === 0) ok = true;
  else { const chance = actor.arch === 'knight' ? 0.6 : 0.52; ok = Math.random() < chance; }
  if (ok) {
    actor.bargainSuccess++; actor.bargainBonus += 2; actor.bargainLast = 'yes'; actor.expression = 'wry';
    spawnStars(actor.x + 12, actor.y - 46, 3, ['#ffe38a', '#ffd0bd']);
    if (G.audio) G.audio.bargainYes();
  } else {
    actor.bargainFailed = true; actor.bargainLast = 'no'; actor.expression = 'wry';
    actor.bargainFailLine = pick(BARGAIN_NO);
    if (G.audio) G.audio.softNo();
  }
  refreshAll();
  return ok;
}
function autoRestock(id) {
  const s = G.state;
  if (!s.upgrades.self_refill || s.autoOff[id]) return 0;
  let bought = 0;
  const max = Math.min(4, Math.max(0, 2 - s.stock[id]));
  while (bought < max && s.coins >= ITEMS[id].cost) {
    s.coins -= ITEMS[id].cost; s.dayStats.spent += ITEMS[id].cost; s.stock[id]++; bought++;
  }
  return bought;
}
function orderItem(id) {
  const s = G.state;
  if (!s || !isItemUnlocked(s, id)) return false;
  const cost = ITEMS[id].cost;
  if (s.coins < cost) { if (G.audio) G.audio.softNo(); flashCoins(); return false; }
  s.coins -= cost; s.dayStats.spent += cost; s.stock[id]++;
  const first = discoverItem(id);
  G._orderPop = id;
  G.flashCoin = true;
  if (G.audio) G.audio.click();
  saveState();
  refreshAll();
  if (first) showToast(`A new page for the journal: ${ITEMS[id].name}.`, 'dream', 2000);
  return true;
}
function toggleAuto(id) {
  const s = G.state;
  if (!s.upgrades.self_refill) return;
  s.autoOff[id] = !s.autoOff[id];
  if (G.audio) G.audio.click();
  saveState(); refreshAll();
}
function buyUpgrade(id) {
  const s = G.state;
  if (!s || !G.started || G.paused) return false;
  const up = UPGRADE_MAP[id];
  if (!up || s.upgrades[id]) return false;
  if (s.coins < up.cost) { if (G.audio) G.audio.softNo(); showToast('Not quite enough coins for that dream yet. It will keep.', 'quiet', 2300); return false; }
  s.coins -= up.cost; s.dayStats.spent += up.cost; s.upgrades[id] = true;
  if (up.adds) {
    for (const item of itemsInCategory(up.adds)) {
      s.stock[item] += 1; discoverItem(item);
    }
  }
  if (id === 'wren') {
    for (const a of G.actors) if (a.kind === 'browse' && a.state === 'atRegister' && !a.paid) a.timer = 0.62;
  }
  G.flashCoin = true; G._popUpgrade = id;
  const spot = UPGRADE_FX_SPOTS[id] || [320, 160];
  spawnConfetti(spot[0], spot[1], 22);
  spawnHearts(spot[0], spot[1], 4);
  if (G.audio) G.audio.upgrade();
  saveState();
  refreshAll();
  showToast(`${up.name} is yours. ${up.visible}`, 'dream', 3400);
  return true;
}
function petCat() {
  if (!G.state.upgrades.cat || G.paused) return;
  G.catPurr = 1.35;
  G.state.totals.purrs = (G.state.totals.purrs || 0) + 1;
  spawnPurrFx(ROOM.cat.x - 7, ROOM.cat.y - 33);
  if (G.audio) G.audio.purr();
  showToast('Mochi purrs like a tiny kettle. The shop feels warmer already.', 'quiet', 2100);
}

// ---------- Peddler's parcel ----------
function chooseParcelCurio() { return pick(CURIOS); }
function chooseParcelSample() {
  const pool = ITEM_ORDER.filter(id => isItemUnlocked(G.state, id));
  return pick(pool);
}
function revealParcel() {
  const s = G.state;
  if (s.parcelOpened) return null;
  const curio = chooseParcelCurio();
  const had = (s.curios[curio.id] || 0) > 0;
  s.curios[curio.id] = (s.curios[curio.id] || 0) + 1;
  let dupeCoins = 0;
  if (had) { dupeCoins = 3; s.coins += 3; s.dayStats.earned += 3; s.totals.coinsEarned += 3; G.flashCoin = true; }
  else s.dayStats.pages++;
  const sample = chooseParcelSample();
  s.stock[sample] += 1;
  const firstSample = discoverItem(sample);
  s.parcelOpened = true;
  s.dayStats.parcels = (s.dayStats.parcels || 0) + 1;
  if (G.audio) G.audio.parcel();
  saveState();
  refreshAll();
  return { curio, had, dupeCoins, sample, firstSample };
}
function parcelRevealModal() {
  const s = G.state;
  if (s.parcelOpened) {
    // Look at the most recently pocketed curio: purely cozy if reopened by calling code.
    return null;
  }
  const reveal = revealParcel();
  if (reveal) showParcelModal(reveal);
}

// ---------- Time, day, closing ----------
function resetPlayerToCounter() { G.player.x = ROOM.keeper.x; G.player.y = ROOM.keeper.y; G.player.path = []; G.player.moving = false; G.player.expr = 'calm'; }
function beginDaySchedule() {
  G.actors = []; G.wishes = []; G.spawnTimer = 0.7; G.cardDeck = []; G.recentCards = [];
  buildDayEvents();
  resetPlayerToCounter();
  G.catPurr = 0;
}
function closeShop() {
  if (!G.started || G.paused) return;
  const s = G.state, ds = s.dayStats;
  const earned = ds.earned, spent = ds.spent;
  const warmthGained = Math.max(0, s.warmth - ds.startWarmth);
  const totalGuests = ds.wish + ds.browse;
  let note;
  if (totalGuests === 0) note = 'A quiet day. The doorbell slept, and that is alright too.';
  else if (ds.delighted > 0) note = 'Somewhere on the street, someone is still smiling about a little extra.';
  else if (ds.regular > 0) note = 'A familiar face walked home with a story tonight.';
  else if (ds.wish > 0) note = 'A few small wishes went home in paper bags. The street feels softer for it.';
  else note = 'The shelves did their quiet work, and the till thanks you.';
  // A cute end-of-day note and preview of tomorrow's whisper.
  const info = { day: s.day, title: dayTitle(s.day), earned, spent, coins: s.coins, wish: ds.wish, browse: ds.browse, delighted: ds.delighted, regular: ds.regular, pages: ds.pages, warmthGained, note, nextDay: s.day + 1, nextTitle: dayTitle(s.day + 1), nextFeatured: featuredForDay(s.day + 1), totalGuests };
  if (G.audio) G.audio.bellClose();
  G.viewportDusk = true;
  saveState();
  showReceiptModal(info);
  refreshAll();
}
function nextDay() {
  const s = G.state;
  s.totals.daysClosed = (s.totals.daysClosed || 0) + 1;
  s.day++;
  s.todayRegulars = [];
  s.parcelOpened = false;
  s.dayStats = newDayStats(s);
  G.viewportDusk = false;
  G.particles = []; G.floaters = [];
  hideModal();
  beginDaySchedule();
  if (G.audio) G.audio.morning();
  G.walkHintHidden = false; hideWalkHint(false);
  refreshAll();
  saveState();
  showToast(`Day ${s.day} · ${dayTitle(s.day)}`, 'dream', 2600);
}
function maybeCelebrateCertificate() {
  const s = G.state;
  if (s.certificateSeen || !warmthGoalMet()) return false;
  showCertificateModal();
  return true;
}
function toggleSound() {
  const s = G.state;
  s.settings.muted = !s.settings.muted;
  if (G.audio) G.audio.setMuted(s.settings.muted);
  saveState(); refreshAll();
}
function flashCoins() {
  const el = document.querySelector('.coin-stat');
  if (!el) return;
  el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  setTimeout(() => el.classList.remove('flash'), 450);
}

// ---------- Player walking (smooth WASD + click-to-move with A*) ----------
function rectBlocks(x, y) {
  if (x < 31 || x > 610 || y < 143 || y > 373) return true;
  const C = ROOM.counter;
  if (x > C.x - 3 && x < C.x + C.w + 3 && y > C.y - 1 && y < C.y + C.h + 2) return true;
  if (G.state && G.state.upgrades.tea) {
    const T = ROOM.teaCorner;
    if (x > T.x - 39 && x < T.x + 36 && y > 309 && y < 377) return true;
  }
  return false;
}
function movePlayerWASD(dx, dy, dt) {
  const p = G.player; const len = Math.hypot(dx, dy) || 1;
  const sp = 104;
  const nx = p.x + dx / len * sp * dt, ny = p.y + dy / len * sp * dt;
  let moved = false;
  if (!rectBlocks(nx, p.y)) { p.x = nx; moved = true; }
  if (!rectBlocks(p.x, ny)) { p.y = ny; moved = true; }
  p.moving = moved;
  if (moved) { hideWalkHint(true); }
  return moved;
}
const GRID = { x0: 32, y0: 140, step: 8, cols: 72, rows: 30 };
function gridPoint(c, r) { return { x: GRID.x0 + c * GRID.step, y: GRID.y0 + r * GRID.step }; }
function gridFree(c, r) {
  if (c < 0 || r < 0 || c >= GRID.cols || r >= GRID.rows) return false;
  const p = gridPoint(c, r);
  if (G.state.upgrades.tea) {
    const T = ROOM.teaCorner;
    if (p.x > T.x - 38 && p.x < T.x + 36 && p.y > 310 && p.y <= 372) return false;
  }
  const C = ROOM.counter;
  if (p.x > C.x - 5 && p.x < C.x + C.w + 5 && p.y > C.y - 5 && p.y < C.y + C.h + 5) return false;
  return true;
}
function nearestGrid(x, y, avoidBlockedTarget) {
  let c = Math.round((x - GRID.x0) / GRID.step), r = Math.round((y - GRID.y0) / GRID.step);
  c = Math.max(0, Math.min(GRID.cols - 1, c)); r = Math.max(0, Math.min(GRID.rows - 1, r));
  if (gridFree(c, r) && !avoidBlockedTarget) return { c, r };
  let best = null, bestD = 1e9;
  for (let rad = 0; rad < 12 && !best; rad++) {
    for (let dc = -rad; dc <= rad; dc++) for (let dr = -rad; dr <= rad; dr++) {
      if (Math.max(Math.abs(dc), Math.abs(dr)) !== rad) continue;
      const cc = c + dc, rr = r + dr;
      if (!gridFree(cc, rr)) continue;
      const p = gridPoint(cc, rr), d = Math.hypot(p.x - x, p.y - y);
      if (d < bestD) { bestD = d; best = { c: cc, r: rr }; }
    }
  }
  return best;
}
function findPlayerPath(tx, ty) {
  // Aim for the free grid cell closest to the desired point (or just before an obstacle).
  const target = nearestGrid(tx, ty, true);
  if (!target) return [];
  const start = nearestGrid(G.player.x, G.player.y, false);
  if (!start) return [];
  const key = (c, r) => r * GRID.cols + c;
  const open = [{ c: start.c, r: start.r, f: 0, g: 0 }];
  let openMap = new Map([[key(start.c, start.r), open[0]]]);
  const came = new Map();
  const gScore = new Map([[key(start.c, start.r), 0]]);
  const closed = new Set();
  const goalKey = key(target.c, target.r);
  let end = null;
  const h = (c, r) => Math.abs(c - target.c) + Math.abs(r - target.r);
  while (open.length) {
    let bi = 0; for (let i = 1; i < open.length; i++) if (open[i].f < open[bi].f || (open[i].f === open[bi].f && open[i].h < open[bi].h)) bi = i;
    const cur = open.splice(bi, 1)[0]; const ck = key(cur.c, cur.r);
    if (closed.has(ck)) continue; closed.add(ck);
    if (ck === goalKey) { end = cur; break; }
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nc = cur.c + dc, nr = cur.r + dr; if (!gridFree(nc, nr)) continue;
      const nk = key(nc, nr); if (closed.has(nk)) continue;
      const ng = gScore.get(ck) + 1;
      if (ng < (gScore.get(nk) ?? 1e9)) {
        gScore.set(nk, ng); came.set(nk, ck);
        const node = { c: nc, r: nr, f: ng + h(nc, nr), h: h(nc, nr), g: ng };
        const old = openMap.get(nk);
        if (old) { const idx = open.indexOf(old); if (idx >= 0) open[idx] = node; }
        else open.push(node);
        openMap.set(nk, node);
      }
    }
  }
  if (!end) return [];
  const cells = []; let cur = key(end.c, end.r);
  while (cur !== key(start.c, start.r)) { const c = cur % GRID.cols, r = Math.floor(cur / GRID.cols); cells.push({ x: GRID.x0 + c * GRID.step, y: GRID.y0 + r * GRID.step }); cur = came.get(cur); if (cur == null) break; }
  cells.reverse();
  if (!cells.length) return [{ x: gridPoint(end.c, end.r).x, y: gridPoint(end.c, end.r).y }];
  return cells;
}
function movePlayerTo(tx, ty) {
  const path = findPlayerPath(tx, ty);
  if (!path.length) return false;
  G.player.path = path; G.player.moving = true;
  hideWalkHint(true);
  return true;
}
