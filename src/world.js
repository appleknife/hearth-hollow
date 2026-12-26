// ---------- The little shop: a hand-built pixel diorama ----------
const ROOM = {
  w: 640, h: 400,
  door: { x: 298, y: 378, w: 76, h: 22 },
  spawn: { x: 336, y: 397 },
  inner: { x: 336, y: 348 },
  counter: { x: 436, y: 266, w: 178, h: 44 },
  active: { x: 558, y: 330 },
  wait: [{ x: 506, y: 335 }, { x: 474, y: 338 }, { x: 442, y: 340 }],
  register: [{ x: 421, y: 284 }, { x: 400, y: 297 }, { x: 381, y: 306 }],
  keeper: { x: 530, y: 263 },
  wren: { x: 492, y: 262 },
  cat: { x: 304, y: 301 },
  teaCorner: { x: 72, y: 370 },
  window: { x: 244, y: 14, w: 152, h: 44 },
  cubbies: {
    apothecary: { x: 424, y: 68 },
    storyteller: { x: 526, y: 68 },
    wandering: { x: 424, y: 102 },
    toymaker: { x: 526, y: 102 }
  }
};
const ROOM_ART = { base: null, rug: null };

function drawPixelShadow(g, x, y, rw, rh, alpha = 0.22) {
  g.globalAlpha = alpha; g.fillStyle = '#1b1322';
  g.beginPath(); g.ellipse(Math.round(x), Math.round(y), rw, rh, 0, 0, Math.PI * 2); g.fill();
  g.globalAlpha = 1;
}
function drawTinyStar(g, cx, cy, color, size = 2) {
  R(g, cx - size + 1, cy - size + 1, size * 2 - 1, size * 2 - 1, color);
  R(g, cx - size * 2 + 2, cy, size * 4 - 2, 1, color);
  R(g, cx, cy - size * 2 + 2, 1, size * 4 - 2, color);
}
function drawPixelDiamond(g, cx, cy, color, arm = 2) {
  for (let d = -arm; d <= arm; d++) R(g, cx - (arm - Math.abs(d)), cy + d, (arm - Math.abs(d)) * 2 + 1, 1, color);
}
function drawRoomBase() {
  const c = makeCanvas(640, 400);
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  // Deep teal wallpaper with a faint star-and-clover pattern.
  R(g, 0, 0, 640, 136, '#17383f');
  for (let x = 0; x < 640; x += 28) {
    R(g, x, 6, 14, 56, '#1a3d45');
    R(g, x + 21, 6, 1, 56, '#122f37');
  }
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 23; col++) {
      const px = 11 + col * 28 + (row % 2 ? 3 : 0), py = 14 + row * 16;
      R(g, px, py, 1, 3, '#28555a'); R(g, px - 1, py + 1, 3, 1, '#28555a');
      R(g, px + 1, py - 1, 1, 1, '#3a7270'); R(g, px + 10, py + 7, 1, 1, '#275058');
      if ((col * 7 + row * 3) % 11 === 0) { R(g, px - 4, py + 6, 1, 2, '#a58a52'); R(g, px - 5, py + 7, 3, 1, '#c2a15f'); }
    }
  }
  // Crown molding.
  R(g, 0, 0, 640, 8, '#0e242b'); R(g, 0, 5, 640, 3, '#49312b'); R(g, 0, 5, 640, 1, '#b38853'); R(g, 0, 8, 640, 1, '#0f272d');
  // Wainscot.
  R(g, 0, 64, 640, 68, '#14343c');
  R(g, 0, 64, 640, 3, '#0b232a'); R(g, 0, 66, 640, 1, '#bb955b');
  for (let x = 24; x < 640; x += 46) {
    R(g, x, 73, 1, 46, '#0e2930'); R(g, x + 1, 74, 1, 44, '#224850'); R(g, x + 42, 73, 1, 46, '#0e2930');
    R(g, x + 13, 84, 12, 1, '#1e444b'); R(g, x + 13, 88, 12, 1, '#1b3f47');
    R(g, x + 19, 80, 1, 19, '#1e444b'); R(g, x + 15, 94, 3, 2, '#28565b'); R(g, x + 23, 94, 3, 2, '#28565b');
  }
  R(g, 0, 128, 640, 8, '#38252b'); R(g, 0, 129, 640, 2, '#7d553a'); R(g, 0, 131, 640, 1, '#d1a263'); R(g, 0, 134, 640, 2, '#281b23');
  // Floor: rich staggered oak boards.
  R(g, 24, 136, 592, 242, '#8a5a3c');
  let seed = 9917;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const boardCols = ['#8d5b3d', '#966440', '#865537', '#93603d', '#8a5939'];
  let fx = 24;
  while (fx < 616) {
    const bw = 28 + Math.floor(rnd() * 10);
    const col = boardCols[Math.floor(rnd() * boardCols.length)];
    R(g, fx, 136, Math.min(bw, 616 - fx), 242, col);
    R(g, fx, 136, 1, 242, '#5e3d2f'); R(g, fx + 1, 136, 1, 242, 'rgba(221,170,112,0.10)');
    for (let k = 0; k < 4; k++) {
      const gx = fx + 4 + Math.floor(rnd() * (bw - 7)), gy = 148 + Math.floor(rnd() * 210);
      R(g, gx, gy, 1, 3 + Math.floor(rnd() * 7), 'rgba(69,39,30,0.24)');
    }
    for (let k = 0; k < 3; k++) R(g, fx + 3 + Math.floor(rnd() * (bw - 8)), 143 + Math.floor(rnd() * 222), 1, 2 + Math.floor(rnd() * 3), 'rgba(222,166,107,0.24)');
    const jointY = 172 + Math.floor(rnd() * 164);
    R(g, fx + 2, jointY, bw - 3, 1, '#684431');
    if (rnd() > 0.56) { const kx = fx + 6 + Math.floor(rnd() * (bw - 12)), ky = 160 + Math.floor(rnd() * 190); R(g, kx, ky, 3, 2, '#684431'); R(g, kx + 1, ky, 1, 1, '#a3724e'); }
    fx += bw;
  }
  drawFloorInlay(g);
  R(g, 24, 136, 592, 2, 'rgba(32,22,28,0.35)');
  // Soft shadows at the edges of the room.
  R(g, 24, 136, 3, 242, 'rgba(19,30,32,0.26)'); R(g, 613, 136, 3, 242, 'rgba(19,29,32,0.26)');
  // Side wall strips.
  R(g, 0, 136, 24, 264, '#10272e');
  R(g, 616, 136, 24, 264, '#10272e');
  for (let x of [4, 12, 20]) { R(g, x, 136, 1, 264, '#0a1d23'); R(g, x + 1, 136, 1, 264, '#17373e'); }
  for (let x of [620, 628, 636]) { R(g, x, 136, 1, 264, '#0a1d23'); R(g, x + 1, 136, 1, 264, '#17373e'); }
  for (let y = 160; y < 380; y += 42) { R(g, 3, y, 18, 1, '#1b4148'); R(g, 620, y, 16, 1, '#1b4148'); R(g, 8, y + 5, 2, 2, '#ac8d57'); R(g, 628, y + 5, 2, 2, '#ac8d57'); }
  R(g, 23, 136, 1, 242, '#c19a5e'); R(g, 616, 136, 1, 242, '#c19a5e');
  // Bottom wall & doorway into a blue dusk street.
  R(g, 0, 378, 640, 22, '#112931');
  R(g, 0, 378, 640, 2, '#5c3d30'); R(g, 0, 380, 640, 1, '#bc9056');
  for (let x = 0; x < 290; x += 22) { R(g, x + 6, 385, 9, 1, '#1c4148'); R(g, x + 8, 389, 2, 2, '#9f8150'); }
  for (let x = 394; x < 640; x += 22) { R(g, x + 6, 385, 9, 1, '#1c4148'); R(g, x + 8, 389, 2, 2, '#9f8150'); }
  // Doormat (under the doorway, inside the room).
  R(g, 298, 351, 76, 25, '#281e29');
  R(g, 300, 352, 72, 23, '#365c5b');
  R(g, 301, 353, 70, 3, '#d4b579'); R(g, 301, 368, 70, 3, '#d4b579');
  R(g, 303, 357, 66, 2, '#5e9786'); R(g, 303, 365, 66, 2, '#5e9786');
  for (let x = 307; x < 370; x += 8) { R(g, x, 361, 4, 2, '#e9d7a3'); R(g, x + 1, 360, 2, 4, '#e9d7a3'); R(g, x + 4, 361, 1, 2, '#b47758'); }
  for (let x = 298; x < 374; x += 6) { R(g, x, 375, 3, 2, '#e2c589'); R(g, x + 1, 376, 2, 1, '#b9955b'); }
  // The doorway gap: cold cobbles + one warm stepping-stone path.
  R(g, 298, 378, 76, 22, '#132238');
  R(g, 298, 378, 76, 3, '#2d3d57'); R(g, 298, 381, 76, 19, '#1c3049');
  for (let y = 384; y < 400; y += 5) {
    for (let x = 298; x < 374; x += 12) {
      const off = ((y / 5) % 2) ? 6 : 0;
      R(g, x + off + 1, y, 8, 3, '#263e58'); R(g, x + off + 2, y, 4, 1, '#365674');
    }
  }
  R(g, 324, 388, 24, 4, '#d1ad73'); R(g, 320, 393, 32, 5, '#e6c384'); R(g, 333, 396, 2, 3, '#ab8758');
  // Door posts.
  PR(g, 288, 338, 10, 60, '#2a1d27', 2); R(g, 290, 340, 5, 55, '#664134'); R(g, 290, 340, 1, 55, '#a6744e'); R(g, 294, 347, 1, 49, '#402a2a');
  PR(g, 374, 338, 10, 60, '#2a1d27', 2); R(g, 376, 340, 5, 55, '#664134'); R(g, 376, 340, 1, 55, '#a6744e'); R(g, 380, 347, 1, 49, '#402a2a');
  R(g, 286, 334, 14, 5, '#5d3a30'); R(g, 286, 335, 14, 1, '#d4a65f'); R(g, 372, 334, 14, 5, '#5d3a30'); R(g, 372, 335, 14, 1, '#d4a65f');
  // Open door leaf (swung toward us on the right).
  PR(g, 382, 344, 23, 41, '#33212a', 3); R(g, 384, 346, 19, 37, '#83553e'); R(g, 385, 347, 17, 1, '#b78558'); R(g, 385, 350, 17, 12, '#304a5d'); R(g, 386, 351, 15, 10, '#496d7e');
  R(g, 388, 354, 1, 1, '#ffe7a0'); R(g, 395, 352, 1, 1, '#f7e3a9'); R(g, 391, 358, 7, 1, '#203948'); R(g, 386, 378, 15, 1, '#edc36e');
  R(g, 385, 367, 16, 3, '#704633'); R(g, 390, 366, 2, 3, '#e2b45f'); R(g, 386, 376, 15, 2, '#583a31');
  // A tiny hanging bell at the doorpost.
  R(g, 385, 327, 3, 4, '#d7a950'); R(g, 383, 329, 7, 2, '#f1cf76'); R(g, 384, 331, 5, 3, '#d3a142'); R(g, 386, 334, 1, 1, '#8f6428'); R(g, 380, 328, 2, 1, '#fbe199');
  // Base window: twilight dusk.
  drawWindowBase(g);
  drawWindowBench(g);
  return c;
}
function drawFloorInlay(g) {
  // A subtle parquet compass rose warms the middle of the floor. The Wildflower Rug will bloom right over it.
  const cx = 282, cy = 268, rx = 98, ry = 47;
  for (let dy = -ry; dy <= ry; dy++) {
    for (let dx = -rx; dx <= rx; dx++) {
      const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
      if (d > 1 || d < 0.015) continue;
      const ang = Math.atan2(dy * 2.08, dx) + Math.PI;
      const sector = Math.floor(ang / (Math.PI / 4)) % 8;
      const frac = ang % (Math.PI / 4);
      let col = null;
      if (d > 0.86 && d <= 0.90) col = '#e0ac74';
      else if (d > 0.90 && d <= 0.95) col = '#6d4732';
      else if (d > 0.70 && d < 0.86 && (sector % 2 === 0)) col = '#b88358';
      else if (d > 0.48 && d < 0.70 && (sector % 2 === 1)) col = '#a6734e';
      else if (d > 0.48 && d < 0.70 && (sector % 2 === 0)) col = '#7b543b';
      else if (d > 0.36 && d < 0.43) col = '#d2a16d';
      else if (d < 0.36 && (sector % 2 === 0)) col = '#bb885d';
      else if (d < 0.36 && (sector % 2 === 1)) col = '#80583f';
      else if (d >= 0.95) col = '#7e553b';
      if (col) { g.globalAlpha = col === '#e0ac74' || col === '#d2a16d' ? 0.38 : 0.42; R(g, cx + dx, cy + dy, 1, 1, col); }
    }
  }
  g.globalAlpha = 1;
  // A small inlaid star at the heart.
  R(g, cx - 1, cy - 6, 2, 12, 'rgba(238,198,133,0.5)'); R(g, cx - 7, cy - 1, 14, 2, 'rgba(238,198,133,0.5)');
  R(g, cx - 3, cy - 3, 6, 6, 'rgba(92,60,43,0.52)'); R(g, cx - 2, cy - 2, 4, 4, 'rgba(241,201,134,0.58)'); R(g, cx - 1, cy - 1, 2, 2, 'rgba(255,233,168,0.8)');
}
function drawWindowBench(g) {
  const x = 252, y = 94, w = 138;
  R(g, x + 2, y + 41, w - 3, 3, 'rgba(30,18,25,0.28)');
  // Backrest: carved walnut with velvet panels.
  PR(g, x, y, w, 17, '#2d1c26', 5);
  PR(g, x + 3, y + 2, w - 6, 13, '#88583b', 3);
  R(g, x + 8, y + 2, w - 16, 1, '#c89461'); R(g, x + 16, y + 1, w - 32, 1, '#e0b47d');
  PR(g, x + 11, y + 5, 52, 8, '#713a48', 2); PR(g, x + 75, y + 5, 52, 8, '#713a48', 2);
  R(g, x + 12, y + 6, 50, 5, '#a35662'); R(g, x + 76, y + 6, 50, 5, '#a35662');
  R(g, x + 12, y + 6, 50, 1, '#d48983'); R(g, x + 76, y + 6, 50, 1, '#d48983');
  // Tufted buttons on the velvet.
  for (let bx of [26, 38, 50, 76 + 14, 76 + 26, 76 + 38]) { R(g, x + bx, y + 8, 2, 2, '#f3ce78'); R(g, x + bx + 1, y + 8, 1, 1, '#fff1b0'); R(g, x + bx, y + 10, 2, 1, '#713a48'); }
  R(g, x + 65, y + 5, 2, 8, '#bd8b55'); R(g, x + 67, y + 5, 1, 8, '#5e382f');
  // Thick seat rail.
  R(g, x - 1, y + 15, w + 2, 4, '#3a2229'); R(g, x + 1, y + 15, w - 2, 1, '#e2b079'); R(g, x + 2, y + 17, w - 4, 1, '#b17b4c');
  // Cushioned seat with a woven floral stripe.
  PR(g, x + 1, y + 19, w - 2, 14, '#3b2129', 4);
  PR(g, x + 2, y + 20, w - 4, 12, '#b5655e', 3);
  R(g, x + 5, y + 20, w - 10, 1, '#eaa08d'); R(g, x + 4, y + 24, w - 8, 1, '#cf7d70'); R(g, x + 5, y + 29, w - 10, 1, '#813f48');
  for (let fx = x + 12; fx < x + w - 8; fx += 13) {
    const fx2 = fx + ((fx / 13) % 2 === 0 ? 0 : 2);
    R(g, fx2, y + 23, 2, 2, '#f7d68b'); R(g, fx2 - 1, y + 24, 1, 1, '#f7d68b'); R(g, fx2 + 2, y + 24, 1, 1, '#f7d68b'); R(g, fx2, y + 26, 1, 2, '#92be94'); R(g, fx2 + 2, y + 27, 1, 1, '#c7e1aa');
  }
  // Trim and hand-knotted cord at the corners.
  R(g, x + 1, y + 31, w - 2, 2, '#e2b05f'); R(g, x + 6, y + 32, w - 12, 1, '#a37b42');
  R(g, x + 3, y + 32, 2, 5, '#e7bd6e'); R(g, x + w - 5, y + 32, 2, 5, '#e7bd6e'); R(g, x + 3, y + 36, 2, 1, '#f7dc97'); R(g, x + w - 5, y + 36, 2, 1, '#f7dc97');
  // Lower carved base with two little drawers.
  PR(g, x + 1, y + 34, w - 2, 9, '#341f27', 2);
  R(g, x + 4, y + 35, w - 8, 6, '#7d5136'); R(g, x + 6, y + 36, w - 12, 1, '#b98355');
  R(g, x + 7, y + 37, 59, 4, '#67422f'); R(g, x + 71, y + 37, 59, 4, '#67422f');
  for (let dx of [34, 97]) { R(g, x + dx, y + 38, 6, 2, '#eac574'); R(g, x + dx + 1, y + 38, 2, 1, '#fff0ae'); }
  R(g, x + 3, y + 41, 5, 2, '#3d252b'); R(g, x + w - 8, y + 41, 5, 2, '#3d252b'); R(g, x + 4, y + 42, 3, 1, '#c79b62'); R(g, x + w - 7, y + 42, 3, 1, '#c79b62');
  // Plump cushions tucked at either end.
  PR(g, x + 8, y - 8, 24, 23, '#30202a', 5);
  PR(g, x + 10, y - 6, 20, 19, '#e9be72', 4);
  R(g, x + 12, y - 6, 9, 1, '#ffdd9c'); R(g, x + 12, y - 3, 16, 1, '#c89557'); R(g, x + 11, y + 3, 18, 1, '#dca960'); R(g, x + 13, y + 8, 14, 1, '#c89557');
  R(g, x + 14, y - 2, 2, 2, '#a75f5e'); R(g, x + 15, y - 1, 2, 2, '#a75f5e'); R(g, x + 24, y - 4, 2, 2, '#8ab39b'); R(g, x + 23, y - 3, 2, 2, '#8ab39b'); R(g, x + 13, y + 5, 1, 2, '#ffe7ac'); R(g, x + 24, y + 5, 2, 1, '#a66a3f'); R(g, x + 9, y + 2, 2, 3, '#f3d38a'); R(g, x + 29, y + 5, 2, 2, '#f3d38a'); R(g, x + 29, y + 7, 1, 2, '#b7864c');
  PR(g, x + 106, y - 6, 23, 21, '#2b202a', 5);
  PR(g, x + 108, y - 4, 19, 17, '#76a389', 4);
  R(g, x + 110, y - 4, 9, 1, '#b8d5b5'); R(g, x + 109, y - 1, 4, 1, '#558873'); R(g, x + 121, y + 4, 1, 7, '#558873'); R(g, x + 113, y + 7, 4, 1, '#9ac3a9');
  // Embroidery on the green cushion: a tiny cream daisy.
  R(g, x + 118, y + 3, 2, 2, '#f8e0a3'); R(g, x + 116, y + 4, 1, 1, '#f8e0a3'); R(g, x + 121, y + 4, 1, 1, '#f8e0a3'); R(g, x + 118, y + 1, 1, 1, '#f8e0a3'); R(g, x + 118, y + 5, 2, 1, '#f2b889'); R(g, x + 119, y + 1, 1, 4, '#e8c778'); R(g, x + 119, y + 1, 5, 1, '#e8c778');
  R(g, x + 129, y + 2, 2, 3, '#c6dcb4'); R(g, x + 130, y + 5, 1, 2, '#aac69d'); R(g, x + 107, y + 4, 2, 2, '#c6dcb4');
}
function drawFloorFern(g, t) {
  const bx = 56, by = 353;
  drawPixelShadow(g, bx + 2, by + 1, 15, 4, 0.24);
  const sway = Math.sin(t * 1.35) * 1.4;
  // A warm glazed pot.
  R(g, bx - 11, by - 16, 22, 3, '#572f2c'); R(g, bx - 9, by - 13, 18, 2, '#d59261'); R(g, bx - 10, by - 14, 20, 2, '#b86546');
  PR(g, bx - 9, by - 12, 18, 13, '#442128', 2); PR(g, bx - 8, by - 11, 16, 11, '#b96549', 2); R(g, bx - 5, by - 10, 5, 8, '#e5a06e'); R(g, bx + 3, by - 8, 2, 6, '#783d36');
  R(g, bx - 9, by - 5, 18, 2, '#e8b769'); R(g, bx - 7, by - 4, 4, 1, '#fff0aa'); R(g, bx + 2, by - 4, 3, 1, '#ffdc83'); R(g, bx - 1, by - 2, 3, 1, '#843d36'); R(g, bx - 9, by - 1, 18, 1, '#512a2b');
  // Curving fern fronds.
  const fronds = [
    { dx: -22, h: 27, bend: -8, c1: '#255a4f', c2: '#4d8b72', ph: 0.0 },
    { dx: 18, h: 30, bend: 7, c1: '#2c6657', c2: '#5c9d7d', ph: 0.9 },
    { dx: -9, h: 39, bend: -3, c1: '#33745f', c2: '#79b18a', ph: 1.8 },
    { dx: 8, h: 35, bend: 4, c1: '#286252', c2: '#66a282', ph: 2.7 },
    { dx: 28, h: 21, bend: 11, c1: '#2f6b5b', c2: '#589b78', ph: 3.4 },
    { dx: -30, h: 18, bend: -9, c1: '#285b50', c2: '#4d8b72', ph: 4.1 }
  ];
  for (const f of fronds) {
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const q = i / steps;
      const px = Math.round(bx + f.dx * q * q + f.bend * q + Math.sin(t * 0.9 + f.ph) * q * q * 1.6);
      const py = Math.round(by - 13 - f.h * q + 3 * q * q);
      R(g, px, py, 1, 1, q < 0.5 ? f.c1 : f.c2);
      if (i > 2 && i < steps - 1 && i % 2 === 0) {
        const side = i % 4 === 0 ? 1 : -1;
        const lw = i > 8 ? 3 : 2;
        R(g, px + side * (lw - 1), py, lw, 1, i < 8 ? f.c2 : f.c1);
        R(g, px + side * (lw - 1), py - 1, 1, 1, i < 8 ? '#9ccca1' : f.c2);
        if (i > 8) R(g, px + side * 2, py + 1, 1, 1, '#84b892');
      }
    }
    // A light-catching curled tip.
    const q = 1, px = Math.round(bx + f.dx + f.bend + Math.sin(t * 0.9 + f.ph) * 1.6), py = Math.round(by - 13 - f.h + 3);
    R(g, px, py, 2, 1, '#b5d6a6');
  }
  // A tiny new fiddlehead in the centre.
  R(g, bx, by - 15, 1, 5, '#75aa80'); R(g, bx - 1, by - 16, 3, 1, '#8ec192'); R(g, bx - 2, by - 15, 1, 2, '#8ec192'); R(g, bx + 2, by - 16, 1, 2, '#9ccda0');
}
function drawWindowBase(g) {
  const W = ROOM.window;
  PR(g, W.x - 3, W.y - 2, W.w + 6, W.h + 5, '#281b24', 12);
  PR(g, W.x, W.y, W.w, W.h, '#9a6541', 11);
  PR(g, W.x + 2, W.y + 2, W.w - 4, W.h - 4, '#bd8754', 9);
  R(g, W.x + 9, W.y + 2, W.w - 24, 1, '#e2b47a'); R(g, W.x + 20, W.y + 4, 16, 1, '#f0c78d');
  PR(g, W.x + 8, W.y + 7, W.w - 16, W.h - 13, '#231a28', 6);
  // Sky gradients.
  R(g, W.x + 11, W.y + 10, W.w - 22, 11, '#18365b');
  R(g, W.x + 11, W.y + 21, W.w - 22, 11, '#244b73');
  R(g, W.x + 11, W.y + 32, W.w - 22, 10, '#3c6587');
  // Clip corners by tiny dark glass-edge dots.
  for (let [dx, dy] of [[11, 13], [11, 14], [12, 12], [128, 13], [129, 12], [128, 12], [11, 42], [11, 43], [12, 44], [128, 42], [129, 42], [128, 44], [129, 43]]) {
    const c = '#231a28'; R(g, W.x + dx, W.y + dy, dx > 60 ? 2 : 1, 2, '#2a4566');
  }
  // Crescent moon.
  const mx = 362, my = 27;
  for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
    if (dx * dx + dy * dy <= 36 && ((dx - 3) * (dx - 3) + dy * dy) > 24) R(g, mx + dx, my + dy, 1, 1, (dx + dy < -3) ? '#fff4c7' : '#ffe29a');
  }
  // Stars.
  for (const [sx, sy, c] of [[275, 25, '#fff2c2'], [287, 31, '#d7eff4'], [313, 24, '#fff2c2'], [331, 29, '#b9e3ef'], [350, 22, '#fff2c2'], [374, 32, '#cdebf1'], [279, 37, '#a7d4e2'], [304, 34, '#f7e3aa'], [322, 19, '#ffe6a2'], [378, 39, '#ddf3f5']]) {
    R(g, sx, sy, 1, 1, c); if ((sx + sy) % 3 === 0) { R(g, sx - 1, sy, 1, 1, c); R(g, sx + 1, sy, 1, 1, c); R(g, sx, sy - 1, 1, 1, c); R(g, sx, sy + 1, 1, 1, c); }
  }
  // Distant roofs and a hill.
  R(g, W.x + 12, W.y + 43, W.w - 26, 3, '#1c3450');
  for (let [bx, bw, bh] of [[254, 16, 8], [272, 12, 12], [286, 20, 7], [309, 12, 10], [323, 24, 6], [350, 12, 11], [365, 22, 8], [389, 10, 6]]) {
    R(g, bx, W.y + 46 - bh, bw, bh, '#13293e'); R(g, bx - 1, W.y + 46 - bh, bw + 2, 2, '#1f3b55');
    R(g, bx + 3, W.y + 48 - bh, 2, 2, '#f2c66d'); if (bx % 2) R(g, bx + bw - 5, W.y + 46 - bh + 3, 1, 1, '#eab86a');
  }
  // Trees on the right.
  R(g, W.x + 116, W.y + 35, 4, 11, '#112a39'); R(g, W.x + 112, W.y + 29, 10, 8, '#173a49'); R(g, W.x + 114, W.y + 27, 7, 4, '#1b4552'); R(g, W.x + 108, W.y + 5, 1, 5, '#1a2735'); R(g, W.x + 105, W.y + 2, 6, 3, '#1b3647'); R(g, W.x + 117, W.y + 46, 2, 2, '#f4cf7e');
  // Window bars with warm glints.
  for (let x of [W.x + 54, W.x + 93]) {
    R(g, x, W.y + 8, 5, W.h - 17, '#422b2d'); R(g, x + 1, W.y + 8, 1, W.h - 17, '#b78254'); R(g, x + 3, W.y + 8, 1, W.h - 17, '#9a6a47');
  }
  R(g, W.x + 10, W.y + 22, W.w - 20, 4, '#422b2d'); R(g, W.x + 10, W.y + 22, W.w - 20, 1, '#bd8a59');
  // Sill.
  R(g, W.x - 1, W.y + W.h - 1, W.w + 2, 3, '#7e5138'); R(g, W.x + 3, W.y + W.h + 2, W.w - 6, 2, '#3a272a'); R(g, W.x + 11, W.y + W.h - 1, 42, 1, '#e0b378');
}
function drawWindowMagic(g, t) {
  const W = ROOM.window;
  // Panes bloom into jewel glass, while the dusk sky remains visible in lights.
  const panes = [
    { x: W.x + 12, y: W.y + 10, w: 42, h: 12, c: 'rgba(255,126,151,0.38)', d: '#ffd0bb' },
    { x: W.x + 12, y: W.y + 27, w: 42, h: 9, c: 'rgba(255,187,97,0.34)', d: '#ffe5a6' },
    { x: W.x + 59, y: W.y + 10, w: 34, h: 12, c: 'rgba(253,215,106,0.27)', d: '#fff1aa' },
    { x: W.x + 59, y: W.y + 27, w: 34, h: 9, c: 'rgba(129,224,174,0.36)', d: '#bbf5d0' },
    { x: W.x + 98, y: W.y + 10, w: 40, h: 12, c: 'rgba(102,194,238,0.26)', d: '#bcf2ff' },
    { x: W.x + 98, y: W.y + 27, w: 40, h: 9, c: 'rgba(171,140,243,0.34)', d: '#e1d0ff' }
  ];
  for (let i = 0; i < panes.length; i++) {
    const p = panes[i]; R(g, p.x, p.y, p.w, p.h, p.c);
    const tw = (Math.sin(t * 1.3 + i) + 1) * 0.5;
    R(g, p.x + 4 + i * 5, p.y + 4 + (i % 2), 1, 1, p.d); R(g, p.x + p.w - 10, p.y + p.h - 4, 1, 1, p.d);
    if (tw > 0.64) R(g, p.x + p.w - 18 - i, p.y + 3, 1, 1, '#fff7df');
  }
  // Leaded little diamonds in the borders.
  for (let x = W.x + 16; x < W.x + W.w - 14; x += 8) {
    R(g, x, W.y + 12, 1, 2, '#ffe1a5'); R(g, x - 1, W.y + 13, 3, 1, 'rgba(255,234,170,0.7)');
  }
  // Hanging crystal prism.
  R(g, W.x + 76, W.y - 4, 1, 5, '#e2c47b'); R(g, W.x + 72, W.y + 1, 9, 2, '#f8f0c2'); R(g, W.x + 69, W.y + 3, 15, 2, '#bfe7ef'); R(g, W.x + 72, W.y + 5, 9, 3, '#d6f6e5'); R(g, W.x + 75, W.y + 8, 3, 3, '#ffe39a');
  R(g, W.x + 76, W.y + 2, 1, 5, '#f5ffff'); R(g, W.x + 70, W.y + 8, 1, 1, '#ffa9c7'); R(g, W.x + 86, W.y + 7, 1, 1, '#a5efff'); R(g, W.x + 81, W.y + 10, 1, 1, '#fff0a1');
  // Coloured glass glints around the wooden arch.
  for (let i = 0; i < 6; i++) {
    const px = W.x + 11 + i * 24, py = W.y + (i % 2 ? -3 : -1), cols = ['#ff9cae', '#ffce7b', '#ffeaa3', '#91e0bc', '#8ed2ec', '#b5a3f1'];
    R(g, px, py, 3, 1, cols[i]); R(g, px + 1, py - 1, 1, 3, cols[i]);
  }
}
function drawPrismRays(g, t) {
  g.save();
  g.beginPath(); g.rect(24, 136, 592, 242); g.clip();
  g.globalCompositeOperation = 'screen';
  const cols = ['#ff8e9e', '#ffc17d', '#f8e981', '#8fe2b2', '#7fd2ed', '#b29af2'];
  for (let i = 0; i < 6; i++) {
    const x1 = 234 + i * 15 + Math.sin(t * 0.35 + i) * 4;
    const x2 = 250 + i * 15 + Math.sin(t * 0.27 + i * 1.3) * 5;
    g.fillStyle = cols[i]; g.globalAlpha = 0.075 + 0.015 * Math.sin(t * 0.6 + i);
    g.beginPath(); g.moveTo(322, 56); g.lineTo(x1, 392); g.lineTo(x2, 392); g.closePath(); g.fill();
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.restore();
  // Tiny dancing rainbow glints on the floor.
  for (let i = 0; i < 9; i++) {
    const px = 250 + i * 18 + Math.sin(t * 0.8 + i * 2.1) * 10;
    const py = 205 + ((i * 37) % 95) + Math.cos(t * 0.7 + i) * 7;
    const a = 0.35 + 0.35 * Math.sin(t * 2 + i * 1.7);
    g.globalAlpha = Math.max(0.08, a); R(g, px, py, 2, 2, cols[i]); if (i % 2 === 0) { R(g, px - 2, py + 1, 2, 1, cols[(i + 1) % 6]); R(g, px + 2, py + 1, 2, 1, cols[(i + 2) % 6]); }
  }
  g.globalAlpha = 1;
}
function drawDuskLantern(g, t) {
  const cx = 226, top = 15;
  // Warm halo + the little brass lamp itself.
  const flick = 0.018 * Math.sin(t * 3.3) + 0.01 * Math.sin(t * 7.1);
  let grad = g.createRadialGradient(cx, top + 16, 3, cx, top + 16, 118 + flick * 800);
  grad.addColorStop(0, 'rgba(255,205,120,0.42)'); grad.addColorStop(0.4, 'rgba(255,176,92,0.15)'); grad.addColorStop(1, 'rgba(255,165,70,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 640, 400);
  R(g, cx - 2, 4, 4, 4, '#a8783c'); R(g, cx - 5, 8, 10, 2, '#d5a350'); R(g, cx - 1, 10, 2, 5, '#b68a43');
  R(g, cx - 7, top, 14, 3, '#3a2626'); R(g, cx - 6, top + 1, 12, 2, '#d2a04b'); R(g, cx - 9, top + 3, 18, 2, '#f1cb71'); R(g, cx - 6, top + 5, 12, 13, '#f8cf78');
  R(g, cx - 5, top + 6, 10, 11, '#ffe5a0'); R(g, cx - 3, top + 7, 6, 8, '#fff6cc'); R(g, cx - 1, top + 9, 2, 3, '#fffef0');
  R(g, cx - 6, top + 5, 1, 13, '#c99443'); R(g, cx + 5, top + 5, 1, 13, '#b07e36'); R(g, cx - 7, top + 17, 14, 2, '#d5a14b'); R(g, cx - 5, top + 19, 10, 2, '#a8783b'); R(g, cx - 2, top + 21, 4, 2, '#805c2b'); R(g, cx - 8, top + 10, 2, 1, '#ffd987'); R(g, cx + 6, top + 12, 2, 1, '#ffd987');
}
function buildRugCanvas() {
  const rx = 112, ry = 52, padX = 12, padY = 10;
  const c = makeCanvas(rx * 2 + padX * 2, ry * 2 + padY * 2);
  const g = c.getContext('2d');
  const cx = rx + padX, cy = ry + padY;
  for (let dy = -ry; dy <= ry; dy++) {
    for (let dx = -rx; dx <= rx; dx++) {
      const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
      if (d > 1) continue;
      let col;
      if (d > 0.90) col = '#234d58';
      else if (d > 0.82) col = '#a54f52';
      else if (d > 0.785) col = '#e7bd70';
      else if (d > 0.44) col = ((dx + dy * 2) & 7) === 0 ? '#c07068' : '#cd7c70';
      else if (d > 0.39) col = '#edcca0';
      else col = ((dx + dy * 3) & 7) === 0 ? '#8f4d5b' : '#9f5763';
      R(g, cx + dx, cy + dy, 1, 1, col);
    }
  }
  // A woven ring of flowers and stars.
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2 + 0.18;
    const px = Math.round(cx + Math.cos(a) * rx * 0.68), py = Math.round(cy + Math.sin(a) * ry * 0.68);
    if (k % 2 === 0) {
      R(g, px - 2, py, 5, 1, '#f6da8d'); R(g, px, py - 2, 1, 5, '#f6da8d'); R(g, px - 1, py - 1, 3, 3, '#bb8c66'); R(g, px, py, 1, 1, '#fff0b0');
    } else {
      R(g, px - 2, py, 2, 2, '#8fbc95'); R(g, px + 1, py, 2, 2, '#bfe0b2'); R(g, px, py - 1, 2, 2, '#f8dea0'); R(g, px - 3, py + 2, 2, 1, '#7cae87');
    }
  }
  // Central medallion flower.
  for (let [dx, dy] of [[0, -6], [0, 6], [-8, 0], [8, 0], [-6, -6], [6, -6], [-6, 6], [6, 6]]) {
    R(g, cx + dx - 2, cy + dy - 1, 5, 3, '#f0d58a'); R(g, cx + dx - 1, cy + dy - 2, 3, 5, '#f0d58a'); R(g, cx + dx, cy + dy, 1, 1, '#b37d5b');
  }
  R(g, cx - 3, cy - 3, 7, 7, '#ffe39a'); R(g, cx - 2, cy - 2, 5, 5, '#e9b460'); R(g, cx - 1, cy - 1, 3, 3, '#fff5c6');
  R(g, cx - 6, cy - 3, 3, 2, '#8fbc95'); R(g, cx + 4, cy + 2, 3, 2, '#8fbc95'); R(g, cx - 40, cy + 15, 5, 2, '#edca96'); R(g, cx + 36, cy - 17, 5, 2, '#e8d49b');
  // Hand-knotted fringe on either end.
  for (let x = cx - rx + 2; x <= cx + rx - 2; x += 6) {
    R(g, x, cy - ry + 3, 1, 2, '#e4c284'); R(g, x + 2, cy - ry + 4, 1, 2, '#d7b276');
    R(g, x, cy + ry - 4, 1, 2, '#d8b77e'); R(g, x + 2, cy + ry - 3, 1, 2, '#edcd90');
  }
  return c;
}
function drawRug(g) {
  if (!ROOM_ART.rug) ROOM_ART.rug = buildRugCanvas();
  g.drawImage(ROOM_ART.rug, 282 - 112 - 12, 268 - 52 - 10);
}
function drawDresser(g, state) {
  const x = 34, y = 64, w = 182, h = 70;
  R(g, x + 3, y + h - 1, w - 4, 4, 'rgba(27,17,24,0.28)');
  PR(g, x, y, w, h, '#32212a', 4);
  PR(g, x + 2, y + 2, w - 4, h - 4, '#825334', 2);
  R(g, x + 5, y + 4, w - 10, 2, '#b98054'); R(g, x + 8, y + 3, 42, 1, '#dca96e'); R(g, x + w - 46, y + 3, 34, 1, '#dca96e');
  R(g, x + 4, y + 8, 3, h - 12, '#a66d45'); R(g, x + w - 7, y + 8, 3, h - 12, '#65402c');
  // Inner niches.
  R(g, x + 9, y + 8, w - 18, 22, '#1e1a26'); R(g, x + 9, y + 37, w - 18, 21, '#1e1a26');
  R(g, x + 9, y + 8, w - 18, 1, '#4c3030'); R(g, x + 9, y + 37, w - 18, 1, '#4c3030');
  // Shelf edges and little wood-grain gleams.
  for (let sy of [y + 29, y + 58]) { R(g, x + 8, sy, w - 16, 3, '#ac7447'); R(g, x + 8, sy, w - 16, 1, '#e3b07a'); R(g, x + 8, sy + 3, w - 16, 1, '#5e3b2e'); }
  // Top inset backboard.
  R(g, x + 10, y + 7, w - 20, 2, '#6a4334');
  // Lower drawers.
  R(g, x + 12, y + 61, 72, 6, '#70452f'); R(g, x + 13, y + 62, 70, 1, '#b98258'); R(g, x + 97, y + 61, 72, 6, '#70452f'); R(g, x + 98, y + 62, 70, 1, '#b98258');
  R(g, x + 44, y + 63, 8, 2, '#e4bb69'); R(g, x + 129, y + 63, 8, 2, '#e4bb69');
  // Little hanging cloth from the top rail.
  R(g, x + 92, y + 2, 18, 4, '#b45e5b'); R(g, x + 93, y + 3, 16, 1, '#e39b8a'); R(g, x + 95, y + 6, 3, 1, '#edc681'); R(g, x + 105, y + 6, 3, 1, '#edc681');
  // Sparkling little brass corners.
  R(g, x + 2, y + 8, 2, 2, '#edc576'); R(g, x + w - 4, y + 8, 2, 2, '#d9a85c'); R(g, x + 2, y + h - 10, 2, 2, '#d9a85c'); R(g, x + w - 4, y + h - 10, 2, 2, '#edc576');
  // Stocked wares are the window; sold-out wares fade like ghosts.
  const xs = [54, 96, 138, 180], ys = [75, 101];
  START_ITEMS.forEach((id, i) => {
    const col = i < 4 ? 0 : 1, cx = xs[i % 4], cy = ys[col];
    if (state.stock[id] > 0) {
      drawIcon(g, id, cx, cy, 1);
    } else {
      g.globalAlpha = 0.24; drawIcon(g, id, cx, cy, 1); g.globalAlpha = 1;
      R(g, cx + 14, cy + 15, 1, 1, '#8b917f');
    }
  });
}
function drawOfferingCubby(g, state, up) {
  const p = ROOM.cubbies[up.id]; if (!p) return;
  const x = p.x, y = p.y, w = 84, h = 28;
  R(g, x + 2, y + h - 1, w - 4, 3, 'rgba(24,16,24,0.28)');
  PR(g, x, y, w, h, '#2e2029', 3);
  PR(g, x + 2, y + 2, w - 4, h - 4, '#805234', 1);
  R(g, x + 4, y + 3, w - 8, 1, '#bf885b'); R(g, x + 5, y + 5, w - 10, 19, '#1e1a26');
  R(g, x + 6, y + 22, w - 12, 2, '#ac7447'); R(g, x + 6, y + 22, w - 12, 1, '#e3b07a');
  const items = itemsInCategory(up.adds);
  items.forEach((id, i) => {
    const ix = x + 7 + i * 18;
    if (state.stock[id] > 0) drawIcon(g, id, ix, y + 6, 1);
    else { g.globalAlpha = 0.24; drawIcon(g, id, ix, y + 6, 1); g.globalAlpha = 1; }
  });
  // Tiny carved category mark in the header.
  const acc = { potions: '#aa9aec', books: '#8ed4ac', tools: '#a9c2d1', gifts: '#f0a1b3' }[up.adds] || '#e7c070';
  R(g, x + 40, y + 2, 4, 1, acc); R(g, x + 41, y + 1, 2, 3, acc);
}
function drawCounter(g, state, t) {
  const C = ROOM.counter;
  R(g, C.x + 2, C.y + C.h - 1, C.w - 4, 4, 'rgba(29,18,25,0.30)');
  // Counter front: deep cherry wood with a carved star.
  PR(g, C.x + 1, C.y + 16, C.w - 2, C.h - 12, '#2c1c26', 4);
  PR(g, C.x + 4, C.y + 18, C.w - 8, C.h - 22, '#6e3e3e', 2);
  R(g, C.x + 8, C.y + 20, C.w - 16, 20, '#804b47');
  R(g, C.x + 10, C.y + 36, C.w - 20, 2, '#5c3238'); R(g, C.x + 10, C.y + 23, 2, 12, '#9a6052'); R(g, C.x + C.w - 12, C.y + 23, 2, 12, '#5a3138');
  R(g, C.x + 5, C.y + C.h - 5, C.w - 10, 3, '#4a282e'); R(g, C.x + 16, C.y + C.h - 4, 24, 2, '#5e3637'); R(g, C.x + C.w - 40, C.y + C.h - 4, 24, 2, '#5e3637');
  // Carved ornaments at each end.
  for (let ox of [C.x + 24, C.x + C.w - 28]) {
    R(g, ox - 5, C.y + 29, 11, 1, '#c6945c'); R(g, ox, C.y + 24, 1, 11, '#c6945c'); R(g, ox - 3, C.y + 27, 2, 2, '#ebc489'); R(g, ox + 3, C.y + 31, 2, 2, '#ebc489');
    R(g, ox - 3, C.y + 32, 7, 1, '#bc8855');
  }
  // Countertop.
  PR(g, C.x, C.y, C.w, 18, '#3a2229', 4);
  PR(g, C.x + 2, C.y + 1, C.w - 4, 14, '#be8252', 2);
  R(g, C.x + 5, C.y + 2, C.w - 12, 1, '#e6b679'); R(g, C.x + 10, C.y + 3, 52, 1, '#d49b64'); R(g, C.x + 94, C.y + 4, 44, 1, '#d49b64'); R(g, C.x + 4, C.y + 13, C.w - 8, 2, '#93603e');
  R(g, C.x + 4, C.y + 15, C.w - 8, 1, '#5e3b2f');
  // A tiny shop bell, always present.
  const bellX = state.upgrades.wren ? C.x + 12 : C.x + 158;
  drawIcon(g, 'bell', bellX, C.y + 1, 1);
  if (state.upgrades.ribbon) {
    // Wrapping tray: paper, ribbon spools, and a coral wax seal.
    const rx = C.x + 112, ry = C.y + 4;
    R(g, rx + 14, ry, 22, 9, '#32202a'); R(g, rx + 15, ry + 1, 20, 7, '#f3e4c7'); R(g, rx + 17, ry + 3, 11, 1, '#bc5e65'); R(g, rx + 19, ry + 5, 9, 1, '#82a99a');
    R(g, rx - 5, ry + 1, 8, 8, '#5a2e44'); R(g, rx - 4, ry + 2, 6, 6, '#cb6673'); R(g, rx - 2, ry + 3, 2, 4, '#edb1a2'); R(g, rx - 11, ry + 2, 5, 7, '#4f3b65'); R(g, rx - 10, ry + 3, 3, 5, '#d5b066'); R(g, rx - 9, ry + 4, 1, 3, '#f5de9a');
    R(g, rx + 4, ry + 3, 4, 4, '#e7b34b'); R(g, rx + 5, ry + 2, 2, 1, '#f6d27e'); R(g, rx + 5, ry + 4, 2, 2, '#c25c57'); R(g, rx + 34, ry + 4, 4, 3, '#a64e56'); R(g, rx + 35, ry + 3, 2, 5, '#df7c6e'); R(g, rx + 47, ry + 2, 5, 5, '#d5a456'); R(g, rx + 49, ry + 4, 2, 1, '#835d36');
  }
  if (state.upgrades.wren) {
    // A cheerful little brass till for Wren's quick hands.
    const tx = C.x + 141, ty = C.y + 0;
    R(g, tx + 2, ty + 2, 19, 14, '#2a1a23'); R(g, tx + 3, ty + 4, 17, 11, '#d1a051'); R(g, tx + 4, ty + 5, 15, 2, '#f2d27d');
    R(g, tx + 6, ty + 8, 11, 3, '#304e5a'); R(g, tx + 7, ty + 9, 4, 1, '#88e0c8'); R(g, tx + 12, ty + 9, 2, 1, '#f9efb0');
    R(g, tx + 6, ty + 12, 2, 1, '#7a522d'); R(g, tx + 9, ty + 12, 2, 1, '#7a522d'); R(g, tx + 12, ty + 12, 3, 1, '#7a522d'); R(g, tx + 8, ty + 0, 6, 3, '#e8c273'); R(g, tx + 9, ty + 1, 4, 1, '#fff0b0');
  }
}
function drawTeaCorner(g, t) {
  const x = 70, baseY = 370;
  drawPixelShadow(g, x + 3, baseY + 1, 39, 5, 0.23);
  // Trolley wheels.
  for (let wx of [x - 24, x + 23]) {
    R(g, wx - 5, baseY - 9, 10, 10, '#2e1f2a'); R(g, wx - 4, baseY - 8, 8, 8, '#6b4a3d'); R(g, wx - 2, baseY - 6, 4, 4, '#c39758'); R(g, wx - 1, baseY - 5, 2, 2, '#f1d283'); R(g, wx - 4, baseY - 4, 2, 1, '#8a6350');
  }
  // Cart body.
  PR(g, x - 32, baseY - 48, 66, 39, '#2c1d27', 3);
  PR(g, x - 30, baseY - 46, 62, 34, '#835235', 2);
  R(g, x - 27, baseY - 43, 56, 2, '#c58f5d'); R(g, x - 27, baseY - 40, 56, 1, '#d9a875');
  PR(g, x - 26, baseY - 36, 52, 21, '#6f402d', 2);
  R(g, x - 23, baseY - 33, 46, 15, '#96603d'); R(g, x - 23, baseY - 33, 46, 1, '#c18a59'); R(g, x - 23, baseY - 19, 46, 1, '#613727');
  R(g, x - 19, baseY - 28, 38, 1, '#ba8254'); R(g, x - 19, baseY - 25, 38, 1, '#7a4a32');
  // Hanging embroidered tea cloth.
  R(g, x - 24, baseY - 42, 20, 7, '#c7625c'); R(g, x - 25, baseY - 40, 23, 3, '#e18176'); R(g, x - 22, baseY - 39, 2, 2, '#ffe29a'); R(g, x - 16, baseY - 39, 3, 1, '#f8d387'); R(g, x - 8, baseY - 39, 1, 1, '#ffe29a'); R(g, x - 23, baseY - 36, 2, 2, '#f0c06d'); R(g, x - 17, baseY - 36, 1, 2, '#f0c06d'); R(g, x - 9, baseY - 36, 1, 2, '#f0c06d');
  // Gilded handle.
  R(g, x + 26, baseY - 38, 8, 3, '#b38144'); R(g, x + 31, baseY - 43, 3, 7, '#d5a455'); R(g, x + 32, baseY - 42, 1, 4, '#f2d17f');
  // Top shelf tray.
  R(g, x - 33, baseY - 53, 68, 5, '#3a2428'); R(g, x - 32, baseY - 57, 66, 6, '#b77e4e'); R(g, x - 30, baseY - 57, 62, 1, '#e8b77c'); R(g, x - 32, baseY - 52, 66, 2, '#7d4c32');
  // Teapot (sage porcelain).
  const px = x - 15, py = baseY - 76;
  R(g, px + 4, py + 14, 22, 6, '#20384a'); R(g, px + 5, py + 13, 20, 8, '#5c9c8c'); R(g, px + 6, py + 10, 18, 4, '#8cc1ac'); R(g, px + 8, py + 7, 14, 4, '#b3dfc5'); R(g, px + 10, py + 4, 10, 4, '#93c8b3'); R(g, px + 12, py + 1, 6, 3, '#2f2b3c'); R(g, px + 13, py + 1, 4, 2, '#9d6f50'); R(g, px + 14, py, 2, 2, '#f4cf7e');
  R(g, px + 22, py + 6, 7, 3, '#8cc1ac'); R(g, px + 26, py + 4, 5, 3, '#b3dfc5'); R(g, px + 29, py + 5, 3, 2, '#e1f2dc'); R(g, px + 2, py + 9, 4, 4, '#70a99a'); R(g, px + 1, py + 11, 3, 3, '#70a99a'); R(g, px + 4, py + 18, 14, 1, '#427b70'); R(g, px + 7, py + 12, 3, 5, '#d5f0d9'); R(g, px + 14, py + 11, 2, 1, '#f0f4c7');
  R(g, px + 11, py + 17, 2, 2, '#70c7a7'); R(g, px + 18, py + 13, 1, 1, '#f4dc8a'); R(g, px + 8, py + 8, 1, 1, '#ffffff');
  // Cup for two, a little plate of macarons.
  for (let cx of [x + 11, x + 25]) {
    const cy = baseY - 67;
    R(g, cx + 1, cy + 6, 8, 2, '#e3c88e'); R(g, cx, cy + 2, 8, 5, '#f4e3cc'); R(g, cx + 1, cy + 1, 7, 2, '#ffeaca'); R(g, cx + 2, cy + 2, 5, 1, '#c9844f'); R(g, cx + 6, cy + 3, 3, 3, '#e7d1ae'); R(g, cx + 7, cy + 4, 1, 1, '#a98a6e'); R(g, cx + 3, cy + 5, 2, 1, '#e0b074');
  }
  R(g, x + 16, baseY - 64, 10, 2, '#d5b26a'); R(g, x + 17, baseY - 66, 2, 3, '#d97687'); R(g, x + 20, baseY - 66, 3, 3, '#f4d286'); R(g, x + 24, baseY - 66, 2, 3, '#8cc1ac');
  // Steam.
  g.fillStyle = '#fff1d6';
  for (let i = 0; i < 4; i++) {
    for (let k = 0; k < 7; k++) {
      const a = (0.22 + 0.2 * Math.sin(t * 1.2 + i * 1.6 + k * 0.7)) * (1 - k / 9);
      if (a < 0.06) continue;
      g.globalAlpha = a;
      const sx = x - 8 + i * 3.8 + Math.sin(t * 0.8 + i + k * 0.6) * 3.5;
      const sy = baseY - 75 - k * 2.4 - ((t * 3 + i * 2) % 4);
      R(g, Math.round(sx), Math.round(sy), k % 2 ? 2 : 1, 2, '#fff4de');
    }
  }
  g.globalAlpha = 1;
}
function drawMochi(g, t, purr) {
  const cx = ROOM.cat.x, cy = ROOM.cat.y;
  const breathe = Math.sin(t * 1.55) > 0.2 ? 1 : 0;
  const active = purr > 0;
  const earWiggle = active ? Math.floor((t * 8) % 2) : 0;
  drawPixelShadow(g, cx + 1, cy + 1, 22, 6, 0.24);
  // Cushion on the floor when there isn't a rug under him, or a little berth on the rug.
  PR(g, cx - 22, cy - 7, 44, 12, '#4f2840', 5); PR(g, cx - 19, cy - 6, 39, 9, '#a35861', 4); R(g, cx - 15, cy - 5, 30, 1, '#cf8890'); R(g, cx - 10, cy - 2, 18, 1, '#8a4456');
  // Curled body: cream with ginger patches.
  const by = cy - 21 - breathe;
  PR(g, cx - 17, by, 34, 14, '#dca15a', 6);
  PR(g, cx - 15, by + 1, 30, 11, '#f8e3bd', 5);
  R(g, cx - 12, by + 2, 11, 3, '#eaaf63'); R(g, cx - 3, by + 1, 7, 3, '#eaaf63'); R(g, cx + 4, by + 13, 13, 2, '#f7edd6'); R(g, cx - 17, by + 12, 10, 2, '#e6b56e'); R(g, cx - 11, by + 5, 2, 1, '#c58a4f'); R(g, cx - 5, by + 4, 2, 1, '#c58a4f'); R(g, cx + 5, by + 7, 1, 2, '#d69a58'); R(g, cx + 8, by + 8, 1, 1, '#d69a58');
  // Curled tail on the right, with a slow, lazy tip.
  const wag = Math.round(Math.sin(active ? t * 9 : t * 1.4) * (active ? 3 : 1));
  R(g, cx + 12, by + 10, 12, 4, '#dca15a'); R(g, cx + 20, by + 8 + (active ? Math.min(0, wag) : 0), 6, 5, '#eaaf63'); R(g, cx + 24, by + 3 + (active ? Math.max(0, wag) : 0), 3, 7, '#f1c37b'); R(g, cx + 23, by + 2 + wag, 3, 3, '#f8e3bd'); R(g, cx + 22, by + 12, 5, 2, '#b77a46'); R(g, cx + 16, by + 11, 5, 1, '#b77a46');
  // Head tucked toward us, ears gently perking at a purr.
  const hx = cx - 9, hy = cy - 32 - breathe;
  PR(g, hx - 9, hy + 1, 22, 17, '#e8ae63', 6);
  PR(g, hx - 7, hy + 3, 18, 13, '#f9e9c8', 5);
  for (let s = -1; s <= 1; s += 2) {
    const ex = hx + 9 * s;
    R(g, ex - 4, hy - 4 + earWiggle, 6, 2, '#e8ae63'); R(g, ex - 3, hy - 5 + earWiggle, 4, 2, '#d08b51'); R(g, ex - 2, hy - 1, 4, 5, '#e8ae63'); R(g, ex - 1, hy, 2, 3, '#f3b6a6'); R(g, ex - 3, hy - 3 + earWiggle, 1, 1, '#f6cd95');
  }
  // Ginger forehead patch + contented closed eyes.
  R(g, hx - 2, hy + 3, 4, 2, '#e3a45a'); R(g, hx - 1, hy + 2, 2, 1, '#e3a45a');
  if (active) { R(g, hx - 6, hy + 8, 3, 1, '#594436'); R(g, hx - 5, hy + 7, 1, 1, '#594436'); R(g, hx + 3, hy + 8, 3, 1, '#594436'); R(g, hx + 4, hy + 7, 1, 1, '#594436'); }
  else { R(g, hx - 6, hy + 8, 3, 1, '#594436'); R(g, hx + 3, hy + 8, 3, 1, '#594436'); }
  R(g, hx - 1, hy + 10, 2, 1, '#c47273'); R(g, hx, hy + 11, 1, 1, '#a96563');
  R(g, hx - 6, hy + 13, 2, 1, '#f6c0ad'); R(g, hx + 4, hy + 13, 2, 1, '#f6c0ad');
  R(g, hx - 10, hy + 11, 3, 1, '#f6ecd5'); R(g, hx + 8, hy + 11, 3, 1, '#f6ecd5');
  // Front paws peeking over the cushion.
  R(g, hx - 10, hy + 17, 6, 3, '#f9e9c8'); R(g, hx + 5, hy + 17, 6, 3, '#f9e9c8'); R(g, hx - 8, hy + 19, 1, 1, '#d49a72'); R(g, hx - 6, hy + 19, 1, 1, '#d49a72'); R(g, hx + 7, hy + 19, 1, 1, '#d49a72'); R(g, hx + 9, hy + 19, 1, 1, '#d49a72');
}
function drawPrismGlowAroundFurniture(g, state) {
  // Faint twinkles on furniture during prism ownership are handled by sparkle motes.
}
function drawSelfRefillRunes(g, state, t) {
  if (!state.upgrades.self_refill) return;
  const glow = 0.45 + 0.35 * Math.sin(t * 2.2);
  g.globalAlpha = Math.max(0.2, glow);
  const spots = [[42, 69], [207, 69], [42, 128], [207, 128], [424, 68], [610, 96], [424, 131], [610, 131], [130, 66], [130, 133], [475, 66], [560, 100]];
  for (let i = 0; i < spots.length; i++) {
    const [x, y] = spots[i]; const a = 0.4 + 0.45 * Math.sin(t * 2.4 + i * 1.2);
    g.globalAlpha = Math.max(0.12, a);
    const col = i % 3 === 0 ? '#fff0a4' : '#74f1d3';
    R(g, x - 1, y, 3, 1, col); R(g, x, y - 1, 1, 3, col); R(g, x - 2, y, 1, 1, col); R(g, x + 2, y + 1, 1, 1, col);
  }
  g.globalAlpha = 1;
}

function drawWishBubble(g, cx, topY, itemId, softTag, t, alpha = 1) {
  const w = 30, h = 26, x = cx - 15, y = topY;
  g.globalAlpha = alpha;
  // Tail.
  R(g, cx - 3, y + h, 6, 2, '#241a28'); R(g, cx - 2, y + h + 2, 4, 1, '#241a28'); R(g, cx - 2, y + h, 4, 2, '#fff8e8'); R(g, cx - 1, y + h + 1, 2, 1, '#fff8e8');
  PR(g, x, y, w, h, '#241a28', 5);
  PR(g, x + 1, y + 1, w - 2, h - 2, '#fff8e8', 4);
  R(g, x + 4, y + 3, w - 8, 1, '#ffffff');
  drawIcon(g, itemId, x + 7, y + 5, 1);
  if (softTag) {
    const tag = TAGS[softTag];
    R(g, x + w - 7, y + 2, 8, 8, '#241a28'); R(g, x + w - 6, y + 3, 6, 6, tag.bg); R(g, x + w - 4, y + 4, 2, 4, tag.fg); R(g, x + w - 5, y + 5, 1, 2, tag.fg);
  }
  g.globalAlpha = 1;
}
function drawCoinBubble(g, cx, topY, t, pulse = true) {
  const w = 30, h = 26, x = cx - 15, y = topY;
  const bob = pulse ? Math.round(Math.sin(t * 2.6) * 1.2) : 0;
  R(g, cx - 3, y + h, 6, 2, '#241a28'); R(g, cx - 2, y + h + 2, 4, 1, '#241a28'); R(g, cx - 2, y + h, 4, 2, '#fff8e8'); R(g, cx - 1, y + h + 1, 2, 1, '#fff8e8');
  PR(g, x, y + bob, w, h, '#241a28', 5);
  PR(g, x + 1, y + 1 + bob, w - 2, h - 2, '#fff8e8', 4);
  drawIcon(g, 'coin', x + 7, y + 5 + bob, 1);
  if (pulse) {
    g.globalAlpha = 0.35 + 0.25 * Math.sin(t * 3);
    R(g, x - 2, y + 4 + bob, 2, 12, '#ffdf84'); R(g, x + w, y + 8 + bob, 2, 4, '#ffdf84'); R(g, x + 8, y - 2 + bob, 3, 2, '#fff0a6'); R(g, x + 18, y - 2 + bob, 2, 2, '#fff0a6'); g.globalAlpha = 1;
  }
}
function drawParticles(g, particles, floaters) {
  for (const p of particles) {
    const a = Math.max(0, Math.min(1, p.life / Math.max(0.01, p.fade || 1)));
    g.globalAlpha = p.type === 'confetti' ? Math.min(1, a) : Math.max(0, Math.min(1, a));
    const x = Math.round(p.x), y = Math.round(p.y);
    switch (p.type) {
      case 'coin':
        R(g, x - 2, y - 2, 5, 5, '#2f2030'); R(g, x - 2, y - 1, 4, 4, p.color || '#f3cf6d'); R(g, x - 1, y - 1, 2, 2, '#fff5ba'); R(g, x + 1, y + 1, 1, 1, '#bf8c3d'); break;
      case 'heart': {
        const c = p.color || '#f17f83';
        R(g, x - 2, y - 1, 2, 2, c); R(g, x + 1, y - 1, 2, 2, c); R(g, x - 3, y, 7, 2, c); R(g, x - 2, y + 2, 5, 2, c); R(g, x - 1, y + 4, 3, 1, c); R(g, x, y + 5, 1, 1, c);
        R(g, x - 2, y - 1, 1, 1, '#ffd5c4'); break; }
      case 'star':
        drawTinyStar(g, x, y, p.color || '#ffe38a', Math.max(1, Math.round(p.size || 2))); break;
      case 'diamond':
        drawPixelDiamond(g, x, y, p.color || '#ffe38a', Math.max(1, Math.round(p.size || 2))); break;
      case 'note':
        R(g, x, y, 2, 4, p.color || '#ffe6a0'); R(g, x + 2, y, 3, 1, p.color || '#ffe6a0'); R(g, x - 2, y + 3, 2, 2, p.color || '#ffe6a0'); break;
      case 'leaf':
        R(g, x, y, 3, 2, p.color || '#cfe6a2'); R(g, x + 1, y + 1, 2, 2, p.color || '#b7d88b'); break;
      case 'purr':
        R(g, x, y, 1, 3, p.color || '#fff0cb'); R(g, x - 1, y - 1, 3, 1, p.color || '#fff0cb'); R(g, x - 2, y, 1, 3, p.color || '#fff0cb'); break;
      default: R(g, x, y, p.size || 3, p.sy || 2, p.color || '#ffdd8a');
    }
  }
  g.globalAlpha = 1;
  for (const f of floaters) {
    const lifeP = Math.max(0, Math.min(1, f.life / f.maxLife));
    g.globalAlpha = Math.min(1, lifeP * 1.6);
    g.font = 'bold 11px Georgia, serif'; g.textAlign = 'center'; g.lineJoin = 'round';
    g.strokeStyle = '#2a1a28'; g.lineWidth = 3; g.strokeText(f.text, Math.round(f.x), Math.round(f.y));
    g.fillStyle = f.color || '#ffe391'; g.fillText(f.text, Math.round(f.x), Math.round(f.y));
  }
  g.globalAlpha = 1;
}
function drawAmbientMotes(g, motes, t, state) {
  for (const m of motes) {
    const tw = 0.28 + 0.28 * Math.sin(t * m.sp + m.ph);
    if (tw <= 0) continue;
    g.globalAlpha = tw;
    const x = Math.round(m.x + Math.sin(t * 0.32 + m.ph) * m.sway);
    const y = Math.round(m.y + Math.cos(t * 0.27 + m.ph * 1.5) * m.sway * 0.55);
    R(g, x, y, m.big ? 2 : 1, m.big ? 2 : 1, m.col);
    if (m.big && tw > 0.4) { R(g, x - 1, y + 1, 1, 1, m.col); }
  }
  g.globalAlpha = 1;
  if (state.upgrades.lantern) {
    // A few drifting amber fireflies in the lamplight.
    for (let i = 0; i < 8; i++) {
      const a = 0.3 + 0.3 * Math.sin(t * 1.5 + i * 1.8); if (a < 0.12) continue;
      g.globalAlpha = a;
      const x = 226 + Math.sin(t * 0.38 + i * 2.2) * (48 + i * 5) + Math.cos(t * 0.2 + i) * 16;
      const y = 82 + Math.cos(t * 0.45 + i * 1.3) * (20 + i * 3) + i * 14;
      R(g, Math.round(x), Math.round(y), 2, 2, '#ffd67c'); if (i % 2 === 0) R(g, Math.round(x) - 1, Math.round(y) + 1, 1, 1, '#fff4b5');
    }
    g.globalAlpha = 1;
  }
}
function drawScene(ctx, view, state, t) {
  if (!ROOM_ART.base) ROOM_ART.base = drawRoomBase();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(ROOM_ART.base, 0, 0);
  if (state.upgrades.prism) drawPrismRays(ctx, t);
  if (state.upgrades.dusk_lantern_glow_later) { /* reserved */ }
  // Permanent enchantments on the back wall.
  drawWindowMagicIfOwned(ctx, state, t);
  if (state.upgrades.lantern) drawDuskLantern(ctx, t);
  drawDresser(ctx, state);
  for (const u of UPGRADES) if (u.group === 'offerings' && state.upgrades[u.id]) drawOfferingCubby(ctx, state, u);
  drawSelfRefillRunes(ctx, state, t);
  // Floor-level rug.
  if (state.upgrades.rug) drawRug(ctx);
  // Actors + floor furniture sorted by their foot line, so the counter overlaps guests naturally.
  const drawables = [];
  if (view.player) drawables.push({ depth: view.player.y, draw: () => { drawPixelShadow(ctx, view.player.x, view.player.y + 1, 11, 4, 0.24); drawCharacter(ctx, 'keeper', KEEPER_LOOK, view.player.x, view.player.y, t, { phase: 2.1, moving: view.player.moving, expr: view.player.expr || 'calm', lookId: 'keeper', glasses: true }); } });
  if (state.upgrades.wren) drawables.push({ depth: ROOM.wren.y + 0.2, draw: () => { drawPixelShadow(ctx, ROOM.wren.x, ROOM.wren.y + 1, 10, 4, 0.22); const wave = Math.sin(t * 1.1) > 0.74 ? 1 : 0; drawCharacter(ctx, 'wren', WREN_LOOK, ROOM.wren.x, ROOM.wren.y, t, { phase: 1.2, expr: wave ? 'pleased' : 'calm', lookId: 'wren' }); } });
  if (state.upgrades.cat) drawables.push({ depth: ROOM.cat.y + 2, draw: () => drawMochi(ctx, t, view.catPurr || 0) });
  if (state.upgrades.tea) drawables.push({ depth: ROOM.teaCorner.y + 1, draw: () => drawTeaCorner(ctx, t) });
  else drawables.push({ depth: 353, draw: () => drawFloorFern(ctx, t) });
  drawables.push({ depth: ROOM.counter.y + 8, draw: () => drawCounter(ctx, state, t) });
  for (const a of view.actors) {
    if (a.removed) continue;
    drawables.push({ depth: a.y + (a.state === 'react' ? 0.1 : 0), draw: () => {
      drawPixelShadow(ctx, a.x, a.y + 1, a.arch === 'knight' ? 13 : 10, 4, 0.23);
      const walking = a.moving;
      drawCharacter(ctx, a.arch, a.look, a.x, a.y, t, { phase: a.phase || 0, moving: walking, expr: a.expression || 'calm', lookId: a.lookId, glasses: !!a.glasses });
    } });
  }
  drawables.sort((a, b) => a.depth - b.depth);
  for (const d of drawables) d.draw();
  // Dust motes and lantern fireflies float in the room.
  drawAmbientMotes(ctx, view.motes, t, state);
  // Thought bubbles: wishes and tills.
  for (const a of view.actors) {
    if (a.removed) continue;
    const topY = Math.round(a.y - 81 + Math.sin(t * 1.8 + (a.phase || 0)) * 1.3);
    if (a.kind === 'wish') {
      if (a.state === 'toCounter' || a.state === 'waiting' || a.state === 'atCounter') {
        const alpha = a.state === 'atCounter' ? 1 : (a.state === 'waiting' ? 0.92 : 0.72);
        drawWishBubble(ctx, Math.round(a.x), topY, a.want, a.soft, t, alpha);
      }
    } else if (a.kind === 'browse') {
      if (a.state === 'browsing' && a.heldItem) drawWishBubble(ctx, Math.round(a.x), topY, a.heldItem, null, t, 0.86);
      if (a.state === 'atRegister') drawCoinBubble(ctx, Math.round(a.x), topY - (state.upgrades.wren ? 3 : 0), t, !state.upgrades.wren);
    }
  }
  drawParticles(ctx, view.particles, view.floaters);
  // Soft top vignette, barely there, for cozy lamplit depth.
  const vg = ctx.createLinearGradient(0, 0, 0, 66);
  vg.addColorStop(0, 'rgba(8,19,24,0.22)'); vg.addColorStop(1, 'rgba(8,19,24,0)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, 640, 66);
}
function drawWindowMagicIfOwned(g, state, t) { if (state.upgrades.prism) drawWindowMagic(g, t); }
