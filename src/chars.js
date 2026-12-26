// ---------- Chibi pixel characters drawn from simple, tweakable layer blocks ----------
const OUT = '#241a28';
function PR(g, x, y, w, h, c, r = 0) {
  g.fillStyle = c;
  if (!r) { g.fillRect(x, y, w, h); return; }
  for (let row = 0; row < h; row++) {
    let inset = 0;
    if (row < r) inset = r - row;
    else if (row >= h - r) inset = r - (h - row - 1);
    if (w - inset * 2 > 0) g.fillRect(x + inset, y + row, w - inset * 2, 1);
  }
}
function shadeColor(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) + amt, g = ((n >> 8) & 255) + amt, b = (n & 255) + amt;
  r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b));
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}
function drawFace(g, x, yy, look, expr, blink, glasses) {
  const eye = '#33283c';
  const lx = x - 4, rx = x + 3, ey = yy - 30;
  if (expr === 'delighted' || expr === 'pleased') {
    // Open, shining eyes and a rosy smile.
    R(g, lx, ey, 2, 2, eye); R(g, rx, ey, 2, 2, eye);
    R(g, lx, ey, 1, 1, '#fff6dc'); R(g, rx + 1, ey, 1, 1, '#fff6dc');
    R(g, x - 2, yy - 27, 4, 1, '#ad5357'); R(g, x - 2, yy - 28, 1, 1, '#c76665'); R(g, x + 1, yy - 28, 1, 1, '#c76665');
    R(g, x - 8, yy - 27, 2, 2, '#eb9f92'); R(g, x + 6, yy - 27, 2, 2, '#eb9f92');
  } else if (expr === 'wry') {
    R(g, lx, ey + 1, 2, 1, eye); R(g, rx, ey, 2, 2, eye);
    R(g, x - 1, yy - 27, 1, 1, '#864852'); R(g, x, yy - 28, 2, 1, '#864852'); R(g, x + 2, yy - 28, 1, 1, '#864852');
    R(g, x - 8, yy - 27, 2, 1, '#eaa093'); R(g, x + 6, yy - 27, 2, 1, '#eaa093');
  } else if (expr === 'shy') {
    R(g, lx, ey + 1, 2, 1, eye); R(g, rx, ey + 1, 2, 1, eye);
    R(g, x - 1, yy - 27, 2, 1, '#a1565c'); R(g, x - 8, yy - 26, 2, 1, '#eaa093'); R(g, x + 6, yy - 26, 2, 1, '#eaa093');
  } else if (blink) {
    R(g, lx, ey + 1, 2, 1, eye); R(g, rx, ey + 1, 2, 1, eye);
    R(g, x - 1, yy - 27, 2, 1, '#8a4a55');
    R(g, x - 8, yy - 27, 2, 1, '#eaa093'); R(g, x + 6, yy - 27, 2, 1, '#eaa093');
  } else {
    R(g, lx, ey, 2, 2, eye); R(g, rx, ey, 2, 2, eye);
    R(g, lx, ey, 1, 1, '#f9efd7'); R(g, rx, ey + 1, 1, 1, '#d4b5a6');
    R(g, x - 1, yy - 27, 2, 1, '#8a4a55');
    R(g, x - 8, yy - 27, 2, 1, '#eaa093'); R(g, x + 6, yy - 27, 2, 1, '#eaa093');
  }
  if (glasses) {
    const gc = '#d8b25f', gd = '#8e6b3e';
    R(g, x - 6, yy - 31, 5, 1, gc); R(g, x - 6, yy - 27, 5, 1, gc);
    R(g, x - 6, yy - 30, 1, 3, gc); R(g, x - 2, yy - 30, 1, 3, gc);
    R(g, x + 1, yy - 31, 5, 1, gc); R(g, x + 1, yy - 27, 5, 1, gc);
    R(g, x + 1, yy - 30, 1, 3, gc); R(g, x + 5, yy - 30, 1, 3, gc);
    R(g, x - 1, yy - 30, 2, 1, gd);
    R(g, x - 5, yy - 30, 1, 1, '#fff4c2'); R(g, x + 2, yy - 30, 1, 1, '#fff4c2');
  }
}
function drawHeadBase(g, x, yy, skin) {
  R(g, x - 9, yy - 31, 2, 3, OUT); R(g, x + 7, yy - 31, 2, 3, OUT);
  R(g, x - 9, yy - 31, 1, 2, skin); R(g, x + 8, yy - 31, 1, 2, skin);
  PR(g, x - 8, yy - 35, 16, 12, OUT, 3);
  PR(g, x - 7, yy - 34, 14, 10, skin, 2);
  R(g, x - 4, yy - 24, 8, 1, shadeColor(skin, -18));
}
function drawCommonLegs(g, x, yy, look, arch) {
  const pants = arch === 'apprentice' || arch === 'hedge' ? look.dark : shadeColor(look.dark, -16);
  R(g, x - 7, yy - 8, 6, 5, pants); R(g, x + 1, yy - 8, 6, 5, pants);
  R(g, x - 8, yy - 3, 7, 2, '#3b2b30'); R(g, x + 1, yy - 3, 7, 2, '#3b2b30');
  R(g, x - 8, yy - 2, 7, 1, '#5c4038'); R(g, x + 1, yy - 2, 7, 1, '#5c4038');
  R(g, x - 3, yy - 7, 1, 3, '#231b26'); R(g, x + 3, yy - 7, 1, 3, '#231b26');
}
function drawApprentice(g, x, yy, look, arch, expr, blink, opts) {
  drawCommonLegs(g, x, yy, look, arch);
  // A softly flared robe with a gold hem.
  PR(g, x - 8, yy - 24, 16, 13, OUT, 2);
  PR(g, x - 10, yy - 13, 20, 9, OUT, 3);
  PR(g, x - 7, yy - 23, 14, 12, look.main, 1);
  PR(g, x - 9, yy - 13, 18, 7, look.main, 2);
  R(g, x - 10, yy - 6, 20, 2, look.dark); R(g, x - 9, yy - 6, 18, 1, look.accent);
  R(g, x - 7, yy - 15, 14, 2, look.dark); R(g, x - 1, yy - 15, 3, 2, '#f1cc6e');
  // Star patch on the robe.
  R(g, x - 1, yy - 21, 3, 1, look.accent); R(g, x, yy - 22, 1, 3, look.accent);
  R(g, x - 5, yy - 11, 1, 2, look.dark); R(g, x + 4, yy - 10, 1, 2, look.dark);
  // Sleeves and hands.
  R(g, x - 12, yy - 22, 4, 9, OUT); R(g, x + 8, yy - 22, 4, 9, OUT);
  R(g, x - 11, yy - 21, 3, 7, look.main); R(g, x + 8, yy - 21, 3, 7, look.main);
  R(g, x - 12, yy - 22, 4, 1, look.dark); R(g, x + 8, yy - 22, 4, 1, look.dark);
  R(g, x - 11, yy - 14, 3, 2, look.skin); R(g, x + 8, yy - 14, 3, 2, look.skin);
  R(g, x - 12, yy - 16, 2, 1, look.accent); R(g, x + 10, yy - 16, 2, 1, look.accent);
  // A little student satchel.
  R(g, x + 6, yy - 14, 7, 8, OUT); R(g, x + 7, yy - 13, 5, 6, look.hat); R(g, x + 8, yy - 13, 3, 1, look.accent); R(g, x + 9, yy - 11, 1, 1, look.accent);
  // Soft curls tucked under the hat.
  R(g, x - 8, yy - 34, 16, 6, look.hair); R(g, x - 5, yy - 36, 10, 2, look.hair);
  R(g, x - 8, yy - 31, 2, 6, look.hair); R(g, x + 6, yy - 31, 2, 6, look.hair);
  R(g, x - 6, yy - 35, 2, 1, shadeColor(look.hair, 28)); R(g, x + 4, yy - 35, 1, 1, shadeColor(look.hair, 22));
  R(g, x + 6, yy - 30, 1, 2, shadeColor(look.hair, -26));
  drawFace(g, x, yy, look, expr, blink, opts.glasses);
  // The dramatically oversized apprentice hat.
  R(g, x - 10, yy - 37, 20, 3, OUT); R(g, x - 8, yy - 38, 16, 1, OUT);
  R(g, x - 9, yy - 37, 18, 2, look.hat); R(g, x - 7, yy - 38, 14, 1, look.hat);
  R(g, x - 6, yy - 41, 12, 4, look.hat); R(g, x - 4, yy - 43, 8, 2, look.hat); R(g, x - 1, yy - 45, 6, 2, look.hat); R(g, x + 3, yy - 46, 4, 2, look.hat);
  R(g, x - 8, yy - 37, 16, 1, look.accent); R(g, x - 6, yy - 38, 1, 1, look.accent); R(g, x - 3, yy - 39, 1, 2, shadeColor(look.hat, 28));
  R(g, x + 4, yy - 45, 3, 1, look.accent); R(g, x + 5, yy - 44, 2, 1, look.accent);
  R(g, x - 4, yy - 40, 2, 1, '#ffe497'); R(g, x - 3, yy - 40, 1, 1, look.accent); R(g, x - 3, yy - 41, 1, 1, look.accent); R(g, x - 3, yy - 39, 1, 1, look.accent);
}
function drawKnight(g, x, yy, look, arch, expr, blink, opts) {
  const steel = look.main, darkSteel = look.dark;
  const regular = opts.lookId === 'bramble';
  // Greaves and armoured boots.
  R(g, x - 8, yy - 8, 6, 5, darkSteel); R(g, x + 2, yy - 8, 6, 5, darkSteel);
  R(g, x - 8, yy - 5, 7, 2, steel); R(g, x + 1, yy - 5, 7, 2, steel);
  R(g, x - 9, yy - 3, 8, 3, OUT); R(g, x + 1, yy - 3, 8, 3, OUT);
  R(g, x - 8, yy - 2, 6, 1, '#645448'); R(g, x + 2, yy - 2, 6, 1, '#645448');
  // Tabard peeking under the breastplate.
  PR(g, x - 9, yy - 22, 18, 13, OUT, 2);
  PR(g, x - 8, yy - 21, 16, 12, steel, 2);
  R(g, x - 4, yy - 23, 8, 16, look.accent); R(g, x - 3, yy - 17, 6, 1, '#ffe29a'); R(g, x - 1, yy - 19, 2, 6, '#ffe29a');
  R(g, x - 6, yy - 18, 1, 6, '#ffe4ae'); R(g, x - 7, yy - 21, 2, 5, '#d5e0e3'); R(g, x + 5, yy - 21, 2, 3, '#647584');
  R(g, x - 8, yy - 12, 16, 2, '#455364'); R(g, x - 1, yy - 13, 3, 3, '#f0c864');
  // Big rounded pauldrons.
  PR(g, x - 15, yy - 23, 7, 8, OUT, 2); PR(g, x + 8, yy - 23, 7, 8, OUT, 2);
  PR(g, x - 14, yy - 22, 6, 6, steel, 1); PR(g, x + 8, yy - 22, 6, 6, steel, 1);
  R(g, x - 14, yy - 22, 3, 1, '#e1e9e8'); R(g, x + 8, yy - 20, 1, 4, '#4b5968'); R(g, x + 11, yy - 22, 2, 1, '#d0dbde');
  // Arms and gauntlets.
  R(g, x - 14, yy - 16, 4, 7, OUT); R(g, x + 10, yy - 16, 4, 7, OUT);
  R(g, x - 13, yy - 16, 3, 5, darkSteel); R(g, x + 10, yy - 16, 3, 5, darkSteel);
  R(g, x - 14, yy - 11, 4, 3, OUT); R(g, x + 10, yy - 11, 4, 3, OUT);
  R(g, x - 13, yy - 10, 3, 2, '#a7764e'); R(g, x + 10, yy - 10, 3, 2, '#a7764e');
  drawHeadBase(g, x, yy, look.skin);
  // Short hair / helmet plume.
  R(g, x - 8, yy - 35, 16, 4, look.hair); R(g, x - 4, yy - 37, 8, 2, look.hair); R(g, x - 9, yy - 33, 2, 3, look.hair); R(g, x + 7, yy - 33, 2, 3, look.hair);
  if (regular) {
    R(g, x - 3, yy - 38, 2, 4, '#d8c4a0'); R(g, x + 2, yy - 38, 2, 3, '#d8c4a0');
  } else {
    R(g, x - 5, yy - 41, 11, 4, look.hat); R(g, x - 4, yy - 42, 7, 1, look.hat); R(g, x - 7, yy - 38, 14, 1, '#e7ece9');
    R(g, x - 2, yy - 42, 2, 4, steel); R(g, x + 3, yy - 39, 1, 1, darkSteel);
    R(g, x + 4, yy - 43, 5, 2, look.accent); R(g, x + 7, yy - 45, 4, 2, look.accent); R(g, x + 9, yy - 47, 2, 2, look.accent); R(g, x + 5, yy - 43, 2, 1, shadeColor(look.accent, 30));
  }
  drawFace(g, x, yy, look, expr, blink, opts.glasses);
  if (regular) {
    // A magnificent, very serious ginger moustache.
    R(g, x - 5, yy - 27, 3, 1, look.hair); R(g, x - 3, yy - 28, 2, 1, look.hair);
    R(g, x + 2, yy - 28, 2, 1, look.hair); R(g, x + 2, yy - 27, 3, 1, look.hair);
    R(g, x - 1, yy - 27, 2, 1, '#743d2e');
    R(g, x - 8, yy - 27, 2, 2, '#d88468'); R(g, x + 6, yy - 27, 2, 2, '#d88468');
  }
}
function drawHedge(g, x, yy, look, arch, expr, blink, opts) {
  // Long layered skirt.
  R(g, x - 8, yy - 8, 6, 5, '#342d3e'); R(g, x + 2, yy - 8, 6, 5, '#342d3e');
  R(g, x - 8, yy - 3, 7, 2, '#5d4145'); R(g, x + 1, yy - 3, 7, 2, '#5d4145'); R(g, x - 8, yy - 2, 7, 1, '#805b53'); R(g, x + 1, yy - 2, 7, 1, '#805b53');
  PR(g, x - 9, yy - 24, 18, 11, OUT, 2);
  PR(g, x - 11, yy - 15, 22, 8, OUT, 2);
  PR(g, x - 8, yy - 23, 16, 10, look.main, 1);
  PR(g, x - 10, yy - 15, 20, 7, look.main, 1);
  R(g, x - 11, yy - 8, 22, 2, look.accent); R(g, x - 10, yy - 8, 20, 1, shadeColor(look.accent, 34));
  // Shawl and embroidered flowers.
  R(g, x - 11, yy - 24, 22, 4, look.accent); R(g, x - 9, yy - 25, 18, 1, shadeColor(look.accent, 22)); R(g, x - 3, yy - 23, 6, 2, look.main);
  R(g, x - 12, yy - 23, 4, 7, look.accent); R(g, x + 8, yy - 23, 4, 7, look.accent);
  R(g, x - 12, yy - 16, 4, 2, OUT); R(g, x + 8, yy - 16, 4, 2, OUT);
  R(g, x - 11, yy - 16, 3, 2, look.skin); R(g, x + 8, yy - 16, 3, 2, look.skin);
  R(g, x - 12, yy - 23, 1, 6, shadeColor(look.accent, -28)); R(g, x + 11, yy - 23, 1, 6, shadeColor(look.accent, -28));
  // Tiny garden tucked into the skirt.
  R(g, x - 6, yy - 12, 2, 1, '#f5d56e'); R(g, x - 6, yy - 11, 1, 1, '#f5d56e'); R(g, x - 7, yy - 10, 2, 1, '#8bc79a'); R(g, x - 4, yy - 11, 1, 1, '#8bc79a');
  R(g, x + 3, yy - 13, 2, 1, '#ffc6a3'); R(g, x + 3, yy - 12, 1, 2, '#b27755'); R(g, x + 2, yy - 10, 1, 1, '#8bc79a'); R(g, x + 6, yy - 11, 1, 1, '#8bc79a');
  // Hair fluff around the face.
  R(g, x - 10, yy - 32, 4, 7, look.hair); R(g, x + 6, yy - 32, 4, 7, look.hair);
  R(g, x - 9, yy - 26, 3, 2, look.hair); R(g, x + 6, yy - 26, 3, 2, look.hair);
  R(g, x - 8, yy - 34, 16, 4, look.hair);
  R(g, x - 10, yy - 31, 1, 3, shadeColor(look.hair, -20)); R(g, x + 9, yy - 31, 1, 3, shadeColor(look.hair, -20));
  if (opts.lookId === 'marigold') {
    R(g, x - 6, yy - 37, 3, 2, look.hair); R(g, x - 3, yy - 38, 5, 1, look.hair); R(g, x + 2, yy - 35, 3, 2, look.hair);
    R(g, x - 5, yy - 37, 2, 1, '#f4f0e7'); R(g, x + 5, yy - 30, 1, 4, '#c9c3b8'); R(g, x - 5, yy - 30, 1, 2, '#f0ebe3');
  } else {
    R(g, x + 4, yy - 33, 2, 4, look.hair); R(g, x - 3, yy - 34, 4, 1, shadeColor(look.hair, 28));
  }
  drawFace(g, x, yy, look, expr, blink, opts.glasses);
  // Enormous crooked hedge-witch hat.
  R(g, x - 15, yy - 38, 30, 3, OUT); R(g, x - 13, yy - 39, 26, 1, OUT);
  R(g, x - 14, yy - 38, 28, 2, look.hat); R(g, x - 12, yy - 39, 24, 1, look.hat);
  R(g, x - 8, yy - 43, 16, 5, look.hat); R(g, x - 6, yy - 46, 13, 4, look.hat); R(g, x - 3, yy - 49, 11, 3, look.hat); R(g, x + 2, yy - 51, 8, 2, look.hat); R(g, x + 8, yy - 49, 4, 2, look.hat);
  R(g, x - 12, yy - 38, 24, 1, look.accent); R(g, x - 1, yy - 42, 5, 1, '#ffdf82'); R(g, x + 2, yy - 43, 2, 3, '#ffdf82'); R(g, x + 1, yy - 41, 1, 1, '#ffeaad'); R(g, x + 5, yy - 41, 1, 1, '#ffeaad');
  R(g, x - 5, yy - 43, 1, 3, shadeColor(look.hat, 30)); R(g, x + 2, yy - 46, 1, 2, shadeColor(look.hat, 30)); R(g, x + 8, yy - 49, 2, 1, look.accent);
  if (opts.lookId === 'marigold') {
    R(g, x - 10, yy - 39, 2, 1, '#f5d778'); R(g, x - 10, yy - 40, 1, 1, '#ffe99b'); R(g, x + 9, yy - 39, 2, 1, '#f29d90'); R(g, x + 10, yy - 40, 1, 1, '#ffd3b0');
  }
}
function drawGrandparent(g, x, yy, look, arch, expr, blink, opts) {
  R(g, x - 7, yy - 8, 6, 5, look.dark); R(g, x + 1, yy - 8, 6, 5, look.dark);
  R(g, x - 8, yy - 3, 7, 2, '#4d3935'); R(g, x + 1, yy - 3, 7, 2, '#4d3935'); R(g, x - 8, yy - 2, 7, 1, '#77544a'); R(g, x + 1, yy - 2, 7, 1, '#77544a');
  // Round cardigan with a creamy shirt front.
  PR(g, x - 9, yy - 24, 18, 18, OUT, 3);
  PR(g, x - 8, yy - 23, 16, 16, look.main, 3);
  R(g, x - 3, yy - 23, 6, 11, look.accent); R(g, x - 2, yy - 22, 4, 2, '#f5e8ca'); R(g, x - 1, yy - 19, 2, 2, look.accent); R(g, x - 1, yy - 16, 2, 2, look.accent);
  R(g, x - 7, yy - 24, 4, 6, look.main); R(g, x + 3, yy - 24, 4, 6, look.main);
  R(g, x - 8, yy - 16, 3, 2, '#f5e8ca'); R(g, x + 5, yy - 16, 3, 2, '#f5e8ca');
  R(g, x - 9, yy - 12, 2, 3, look.main); R(g, x + 7, yy - 12, 2, 3, look.main);
  R(g, x - 11, yy - 23, 5, 8, OUT); R(g, x + 8, yy - 23, 5, 8, OUT);
  R(g, x - 10, yy - 22, 3, 6, look.main); R(g, x + 8, yy - 22, 3, 6, look.main);
  R(g, x - 11, yy - 16, 4, 2, look.skin); R(g, x + 8, yy - 16, 4, 2, look.skin);
  R(g, x - 11, yy - 22, 1, 5, shadeColor(look.main, -24)); R(g, x + 8, yy - 22, 1, 5, shadeColor(look.main, -24));
  // Silver hair in a kindly bun.
  drawHeadBase(g, x, yy, look.skin);
  R(g, x - 9, yy - 34, 18, 7, look.hair); R(g, x - 6, yy - 37, 12, 3, look.hair); R(g, x - 10, yy - 31, 2, 5, look.hair); R(g, x + 8, yy - 31, 2, 5, look.hair);
  R(g, x - 5, yy - 41, 10, 5, look.hair); R(g, x - 3, yy - 42, 6, 1, look.hair); R(g, x - 4, yy - 40, 2, 1, '#fbf7ee'); R(g, x + 1, yy - 38, 3, 1, '#c4c0b5');
  R(g, x - 10, yy - 33, 2, 3, '#f7f3e9'); R(g, x + 8, yy - 31, 2, 1, '#b9b6b0');
  drawFace(g, x, yy, look, expr, blink, true);
  if (!opts.glasses) {
    // already drew friendly spectacles for all grandparents
  }
}
function drawCollector(g, x, yy, look, arch, expr, blink, opts) {
  drawCommonLegs(g, x, yy, look, arch);
  // Long elegant coat and contrasting waistcoat.
  PR(g, x - 8, yy - 24, 16, 21, OUT, 2);
  PR(g, x - 7, yy - 23, 14, 17, look.main, 2);
  R(g, x - 4, yy - 23, 8, 12, look.accent); R(g, x - 1, yy - 21, 2, 2, '#f6e9c5'); R(g, x - 1, yy - 18, 2, 2, '#f6e9c5');
  R(g, x - 7, yy - 23, 4, 10, look.dark); R(g, x + 3, yy - 23, 4, 10, look.dark);
  R(g, x - 8, yy - 5, 16, 2, look.dark); R(g, x - 7, yy - 6, 14, 1, look.accent);
  R(g, x - 7, yy - 13, 2, 4, '#e8c676'); R(g, x + 5, yy - 13, 2, 4, '#e8c676'); R(g, x - 1, yy - 17, 3, 2, '#f5e4bb');
  R(g, x - 11, yy - 22, 4, 9, OUT); R(g, x + 8, yy - 22, 4, 9, OUT);
  R(g, x - 10, yy - 21, 3, 7, look.main); R(g, x + 8, yy - 21, 3, 7, look.main);
  R(g, x - 11, yy - 13, 4, 2, OUT); R(g, x + 8, yy - 13, 4, 2, OUT);
  R(g, x - 10, yy - 13, 3, 2, '#f1e6d1'); R(g, x + 8, yy - 13, 3, 2, '#f1e6d1');
  R(g, x - 12, yy - 21, 2, 3, '#f5e6c6'); R(g, x + 10, yy - 21, 2, 3, '#f5e6c6');
  drawHeadBase(g, x, yy, look.skin);
  R(g, x - 9, yy - 34, 18, 6, look.hair); R(g, x - 8, yy - 37, 16, 4, look.hair); R(g, x - 10, yy - 32, 2, 5, look.hair); R(g, x + 8, yy - 32, 2, 5, look.hair);
  R(g, x - 5, yy - 37, 2, 1, shadeColor(look.hair, 28)); R(g, x + 4, yy - 35, 2, 1, '#d8b798');
  drawFace(g, x, yy, look, expr, blink, opts.lookId === 'collector');
  // A hat for important inspections.
  R(g, x - 8, yy - 43, 16, 7, OUT); R(g, x - 7, yy - 43, 14, 6, look.hat); R(g, x - 10, yy - 37, 20, 2, OUT); R(g, x - 9, yy - 38, 18, 2, look.hat);
  R(g, x - 6, yy - 43, 2, 5, shadeColor(look.hat, 34)); R(g, x - 7, yy - 40, 14, 2, look.accent); R(g, x + 8, yy - 39, 2, 1, shadeColor(look.hat, -25));
  R(g, x - 5, yy - 39, 1, 1, '#ffe5a3'); R(g, x + 3, yy - 39, 1, 1, '#ffe5a3');
  // Optional moustache and monocle chain for extra character.
  if (opts.lookId === 'collector') {
    R(g, x - 4, yy - 26, 2, 1, look.hair); R(g, x + 2, yy - 26, 2, 1, look.hair);
    R(g, x - 8, yy - 30, 1, 3, '#e8c676'); R(g, x - 8, yy - 27, 1, 1, '#e8c676'); R(g, x - 8, yy - 26, 2, 1, '#e8c676');
  }
}
function drawCourier(g, x, yy, look, arch, expr, blink, opts) {
  drawCommonLegs(g, x, yy, look, arch);
  // Short jacket with a kerchief and a trusty satchel.
  PR(g, x - 8, yy - 24, 16, 17, OUT, 2);
  PR(g, x - 7, yy - 23, 14, 15, look.main, 2);
  R(g, x - 6, yy - 23, 1, 8, look.accent); R(g, x + 5, yy - 23, 1, 8, look.accent);
  R(g, x - 5, yy - 23, 2, 2, look.accent); R(g, x - 3, yy - 22, 2, 1, look.accent); R(g, x + 1, yy - 22, 2, 1, look.accent); R(g, x + 3, yy - 23, 2, 2, look.accent);
  R(g, x - 1, yy - 20, 2, 2, '#f7e3b0'); R(g, x - 1, yy - 16, 2, 2, '#f2d68e'); R(g, x - 7, yy - 11, 14, 2, look.dark); R(g, x - 1, yy - 11, 3, 2, '#f0cb6a');
  R(g, x - 11, yy - 22, 4, 8, OUT); R(g, x + 8, yy - 22, 4, 8, OUT);
  R(g, x - 10, yy - 21, 3, 6, look.main); R(g, x + 8, yy - 21, 3, 6, look.main);
  R(g, x - 11, yy - 15, 4, 2, OUT); R(g, x + 8, yy - 15, 4, 2, OUT);
  R(g, x - 10, yy - 15, 3, 2, look.skin); R(g, x + 8, yy - 15, 3, 2, look.skin);
  // Diagonal leather strap and square satchel.
  R(g, x + 2, yy - 23, 2, 3, '#8a5a39'); R(g, x + 3, yy - 20, 2, 4, '#8a5a39'); R(g, x + 4, yy - 16, 2, 3, '#8a5a39');
  R(g, x + 6, yy - 14, 7, 8, OUT); R(g, x + 7, yy - 13, 5, 6, '#b07a4d'); R(g, x + 8, yy - 13, 3, 2, '#dba56e'); R(g, x + 9, yy - 11, 1, 2, '#f2d375'); R(g, x + 10, yy - 9, 1, 1, '#c9975d');
  drawHeadBase(g, x, yy, look.skin);
  R(g, x - 9, yy - 34, 18, 5, look.hair); R(g, x - 8, yy - 36, 16, 3, look.hair); R(g, x - 10, yy - 32, 2, 4, look.hair); R(g, x + 8, yy - 32, 2, 4, look.hair);
  R(g, x - 7, yy - 35, 2, 1, shadeColor(look.hair, 28));
  drawFace(g, x, yy, look, expr, blink, false);
  // Newsboy cap, a little askew and very proud of its wing pin.
  R(g, x - 8, yy - 38, 16, 4, look.hat); R(g, x - 7, yy - 40, 14, 2, look.hat); R(g, x - 10, yy - 35, 20, 2, OUT); R(g, x - 9, yy - 36, 18, 1, look.hat);
  R(g, x - 7, yy - 39, 2, 1, shadeColor(look.hat, 35)); R(g, x + 1, yy - 40, 4, 1, '#c8a85f'); R(g, x + 3, yy - 41, 1, 1, '#f2d88d'); R(g, x + 2, yy - 41, 1, 1, '#f2d88d'); R(g, x + 4, yy - 41, 1, 1, '#f2d88d'); R(g, x + 11, yy - 38, 1, 1, '#77432f');
  // A tiny high-visibility neckerchief tail.
  R(g, x - 8, yy - 22, 3, 2, look.accent); R(g, x - 8, yy - 20, 2, 2, look.accent);
}
function drawKeeperLike(g, x, yy, look, arch, expr, blink, opts) {
  const isWren = arch === 'wren';
  drawCommonLegs(g, x, yy, look, arch);
  // Cream blouse under a long shop apron.
  PR(g, x - 8, yy - 24, 16, 17, OUT, 2);
  PR(g, x - 7, yy - 23, 14, 15, look.main, 2);
  R(g, x - 1, yy - 23, 2, 4, look.dark); R(g, x - 4, yy - 22, 3, 1, look.main); R(g, x + 1, yy - 22, 3, 1, look.main);
  R(g, x - 5, yy - 19, 10, 12, look.accent); R(g, x - 4, yy - 19, 8, 1, shadeColor(look.accent, 30)); R(g, x - 3, yy - 16, 6, 4, look.hat); R(g, x - 1, yy - 13, 2, 2, '#f1dc99');
  R(g, x - 8, yy - 5, 16, 2, look.accent); R(g, x - 7, yy - 4, 14, 1, shadeColor(look.accent, -22));
  R(g, x - 9, yy - 21, 3, 2, look.accent); R(g, x + 6, yy - 21, 3, 2, look.accent);
  R(g, x - 11, yy - 22, 4, 8, OUT); R(g, x + 8, yy - 22, 4, 8, OUT);
  R(g, x - 10, yy - 21, 3, 6, look.main); R(g, x + 8, yy - 21, 3, 6, look.main);
  R(g, x - 11, yy - 15, 4, 2, look.skin); R(g, x + 8, yy - 15, 4, 2, look.skin);
  drawHeadBase(g, x, yy, look.skin);
  // Hair and a cheerful bun / braided bob.
  R(g, x - 9, yy - 34, 18, 6, look.hair); R(g, x - 6, yy - 37, 12, 3, look.hair); R(g, x - 10, yy - 32, 2, 5, look.hair); R(g, x + 8, yy - 32, 2, 5, look.hair);
  if (!isWren) {
    R(g, x + 6, yy - 41, 8, 7, look.hair); R(g, x + 8, yy - 42, 4, 1, look.hair); R(g, x + 7, yy - 40, 2, 3, shadeColor(look.hair, 28)); R(g, x + 11, yy - 38, 1, 3, shadeColor(look.hair, -24));
    R(g, x - 8, yy - 35, 5, 2, shadeColor(look.hair, 26));
  } else {
    R(g, x - 12, yy - 33, 3, 7, look.hair); R(g, x + 9, yy - 33, 3, 5, look.hair);
    R(g, x - 6, yy - 38, 4, 1, shadeColor(look.hair, 34)); R(g, x - 12, yy - 32, 1, 3, '#f6d38e'); R(g, x + 11, yy - 32, 1, 3, '#f6d38e');
    R(g, x - 7, yy - 37, 4, 1, look.hat); R(g, x - 4, yy - 38, 2, 2, look.hat);
  }
  drawFace(g, x, yy, look, expr, blink, opts.glasses);
  if (isWren) {
    R(g, x - 7, yy - 27, 2, 1, '#f0a58b'); R(g, x + 5, yy - 27, 2, 1, '#f0a58b'); R(g, x - 8, yy - 26, 1, 1, '#e9b091'); R(g, x + 7, yy - 26, 1, 1, '#e9b091');
  }
}
function drawCharacter(g, arch, look, x, y, t, opts = {}) {
  x = Math.round(x); y = Math.round(y);
  const phase = opts.phase || 0;
  const moving = !!opts.moving;
  const lift = moving ? (Math.floor(t * 9 + phase) & 1) : (Math.sin(t * 2.0 + phase) > 0.9 ? 1 : 0);
  const yy = y - lift;
  const expr = opts.expr || 'calm';
  let blink = false;
  if (opts.portrait) blink = expr === 'calm' && phase % 3 === 0;
  else blink = expr === 'calm' && !moving && ((t + phase) % 4.3) < 0.13;
  if (arch === 'keeper' || arch === 'wren') return drawKeeperLike(g, x, yy, look, arch, expr, blink, opts);
  if (arch === 'apprentice') return drawApprentice(g, x, yy, look, arch, expr, blink, opts);
  if (arch === 'knight') return drawKnight(g, x, yy, look, arch, expr, blink, opts);
  if (arch === 'hedge') return drawHedge(g, x, yy, look, arch, expr, blink, opts);
  if (arch === 'grandparent') return drawGrandparent(g, x, yy, look, arch, expr, blink, opts);
  if (arch === 'collector') return drawCollector(g, x, yy, look, arch, expr, blink, opts);
  return drawCourier(g, x, yy, look, arch, expr, blink, opts);
}
const KEEPER_LOOK = { skin: '#edc09c', hair: '#714a35', main: '#f3e4cc', accent: '#4e8e82', hat: '#376d68', dark: '#c2a985' };
const WREN_LOOK = { skin: '#f2c7a3', hair: '#bb623e', main: '#f7ead6', accent: '#d37665', hat: '#f1cb76', dark: '#c5a87e' };
const _portraitCache = new Map();
function actorPortraitURL(actor) {
  const key = actor.isRegular ? 'reg-' + actor.regularId : (actor.isFriend ? 'friend-' + actor.lookId : 'a-' + actor.arch + '-' + JSON.stringify(actor.look));
  if (_portraitCache.has(key)) return _portraitCache.get(key);
  const c = makeCanvas(88, 104);
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.scale(2, 2);
  // Transparent portrait: the badge behind it supplies the sunny circle.
  drawCharacter(g, actor.arch, actor.look, 22, 52, 0, { phase: actor.phase || 0, portrait: true, expr: 'calm', lookId: actor.lookId, glasses: false });
  const url = c.toDataURL('image/png');
  _portraitCache.set(key, url);
  return url;
}
