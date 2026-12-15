// ORDER ECHO r22 rendering (sparse-telegraph + panel-dedupe leap
// on r21, the r21 gate's exact lever: board ~72%, headline,
// scale counts and every priced number frozen). The r21 board
// was too quiet — intents lived only in text — so outline-only
// telegraphs return, sparse: a gold outline (no fill, no token)
// on the 3 chain-forecast tiles only (Joss, Archer, Wraith),
// plus the red dashed echo arc and Joss's T-2 ring/badge. No aim
// squares, no flame markers, no status tokens: the r20 pile-up
// stays out. The panel is deduped: each number is priced once,
// larger — the headline carries the 18, the equations carry the
// combo maths, the options carry only their own price, and the
// chain box carries the hop outcomes, with no near-duplicate
// text blocks repeating them.
'use strict';

const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
const FONT = '"Segoe UI", "Noto Sans", sans-serif';
// Sheet layout: board scene left, one panel right, one strip below.
const BOARD = { x: 8, y: 6, w: 740, h: 556 }; // ~72% of frame width
const PANEL = { x: 756, y: 6, w: 260, h: 594 };
const FOOT = { x: 8, y: 566, w: 740, h: 34 }; // intents+boss+undo strip
const STRIP_Y = 606; // bottom counts strip 606..640
const P = 68, SHEAR = 5; // tile pitch + oblique shear (10x7 grid)
// Priced-option button rows in the panel (main.js click targets).
const OPT_Y = [292, 340, 388], OPT_H = 42;

function rr(x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function tx(s, x, y, size, color, bold, align) {
  ctx.font = (bold ? '800 ' : '600 ') + size + 'px ' + FONT;
  ctx.fillStyle = color; ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
function wrap(s, x, y, maxW, size, color, lh, bold) {
  ctx.font = (bold ? '800 ' : '600 ') + size + 'px ' + FONT;
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + ' ' + w).width > maxW && line) {
      tx(line, x, yy, size, color, bold); line = w; yy += lh;
    } else line = line ? line + ' ' + w : w;
  }
  if (line) tx(line, x, yy, size, color, bold);
  return yy + lh;
}


// Distinct class/foe silhouettes — no letter tokens. Each figure is a
// big readable shape: cloak + head + signature weapon/feature, drawn
// at (cx, cy) with overall height ~46*s. Heroes face right (gold rim
// light), foes face left (red rim), boss is oversized with two mouths.
function poly(pts, fill, stroke) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 3.6; ctx.stroke(); }
}
function circ(x, y, r, fill, stroke) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 3.6; ctx.stroke(); }
}
function line(x1, y1, x2, y2, color, w) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = w || 3; ctx.lineCap = 'round'; ctx.stroke();
}
function drawFigure(u, cx, cy, s) {
  s = s || 1;
  const hero = u.side === 'hero';
  const dir = hero ? 1 : -1;
  const dark = hero ? '#123524' : '#3d0a10';
  // Ground shadow.
  ctx.beginPath(); ctx.ellipse(cx, cy + 21 * s, 19 * s, 5.5 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
  const kind = u.boss ? 'boss' : (hero ? u.classId : u.name);
  if (kind === 'Hush Hound') { // quadruped beast
    poly([[cx-20*s,cy+2*s],[cx+8*s,cy-4*s],[cx+16*s,cy+4*s],[cx+10*s,cy+13*s],[cx-14*s,cy+13*s]], u.color, dark);
    circ(cx - 17*s, cy - 6*s, 9*s, u.color, dark); // head (faces left)
    poly([[cx-24*s,cy-12*s],[cx-19*s,cy-22*s],[cx-14*s,cy-12*s]], u.color, dark); // ear
    poly([[cx-24*s,cy-2*s],[cx-31*s,cy+2*s],[cx-23*s,cy+5*s]], '#e8e4da', dark); // snout
    circ(cx - 20*s, cy - 9*s, 4.6*s, '#ffffff', dark); // big googly eye
    circ(cx - 21*s, cy - 9*s, 2.3*s, '#10222e');
    circ(cx - 21.8*s, cy - 10*s, 0.9*s, '#ffffff');
    poly([[cx-27*s,cy+4*s],[cx-24*s,cy+8*s],[cx-21*s,cy+4*s]], '#ffffff', dark); // fang
    circ(cx - 2*s, cy + 4*s, 3.4*s, 'rgba(255,255,255,0.35)'); // stone spots
    circ(cx + 7*s, cy + 8*s, 2.6*s, 'rgba(255,255,255,0.35)');
    line(cx + 14*s, cy, cx + 25*s, cy - 14*s, u.color, 5*s); // tail
    line(cx - 12*s, cy + 12*s, cx - 13*s, cy + 21*s, dark, 4*s);
    line(cx + 8*s, cy + 12*s, cx + 9*s, cy + 21*s, dark, 4*s);
    return;
  }
  if (kind === 'Bell Wraith') { // floating ghost, wavy hem, hollow eyes
    ctx.beginPath();
    ctx.moveTo(cx - 15*s, cy + 18*s);
    ctx.quadraticCurveTo(cx - 18*s, cy - 16*s, cx, cy - 20*s);
    ctx.quadraticCurveTo(cx + 18*s, cy - 16*s, cx + 15*s, cy + 18*s);
    for (let i = 0; i < 4; i++)
      ctx.quadraticCurveTo(cx + (11 - i * 7.5)*s, cy + 11*s, cx + (7.5 - i * 7.5)*s, cy + 18*s);
    ctx.closePath(); ctx.fillStyle = 'rgba(140,180,255,0.92)'; ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 2; ctx.stroke();
    circ(cx - 6.5*s, cy - 8*s, 4.8*s, '#ffffff', dark); // googly eyes
    circ(cx + 6.5*s, cy - 8*s, 4.8*s, '#ffffff', dark);
    circ(cx - 7.5*s, cy - 8*s, 2.4*s, '#10222e'); circ(cx + 5.5*s, cy - 8*s, 2.4*s, '#10222e');
    circ(cx, cy + 4*s, 3.6*s, '#10222e'); // hollow mouth
    circ(cx - 9*s, cy + 1*s, 3*s, 'rgba(255,143,171,0.8)'); // cheeks
    circ(cx + 9*s, cy + 1*s, 3*s, 'rgba(255,143,171,0.8)');
    circ(cx + 18*s, cy - 2*s, 7*s, '#ffd670', dark); // its bell
    return;
  }
  if (kind === 'Static Imp') { // small horned winged imp
    poly([[cx-4*s,cy-2*s],[cx-24*s,cy-16*s],[cx-18*s,cy+2*s],[cx-26*s,cy+4*s],[cx-6*s,cy+10*s]], '#9d4edd', dark);
    poly([[cx+4*s,cy-2*s],[cx+24*s,cy-16*s],[cx+18*s,cy+2*s],[cx+26*s,cy+4*s],[cx+6*s,cy+10*s]], '#9d4edd', dark);
    poly([[cx-11*s,cy+20*s],[cx,cy-8*s],[cx+11*s,cy+20*s]], u.color, dark);
    circ(cx, cy - 12*s, 9*s, '#ffb703', dark);
    poly([[cx-9*s,cy-17*s],[cx-15*s,cy-27*s],[cx-4*s,cy-20*s]], '#5a189a', dark);
    poly([[cx+9*s,cy-17*s],[cx+15*s,cy-27*s],[cx+4*s,cy-20*s]], '#5a189a', dark);
    circ(cx - 4*s, cy - 13*s, 3.6*s, '#ffffff', dark); // googly eyes
    circ(cx + 4*s, cy - 13*s, 3.6*s, '#ffffff', dark);
    circ(cx - 4.5*s, cy - 13*s, 1.9*s, '#10222e'); circ(cx + 3.5*s, cy - 13*s, 1.9*s, '#10222e');
    poly([[cx-3*s,cy-6*s],[cx,cy-2*s],[cx+3*s,cy-6*s]], '#ffffff', dark); // fang grin
    line(cx + 8*s, cy + 16*s, cx + 20*s, cy + 22*s, dark, 3*s); // tail
    return;
  }
  // Humanoid creature: wide bell cloak, pale belly, stubby arms,
  // boots, big head with googly eyes — a character, not a token.
  const bs = u.boss ? 1.38 : 1;
  // Arms behind the cloak, hands out.
  line(cx - 13*s*bs, cy + 2*s, cx - 22*s*bs, cy + 12*s, u.color, 7*s);
  line(cx + 13*s*bs, cy + 2*s, cx + 22*s*bs, cy + 12*s, u.color, 7*s);
  circ(cx - 22*s*bs, cy + 13*s, 4*s, '#f2c49b', dark);
  circ(cx + 22*s*bs, cy + 13*s, 4*s, '#f2c49b', dark);
  poly([[cx-21*s*bs,cy+21*s],[cx-15*s*bs,cy-6*s],[cx-7*s*bs,cy-11*s],
        [cx+7*s*bs,cy-11*s],[cx+15*s*bs,cy-6*s],[cx+21*s*bs,cy+21*s]], u.color, dark);
  // Pale belly panel + belt, so the body reads round, not flat.
  ctx.beginPath();
  ctx.ellipse(cx, cy + 10*s, 9.5*s*bs, 10.5*s, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,248,230,0.88)'; ctx.fill();
  ctx.strokeStyle = dark; ctx.lineWidth = 2.4; ctx.stroke();
  line(cx - 15*s*bs, cy + 1*s, cx + 15*s*bs, cy + 1*s, dark, 3.2*s); // belt
  circ(cx, cy + 1*s, 3.2*s, '#ffd670', dark); // buckle
  // Boots poking out under the hem.
  rr(cx - 15*s*bs, cy + 19*s, 11*s, 5.5*s, 2.5*s, dark);
  rr(cx + 4*s*bs, cy + 19*s, 11*s, 5.5*s, 2.5*s, dark);
  // Shoulder pads.
  circ(cx - 14*s*bs, cy - 5*s, 6*s, u.color, dark);
  circ(cx + 14*s*bs, cy - 5*s, 6*s, u.color, dark);
  circ(cx, cy - 16*s, 10.5*s*bs, '#f2c49b', dark); // big head
  // Googly eyes are drawn after the kind gear below, so hoods and
  // helms never swallow the face.
  if (kind === 'boss') { // crowned hood, two mouths = echoes fire twice
    poly([[cx-13*s,cy-16*s],[cx-10*s,cy-32*s],[cx-4*s,cy-21*s],[cx,cy-34*s],[cx+5*s,cy-21*s],[cx+11*s,cy-32*s],[cx+13*s,cy-16*s]], '#ffd670', dark);
    circ(cx - 4.5*s, cy - 15*s, 4*s, '#ffffff', dark); // boss googly eyes, red pupils
    circ(cx + 4.5*s, cy - 15*s, 4*s, '#ffffff', dark);
    circ(cx - 4.5*s, cy - 15*s, 2.2*s, '#c81e2b'); circ(cx + 4.5*s, cy - 15*s, 2.2*s, '#c81e2b');
    rr(cx - 6*s, cy - 8*s, 12*s, 3.5*s, 2, '#3d0a10');
    rr(cx - 6*s, cy + 4*s, 12*s, 3.5*s, 2, '#ffd670'); // second mouth on chest
    circ(cx + 24*s, cy - 6*s, 9*s, '#e0aaff', dark); // tolling orb
    circ(cx - 24*s, cy - 6*s, 9*s, '#e0aaff', dark);
    circ(cx + 24*s, cy - 6*s, 3.5*s, '#7b2d8b'); circ(cx - 24*s, cy - 6*s, 3.5*s, '#7b2d8b');
  } else if (kind === 'pyre') { // flame in raised hand
    poly([[cx-9*s,cy-18*s],[cx,cy-27*s],[cx+9*s,cy-18*s],[cx+6*s,cy-13*s],[cx-6*s,cy-13*s]], '#7f1d1d', dark);
    line(cx + 8*s, cy + 4*s, cx + 17*s, cy - 10*s, '#f2c49b', 4*s);
    poly([[cx+21*s,cy-30*s],[cx+30*s,cy-12*s],[cx+21*s,cy-5*s],[cx+12*s,cy-12*s]], '#ff8500', '#c81e2b');
    poly([[cx+21*s,cy-21*s],[cx+26*s,cy-11*s],[cx+21*s,cy-8*s],[cx+16*s,cy-11*s]], '#ffd670');
  } else if (kind === 'kite' || kind === 'Echo Archer') { // big bow + arrow
    poly([[cx-9*s,cy-18*s],[cx,cy-26*s],[cx+9*s,cy-18*s],[cx+6*s,cy-13*s],[cx-6*s,cy-13*s]], dark);
    ctx.beginPath(); ctx.arc(cx + dir*13*s, cy - 2*s, 17*s, -1.25, 1.25, dir < 0);
    ctx.strokeStyle = '#5c374c'; ctx.lineWidth = 3.5*s; ctx.stroke();
    line(cx + dir*20*s, cy - 17*s, cx + dir*20*s, cy + 13*s, '#fff', 1.6*s);
    line(cx - dir*2*s, cy - 2*s, cx + dir*26*s, cy - 2*s, '#ffd670', 2.5*s);
    poly([[cx+dir*26*s,cy-2*s],[cx+dir*19*s,cy-6*s],[cx+dir*19*s,cy+2*s]], '#e8e4da', dark);
  } else if (kind === 'bell') { // bell worn as helm + clapper staff
    poly([[cx-11*s,cy-16*s],[cx-7*s,cy-29*s],[cx+7*s,cy-29*s],[cx+11*s,cy-16*s]], '#ffd670', dark);
    circ(cx, cy - 14*s, 3*s, '#7a4d00');
    line(cx + 14*s, cy + 18*s, cx + 14*s, cy - 16*s, '#7a4d00', 3.5*s);
    circ(cx + 14*s, cy - 19*s, 5.5*s, '#ffd670', dark);
  } else if (kind === 'mirror') { // tower shield + plume helm
    poly([[cx-8*s,cy-20*s],[cx+2*s,cy-30*s],[cx+8*s,cy-19*s]], '#e63946', dark);
    rr(cx + 4*s, cy - 12*s, 17*s, 32*s, 6*s, '#caf0f8', '#4361ee');
    poly([[cx+12.5*s,cy-8*s],[cx+17*s,cy+2*s],[cx+12.5*s,cy+12*s],[cx+8*s,cy+2*s]], '#4361ee');
    line(cx - 10*s, cy + 6*s, cx - 19*s, cy - 12*s, '#e8e4da', 3.5*s); // sword
  } else if (kind === 'thorn') { // antlers + leaf staff
    line(cx - 5*s, cy - 20*s, cx - 13*s, cy - 30*s, '#5c374c', 3*s);
    line(cx + 5*s, cy - 20*s, cx + 13*s, cy - 30*s, '#5c374c', 3*s);
    line(cx - 9*s, cy - 25*s, cx - 15*s, cy - 24*s, '#5c374c', 2.5*s);
    line(cx + 9*s, cy - 25*s, cx + 15*s, cy - 24*s, '#5c374c', 2.5*s);
    line(cx + 15*s, cy + 18*s, cx + 15*s, cy - 14*s, '#2f5230', 3.5*s);
    circ(cx + 15*s, cy - 18*s, 6*s, '#70e000', dark);
  } else if (kind === 'Twice-Told Knight') { // great helm, plume, sword+shield
    rr(cx - 9*s, cy - 24*s, 18*s, 17*s, 4*s, '#adb5bd', dark);
    line(cx - 6*s, cy - 15*s, cx + 6*s, cy - 15*s, '#10222e', 3*s); // visor slit
    poly([[cx,cy-24*s],[cx+14*s,cy-32*s],[cx+6*s,cy-22*s]], '#e63946', dark);
    line(cx - 12*s, cy + 8*s, cx - 22*s, cy - 14*s, '#e8e4da', 4*s);
    rr(cx + 6*s, cy - 6*s, 14*s, 24*s, 5*s, '#6c757d', dark);
  } else if (kind === 'Repeater') { // twin crossed blades
    poly([[cx-9*s,cy-18*s],[cx,cy-27*s],[cx+9*s,cy-18*s],[cx+6*s,cy-13*s],[cx-6*s,cy-13*s]], '#3d0a10', dark);
    line(cx - 16*s, cy + 12*s, cx - 26*s, cy - 14*s, '#e8e4da', 4*s);
    line(cx + 16*s, cy + 12*s, cx + 26*s, cy - 14*s, '#e8e4da', 4*s);
    circ(cx - 3.5*s, cy - 15*s, 2*s, '#ffd670'); circ(cx + 3.5*s, cy - 15*s, 2*s, '#ffd670');
  } else { // generic class: hood + sword (codex/ledger reuse)
    poly([[cx-9*s,cy-18*s],[cx,cy-27*s],[cx+9*s,cy-18*s],[cx+6*s,cy-13*s],[cx-6*s,cy-13*s]], dark);
    line(cx + dir*10*s, cy + 8*s, cx + dir*20*s, cy - 14*s, '#e8e4da', 3.5*s);
  }
  // Googly eyes + cheeks last, over every hood/helm (boss drew its
  // own red pair; the knight's visor slit and repeater's glow stay).
  if (kind !== 'boss' && kind !== 'Twice-Told Knight' && kind !== 'Repeater') {
    circ(cx - 4.2*s, cy - 13.5*s, 3.6*s, '#ffffff', dark);
    circ(cx + 4.2*s, cy - 13.5*s, 3.6*s, '#ffffff', dark);
    circ(cx - 4.2*s + dir*1.2*s, cy - 13.5*s, 1.9*s, '#10222e');
    circ(cx + 4.2*s + dir*1.2*s, cy - 13.5*s, 1.9*s, '#10222e');
    circ(cx - 8.2*s, cy - 9*s, 2.4*s, 'rgba(255,120,130,0.75)');
    circ(cx + 8.2*s, cy - 9*s, 2.4*s, 'rgba(255,120,130,0.75)');
  }
}

// ---- raised-block diorama board (r7 lever, enlarged in r13) --------
// The grid renders as an oblique raised-block diorama: every tile is
// an extruded block whose HEIGHT is its terrain price (high ground
// stands tall, shallows sink, hush lies flat), muted stone palette,
// scene backdrop with echo-bell towers and floating echo rings, big
// figures standing on block tops. r13 enlarges the blocks (pitch
// 57 -> 67) and strips every text tag off them.
function hexRgb(h) { return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); }
function shade(h, f) {
  const c = hexRgb(h).map(v => Math.max(0, Math.min(255, Math.round(v * f))));
  return 'rgb(' + c.join(',') + ')';
}
function mix(h, target, amt) {
  const a = hexRgb(h), b = hexRgb(target);
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * amt)
    .toString(16).padStart(2, '0')).join('');
}
// Block extrusion depth = the terrain's price made visible.
function tileDepth(t) {
  return Math.round(({ 'High Ground': 26, 'Storm Ridge': 28, 'Bell Stone': 20,
    'Forest': 15, 'Ruins': 16, 'Gate Threshold': 18, 'Choir Steps': 18,
    'Echo Well': 13, 'Shallows': 5, 'Hush Tiles': 7, 'Sunken Court': 7,
    'Frost Shelf': 9 }[t.name] || 11) * 1.2);
}
// Oblique grid: 67px blocks, each row sheared 5px left as it comes
// toward the viewer, so the board slants like a diorama table and
// fills the 720px scene edge to edge.
function tileXY(x, y) { return [16 + x * P + (6 - y) * SHEAR, 58 + y * P]; }
function tileTop(st, x, y) {
  const [bx, by] = tileXY(x, y);
  return [bx, by - (tileDepth(TERRAINS[st.terrain[y][x]]) - 13)];
}
function pickTile(mx, my) {
  const gy = Math.floor((my - 58) / P);
  const gx = Math.floor((mx - 16 - (6 - gy) * SHEAR) / P);
  return [gx, gy];
}
// Parallelogram top face of a block at (bx, by), inset by `ins`.
function blockTop(bx, by, ins, fill, stroke, lw, dash) {
  const i = ins || 0;
  poly([[bx + SHEAR + i, by + i], [bx + P + SHEAR - i, by + i],
        [bx + P - i, by + P - i], [bx + i, by + P - i]], fill);
  if (stroke) {
    ctx.beginPath();
    ctx.moveTo(bx + SHEAR + i, by + i); ctx.lineTo(bx + P + SHEAR - i, by + i);
    ctx.lineTo(bx + P - i, by + P - i); ctx.lineTo(bx + i, by + P - i);
    ctx.closePath(); ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2;
    ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]);
  }
}
function drawBackdrop(st) {
  // Diorama void filling the whole board scene: deep-teal gradient,
  // distant echo-bell towers in fog, floating echo rings (orders not
  // yet fired) over the table. Calm sky above the blocks, no text.
  const g = ctx.createLinearGradient(0, BOARD.y, 0, BOARD.y + BOARD.h);
  g.addColorStop(0, '#2e7d96'); g.addColorStop(0.5, '#1b5568'); g.addColorStop(1, '#0e3547');
  rr(BOARD.x, BOARD.y, BOARD.w, BOARD.h, 12, g);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(BOARD.x, BOARD.y, BOARD.w, BOARD.h, 12); ctx.clip();
  for (const [tx0, th0, tw0] of [[30, 150, 36], [672, 138, 34], [618, 92, 24]]) {
    ctx.fillStyle = 'rgba(9,32,42,0.45)';
    ctx.fillRect(tx0, 400 - th0, tw0, th0 + 120);
    poly([[tx0 - 6, 400 - th0], [tx0 + tw0 / 2, 400 - th0 - 28], [tx0 + tw0 + 6, 400 - th0]], 'rgba(9,32,42,0.45)');
    circ(tx0 + tw0 / 2, 400 - th0 + 18, 6, 'rgba(255,214,112,0.55)');
  }
  for (const [rx, ry, r, col] of [[84, 52, 20, 'rgba(127,200,220,0.55)'],
      [664, 60, 15, 'rgba(224,170,255,0.6)'], [596, 34, 10, 'rgba(255,214,112,0.55)'],
      [180, 30, 11, 'rgba(255,214,112,0.4)']]) {
    ctx.beginPath(); ctx.ellipse(rx, ry, r, r * 0.42, 0, 0, Math.PI * 2);
    ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(rx, ry, r * 0.55, r * 0.23, 0, 0, Math.PI * 2);
    ctx.lineWidth = 2.2; ctx.stroke();
  }
  // Table shadow under the whole board.
  poly([[82, 76], [738, 76], [702, 556], [24, 556]], 'rgba(0,0,0,0.35)');
  ctx.restore();
}
function drawTile(st, x, y) {
  const t = TERRAINS[st.terrain[y][x]];
  const [bx, by] = tileTop(st, x, y);
  const d = tileDepth(t);
  // Saturated terrain, barely lightened: meadow stays green, shallows
  // stay blue, forest stays deep — a bright readable grid, not pastel.
  const top = mix(t.color, '#f4ecd2', t.name === 'Shallows' ? 0.10 : ((x + y) % 2 ? 0.34 : 0.24));
  // Front + side faces of the extruded block, then the top.
  poly([[bx, by + P], [bx + P, by + P], [bx + P, by + P + d], [bx, by + P + d]],
    shade(top, 0.62));
  poly([[bx + P + SHEAR, by], [bx + P, by + P], [bx + P, by + P + d], [bx + P + SHEAR, by + d]],
    shade(top, 0.80));
  blockTop(bx, by, 0, top, 'rgba(8,28,24,0.70)', 2.2);
  // Bevel highlight along the back edge.
  line(bx + 11, by + 2.5, bx + P + SHEAR - 2, by + 2.5, 'rgba(255,255,255,0.30)', 2.5);
  const cx = bx + 36, cy = by + 34;
  // Terrain decor, drawn 1.18x for the enlarged blocks, icons only.
  ctx.save(); ctx.translate(cx, cy); ctx.scale(1.18, 1.18); ctx.translate(-cx, -cy);
  if (t.name === 'Forest' || t.name === 'Thorn Patch') {
    for (const [ox, oy, s] of [[-16, 12, 1], [14, 6, 0.85], [-2, 18, 0.7]]) {
      line(cx + ox, cy + oy, cx + ox, cy + oy - 8 * s, '#4a3220', 4);
      poly([[cx + ox - 11 * s, cy + oy - 6 * s], [cx + ox, cy + oy - 30 * s],
            [cx + ox + 11 * s, cy + oy - 6 * s]], '#14532d');
      poly([[cx + ox - 8 * s, cy + oy - 16 * s], [cx + ox, cy + oy - 35 * s],
            [cx + ox + 8 * s, cy + oy - 16 * s]], '#22a355');
    }
  } else if (t.name === 'Ruins' || t.name === 'Gate Threshold') {
    poly([[cx - 20, cy + 12], [cx - 20, cy - 8], [cx - 6, cy - 8], [cx - 6, cy + 12]], '#8a7a5c');
    poly([[cx - 20, cy - 8], [cx - 13, cy - 15], [cx + 1, cy - 15], [cx - 6, cy - 8]], '#a8946e');
    poly([[cx + 8, cy + 14], [cx + 8, cy + 0], [cx + 22, cy + 0], [cx + 22, cy + 14]], '#7d6c4e');
    poly([[cx + 8, cy + 0], [cx + 15, cy - 7], [cx + 29, cy - 7], [cx + 22, cy + 0]], '#97835f');
  } else if (t.name === 'Shallows') {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.6;
    for (const oy of [-8, 6, 18]) {
      ctx.beginPath(); ctx.arc(cx - 14, cy + oy, 9, 0.25, 2.7); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + 13, cy + oy, 9, 0.25, 2.7); ctx.stroke();
    }
  } else if (t.name === 'High Ground' || t.name === 'Storm Ridge') {
    poly([[cx - 24, cy - 4], [cx - 15, cy - 20], [cx - 6, cy - 4]], '#fff3c4');
  } else if (t.name === 'Echo Well') {
    ctx.beginPath(); ctx.ellipse(cx, cy + 6, 16, 9, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#e0aaff'; ctx.lineWidth = 3.2; ctx.stroke();
    circ(cx, cy + 6, 4.5, '#e0aaff');
  } else if (t.name === 'Bell Stone') {
    poly([[cx - 17, cy + 10], [cx - 13, cy - 12], [cx - 3, cy - 12], [cx + 1, cy + 10]], '#ffd670', '#7a4d00');
    circ(cx - 8, cy + 13, 3.6, '#7a4d00');
  } else if (t.name === 'Hush Tiles') {
    // Muted bell: the echo fizzles here (priced once, in the panel).
    circ(cx, cy + 8, 9, null, '#8a8272');
    line(cx - 7, cy + 15, cx + 7, cy + 1, '#8a8272', 3);
  } else if (t.name === 'Ember Field') {
    poly([[cx - 14, cy - 4], [cx - 6, cy + 14], [cx - 14, cy + 18], [cx - 22, cy + 14]], '#ff8500');
    poly([[cx - 14, cy + 4], [cx - 9, cy + 14], [cx - 14, cy + 17], [cx - 19, cy + 14]], '#ffd670');
  }
  ctx.restore();
}

function drawBoard(st) {
  const ghosts = echoGhosts(st);
  const fc = st.screen === 'battle' ? orderForecast(st) : null;
  drawBackdrop(st);
  // Blocks back-to-front is wrong for raised faces: front rows first,
  // so a tall back block's front face correctly occludes the row ahead.
  for (let y = H - 1; y >= 0; y--) for (let x = 0; x < W; x++) drawTile(st, x, y);
  // r22 sparse telegraphs: gold OUTLINE ONLY (no fill, no token)
  // on the 3 chain-forecast tiles — Joss (echo lands), Archer
  // (wet conduct), Wraith (bell ring) — so where each hop lands
  // reads on the board at a glance. Nothing else is marked: no
  // aim squares, no flames, no rings, no status tokens.
  if (st.screen === 'battle') {
    for (const name of ['Joss', 'Echo Archer', 'Bell Wraith']) {
      const u = st.units.find(v => v.name === name && v.hp > 0);
      if (!u) continue;
      const [bx, by] = tileTop(st, u.x, u.y);
      blockTop(bx, by, 3, null, '#ffd670', 4.5);
      blockTop(bx, by, 8, null, 'rgba(20,33,61,0.55)', 1.6);
    }
  }
  // Figures stand on block tops, front rows overlapping back rows.
  const plates = [];
  const units = st.units.filter(u => u.hp > 0)
    .sort((a, b) => a.y - b.y);
  for (const u of units) {
    const [bx, by] = tileTop(st, u.x, u.y);
    const cx = bx + 36, feet = by + 59;
    const s = u.boss ? 2.30 : 1.86; // big creature silhouettes, boss dominant
    const cy = feet - 21 * s;
    ctx.beginPath(); ctx.ellipse(cx, feet + 2, u.boss ? 40 : 29, u.boss ? 12 : 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = u.boss ? 'rgba(155,60,200,0.30)' : u.side === 'hero' ? 'rgba(46,204,113,0.30)' : 'rgba(230,57,70,0.30)';
    ctx.fill();
    ctx.strokeStyle = u.boss ? '#e0aaff' : u.side === 'hero' ? '#7bf0a8' : '#ff8fa0';
    ctx.lineWidth = u.boss ? 4 : 3; ctx.stroke();
    // No selection ring on the tiles (r21 declutter): the panel
    // names the selected caster and reprices on every click.
    drawFigure(u, cx, cy, s);
    // Nameplate only — name + HP, HP bar under it. Nothing else is
    // written on the board; every price lives once in the panel.
    const bw = u.boss ? 112 : 80, byy = feet + 6;
    const plateX = cx + ({ 'Echo Archer': 6, 'Bell Wraith': 16,
      'Repeater': -18, 'Hush Hound': -14 }[u.name] || 0);
    const plateY = byy + ({ 'Echo Archer': -10, 'Bell Wraith': 8 }[u.name] || 0);
    plates.push({ u, bw, plateX, plateY });
  }
  // Nameplates last, on top of every figure: big silhouettes must
  // never swallow a plate. Name + HP + bar, nothing else on tiles.
  for (const { u, bw, plateX, plateY } of plates) {
    rr(plateX - bw / 2, plateY, bw, 20, 6, 'rgba(8,20,30,0.96)', 'rgba(255,255,255,0.85)');
    rr(plateX - bw / 2 + 2, plateY + 15, (bw - 4) * Math.max(0, u.hp / u.maxHp), 3.5, 2,
      u.side === 'hero' ? '#2ecc71' : '#e63946');
    const SHORT = { 'Hush Hound': 'Hound', 'Echo Archer': 'Archer',
      'Bell Wraith': 'Wraith', 'Twice-Told Knight': 'Knight', 'Static Imp': 'Imp' };
    tx(u.boss ? '2ND VOICE ' + u.hp : (SHORT[u.name] || u.name) + ' ' + u.hp,
      plateX, plateY + 8, 13.5, '#fff', true, 'center');
  }
  // The overlay story (r22): the pending echo as a single red
  // dashed arc from Mira onto Joss — her own fireball coming back
  // in 2 turns — landing inside his gold T-2 ring + badge, with
  // gold outlines on the 3 chain tiles drawn under the figures.
  // No aim square, flame or token sits on the tiles; the panel
  // prices the 18 HP and the conduct chain it would start.
  const deadly = ghosts.find(g => g.friendly && g.echo.skill === 'Fireball');
  if (deadly && st.screen === 'battle') {
    const caster = byId(st, deadly.echo.unitId);
    const [cbx, cby] = tileTop(st, caster.x, caster.y);
    const [bx, by] = tileTop(st, deadly.x, deadly.y);
    const x0 = cbx + 58, y0 = cby - 18;      // Mira's raised flame hand
    const x1 = bx + 36, y1 = by - 46;        // just above Joss's head
    const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 74;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(mx, my, x1, y1);
    ctx.strokeStyle = '#ff4757'; ctx.lineWidth = 4.5;
    ctx.setLineDash([11, 7]); ctx.stroke(); ctx.setLineDash([]);
    // Arrowhead where the arc lands on Joss.
    poly([[x1, y1 + 16], [x1 - 10, y1 - 4], [x1 + 10, y1 - 4]], '#ff4757', '#fff');
    // Gold T-2 ring at Joss's feet + badge: the echo landing spot.
    ctx.beginPath(); ctx.ellipse(bx + 36, by + 54, 44, 11.5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd670'; ctx.lineWidth = 3.5; ctx.stroke();
    rr(bx + 52, by - 52, 38, 20, 9, '#c81e2b', '#fff');
    tx('T-2', bx + 71, by - 41.5, 13, '#fff', true, 'center');
  }
}

function drawRight(st) {
  // SLIM side panel (r20): headline + NO MISS forecast + combo
  // maths + 3 priced options + CHAIN FORECAST only, at large type
  // with whitespace — ENEMY INTENTS + BOSS + UNDO live in the
  // compact footer strip under the board (drawIntentStrip).
  const X = PANEL.x + 14, Wd = PANEL.w - 28; // 770, 232
  rr(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 12, '#fdfaf2', '#d8c9a3');
  tx('ORDER ECHO', X, 30, 24, '#14213d', true);
  tx('17/36 · R6', X + Wd, 30, 12, '#7a4d00', true, 'right');
  line(X, 44, X + Wd, 44, '#c9a227', 3);
  // CHAIN FORECAST: the pending echo lands, wet/bell ground
  // conducts it onward halving each hop, every step priced from
  // the sim, then one complete WHY line.
  const SHORT2 = { 'Hush Hound': 'Hound', 'Echo Archer': 'Archer',
    'Bell Wraith': 'Wraith', 'Twice-Told Knight': 'Knight', 'Static Imp': 'Imp' };
  const chainBox = (y) => {
    rr(X, y, Wd, 112, 9, '#e8fbff', '#0e7490');
    const f2 = orderForecast(st);
    // Deduped (r22): the headline already prices the echo's 18
    // and the footer counts the pending echoes, so this box
    // carries only what is new — each hop's outcome, once, big.
    tx('CHAIN FORECAST T+2 \u00B7 relics ' + st.relicCharges,
      X + 10, y + 18, 11.5, '#0e7490', true);
    const v = f2.chainEcho.victims[0];
    tx('1 echo \u2192 ' + v.unit.name + ' ' + v.unit.hp +
      '\u2192' + v.hpAfter + ' HP', X + 10, y + 42, 14.5, '#14213d', true);
    const hop1 = f2.chain.filter(s => s.hop === 1);
    const hop2 = f2.chain.filter(s => s.hop === 2);
    if (hop1.length)
      tx('2 ' + hop1[0].via + ' ' + hop1[0].dmg + ' \u2192 ' +
        hop1.map(s => (SHORT2[s.unit.name] || s.unit.name) + ' ' +
          s.unit.hp + '\u2192' + s.hpAfter).join(' \u00B7 '),
        X + 10, y + 66, 13, '#14213d', true);
    if (hop2.length)
      tx('3 ' + hop2[0].via + ' ' + hop2[0].dmg + ' \u2192 ' +
        hop2.map(s => (SHORT2[s.unit.name] || s.unit.name) + ' ' +
          s.unit.hp + '\u2192' + s.hpAfter).join(' \u00B7 '),
        X + 10, y + 86, 11, '#14213d', true);
    tx('WHY: Tolling 13\u21927 halved by Forest, no miss',
      X + 10, y + 103, 10, '#374151');
  };
  // Resolved sheet: the decision explained in complete lines.
  const whyBox = (y) => {
    rr(X, y, Wd, 96, 9, '#fff7e0', '#c9a227');
    tx('WHY IT WORKED — exact, no miss roll', X + 10, y + 16, 11, '#7a4d00', true);
    tx('WHY: Tolling 13\u21927 halved by Forest', X + 10, y + 36, 12, '#14213d', true);
    tx('chain cut: no echo, no conduct hops', X + 10, y + 54, 12, '#14213d', true);
    tx('Archer 11 · Wraith 20 · Imp 14 stand', X + 10, y + 72, 12, '#14213d', true);
    const pend = st.echoes.filter(e => !e.cancelled).length;
    tx(pend + ' echoes pending · relics ' + st.relicCharges,
      X + 10, y + 88, 11, '#555', true);
  };
  if (st.screen === 'resolved') {
    wrap('ECHO CANCELLED — JOSS NEVER BURNED', X, 66, Wd, 18, '#14532d', 23, true);
    rr(X, 140, Wd, 64, 9, '#e7f6ec', '#2e7d4f');
    tx('A. CANCELLED (taken)', X + 12, 160, 15, '#14532d', true);
    tx('paid 9 HP · Joss keeps 24/24 HP', X + 12, 184, 14, '#14213d', true);
    rr(X, 216, Wd, 64, 9, '#fde2e4', '#c81e2b');
    tx('B. LET IT FIRE', X + 12, 236, 15, '#7f1d1d', true);
    tx('the echo burns Joss, chain and all', X + 12, 260, 14, '#14213d', true);
    tx('NET: +9 HP exact. No dice.', X, 304, 15.5, '#123524', true);
    wrap('Hound + Repeater died to the order itself — 24 and 16, ' +
      'itemised before confirm. The flank holds; the boss toll ' +
      'finds no corpse.', X, 328, Wd, 13, '#444', 18);
    whyBox(392);
    wrap('Every command fires again in exactly 2 turns — the ' +
      'next order is already echoing. Cancel 9 HP, redirect ' +
      '1 relic charge, or pay in friendly fire.', X, 508, Wd, 12.5, '#444', 17);
    return;
  }
  // Headline: decision + number + loss, once, large.
  wrap('YOUR FIREBALL ECHOES ONTO JOSS IN 2 TURNS \u2014 18 HP',
    X, 64, Wd, 16.5, '#c81e2b', 21, true);
  // NO MISS forecast + combo maths + terrain chips, numbers frozen
  // from r18; the panel around them is what shrank.
  const fc = orderForecast(st);
  rr(X, 116, Wd, 146, 9, '#e3f0ff', '#1d5fc4');
  tx('NO MISS \u2014 EXACT FORECAST', X + 12, 136, 14.5, '#1d5fc4', true);
  // Deduped (r22): the combo maths lives in the equations only —
  // no second line restating +2/+4/+4, no base 14 repeated above
  // them. Each number once, at larger size.
  tx('Mira Fireball \u00B7 rng 4 \u00B7 burst', X + 12, 158, 13.5, '#14213d', true);
  tx('Hound 15: 24 = 14+2+4+4 \u2192 KILL', X + 12, 182, 13, '#14213d', true);
  tx('Repeater 12: 16 = 14+2 high \u2192 KILL', X + 12, 204, 12.5, '#14213d', true);
  tx('Knight 26\u219213: 13 = 14+2\u22123 cover', X + 12, 226, 12.5, '#14213d', true);
  const joss = st.units.find(u => u.name === 'Joss');
  const price = i => echoPriceOnTerrain(st, fc.caster, fc.skill, joss, i).total;
  [['OPEN', price(0)], ['FOREST', price(2)], ['WET', price(4)],
   ['HUSH', price(8)], ['BELL', price(7)]].forEach(([name, val], i) => {
    const cxp = X + 2 + i * 46;
    rr(cxp, 236, 42, 22, 6, '#fff', '#1d4d2b');
    tx(name, cxp + 21, 242, 8, '#1d4d2b', true, 'center');
    tx(String(val), cxp + 21, 252, 11.5, '#14213d', true, 'center');
  });
  // r19's shortened DECIDE line, kept clear of the panel edge.
  tx('DECIDE \u2014 terrain-priced \u2191', X, 278, 12, '#7a4d00', true);
  // Deduped (r22): each option carries only its own price — the
  // 24\u21926 outcome lives in the chain box, the boss HP in the
  // footer, the relic count in the chain header. Not repeated.
  const opts = [
    ['1  LET IT FIRE', 'kill 2 now \u00B7 flank pays at T-2', '#fde2e4', '#c81e2b'],
    ['2  CANCEL ECHO', 'pay 9 HP now \u00B7 chain cut', '#e7f6ec', '#2e7d4f'],
    ['3  REDIRECT ECHO', '1 relic charge \u00B7 aim at boss', '#e3f0ff', '#1d5fc4'],
  ];
  opts.forEach(([a, b, fill, edge], i) => {
    rr(X, OPT_Y[i], Wd, OPT_H, 9, fill, edge);
    tx(a, X + 12, OPT_Y[i] + 14, 16, edge, true);
    tx(b, X + 12, OPT_Y[i] + 31, 12.5, '#333');
  });
  chainBox(446);
}

function drawIntentStrip(st) {
  // ONE compact footer strip under the board: every foe's exact
  // telegraphed intent, the boss law-break, and UNDO — same exact
  // text as r18's panel blocks, smaller, tied to the board action
  // so the side panel no longer dominates the frame.
  rr(FOOT.x, FOOT.y, FOOT.w, FOOT.h, 9, '#2b1035', '#7b2d8b');
  const SHORT = { 'Hush Hound': 'Hound', 'Echo Archer': 'Archer',
    'Bell Wraith': 'Wraith', 'Twice-Told Knight': 'Knight', 'Static Imp': 'Imp' };
  const foes = st.units.filter(u => u.side === 'foe' && !u.boss && u.hp > 0);
  const intents = foes.map(f => (SHORT[f.name] || f.name) + ' ' +
    f.intent.text.replace(/^(strike|volley|lunge|toll|hex) /, '').replace(' \u2192 ', '\u2192') +
    ' ' + f.intent.dmg).join(' \u00B7 ');
  tx('ENEMY INTENTS exact: ' + intents, FOOT.x + 12, FOOT.y + 10, 10.5, '#ffd6da', true);
  const boss = st.units.find(u => u.boss);
  tx('BOSS: THE SECOND VOICE ' + boss.hp + '/' + boss.maxHp +
    ' \u00B7 echoes TWICE 18+18 \u00B7 Toll\u2192Senn 8 exact',
    FOOT.x + 12, FOOT.y + 25, 11.5, '#f3c6ff', true);
  tx('UNDO (U) free before you confirm',
    FOOT.x + FOOT.w - 12, FOOT.y + 25, 11.5, '#ffd670', true, 'right');
}

function drawBattle(st) {
  ctx.fillStyle = '#10222e'; ctx.fillRect(0, 0, 1024, 640);
  drawBoard(st);
  drawRight(st);
  drawIntentStrip(st);
  if (st.banner) {
    // Banner rides in the sky band above the blocks — it never covers
    // a unit, and it carries no numbers the panel already priced.
    const won = st.screen === 'resolved';
    rr(188, 10, 380, 44, 12, won ? 'rgba(20,83,45,0.93)' : 'rgba(16,34,46,0.92)', '#ffd670');
    tx(st.banner, 378, 33, won ? 30 : 21, '#fff', true, 'center');
  }
  drawFooter(st);
}

function drawFooter(st) {
  // ONE bottom strip: the counts line, battle progress, echoes due.
  rr(0, STRIP_Y, 1024, 34, 0, '#0a1822');
  const pend = st.echoes.filter(e => !e.cancelled).length;
  tx('36 battles \u00B7 16 classes \u00B7 80 skills \u00B7 60 combos \u00B7 12 bosses \u00B7 ' +
    '36 relics \u00B7 24 foes \u00B7 18 terrains \u00B7 battle ' + st.battleN +
    '/36 \u00B7 ' + pend + ' echoes pending',
    512, STRIP_Y + 17, 14.5, '#ffd670', true, 'center');
}

function drawCodex(st) {
  ctx.fillStyle = '#10222e'; ctx.fillRect(0, 0, 1024, 640);
  rr(0, 0, 1024, 52, 0, '#17384a');
  tx('CODEX — 16 CLASSES, 80 SKILLS, 60 COMBOS, 12 BOSSES', 512, 27, 22, '#ffd670', true, 'center');
  tx('every skill echoes in 2 turns — terrain reprices the landing: forest 9 \u00B7 wet 22 \u00B7 hush 0 \u00B7 bell 21',
    512, 72, 15, '#cfe8ec', false, 'center');
  // 16 class cards, 4x4.
  CLASSES.forEach((c, i) => {
    const x = 16 + (i % 4) * 180, y = 92 + Math.floor(i / 4) * 92;
    rr(x, y, 170, 84, 9, '#fdfaf2', c.color);
    circ(x + 30, y + 30, 22, '#eaf4f4', c.color);
    drawFigure({ side: 'hero', classId: c.id, color: c.color, name: c.name }, x + 30, y + 31, 0.62);
    tx(c.name, x + 58, y + 20, 13.5, '#14213d', true);
    tx(c.hp + ' HP \u00B7 move ' + c.move, x + 58, y + 38, 12, '#555');
    tx(c.role, x + 12, y + 58, 12, '#7a4d00');
    const sk = SKILLS.filter(s => s.classId === c.id);
    tx(sk.map(s => s.dmg).join('/') + ' dmg \u00B7 5 skills', x + 12, y + 74, 11.5, '#666');
  });
  // Combos as formulas + bosses named.
  const X = 744;
  rr(X, 92, 266, 368, 10, '#fdfaf2', '#d8c9a3');
  tx('60 COMBOS — first five', X + 14, 110, 13.5, '#7a4d00', true);
  let y = 130;
  for (const c of COMBOS.slice(0, 5)) { tx(c.formula, X + 14, y, 11.5, '#333'); y += 16; }
  tx('+ 55 more, all trigger on echoes', X + 14, y, 11, '#666'); y += 24;
  tx('12 BOSSES — law-breakers', X + 14, y, 13.5, '#7a4d00', true); y += 20;
  for (const b of BOSSES) {
    tx('\u2022 ' + b.name + ' (battle ' + b.battle + ')', X + 14, y, 11.5, '#333', b.name === 'THE SECOND VOICE');
    y += 15.5;
  }
  rr(16, 472, 994, 118, 10, '#17384a');
  tx('THE LAW, PRICED', 32, 494, 15, '#ffd670', true);
  tx('Order now \u2192 same order again in exactly 2 turns, free, from wherever the unit then stands, aimed the same way.',
    32, 520, 15.5, '#fff');
  tx('Cancel an echo: 9 HP.  Redirect an echo: 1 relic charge.  Let it fire: full damage, friendly fire included.',
    32, 546, 15.5, '#fff');
  tx('Terrain prices the echo: full cover halves it, wet/bell ground conducts it onward halving each hop, Hush fizzles it to 0.',
    32, 566, 14.5, '#cfe8ec');
  tx('On the board, block height IS the price: high ground stands tall, shallows sink, hush lies flat.',
    32, 586, 12.5, '#9fd8e8');
  drawFooter(st);
}

function drawLedger(st) {
  ctx.fillStyle = '#10222e'; ctx.fillRect(0, 0, 1024, 640);
  rr(0, 0, 1024, 52, 0, '#14532d');
  tx('CAMPAIGN LEDGER — 17 OF 36 BATTLES, EVERY ECHO ACCOUNTED FOR', 512, 27, 21, '#fff', true, 'center');
  const s = st.stats;
  const kpis = [
    [String(s.orders), 'orders given'], [String(s.echoesFired), 'echoes fired'],
    [String(s.cancelled), 'echoes cancelled (9 HP each)'],
    [String(s.redirected), 'echoes redirected'],
    [s.friendlyHp + ' HP', 'friendly-fire taken'],
    [String(s.combos), 'combos triggered'],
  ];
  kpis.forEach(([v, label], i) => {
    const x = 16 + (i % 3) * 248, y = 70 + Math.floor(i / 3) * 118;
    rr(x, y, 236, 106, 10, '#fdfaf2', '#c9a227');
    tx(v, x + 118, y + 40, 42, '#14213d', true, 'center');
    tx(label, x + 118, y + 80, 14, '#7a4d00', true, 'center');
  });
  // Squad portraits.
  rr(760, 70, 250, 224, 10, '#fdfaf2', '#d8c9a3');
  tx('THE SQUAD — wounds persist', 776, 92, 14, '#7a4d00', true);
  let y = 120;
  for (const u of st.units.filter(u => u.side === 'hero')) {
    circ(792, y, 16, '#eaf4f4', u.color);
    drawFigure(u, 792, y + 1, 0.5);
    tx(u.name + ' — ' + CLASSES.find(c => c.id === u.classId).name, 816, y - 8, 13, '#14213d', true);
    tx(u.hp + '/' + u.maxHp + ' HP \u00B7 permadeath is on', 816, y + 10, 12, '#666');
    y += 37;
  }
  // 36-battle map with bosses marked.
  rr(16, 318, 994, 272, 10, '#17384a');
  tx('36 BATTLES \u00B7 6 REGIONS \u00B7 12 BOSSES \u25C6 \u00B7 wet/bell conducts echoes halving \u00B7 ends at THE LAST WORD',
    32, 340, 15, '#ffd670', true);
  BATTLES.forEach((b, i) => {
    const x = 32 + (i % 12) * 80, yy = 366 + Math.floor(i / 12) * 70;
    const done = b.n < 17, now = b.n === 17;
    rr(x, yy, 70, 58, 8, now ? '#c81e2b' : done ? '#2e7d4f' : '#fdfaf2',
      b.boss ? '#ffd670' : '#8aa5b1');
    tx(String(b.n), x + 35, yy + 16, 17, now || done ? '#fff' : '#14213d', true, 'center');
    tx(b.boss ? '\u25C6 BOSS' : (done ? 'won' : 'ahead'), x + 35, yy + 36, 10.5,
      now || done ? '#ffe9a8' : '#7a4d00', true, 'center');
    tx(b.name.slice(0, 16), x + 35, yy + 50, 8, now || done ? '#fff' : '#666', false, 'center');
  });
  drawFooter(st);
}

function draw(st) {
  if (st.screen === 'codex') drawCodex(st);
  else if (st.screen === 'ledger') drawLedger(st);
  else drawBattle(st);
}
