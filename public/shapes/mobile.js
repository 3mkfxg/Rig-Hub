import { plastic, metal, cloth, glass, glow, mix } from './kit.js';

const PI = Math.PI, D = plastic('#17181b', 0.55), DARK = plastic('#24262a', 0.6), RUB = plastic('#1d1e21', 0.9), WHITE = plastic('White', 0.35), MID = plastic('#4a4c52', 0.5), STEEL = metal('Silver', 0.3), GOLD = metal('Gold', 0.35), FLEX = plastic('#b5702f', 0.4), TRACE = plastic('#d79a55', 0.4), BLK = glass('#08090b'), AMBER = glow('#ff9a45'), LED = glow('#7fe08a');
const pale = c => ['White', 'Silver', 'Beige', 'Yellow', 'Gold', 'Pink'].includes(c), trim = c => pale(c) ? plastic('#b9bbbf') : D, deep = m => mix(m, plastic('#000000'), 0.35);

/** Draws fn lying on its back: x right, y away from the viewer, z up. */
const flat = (k, y, fn, ry = 0) => k.at(0, y, 0, fn, { rx: -90, ry });
/** A strip w wide (along x) and t thick through f(v) = [y, z]. */
function belt(k, f, w, t, m, n = 60) {
  const W = typeof w === 'function' ? w : () => w, N = v => { const a = f(Math.max(0, v - 0.004)), b = f(Math.min(1, v + 0.004)), y = b[1] - a[1], z = a[0] - b[0], l = Math.hypot(y, z) || 1; return [y / l, z / l]; };
  for (const s of [-1, 1]) {
    k.grid(1, n, m, (u, v) => { const [y, z] = f(v), [a, b] = N(v); return { p: [(u - 0.5) * W(v), y + s * a * t / 2, z + s * b * t / 2], n: [0, s * a, s * b] }; });
    k.grid(1, n, m, (u, v) => { const [y, z] = f(v), [a, b] = N(v), q = (u - 0.5) * t; return { p: [s * W(v) / 2, y + a * q, z + b * q], n: [s, 0, 0] }; });
  }
}
/** An open rounded frame facing the viewer, walls t thick. */
function hoop(k, w, h, d, r, t, m) {
  const o = []; for (let q = 0; q < 4; q++) for (let s = 0; s <= 10; s++) { const a = (q + s / 10) * PI / 2, sx = q === 0 || q === 3 ? 1 : -1, sy = q < 2 ? 1 : -1; o.push([sx * (w / 2 - r) + r * Math.cos(a), sy * (h / 2 - r) + r * Math.sin(a), Math.cos(a), Math.sin(a)]); }
  const P = u => o[Math.round(u * o.length) % o.length];
  for (const [i, s] of [[0, 1], [t, -1]]) k.grid(o.length, 1, m, (u, v) => { const [x, y, a, b] = P(u); return { p: [x - a * i, y - b * i, (v - 0.5) * d], n: [a * s, b * s, 0] }; });
  for (const s of [-1, 1]) k.grid(o.length, 1, m, (u, v) => { const [x, y, a, b] = P(u); return { p: [x - a * t * v, y - b * t * v, s * d / 2], n: [0, 0, s] }; });
}
const dot = (k, x, y, z, r, m, d = 1) => k.at(x, y, z, () => k.disc(r, d, m, { steps: 20, e: Math.min(0.3, d / 3) }));
const box = (k, x, y, z, w, h, d, r, m, turn) => k.at(x, y, z, () => k.block(w, h, d, r, m), turn);
const pane = (k, x, y, z, w, h, d, r, m, turn) => k.at(x, y, z, () => k.plate(w, h, d, r, m), turn);
/** A cylinder along x. */
const rod = (k, x, y, z, r, l, m, o) => k.at(x, y, z, () => k.cyl(r, l, m, o), { rz: 90 });
const portC = (k, x, y, z) => k.at(x, y, z, () => k.port('usbc'));
const portA = (k, x, y, z) => k.at(x, y, z, () => k.port('usba'));
/** Plugs point towards +z. */
const plugC = (k, m) => { k.plate(11, 6.5, 20, 3.2, m); pane(k, 0, 0, 13, 8.4, 2.6, 7, 1.3, STEEL); };
const plugA = (k, m) => { k.block(16, 8, 24, 2, m); k.at(0, 0, 18, () => { k.block(12, 4.5, 13, 0.4, STEEL); box(k, 0, -0.6, 6.4, 10.6, 1.6, 0.8, 0.2, D); }); };
const lens = (k, x, y, z, r, rim = metal('Grey')) => k.at(x, y, z, () => { k.disc(r, 3, rim, { steps: 32 }); k.at(0, 0, 1.6, () => k.disc(r * 0.84, 0.8, BLK, { steps: 32 })); k.at(0, 0, 2.1, () => thin(k, r * 0.5, r * 0.07, plastic('#2b3550', 0.2))); dot(k, 0, 0, 2.1, r * 0.3, glass('#1c2a48'), 0.6); dot(k, -r * 0.3, r * 0.32, 2.5, r * 0.1, glow('#aab8d8'), 0.3); });
/** A thin ring facing the viewer, lighter than k.ring. */
const thin = (k, R, r, m, steps = 32) => k.at(0, 0, 0, () => k.lathe(Array.from({ length: 7 }, (_, i) => { const a = -PI / 2 + i / 6 * PI; return [R + r * Math.sin(a), r * Math.cos(a)]; }).reverse(), m, { steps }), { rx: 90 });
const tile = (k, x, y, z, w, h, d, r, m) => k.at(x, y, z, () => k.plate(w, h, d, r, m, { e: 0 }));
const spot = (k, x, y, z, r, m, steps = 14) => k.at(x, y, z, () => k.lathe([[0, 0], [r, 0]], m, { steps }), { rx: 90 });
const cone = (k, r, m = DARK, rim = D, cap = D) => { k.at(0, 0, 0, () => k.lathe([[0, -r * 0.1], [r * 0.3, -r * 0.16], [r * 0.78, r * 0.04], [r * 0.86, r * 0.13], [r * 0.94, r * 0.04], [r, r * 0.06]], m), { rx: 90 }); k.at(0, 0, r * 0.05, () => k.ring(r, r * 0.06, rim)); k.at(0, 0, -r * 0.1, () => k.ball(r * 0.3, r * 0.3, r * 0.16, cap)); };
const cord = (k, pts, r = 1.8, m = RUB) => k.tube(pts, r, m);

const CAMS = { 1: [[0, 0]], 2: [[0, 9.5], [0, -9.5]], 3: [[-9, 9.5], [-9, -9.5], [9.5, 0]], 4: [[-9, 9.5], [-9, -9.5], [9.5, 9.5], [9.5, -9.5]] }, FLASH = glow('#fff0d0');
/** What each phone design looks like, seen from the back; places in mm from the top left corner. at: lenses [x, y, r], bump: [x, y, w, h, corner], flash and sensor: [x, y, r]. front: notch, island, hole or home. */
function design(look = 'generic', { size, cams = 3, bar, port } = {}) {
  const se = look === 'iphone-se', inch = size || { 'iphone-se': 4.7, 'iphone-x': 5.8, 'galaxy-ultra': 6.8, 'iphone-17': 6.3 }[look] || 6.5, s = inch * 25.4, w = se ? s * 0.49 + 8.8 : s * 0.419 + 6, h = se ? s * 0.872 + 34 : s * 0.908 + 6, apple = look.startsWith('iphone'), n = Math.max(1, Math.min(5, Math.round(cams)));
  const pair = { at: [[13, 13.5, 6.6], [13, 28, 6.6]], bump: [19.5, 20.7, 31, 32, 8.5], flash: [27, 20.7, 2.6] }, pill = { at: [[14, 14, 7], [14, 31, 7]], bump: [14, 22.5, 18.5, 35.5, 9.2], flash: [29, 22.5, 2.6], front: 'island', shutter: true }, tri = [[14, 14, 7.4], [14, 32, 7.4], [31, 23, 7.4]];
  const own = {
    'iphone-x': { at: [[13.5, 12.5, 4.8], [13.5, 27.5, 4.8]], bump: [13.5, 20, 12.5, 28, 6.2], flash: [13.5, 20, 1.8], e: 3.5 }, 'iphone-11': { ...pair, e: 3.5, satin: true }, 'iphone-12': { ...pair, satin: true },
    'iphone-13': { at: [[13, 13.5, 7], [26, 28, 7]], bump: [19.5, 20.7, 31, 32, 8.5], flash: [27, 13, 2.4], front: port === 'usbc' ? 'island' : 'notch', satin: true }, 'iphone-16': pill, 'iphone-17': pill,
    'iphone-pro': { at: tri, bump: [22.5, 23, 37, 39, 10.5], flash: [31, 11, 2.6], sensor: [31.5, 35.5, 2.6], matte: true, shiny: true, front: port === 'usbc' ? 'island' : 'notch' },
    'iphone-17pro': { at: tri, bump: [w / 2, 22.5, w - 4, 40, 15], flash: [w - 13, 12.5, 3], sensor: [w - 13, 32, 3], matte: true, plateau: true, panel: true, front: 'island', shutter: true, t: 8.7 }, 'iphone-air': { at: [[17, 14.5, 8.4]], bump: [w / 2, 14.5, w - 5, 23, 11.5], flash: [w - 15, 14.5, 2.6], plateau: true, front: 'island', shutter: true, t: 5.6 },
    'iphone-se': { at: [[11, 11, 5]], flash: [22, 11, 2.4], e: 3.4, r: 10, t: 7.3, front: 'home' }, 'iphone-16e': { at: [[14, 14, 7]], flash: [27, 14, 2.6] },
    'galaxy-s': { at: [[14, 15, 6.8], [14, 32.5, 6.8], [14, 50, 6.8]], flash: [28, 15, 2.6] }, 'galaxy-ultra': { at: [[14, 15, 7.6], [14, 34, 7.6], [14, 53, 7.6], [31, 34, 5], ...(n > 4 ? [[31, 53, 5]] : [])], flash: [31, 15, 2.6], sensor: [31, 24, 2], r: 3.5, matte: true }, 'galaxy-a': { at: [[14, 15, 6.4], [14, 31, 6.4], [14, 45.5, 4.8]].slice(0, Math.max(2, n)), flash: [27, 15, 2.4]},
    pixel: { at: [[18, 31, 7], [33, 31, 7], [48, 31, 5]].slice(0, Math.max(2, n)), bump: [w / 2, 31, w - 7, 23, 11.5], flash: [w - 14, 31, 2.8], dark: true, visor: true },
    redmi: { at: [[13.5, 13.5, 7], [31.5, 13.5, 7], [13.5, 31.5, 7]].slice(0, Math.max(2, Math.min(3, n))).concat(n > 3 ? [[31.5, 31.5, 7]] : []), bump: [22.5, 22.5, 38, 38, 11], flash: n > 3 ? [22.5, 22.5, 1.8] : [31.5, 31.5, 3.2] }, 'xiaomi-round': { at: CAMS[4].slice(0, Math.max(2, Math.min(4, n))).map(([x, y]) => [w / 2 + x, 35 - y, 6.6]), bump: [w / 2, 35, 50, 50, 25], flash: [w / 2, 35, 1.8], dark: true, rim: true },
    honor: { at: [[w / 2 - 11, 27, 7], [w / 2 + 11, 27, 7], [w / 2, 45, 7]].slice(0, Math.max(2, Math.min(3, n))), bump: [w / 2, 35, 50, 47, 18], flash: [w / 2, 22, 2], dark: true, rim: true },
  }[look] || (bar ? { at: Array.from({ length: Math.min(4, n) }, (_, i) => { const g = Math.min(19, 54 / Math.min(4, n)); return [w / 2 + (i - (Math.min(4, n) - 1) / 2) * g - (n > 1 ? 5 : 0), 24, Math.min(8.2, g * 0.45)]; }), bump: [w / 2, 24, w - 8, 23, 11.5], flash: [w - 11, 24, 2.6] } : { at: CAMS[Math.min(4, n)].map(([x, y]) => [24 + x, 24 - y, n === 1 ? 12 : 8]), bump: [24, 24, 39, 39, 11], flash: n > 3 ? [24, 24, 1.6] : n === 3 ? [34, 10.5, 2.5] : [37, 12, 2.5] });
  return { w, h, t: 8, r: 11, e: apple || look.startsWith('galaxy') ? 0.8 : 2, front: apple ? 'notch' : 'hole', apple, ...own };
}
/** Side keys; s = -1 when the phone is seen from the back. */
function sides(k, p, c, s = 1) {
  const f = metal(c, 0.3), key = (x, y, l) => box(k, s * x * p.w / 2, p.h / 2 - y, 0, 1.8, l, Math.min(3, p.t * 0.4), 0.8, f);
  if (p.apple) { key(-1, 30, 7); key(-1, 45, 11); key(-1, 59, 11); key(1, 50, 17); if (p.shutter) key(1, p.h - 55, 15); } else { key(1, 38, 21); key(1, 61, 11); }
}
/** The socket and the speaker holes in the bottom edge. */
const under = (k, p, port) => { if (port) k.at(0, -p.h / 2, 0, () => { k.port(port); k.both(() => { for (let i = 0; i < 5; i++) spot(k, 11 + i * 3.2, 0, 0.3, 0.85, D, 12); }); }, { rx: 90 }); };
function phoneBack(k, c, o = {}) {
  const p = design(o.look, o), { w, h, t } = p, f = t / 2, X = x => x - w / 2, Y = y => h / 2 - y, b = p.matte ? plastic(c, 0.7) : plastic(c, 0.16), m = metal(c, p.matte ? 0.4 : 0.3), isle = p.dark ? BLK : p.plateau ? mix(b, m, 0.5) : { ...mix(b, plastic(pale(c) ? '#808080' : '#ffffff'), 0.1), rough: p.satin ? 0.7 : p.shiny ? 0.1 : 0.3 }, up = p.bump ? f + (p.plateau ? 2.4 : 1.7) : f;
  k.plate(w, h, t, p.r, m, { e: p.e, face: p.panel ? m : b }); sides(k, p, c, -1); under(k, p, o.port);
  if (p.panel) pane(k, 0, -h / 2 + (h - 48) / 2 + 5, f, w - 11, h - 54, 0.9, 9, { ...mix(b, WHITE, 0.16), rough: 0.35 });
  if (p.bump) { const [x, y, bw, bh, r] = p.bump; k.at(X(x), Y(y), f + (up - f) / 2 - 0.4, () => { k.plate(bw, bh, up - f + 0.8, r, p.visor || p.rim ? m : isle, { e: 0.9 }); if (p.dark) k.at(0, 0, up - f, () => k.plate(bw - 3.4, bh - 3.4, 0.8, r - 1.7, BLK)); }); }
  const z = up + (p.dark ? 0.6 : 0); for (const [x, y, r] of p.at) lens(k, X(x), Y(y), z + 0.7, r, p.dark ? metal('Grey') : m); if (p.flash) dot(k, X(p.flash[0]), Y(p.flash[1]), z + 0.2, p.flash[2], FLASH); if (p.sensor) dot(k, X(p.sensor[0]), Y(p.sensor[1]), z + 0.2, p.sensor[2], BLK);
}
function phoneFront(k, c, o = {}, joined) { // joined: only the glass, when the back has already drawn the body
  const p = design(o.look, o), { w, h, t } = p, z = t / 2 + (joined ? 0.5 : 0.3), home = p.front === 'home', in1 = home ? 8.8 : 6, f = home && pale(c) ? WHITE : BLK; if (joined) k.at(0, 0, t / 2, () => k.plate(w - 2 * p.e - 0.6, h - 2 * p.e - 0.6, 0.4, p.r - p.e, f, { e: 0.15 })); else { k.plate(w, h, t, p.r, metal(c, 0.35), { e: p.e, face: f }); sides(k, p, c); under(k, p, o.port); }
  k.at(0, 0, z, () => k.screen(w - in1, h - (home ? 34 : 6), { r: home ? 0 : Math.max(1, p.r - 3) }));
  if (home) { k.at(0, -h / 2 + 9, z, () => { k.disc(5.6, 0.4, f); k.at(0, 0, 0.2, () => thin(k, 5.6, 0.4, metal('Grey'))); }); pane(k, 0, h / 2 - 9, z, 11, 1.6, 0.4, 0.8, D); } else if (p.front === 'notch') pane(k, 0, h / 2 - 5, z + 0.1, w * 0.42, 7, 0.6, 3, BLK); else if (p.front === 'island') pane(k, 0, h / 2 - 9, z + 0.2, 20, 5.8, 0.6, 2.9, BLK); else dot(k, 0, h / 2 - 8, z + 0.2, 2, BLK, 0.6);
}
/** A flat plate w by h with one rounded hole [x, y, w, h, r] in it. */
function holed(k, w, h, r, [hx, hy, hw, hh, hr], z, d, m) {
  const far = (x, y, a, W, H, R) => { let lo = 0, hi = W + H; for (let i = 0; i < 24; i++) { const l = (lo + hi) / 2, p = Math.abs(x + l * Math.cos(a)) - W / 2 + R, q = Math.abs(y + l * Math.sin(a)) - H / 2 + R; if (Math.hypot(Math.max(p, 0), Math.max(q, 0)) + Math.min(Math.max(p, q), 0) < R) lo = l; else hi = l; } return lo; };
  const N = 144, ring = Array.from({ length: N }, (_, i) => { const a = i / N * 2 * PI; return [a, far(0, 0, a, hw, hh, hr), far(hx, hy, a, w, h, r)]; }), P = (u, v) => { const [a, i, o] = ring[Math.round(u * N) % N], l = i + (o - i) * v; return [hx + l * Math.cos(a), hy + l * Math.sin(a)]; };
  for (const s of [-1, 1]) k.grid(N, 1, m, (u, v) => ({ p: [...P(u, v), z + s * d / 2], n: [0, 0, s] }));
}
/** Where a case must stay open for the cameras: [x, y, w, h, r] from the middle of the back. */
function opening(p) { if (p.bump) { const [x, y, w, h, r] = p.bump; return [x - p.w / 2, p.h / 2 - y, Math.min(w + 3, p.w - 5), h + 3, r + 1.5]; } const all = [...p.at, p.flash], lo = i => Math.min(...all.map(q => q[i] - q[2])) - 2.5, hi = i => Math.max(...all.map(q => q[i] + q[2])) + 2.5; return [(lo(0) + hi(0)) / 2 - p.w / 2, p.h / 2 - (lo(1) + hi(1)) / 2, hi(0) - lo(0), hi(1) - lo(1), 8]; }
const SEG = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'], BARS = { a: [0, 1], b: [0.5, 0.5, 1], c: [0.5, -0.5, 1], d: [0, -1], e: [-0.5, -0.5, 1], f: [-0.5, 0.5, 1], g: [0, 0] };
/** A lit number, each figure w wide. */
const digits = (k, n, w, m) => [...String(n)].forEach((c, i, all) => k.at((i - (all.length - 1) / 2) * w * 1.5, 0, 0, () => { for (const s of SEG[c]) { const [x, y, up] = BARS[s]; tile(k, x * w, y * w * 0.95, 0, up ? w * 0.16 : w * 0.76, up ? w * 0.76 : w * 0.16, 0.4, 0.2, m); } }));
/** A column of sockets facing the viewer, the first on top. */
const stack = (k, list, gap = 13) => list.forEach((p, i) => k.at(0, ((list.length - 1) / 2 - i) * gap, 0, () => k.port(p)));

const stick = (k, x, y, z, m = DARK, s = 1) => k.at(x, y, z, () => { thin(k, 11 * s, 1.3 * s, m); k.disc(10.4 * s, 1, D, { steps: 24 }); k.at(0, 0, 5 * s, () => k.disc(4.5 * s, 9 * s, D, { steps: 20 })); k.at(0, 0, 9 * s, () => { k.disc(9 * s, 3.4 * s, m, { steps: 32 }); k.at(0, 0, 1.9 * s, () => thin(k, 7.2 * s, 1 * s, m)); }); });
const cross = (k, x, y, z, m, s = 1) => k.at(x, y, z, () => { k.block(22 * s, 7.4 * s, 4 * s, 1.2, m); k.block(7.4 * s, 22 * s, 4.1 * s, 1.2, m); });
const four = (k, x, y, z, ms, s = 1) => [[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(([a, b], i) => dot(k, x + a * 9.6 * s, y + b * 9.6 * s, z, 4.7 * s, ms[i % ms.length], 4)), ABXY = ['Yellow', 'Red', 'Green', 'Blue'].map(c => plastic(c, 0.3));
/** A gamepad facing the viewer, 160 wide. */
function pad(k, c = 'White', xbox) {
  const m = plastic(c, 0.45), d = xbox ? m : DARK, key = pale(c) ? plastic('#d5d6d8') : MID, dk = pale(c) ? D : plastic('#131416');
  k.at(0, 0, 0, () => k.loft([{ z: -39, w: 104, h: 16, p: 3 }, { z: -35, w: 126, h: 29, p: 3.4 }, { z: -10, w: 146, h: 35, p: 4 }, { z: 14, w: 132, h: 34, p: 4 }, { z: 27, w: 98, h: 24, p: 3.4 }, { z: 30, w: 80, h: 14, p: 3 }], m, { around: 48, steps: 6 }), { rx: 90 });
  k.both(() => {
    k.at(0, 0, 0, () => k.loft([{ z: -30, w: 28, h: 18, x: 54 }, { z: -20, w: 46, h: 32, x: 54, p: 2.4 }, { z: 5, w: 48, h: 35, x: 57, p: 2.5 }, { z: 35, w: 38, h: 33, x: 63, y: -2 }, { z: 58, w: 29, h: 27, x: 68, y: -5 }, { z: 68, w: 18, h: 17, x: 69, y: -6 }, { z: 71, w: 5, h: 5, x: 69, y: -6 }], m, { around: 32, steps: 4 }), { rx: 90 });
    box(k, 54, 37, 6, 34, 9, 10, 4, xbox ? key : d); box(k, 54, 34, -9, 30, 17, 15, 6, dk);
  });
  if (xbox) {
    stick(k, -50, 13, 18, D); cross(k, -27, -13, 18.4, key); stick(k, 27, -13, 18, D); four(k, 51, 13, 18, ABXY);
    k.at(0, 26, 17, () => { k.disc(7, 2.5, WHITE); k.at(0, 0, 1.6, () => k.ring(5, 0.5, glow('#fff3d8'))); }); dot(k, -12, 13, 17.6, 2.8, dk, 1.5); dot(k, 12, 13, 17.6, 2.8, dk, 1.5); pane(k, 0, 6, 17.5, 7, 4, 1.4, 1.5, dk);
  } else {
    pane(k, 0, -13, 17, 74, 26, 2, 12, d); pane(k, 0, 18, 17.2, 58, 33, 2.6, 6, pale(c) ? WHITE : plastic('#4a4c52', 0.35)); k.both(() => { box(k, 30.6, 18, 17.6, 1.4, 30, 1.6, 0.6, glow('#6aa4ff')); box(k, 37, 30, 17.4, 3, 8, 1.6, 1, key); });
    stick(k, -26, -13, 18); stick(k, 26, -13, 18); cross(k, -52, 14, 18.2, key, 0.92); four(k, 52, 14, 18, [key]); dot(k, 0, -8, 18.3, 3.6, key, 1);
  }
}
const padOn = (k, x, z, c, xbox, ry = 0, rx = -62) => k.at(x, 52, z, () => pad(k, c, xbox), { rx, ry });
/** A strap round a wrist; the middle of the watch face is at 0, 0, 0. */
const wrist = (k, w, ry, rz, t, m, from = 40) => belt(k, v => { const a = (from + (360 - 2 * from) * v) * PI / 180; return [ry * Math.sin(a), rz * (Math.cos(a) - 1)]; }, v => w * (1 + 0.14 * Math.abs(2 * v - 1) ** 6), t, m, 70);

/** One earbud: ear side towards +z, stem down. */
const bud = (k, m, stems) => {
  if (stems) { k.ball(8.4, 8, 9, m); k.at(0, -13, -2.5, () => k.cyl(3.4, 25, m, { steps: 24, e: 2 })); k.at(0, -25.8, -2.5, () => k.cyl(2.6, 0.8, STEEL, { steps: 20 })); box(k, 0, 2, -8.8, 5, 2.4, 0.8, 0.4, D); } else { k.ball(11, 10, 8, m); k.at(0, 0, -7.4, () => k.disc(5, 1.4, STEEL)); k.at(0, 0, -6.7, () => k.ring(5.4, 0.5, deep(m))); }
  k.at(-2, 1, 8, () => { k.disc(3.6, 6, m, { steps: 20 }); k.at(0, 0, 4, () => k.ball(6, 6, 4.6, plastic('#dcdcd8', 0.8))); dot(k, 0, 0, 8.4, 2, D, 0.6); }, { ry: -15 });
};
const pins = (k, g = 9.5, l = 19) => k.both(() => k.at(g, 0, l / 2, () => { k.disc(2.4, l, STEEL, { steps: 20, e: 1.4 }); k.at(0, 0, -l / 4, () => k.disc(2.5, l / 2, D, { steps: 20 })); }));
const strapPiece = (k, w, l, m, holes) => { k.plate(w, l, 2.6, w / 3, m); box(k, 0, -l / 2 + 4, 0, w, 8, 3, 1, m); rod(k, 0, -l / 2, 0, 1.2, w + 3, STEEL, { steps: 14 }); if (holes) for (let i = 0; i < 7; i++) pane(k, 0, l / 2 - 14 - i * 8, 1.2, 2.6, 5, 0.8, 1.3, D); };
function penBody(k, m, btn) { k.lathe([[0, -83], [0.8, -82], [1.1, -78], [4.3, -66], [4.45, 78], [3.6, 82], [0, 83]], m, { steps: 28 }); k.lathe([[0, -83.3], [1, -82.4], [1.5, -78], [2, -76]], plastic('#8b8d92'), { steps: 20 }); k.at(0, 66, 0, () => k.cyl(4.6, 1.4, STEEL, { steps: 28 })); if (btn) box(k, 0, -34, 4, 3, 24, 1.8, 0.8, plastic('#a9acb1')); }
/** The white wing of the console tower: bows out, taller and wider towards the top. */
const wing = (u, v, t) => {
  const P = (u, v) => [35 + 8 * Math.sin(v * PI * 0.9 + 0.5) + 10 * (2 * u - 1) ** 2 * (0.4 + 0.6 * v) + t, (v - 0.5) * 392, (u - 0.5) * (250 + 26 * v) + 6 * v], p = P(u, v), A = P(u + 0.01, v).map((x, i) => x - p[i]), B = P(u, v + 0.01).map((x, i) => x - p[i]);
  const n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]], l = Math.hypot(...n) * (n[0] < 0 ? -1 : 1) * (t ? -1 : 1); return { p, n: n.map(x => x / l) };
};
const wings = (k, m) => { for (const t of [0, -5]) k.grid(24, 40, m, (u, v) => wing(u, v, t)); for (const s of [0, 1]) { k.grid(1, 40, m, (u, v) => ({ p: wing(s, v, u ? -5 : 0).p, n: [0, 0, s ? 1 : -1] })); k.grid(24, 1, m, (u, v) => ({ p: wing(u, s, v ? -5 : 0).p, n: [0, s ? 1 : -1, 0] })); } };

export const views = { wallcharger: { yaw: -0.5, pitch: 0.35 }, watchstrap: { pitch: 0.95, yaw: -0.35 }, watchcharger: { pitch: 0.75 }, wiredbuds: { pitch: 0.95, yaw: -0.2 }, neckband: { pitch: 0.7 }, laptopcharger: { pitch: 0.65 }, pentablet: { pitch: 0.8 }, flexpart: { pitch: 0.9 }, phonecamera: { pitch: 0.8 }, phonebattery: { yaw: -0.35 }, smartglasses: { pitch: 0.25, yaw: -0.55 }, controller: { yaw: -0.3, pitch: 0.4 }, handheld: { yaw: -0.3 }, gamecase: { yaw: 0.5 }, wirelessmic: { pitch: 0.5 }, stylus: { pitch: 0.7, yaw: -0.2 }, ringgrip: { yaw: -0.7 }, jumpstarter: { pitch: 0.5 }, clipmic: { pitch: 0.75 }, micarm: { yaw: -0.25, pitch: 0.15 }, soundbar: { yaw: -0.4, pitch: 0.35 }, earbuds: { pitch: 0.4 }, openear: { pitch: 0.2 }, lensprotector: { yaw: -0.65 }, screenprotector: { yaw: -0.65 } };

export const shapes = {
  phone(k, { color = 'Black', ...o } = {}) { const { w, h } = design(o.look, o); k.at(0, h / 2, 0, () => { phoneBack(k, color, o); k.at(0, 0, 0, () => phoneFront(k, color, o, true), { ry: 180 }); }); },
  buttonphone(k, { color = 'Black' } = {}) {
    const m = plastic(color), key = pale(color) ? MID : plastic('#d5d6d8'), ink = pale(color) ? WHITE : D;
    k.at(0, 60, 0, () => {
      k.plate(52, 120, 14, 12, m, { e: 4 }); pane(k, 0, 29, 7, 44, 44, 1, 4, BLK); k.at(0, 28, 7.8, () => k.screen(37, 31)); pane(k, 0, 54, 7, 14, 2, 0.9, 1, D);
      pane(k, 0, -4, 7.4, 18, 14, 2, 5, key); pane(k, 0, -4, 8.4, 8, 6, 1, 2.5, STEEL); k.both(() => { pane(k, 17, -0.5, 7.4, 11, 5, 2, 2, key); pane(k, 17, -8, 7.4, 11, 5, 2, 2, key); }); dot(k, -17, -0.5, 8.6, 1.2, glow('#2fa552'), 0.6); dot(k, 17, -0.5, 8.6, 1.2, glow('#d8372c'), 0.6);
      for (let r = 0; r < 4; r++) for (let c = -1; c < 2; c++) k.at(c * 14.5, -18.5 - r * 9.6, 7.4, () => { k.plate(12.6, 7.2, 2, 2.6, key); box(k, 0, 0, 1.1, 2, 3.2, 0.4, 0.1, ink); });
    });
  },
  foldphone(k, { color = 'Black' } = {}) {
    const f = metal(color, 0.35);
    k.at(-52, 78, -62, () => { phoneBack(k, color); pane(k, 0, 0, -7, 75, 155, 5, 11, f); k.at(38, 0, -3, () => k.cyl(4.5, 154, f)); });
    k.at(16, 78, 0, () => { k.both(() => k.at(0, 0, 0, () => k.at(36.5, 0, 0, () => { k.plate(73, 156, 5.5, 8, f, { e: 1.5, face: BLK }); k.at(-1.5, 0, 3.1, () => k.screen(70, 149, { r: 5 })); }), { ry: -24 })); k.at(0, 0, -2, () => k.cyl(3.6, 155, f)); k.at(0, 0, 2.7, () => k.cyl(0.8, 148, plastic('#5a3524', 0.2), { steps: 12 })); });
  },
  tablet(k, { color = 'Grey', size = 11, pen } = {}) {
    const h = size * 25.4 * 0.82 + 18, w = size * 25.4 * 0.573 + 18, f = metal(color, 0.4);
    k.at(0, h / 2, 12, () => { k.at(-w / 2 + 22, h / 2 - 22, 3.6, () => { k.plate(27, 27, 2.4, 8, mix(f, D, 0.25)); lens(k, -3, 3, 2, 8); dot(k, 8, -8, 1.4, 2, FLASH); }); }, { ry: 180 });
    k.at(0, h / 2, 12, () => { k.plate(w, h, 7, 12, f, { e: 1.5, face: BLK }); k.at(0, 0, 3.9, () => k.screen(w - 17, h - 17, { r: 5 })); dot(k, 0, h / 2 - 4.5, 3.5, 1.6, plastic('#2b3550', 0.2)); box(k, w / 2 - 22, h / 2, 0, 18, 1.4, 3, 0.6, f); if (pen) k.at(w / 2 + 5, -h / 2 + 88, 0, () => penBody(k, WHITE)); });
  },
  smartwatch(k, { color = 'Black', round } = {}) {
    const m = plastic(color, 0.85), f = color === 'Black' ? metal('#50535a', 0.35) : metal('Silver', 0.3), R = round ? 23 : 20;
    k.at(0, 40, 0, () => {
      wrist(k, 23, 38, 30, 2.6, m, 34); pane(k, 0, 0, -60.4, 25, 8, 1.5, 2, m);
      if (round) { k.disc(22.5, 11, f, { e: 2.5 }); k.at(0, 0, 5.6, () => { k.ring(19.6, 1.5, f); k.disc(19, 1.4, BLK); }); k.at(0, 0, 6.6, () => { k.screen(34, 34, { r: 17 }); k.at(0, 0, 0.5, () => k.ring(13, 0.9, glow('#f6dcb4'), { from: -60, to: 160 })); box(k, 0, 5, 0.6, 1.4, 10, 0.5, 0.2, glow()); box(k, 4, -2.3, 0.6, 1.4, 9, 0.5, 0.2, glow(), { rz: 60 }); }); k.both(() => { for (const y of [-22, 22]) box(k, 8, y, -3, 4, 8, 6, 1.5, f); }); }
      else { k.plate(39, 46, 11, 11, f, { e: 3.5, face: BLK }); k.at(0, 0, 5.8, () => { k.screen(32, 39, { r: 7 }); k.at(0, -3, 0.4, () => { k.ring(10, 1.1, glow('#f6dcb4'), { from: -120, to: 90 }); k.ring(7, 1.1, LED, { from: -40, to: 90 }); }); }); }
      rod(k, R, 9, 0, 3.6, 4, f, { steps: 24 }); box(k, R - 0.4, -8, 0, 1.6, 10, 3, 0.7, f);
    }, { rx: -12 });
  },
  band(k, { color = 'Black' } = {}) {
    const m = plastic(color, 0.85);
    k.at(0, 36, 0, () => { wrist(k, 17, 34, 29, 2.8, m, 30); k.plate(22, 48, 10, 10.5, mix(m, D, 0.4), { e: 3, face: BLK }); k.at(0, 0, 5.3, () => { k.screen(16, 40, { r: 7.5 }); k.at(0, 8, 0.4, () => k.ring(4.6, 0.8, glow('#f6dcb4'), { from: -150, to: 90 })); for (let i = 0; i < 3; i++) box(k, -1 + i, -4 - i * 5, 0.4, 9 - i * 2, 1.5, 0.4, 0.2, glow('#fff0d8')); }); pane(k, 0, 0, -58.6, 19, 7, 1.6, 2, m); }, { rx: -10 });
  },
  watchstrap(k, { color = 'Black', metal: steel } = {}) {
    if (steel) {
      const a = metal(color === 'Black' ? '#55585f' : color, 0.3), shine = metal('Silver', 0.18);
      flat(k, 2, () => {
        for (const s of [-1, 1]) k.at(s * 17, s * -54, 0, () => { for (let i = 0; i < 10; i++) { const w = 22 - i * 0.3, y = s * (22 + i * 7.3); box(k, 0, y, 0, w * 0.42, 6.6, 3.6, 1.1, shine); for (const q of [-1, 1]) tile(k, q * w * 0.36, y, 0, w * 0.27, 6.6, 3.2, 1, a); } pane(k, 0, s * 15.5, 0, 22, 6, 3, 2, a); rod(k, 0, s * 13, 0, 1, 25, STEEL, { steps: 14 }); if (s < 0) { pane(k, 0, -97, 0, 17, 10, 3, 2, a); return; } pane(k, 0, 99, 0.6, 21, 16, 4, 2, a); pane(k, 0, 99, 2.9, 15, 4, 0.8, 1, STEEL); });
      }, 35); return;
    }
    const m = plastic(color, 0.85); flat(k, 2, () => {
      k.at(-17, -2, 0, () => strapPiece(k, 22, 118, m, true));
      k.at(17, 12, 0, () => { strapPiece(k, 22, 84, m); k.at(0, 46, 0.5, () => hoop(k, 29, 18, 3, 4, 2.8, STEEL)); box(k, 0, 46, 1.6, 2.2, 16, 1.6, 0.6, STEEL); for (const y of [12, 26]) pane(k, 0, y, 0.6, 26, 6, 5, 2, deep(m)); });
    }, 25);
  },
  watchcharger(k) {
    flat(k, 4, () => { k.disc(15, 8, STEEL, { e: 2 }); k.at(0, 0, 4, () => { k.disc(13.2, 0.8, WHITE); k.at(0, 0, 0.3, () => k.ring(11, 0.4, plastic('#b9bbbf'))); }); cord(k, [[14, 0, -1], [30, 2, -2], [52, 16, -2], [46, 44, -2], [10, 50, -2], [-26, 40, -2], [-50, 18, -2], [-50, -6, -2], [-48, -24, 0]], 1.6, WHITE); rod(k, 15.5, 0, -1, 2.4, 8, WHITE, { steps: 20 }); k.at(-48, -36, 0, () => plugA(k, WHITE), { rx: 90 }); });
  },
  watchcase(k) {
    const m = plastic('Black', 0.6); k.at(0, 26, 0, () => {
      hoop(k, 44, 51, 12, 12, 2.6, m); k.at(0, 0, 5, () => hoop(k, 41, 48, 3, 10, 2.8, m)); for (const x of [-1, 1]) for (const y of [-1, 1]) box(k, x * 18.4, y * 21.8, 0, 8, 8, 14, 3, m, { rz: 45 }); k.at(0, 0, 2, () => hoop(k, 36, 43, 1, 7, 0.9, glass('#9fb3bd'))); box(k, 22.2, 9, 0, 3, 11, 8, 1.4, MID); box(k, 22.2, -8, 0, 3, 13, 5, 1.4, MID); k.both(() => { for (const y of [-25.4, 25.4]) box(k, 10, y, 0, 8, 1.4, 12.6, 0.5, STEEL); });
    }, { rx: -8 });
  },
  earbuds(k, { color = 'White', stems = true } = {}) {
    const m = plastic(color, 0.28), well = mix(m, D, pale(color) ? 0.14 : 0.45);
    k.at(0, 17, 0, () => k.loft([{ z: -17, w: 44, h: 22, p: 3 }, { z: -15, w: 56, h: 30, p: 3 }, { z: 0, w: 64, h: 34, p: 3.4 }, { z: 15, w: 56, h: 30, p: 3 }, { z: 17, w: 44, h: 22, p: 3 }], m)); dot(k, 0, 22, 17.4, 1.3, LED, 0.8);
    flat(k, 34, () => { k.plate(58, 27, 1.4, 12, well); k.both(() => dot(k, 15, 0, 0.9, 10.8, deep(well), 0.6)); });
    k.at(0, 45, -15, () => { k.loft([{ z: -14, w: 46, h: 15, p: 3 }, { z: -11, w: 57, h: 20, p: 3 }, { z: 0, w: 62, h: 23, p: 3.4 }, { z: 6, w: 59, h: 22, p: 3.4 }], m); pane(k, 0, 0, 6.2, 51, 16.5, 0.6, 8, well); k.both(() => pane(k, 14, 0, 6.7, 19, 12, 0.6, 5.5, deep(well))); }, { rx: -14 });
    k.both(() => k.at(15, stems ? 49 : 39, 1, () => bud(k, m, stems), { ry: stems ? -18 : 0, rx: stems ? 0 : 115 }));
  },
  openear(k, { color = 'Black' } = {}) {
    const m = plastic(color, 0.35), one = () => {
      k.at(0, 0, 0, () => { k.loft([{ z: -7, w: 14, h: 20, p: 2.4 }, { z: -4, w: 21, h: 28, p: 2.6 }, { z: 2, w: 20, h: 27, p: 2.6 }, { z: 6, w: 13, h: 18, p: 2.4 }], m); pane(k, 0, 0, 6.3, 8, 13, 0.8, 4, STEEL); }, { rz: 20 });
      k.tube([[4, 12, 0], [8, 24, -4], [18, 34, -8], [32, 32, -10], [40, 18, -10], [40, 0, -10], [35, -14, -9]], 2.1, m); k.at(34, -17, -9, () => k.loft([{ z: -14, w: 5, h: 5 }, { z: -8, w: 9, h: 9 }, { z: 8, w: 10, h: 10 }, { z: 14, w: 5, h: 5 }], m, { around: 24 }), { rx: 90, rz: -12 });
    };
    k.at(0, 33, 0, () => { k.at(15, 0, 8, one); k.at(-15, 0, -4, one, { flip: true }); });
  },
  wiredbuds(k, { color = 'White' } = {}) {
    const m = plastic(color, 0.4); flat(k, 2, () => {
      k.both(() => { k.at(22, 62, 5, () => { k.ball(8.5, 8.5, 7, m); k.at(0, 0, 5, () => k.disc(5.4, 3, trim(color))); k.at(0, -10, 0, () => k.cyl(2.6, 16, m, { steps: 20 })); k.at(0, 0, 6.8, () => k.ring(5, 0.7, STEEL)); }, { rz: 24 }); cord(k, [[27, 44, 3], [34, 26, 0], [24, 8, 0], [4, 0, 0], [0, -10, 0]], 1.2, m); });
      pane(k, 33, 24, 1, 6, 24, 5, 2.6, m, { rz: -10 }); for (const y of [17, 24, 31]) pane(k, 33 + (y - 24) * 0.17, y, 3.5, 3.4, 4, 0.8, 1.4, trim(color)); pane(k, 0, -6, 0, 7, 13, 5, 3, m); cord(k, [[0, -12, 0], [2, -30, 0], [-24, -46, 0], [-44, -34, 0], [-40, -12, 0], [-22, -14, 0], [-16, -36, 1], [0, -58, 0], [24, -54, 0], [38, -44, 0]], 1.4, m);
      k.at(46, -39, 0.5, () => { k.cyl(3, 16, m, { steps: 24 }); k.at(0, 15, 0, () => { k.cyl(1.75, 14, GOLD, { steps: 20 }); for (const y of [1, 4.5]) k.at(0, y, 0, () => k.cyl(1.85, 0.8, D, { steps: 20 })); }); }, { rz: -58 });
    });
  },
  neckband(k, { color = 'Black' } = {}) {
    const m = plastic(color, 0.7), s = plastic(color, 0.4); flat(k, 6, () => {
      k.tube([[-58, -20, 0], [-66, 20, 0], [-58, 60, 0], [-30, 86, 0], [0, 93, 0], [30, 86, 0], [58, 60, 0], [66, 20, 0], [58, -20, 0]], 3.6, m);
      k.both(() => { k.at(52, -46, 0, () => k.loft([{ z: -34, w: 7, h: 7 }, { z: -28, w: 12, h: 11, p: 3 }, { z: 26, w: 14, h: 12, p: 3 }, { z: 34, w: 9, h: 8, p: 3 }], s, { around: 28 }), { rx: 90, rz: -11 }); k.at(46, -80, 0, () => k.cyl(6, 3, STEEL, { steps: 24 }), { rz: -11 }); cord(k, [[44, -81, 0], [38, -100, -2], [20, -96, -3], [13, -70, -2], [12, -46, 1], [9, -36, 4]], 1.2, m); k.at(8, -29, 5, () => { k.ball(6.5, 8.5, 6.5, s); k.at(-5, 2, 1, () => k.ball(5, 5.5, 5.5, plastic('#8b8d92', 0.8))); k.at(0, 0, 6, () => k.disc(3.6, 1.4, STEEL)); }); });
      for (let i = 0; i < 3; i++) pane(k, 50 + i * 2.1, -54 + i * 11, 6, 4, 8, 1.4, 2, MID, { rz: -11 });
    });
  },
  headphones(k, { color = 'Black', mic, light, buttons = 0, wheel, jack, usbc, boom, onear } = {}) {
    const m = plastic(color, 0.45), soft = cloth('#26272a'), t = trim(color), L = light && AMBER, q = onear ? 0.74 : 1, n = Math.max(0, Math.min(8, Math.round(buttons))), keys = [...Array(n).fill('key'), ...(wheel ? ['wheel'] : []), ...(jack ? ['audio'] : []), ...(usbc ? ['usbc'] : [])], key = pale(color) ? MID : plastic('#a4a7ad'); mic = mic || boom;
    const S = (z, w, h) => ({ z, w: w * q, h: h * q, p: 2.2 }), edge = (d, fn) => { const a = d * PI / 180, c = Math.cos(a), s = Math.sin(a); k.at(Math.sign(c) * Math.abs(c) ** 0.91 * 41.3 * q, Math.sign(s) * Math.abs(s) ** 0.91 * 49.3 * q, 4, () => k.at(0, 0, 0, fn, { ry: 90 }), { rz: d }); };
    const cup = () => {
      k.loft([S(-22, 70, 88), S(-19, 84, 100), S(-8, 86, 102), S(-3, 78, 94)], soft, { steps: 5 }); k.loft([S(-5, 78, 94), S(-1, 83, 99), S(10, 82, 98), S(18, 70, 84), S(21, 50, 62)], m);
      k.at(0, 0, 20.6, () => { k.ball(22 * q, 28 * q, 2.4, t); k.at(0, 0, 1, () => hoop(k, 46 * q, 58 * q, 2.6, 22.5 * q, L ? 2.6 : 1.4, L || STEEL)); if (L) k.at(0, 0, 2, () => hoop(k, 20 * q, 26 * q, 3, 9 * q, 2, L)); });
      k.tube([[0, 47 * q, 0], [0, 62, 0], [0, 78, -1]], 2.8, mic ? D : STEEL); pane(k, 0, 66, 0, 24, 30, 7, 6, m);
    };
    k.at(0, 0, 0, () => {
      k.both(() => k.at(77, 52, 0, cup, { ry: 90 })); k.at(0, 0, 0, () => { belt(k, v => { const a = (4 + 172 * v) * PI / 180; return [118 + 78 * Math.sin(a), 76 * Math.cos(a)]; }, v => 26 + 14 * Math.sin(v * PI), 6, m); belt(k, v => { const a = (28 + 124 * v) * PI / 180; return [116 + 72 * Math.sin(a), 70 * Math.cos(a)]; }, 34, 10, soft); }, { ry: 90 });
      if (keys.length) k.at(77, 52, 0, () => { let a = 40; keys.forEach((x, i) => { if (i) a -= (x === 'key' && keys[i - 1] === 'key' ? 9.6 : 15) / q; edge(a, () => { if (x === 'key') box(k, 0, 0, 0.4, 5, 6.4, 3, 1.1, key); else if (x === 'wheel') { pane(k, 0, 0, 0, 9, 17, 0.8, 3, D); rod(k, 0, 0, -3.6, 7.6, 5, key, { steps: 32 }); for (let g = -3; g < 4; g++) { const b = g * 0.24; box(k, 0, 7.6 * Math.sin(b), -3.6 + 7.6 * Math.cos(b), 5, 0.6, 0.6, 0.1, D); } } else { pane(k, 0, 0, 0, 9, 13, 0.8, 3.5, D); k.at(0, 0, 0.6, () => k.port(x), { rz: 90 }); } }); }); }, { ry: 90 });
      if (mic) { const x = 86, y = onear ? 36 : 30; if (boom === 'flip') rod(k, x + 6, y, 24 * q, 12, 9, t); else if (boom === 'detachable') { k.at(x - 1, y - 2, 33 * q, () => { k.disc(5.6, 9, D); k.at(0, 0, 5, () => k.disc(4.4, 4, STEEL)); }); } else k.at(x, y, 26 * q, () => k.ball(8, 9, 9, t)); k.tube([[x + 2, y, 28 * q], [x - 2, y - 14, 58], [x - 24, y - 22, 92], [x - 48, y - 24, 106]], 2.4, D); k.at(x - 55, y - 24, 109, () => k.ball(13, 8.5, 8.5, cloth('#1a1b1d')), { ry: 20 }); }
    }, { ry: keys.length ? -90 : 0 });
  },
  speaker(k, { color = 'Black', light, ports = [] } = {}) {
    const R = 36; k.at(0, R + 3, 0, () => {
      rod(k, 0, 0, 0, R, 168, cloth(color), { e: 2 });
      k.both(() => k.at(84, 0, 0, () => { k.cyl(R + 1.5, 14, RUB, { e: 5 }); if (light) k.at(0, -9, 0, () => k.cyl(R + 1, 4, AMBER)); k.at(0, 7, 0, () => { k.lathe([[0, 1], [12, 1.6], [13, 0.4], [22, 0], [27, 2.6], [31, 0]], plastic('#3a3c41', 0.7)); k.at(0, 1.6, 0, () => k.cyl(11, 1.2, STEEL)); }); }, { rz: -90 }));
      box(k, 0, R - 0.5, 0, 96, 3, 20, 1.5, RUB); for (const x of [-34, -12, 12, 34]) k.at(x, R + 1.1, 0, () => k.cyl(6, 1.6, plastic('#8b8d92'), { steps: 24 })); pane(k, 0, -2, R, 46, 14, 1.6, 4, trim(color)); for (let i = 0; i < 4; i++) dot(k, -12 + i * 8, -2, R + 1, 1.3, i < 3 ? glow('#f6dcb4') : MID);
      if (ports.length) k.at(0, 0, -R, () => { k.plate(ports.length * 19 + 12, 16, 2, 5, RUB); k.at(0, 0, 1.3, () => k.ports(ports, { gap: 7 })); }, { ry: 180 });
      k.both(() => box(k, 50, -R, 0, 30, 6, 34, 2, RUB)); k.tube([[92, 24, -14], [108, 20, -20], [116, 0, -22], [108, -20, -20], [92, -26, -14]], 3, cloth(color === 'Black' ? 'Grey' : color));
    });
  },
  partyspeaker(k, { color = 'Black', light } = {}) {
    const L = light ? glow('#ff8a3c') : metal('Grey', 0.3);
    k.at(0, 300, 0, () => {
      k.block(310, 560, 300, 34, plastic(color, 0.7)); pane(k, 0, -8, 150, 274, 500, 6, 40, plastic('#202125', 0.9)); for (const y of [-130, 78]) k.at(0, y, 158, () => { cone(k, 98, plastic('#2d2f34', 0.8), D, metal('Grey', 0.3)); k.at(0, 0, 5, () => k.ring(109, 5, L)); });
      k.at(0, 206, 154, () => { k.plate(110, 34, 6, 16, D); k.both(() => k.at(26, 0, 4, () => cone(k, 12, D, STEEL, STEEL))); });
      if (light) k.both(() => box(k, 130, -8, 152, 5, 420, 5, 2, glow('#7a6cff')));
      k.at(0, 282, 40, () => { box(k, 0, 0, 0, 190, 8, 90, 4, D); for (let i = 0; i < 5; i++) k.at(-64 + i * 32, 6, 12, () => k.cyl(i === 2 ? 14 : 9, 10, i === 2 ? STEEL : MID, { steps: 24 })); if (light) box(k, 0, 5, -24, 120, 3, 8, 1, L); });
      k.tube([[-110, 270, -90], [-104, 322, -90], [104, 322, -90], [110, 270, -90]], 13, RUB); k.both(() => { rod(k, 140, -258, -120, 42, 34, RUB); box(k, 110, -290, 100, 50, 24, 50, 6, RUB); });
    });
  },
  soundbar(k) {
    k.at(0, 36, 0, () => { k.block(760, 62, 96, 14, plastic('Black', 0.6)); k.at(0, 0, 46, () => k.block(700, 54, 12, 8, cloth('#4a4c52'))); k.both(() => { box(k, 366, 0, 2, 30, 63, 98, 12, plastic('#1b1c1f', 0.25)); box(k, 350, 0, 2, 3, 63.4, 98.4, 12, STEEL); box(k, 270, -33, 0, 70, 6, 60, 2, RUB); }); for (let i = 0; i < 4; i++) { k.at(-36 + i * 24, 31.5, 14, () => k.cyl(6.5, 2, plastic('#8b8d92'), { steps: 24 })); dot(k, -24 + i * 16, -8, 52.6, 3, i ? glow('#fff0d8') : AMBER, 1.6); } });
  },
  pcspeakers(k, { color = 'Black', light } = {}) {
    const m = plastic(color, 0.5), one = knob => k.at(0, 104, 0, () => {
      k.block(104, 200, 118, 10, m); pane(k, 0, 0, 58.6, 96, 190, 3, 9, plastic('#222428', 0.7)); for (const [y, r] of [[-28, 37], [50, 20]]) k.at(0, y, 63, () => { cone(k, r, MID, STEEL, D); if (light) k.at(0, 0, -1, () => k.ring(r * 1.14, r * 0.06, AMBER)); });
      if (knob) { k.at(30, -84, 62, () => { k.disc(8, 10, STEEL, { steps: 32 }); box(k, 0, 5, 5.2, 1.4, 5, 0.6, 0.2, D); }); dot(k, 8, -84, 60.4, 2, LED); } else pane(k, 0, -86, 60.2, 40, 7, 1, 3.5, D); box(k, 0, -100, 0, 90, 7, 100, 2, RUB);
    });
    k.at(-88, 0, 0, () => one(false), { ry: 12 }); k.at(88, 0, 0, () => one(true), { ry: -12 }); cord(k, [[-80, 14, -60], [-40, 3, -80], [40, 3, -80], [80, 14, -60]], 2.5);
  },
  subwoofer(k) {
    k.at(0, 178, 0, () => { k.block(310, 320, 330, 12, plastic('#2c2d31', 0.55)); pane(k, 0, 0, 165, 300, 310, 5, 10, plastic('#1c1d20', 0.8)); k.at(0, 24, 174, () => { cone(k, 112, MID, RUB, D); k.ring(121, 4, STEEL); for (let i = 0; i < 8; i++) { const a = (i + 0.5) * PI / 4; dot(k, 130 * Math.cos(a), 130 * Math.sin(a), -5, 4, STEEL, 3); } }); pane(k, 0, -128, 167, 170, 24, 3, 12, MID); pane(k, 0, -128, 168.6, 160, 16, 2, 8, plastic('#050506', 1)); for (const x of [-1, 1]) for (const z of [-1, 1]) k.at(x * 125, -168, z * 130, () => k.cyl(18, 20, STEEL, { steps: 28 })); });
  },
  deskmic(k, { color = 'Black', light, wheel, buttons = 0 } = {}) {
    const m = plastic(color, 0.5), bar = metal('#b4b7bc', 0.4);
    k.at(0, 8, 0, () => k.lathe([[0, -8], [58, -8], [60, -5], [60, 0], [56, 4], [20, 8], [0, 8]], m)); if (light) k.at(0, 6, 0, () => k.lathe([[60, -3], [61.2, 0], [60, 3]], AMBER)); k.at(0, 26, 0, () => k.cyl(7, 24, STEEL));
    k.tube([[-36, 120, 0], [-36, 60, 0], [-24, 38, 0], [0, 34, 0], [24, 38, 0], [36, 60, 0], [36, 120, 0]], 4.6, m); k.both(() => { rod(k, 36, 118, 0, 10, 9, D); rod(k, 41, 118, 0, 8, 3, STEEL); });
    k.at(0, 118, 0, () => {
      k.lathe([[0, -62], [20, -62], [26, -58], [27, -50], [27, 10]], m); k.at(0, 12, 0, () => k.cyl(27.8, 5, light ? AMBER : STEEL)); k.lathe([[26, 14], [26, 50], [23, 62], [14, 70], [0, 73]], metal('#5d6066', 0.6)); for (let i = 0; i < 7; i++) k.at(0, 19 + i * 5.4, 0, () => k.lathe([[26.1, -0.9], [26.9, 0], [26.1, 0.9]], bar)); for (let i = 0; i < 24; i++) k.at(0, 34, 0, () => k.at(0, 0, 26.2, () => k.cyl(0.6, 38, bar, { steps: 6 })), { ry: i * 15 });
      const n = Math.max(0, Math.min(5, Math.round(buttons))); if (wheel) k.at(0, -14, 27, () => { k.disc(8, 7, STEEL, { steps: 28 }); box(k, 0, 4, 3.8, 1.3, 5, 0.6, 0.2, D); }); for (let i = 0; i < n; i++) dot(k, 0, (wheel ? -30 : -8) - i * (n > 3 ? 7 : 9), 27, n > 3 ? 2.6 : 3.4, plastic('#a4a7ad'), 3); dot(k, 0, 2, 27, 1.8, light ? AMBER : LED);
    });
  },
  wirelessmic(k) {
    const m = plastic('Black', 0.45), tx = () => { k.block(24, 30, 11, 5, MID); k.at(0, 0, 5.6, () => { k.disc(6.5, 0.8, D); k.at(0, 0, 0.5, () => k.ring(5.2, 0.5, STEEL)); }); dot(k, 0, 11, 5.6, 1.1, LED, 0.8); for (let i = -2; i < 3; i++) box(k, i * 2.4, 15, 0, 1, 0.6, 5, 0.2, D); box(k, 0, 0, -7.2, 10, 24, 1.6, 0.7, STEEL); };
    k.at(0, 13, 0, () => { k.block(112, 26, 52, 12, m); dot(k, 0, 0, 26, 1.6, LED); flat(k, 13, () => { k.plate(98, 40, 0.8, 8, D); for (const x of [-32, 0, 32]) pane(k, x, 0, 0.4, 27, 33, 0.6, 5, plastic('#050506')); }); k.at(0, 14, -25, () => { box(k, 0, 25, -8, 112, 52, 16, 8, m); pane(k, 0, 25, 0.4, 98, 40, 0.8, 8, plastic('#3a3c41', 0.9)); }, { rx: -14 }); rod(k, 0, 13, -24, 3, 70, D, { steps: 20 }); });
    k.both(() => k.at(32, 30, 0, tx, { rx: -78 })); k.at(0, 29, 0, () => { k.block(24, 9, 28, 3, MID); flat(k, 4.7, () => k.plate(19, 19, 0.6, 2, BLK)); for (const x of [-4, 4]) for (let i = 0; i < 4; i++) box(k, x, 5.2, 6 - i * 3.6, 5, 0.4, 2.2, 0.1, i < 3 ? LED : AMBER); });
  },
  clipmic(k) {
    flat(k, 1.6, () => { cord(k, [[-30, 24, 4], [-36, -6, 1], [-14, -24, 0], [16, -26, 0], [40, -14, 0], [38, 8, 0], [16, 18, 0], [-4, 8, 1], [4, -14, 2.6], [34, -32, 1], [56, -14, 0], [60, 12, 0]], 1.3); k.at(60, 22, 1, () => { k.cyl(3.4, 18, D, { steps: 24 }); k.at(0, 17, 0, () => { k.cyl(1.75, 16, GOLD, { steps: 20 }); for (const y of [-1, 2, 5]) k.at(0, y, 0, () => k.cyl(1.9, 0.8, D, { steps: 20 })); }); }); });
    k.at(-30, 14, -26, () => { k.cyl(4, 22, D, { steps: 28 }); k.at(0, 20, 0, () => k.ball(10, 11.5, 10, cloth('#33353a'))); k.at(0, 2, 0, () => k.cyl(5.4, 5, STEEL, { steps: 28 })); k.at(0, -1, 10, () => { for (const s of [-1, 1]) box(k, 0, 2, 3 + s * 3, 9, 30, 2, 0.9, STEEL, { rx: -s * 6 }); rod(k, 0, 4, 3, 2.6, 11, D, { steps: 20 }); box(k, 0, 3, -4, 5, 4, 8, 1, STEEL); }); });
  },
  shotgunmic(k) {
    const O = plastic('Orange'), slot = plastic('#08090a'); k.at(0, 66, 10, () => {
      k.disc(10.5, 60, DARK); k.at(0, 0, 56, () => { k.disc(10.5, 56, plastic('#3a3c41', 0.5)); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { box(k, s * 10.2, 0, -22 + i * 5.4, 1.4, 11, 2.6, 0.6, slot); box(k, 0, s * 10.2, -22 + i * 5.4, 11, 1.4, 2.6, 0.6, slot); } k.at(0, 0, 28.4, () => { k.disc(9, 0.8, metal('#83868c')); k.ring(9.6, 0.8, STEEL); }); }); k.at(0, 0, 29, () => k.disc(10.8, 2, STEEL)); k.at(0, 0, -30.6, () => k.disc(8, 2, MID));
      for (const q of [-18, 18]) k.at(0, 0, q, () => { k.ring(21, 2, MID); k.ring(11.6, 1.6, O); for (let i = 0; i < 4; i++) { const a = (45 + i * 90) * PI / 180, c = Math.cos(a), s = Math.sin(a); k.tube([[12 * c, 12 * s, 0], [21 * c, 21 * s, 0]], 1.5, O, { straight: true }); } });
      box(k, 0, -25, 0, 14, 7, 46, 2, MID); cord(k, [[0, -2, -31], [0, -4, -46], [14, -22, -44], [22, -44, -20], [22, -50, 10]], 1.6);
    });
    k.at(0, 30, 10, () => { k.cyl(6, 12, D); k.at(0, -8, 0, () => k.cyl(13, 5, MID)); box(k, 0, -14, 0, 18, 2.4, 18, 0.5, STEEL); k.at(0, -12, 0, () => k.cyl(5, 4, STEEL)); });
  },
  micarm(k) {
    const m = plastic('Black', 0.4), g = metal('#55585f', 0.4), arm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); k.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, () => { for (const z of [-9, 9]) box(k, 0, 0, z, l, 11, 7, 2, m); k.tube(Array.from({ length: 111 }, (_, i) => [-50 + i * 0.9, 14 + 5 * Math.sin(i * PI / 4), 5 * Math.cos(i * PI / 4)]), 1.1, STEEL, { straight: true }); for (const s of [-1, 1]) k.tube([[s * 48, 14, 0], [s * l * 0.42, 4, 0]], 1.4, STEEL); }, { rz: Math.atan2(dy, dx) * 180 / PI }); };
    const A = [-150, 92], B = [-60, 400], C = [230, 320]; arm(A, B); arm(B, C);
    for (const [p, r] of [[A, 14], [B, 17], [C, 13]]) k.at(p[0], p[1], 0, () => { k.disc(r, 30, g); k.at(0, 0, 18, () => k.disc(r * 0.7, 8, D)); });
    k.at(-150, 0, 0, () => { k.at(0, 68, 0, () => k.cyl(9, 40, STEEL)); box(k, 0, 46, 0, 46, 14, 46, 4, m); box(k, -18, 14, 0, 12, 74, 44, 4, m); box(k, 4, -18, 0, 52, 12, 44, 4, m); k.at(8, -20, 0, () => k.cyl(5, 44, STEEL)); k.at(8, 8, 0, () => k.cyl(15, 6, RUB)); k.at(8, -46, 0, () => k.cyl(13, 12, D)); });
    k.at(230, 284, 0, () => { box(k, 0, 18, 0, 18, 30, 16, 4, m); k.cyl(8, 24, GOLD); for (let i = 0; i < 5; i++) k.at(0, -10 + i * 3, 0, () => k.cyl(8.6, 1.2, STEEL, { steps: 24 })); k.at(0, 18, 14, () => k.disc(9, 12, D)); });
  },
  powerbank(k, { color = 'Black', magnetic, wire, ports = [], screen, size } = {}) {
    const m = plastic(color, 0.45), S = size || (magnetic ? 5000 : 10000), big = S > 25000, slim = magnetic || S < 8000, w = big ? 84 : slim ? 68 : 72, h = big ? 168 : slim ? 106 : 148, d = magnetic ? 8 + S / 1000 : Math.max(13, Math.min(46, 6 + S / 1000)), f = d / 2, wide = ports.reduce((a, p) => a + (p === 'usba' ? 13.1 : 9) + 4, -4);
    k.at(0, h / 2, 0, () => {
      k.plate(w, h, d, 12, m, { e: 4 }); flat(k, h / 2, () => { if (ports.length) k.ports(ports, { gap: 4, big: Math.min(1, (w - 16) / wide) }); }); box(k, w / 2, h * 0.26, 0, 1.8, 13, 5, 0.8, trim(color)); const y = magnetic ? -38 : h / 2 - 28;
      if (screen) { pane(k, 0, y, f, 44, 22, 1, 5, BLK); k.at(-5, y, f + 0.8, () => digits(k, 86, 7, glow('#f6dcb4'))); k.at(12, y, f + 0.8, () => { for (const s of [-1, 1]) tile(k, s * 1.9, s * 2.3, 0, 1.8, 1.8, 0.4, 0.8, glow('#f6dcb4')); k.at(0, 0, 0, () => tile(k, 0, 0, 0, 0.8, 8, 0.4, 0.2, glow('#f6dcb4')), { rz: -35 }); }); } else for (let i = 0; i < 4; i++) dot(k, -9 + i * 6, magnetic ? -44 : y, f, 1.3, i < 3 ? LED : MID);
      if (magnetic) { k.at(0, 12, f, () => { k.ring(24, 1.5, STEEL); k.disc(22, 0.8, mix(m, D, 0.12)); }); box(k, 0, -19, f, 3, 10, 1.6, 0.7, STEEL); } else for (let i = 0; i < 5; i++) tile(k, 0, -h / 2 + 12 + i * 5, f, 40, 1.4, 0.8, 0.3, deep(m));
      if (wire) { k.tube([[-w / 2 + 8, h / 2 - 4, -2], [-w / 2 + 8, h / 2 + 26, -2], [0, h / 2 + 46, -2], [w / 2 + 12, h / 2 + 26, -2], [w / 2 + 13, h / 2 - 12, -2], [w / 2 + 13, h / 2 - 22, -2]], 2.6, trim(color)); k.at(w / 2 + 13, h / 2 - 34, -2, () => plugC(k, trim(color)), { rx: 90 }); }
    });
  },
  jumpstarter(k) {
    const O = plastic('Orange', 0.5); k.at(0, 24, 0, () => {
      k.block(200, 46, 92, 12, DARK); k.both(() => box(k, 92, 0, 0, 20, 47.5, 93.5, 12, O)); flat(k, 23, () => { pane(k, -30, 6, 0, 70, 34, 1.2, 5, BLK); for (let i = 0; i < 4; i++) pane(k, -51 + i * 14, 6, 0.8, 10, 18, 0.6, 2, i < 3 ? LED : plastic('#3c3e44')); k.at(34, 6, 0, () => { k.disc(12, 3, O); k.at(0, 0, 1.6, () => k.ring(6, 1, WHITE, { from: 120, to: 420 })); box(k, 0, 5, 1.8, 1.8, 7, 1, 0.4, WHITE); }); });
      portA(k, -56, 0, 46.2); portC(k, -32, 0, 46.2); k.at(60, 0, 46, () => { k.disc(13, 2, STEEL); k.at(0, 0, 1, () => k.disc(10.6, 1.2, glow('#fff3d8'))); }); box(k, 12, 0, 46.5, 40, 20, 4, 3, plastic('Blue'));
    });
    const clamp = (x, c) => k.at(x, 17, 118, () => { const m = plastic(c, 0.45); for (const s of [-1, 1]) { k.loft([{ z: -44, w: 12, h: 10, y: s * 14, p: 3 }, { z: -10, w: 17, h: 12, y: s * 9, p: 3 }, { z: 16, w: 15, h: 11, y: s * 8, p: 3 }], m); box(k, 0, s * 8, 26, 12, 3, 26, 1, GOLD, { rx: s * 9 }); for (let i = 0; i < 4; i++) box(k, 0, s * 5, 22 + i * 5, 11, 3.4, 1.8, 0.4, GOLD); } rod(k, 0, 0, -2, 5, 21, STEEL, { steps: 24 }); });
    clamp(-18, 'Red'); clamp(50, 'Black'); cord(k, [[4, 24, 48], [0, 12, 62], [-24, 14, 62], [-18, 30, 76]], 4, plastic('Red')); cord(k, [[22, 24, 48], [28, 10, 62], [50, 14, 60], [50, 30, 76]], 4);
  },
  solarbank(k) {
    const cell = () => { k.plate(84, 152, 5, 9, plastic('Black', 0.6)); pane(k, 0, 0, 2.8, 74, 140, 0.8, 4, metal('#8b8d92')); for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) tile(k, -26.6 + i * 17.7, -58.5 + j * 19.5, 3.2, 16.9, 18.7, 0.6, 0.3, glass('#1f3a70')); };
    k.at(0, 80, 0, () => { k.both(() => { k.at(44, 0, 0, () => k.at(44, 0, 0, cell), { ry: -28 }); k.at(43.6, 0, -1, () => k.cyl(2.6, 130, RUB, { steps: 16 })); }); cell(); k.at(0, 0, -15, () => k.plate(84, 156, 24, 10, plastic('Orange', 0.55), { e: 4 })); k.at(0, 78, -15, () => k.at(0, 0, 0, () => { portA(k, -18, 0, 0.2); portC(k, 4, 0, 0.2); dot(k, 24, 0, 0.2, 4, MID); }, { rx: -90 })); });
  },
  wallcharger(k, { color = 'White', ports = 2, typec = true } = {}) {
    const m = plastic(color, 0.3), count = Math.max(1, Math.min(6, Math.round(+ports || 1))), list = Array.isArray(ports) ? ports : Array.from({ length: count }, (_, i) => typec && i < Math.max(1, Math.ceil(count / 2)) ? 'usbc' : 'usba'), n = list.length, two = n > 4, rows = Math.ceil(n / (two ? 2 : 1)), w = two ? 64 : 44, h = Math.max(50, rows * 13 + 24);
    k.at(0, h / 2, 0, () => { k.block(w, h, 44, 8, m); pane(k, 0, 0, 21.9, w - 10, h - 10, 0.8, 5, mix(m, D, pale(color) ? 0.06 : 0.3)); list.forEach((p, i) => k.at(two ? (i % 2 - 0.5) * 24 : 0, ((rows - 1) / 2 - (two ? i >> 1 : i)) * 13 + 3, 22.5, () => k.port(p))); dot(k, 0, -h / 2 + 9, 22.4, 1.2, LED); k.at(0, 0, -27, () => k.plate(35, 15, 12, 7, m)); k.at(0, 0, -32, () => pins(k), { ry: 180 }); }, { ry: -20 });
  },
  wirelesscharger(k, { color = 'White' } = {}) {
    const m = plastic(color, 0.4), t = plastic(pale(color) ? '#a9acb1' : '#8b8d92');
    k.at(0, 4, 18, () => k.plate(84, 80, 8, 26, m, { e: 2 }), { rx: -90 }); box(k, 0, 30, -8, 22, 58, 8, 3.5, m, { rx: -16 });
    k.at(0, 66, -8, () => { k.disc(47, 8, m, { e: 2.5 }); k.at(0, 0, 4, () => { k.ring(38, 1.1, t); k.shape([[5, 16], [-10, -2], [5, -2]], 1, t, { e: 0 }); k.shape([[-5, -16], [10, 2], [-5, 2]], 1.1, t, { e: 0 }); }); }, { rx: -16 });
    dot(k, 0, 5, 58, 1.4, glow('#7fc0ff'), 2); cord(k, [[0, 5, -20], [10, 3, -44], [50, 2, -50], [78, 2, -20], [74, 3, 12]], 1.8, m); k.at(73, 4, 24, () => plugC(k, m), { ry: -6 });
  },
  carcharger(k, { ports = [] } = {}) {
    k.at(0, 17, 0, () => { k.lathe([[0, -36], [3, -36], [4, -33], [4, -29], [8, -28], [10, -24], [10.3, 8], [13, 12], [16, 16], [16.5, 34], [15, 36], [0, 36]], plastic('Black', 0.4)); k.at(0, -33, 0, () => k.cyl(4.2, 8, STEEL, { steps: 24 })); k.at(0, 15, 0, () => k.cyl(16, 2, STEEL)); for (const a of [0, 90, 180, 270]) k.at(0, -14, 0, () => k.at(0, 0, 10.3, () => k.ball(2.6, 8, 2, STEEL)), { ry: a }); k.at(0, 34, 0, () => k.lathe([[16.4, -1.2], [17.1, 0], [16.4, 1.2]], AMBER)); flat(k, 36, () => { k.disc(13.4, 0.6, plastic('#101113', 0.8)); k.at(0, 0, 0.5, () => stack(k, ports, Math.min(9, 22 / Math.max(1, ports.length)))); }); }, { rx: 66, ry: -40 });
  },
  laptopcharger(k) {
    k.at(0, 17, 0, () => { k.block(118, 32, 52, 8, plastic('Black', 0.6)); box(k, 0, 0, 0, 118.4, 0.8, 52.4, 0.3, plastic('#0b0c0d')); flat(k, 16, () => { k.plate(80, 30, 0.6, 2, plastic('#8b8d92', 0.7)); for (let i = 0; i < 4; i++) pane(k, i === 3 ? -14 : 0, 9 - i * 6, 0.4, i === 3 ? 40 : 68, 2, 0.5, 0.4, plastic('#2c2d31')); }); dot(k, 44, 0, 26.2, 2, glow('#7fc0ff')); k.both(() => k.at(60, 0, 0, () => k.cyl(6, 12, RUB, { r2: 4, steps: 24 }), { rz: -90 })); });
    cord(k, [[64, 17, 0], [84, 10, 4], [100, 3, 30], [84, 3, 62], [40, 3, 70], [0, 3, 58], [-30, 3, 62], [-40, 5, 74]], 2.6); k.at(-46, 6, 84, () => { k.disc(5.5, 22, D, { steps: 28 }); k.at(0, 0, 15, () => { k.disc(3.6, 12, STEEL, { steps: 28 }); dot(k, 0, 0, 6.1, 2.6, D, 0.6); }); }, { ry: -35 });
    cord(k, [[-64, 17, 0], [-84, 8, 0], [-102, 4, -24], [-70, 4, -52], [0, 4, -52], [60, 4, -54], [92, 9, -50]], 3.6); k.at(108, 12, -48, () => { k.loft([{ z: -18, w: 12, h: 10 }, { z: -6, w: 28, h: 18, p: 3 }, { z: 12, w: 36, h: 20, p: 3.4 }], D, { around: 32 }); k.at(0, 0, 12, () => pins(k)); }, { ry: 65 }); box(k, 99, 4, 26, 9, 7, 12, 2, RUB);
  },
  tabletcase(k, { color = 'Black' } = {}) { // a folio: the shell with its camera hole, and the folded cover it stands on
    const m = plastic(color, 0.8), W = 186, H = 254; k.at(0, 0, 0, () => {
      k.at(0, H / 2, 0, () => { holed(k, W, H, 12, [W / 2 - 24, H / 2 - 24, 32, 32, 9], -4, 2.4, m); hoop(k, W, H, 10, 12, 2.4, m); pane(k, 0, 0, -1, W - 8, H - 8, 2, 8, BLK); k.at(0, 0, 0.4, () => k.screen(W - 22, H - 22, { r: 5 })); });
    }, { rx: -16 }); for (const i of [0, 1, 2]) k.at(0, 3, 16 + i * 46, () => k.plate(W, 44, 3, 3, m), { rx: -90 });
  },
  budcase(k, { color = 'White' } = {}) {
    const m = plastic(color, 0.6); k.at(0, 24, 0, () => { box(k, 0, -8, 0, 64, 30, 25, 11, m); box(k, 0, 14, 0, 64, 18, 25, 9, m); box(k, 0, 5, 0, 61, 3, 22, 1, D); dot(k, 0, -5, 12.6, 1.4, glow('#5fd07a'), 0.6); });
    k.at(-37, 26, 0, () => { thin(k, 8, 1.4, STEEL); });
  },
  phonecase(k, { color = 'Black', clear, ...o } = {}) {
    const m = clear ? glass('#c3d3d9') : plastic(color, 0.7), p = design(o.look, o), W = p.w + 4, H = p.h + 4, T = p.t + 3.5, e = clear ? glass('#dcebef') : m, [x, y, ...hole] = opening(p), inner = clear ? glass('#b3c5cc') : cloth(color === 'Black' ? 'Grey' : color);
    const shell = (face, s) => { // s = 1: the outside, -1: the inside
      hoop(k, W, H, T, p.r + 2, 2.4, e); holed(k, W - 1, H - 1, p.r + 1.5, [s * x, y, ...hole], s * (T / 2 - 1.2), 2.2, face); k.at(s * x, y, s * (T / 2 - 0.9), () => hoop(k, hole[0] + 2.4, hole[1] + 2.4, 3.4, hole[2] + 1.2, 1.8, e));
      const key = (d, q, l) => box(k, -s * d * W / 2, H / 2 - q, 0, 2, l, 5, 0.9, deep(m)); if (p.apple) { key(-1, 47, 13); key(-1, 61, 13); key(1, 52, 19); } else { key(1, 40, 23); key(1, 63, 13); }
    };
    k.at(0, H / 2, 0, () => { shell(m, 1); holed(k, W - 4, H - 4, p.r, [x, y, ...hole], T / 2 - 3, 1, inner); box(k, 0, 1.4 - H / 2, 0, 13, 3.2, 5, 1.4, D); });
  },
  screenprotector(k) {
    const g = glass('#c9dde2'), s = glass('#e4f1f4'); k.at(-12, 80, -16, () => phoneFront(k, 'Black')); k.at(16, 80, 32, () => { hoop(k, 74, 155, 1.4, 11, 4, g); pane(k, 0, 70, 0, 24, 9, 1.3, 4.5, g); box(k, -2, 22, 0, 84, 2.4, 0.6, 0.3, s, { rz: 48 }); box(k, 0, 8, 0, 90, 1.4, 0.6, 0.3, s, { rz: 48 }); box(k, 8, -40, 0, 70, 2.4, 0.6, 0.3, s, { rz: 48 }); pane(k, 40, -50, 0.4, 20, 18, 0.8, 4, plastic('Orange')); });
  },
  lensprotector(k) {
    const rim = [GOLD, metal('Blue', 0.3), metal('Purple', 0.3)], g = glass('#e4f1f4'); k.at(0, 42, 0, () => { k.plate(84, 84, 8, 14, metal('Grey', 0.4), { e: 2, face: plastic('#4d5057', 0.3) }); pane(k, 0, 0, 4.6, 72, 72, 4, 20, plastic('#5d6068', 0.3)); CAMS[3].forEach(([a, b], i) => { const x = a * 1.75, y = b * 1.75; lens(k, x, y, 7.6, 12.5); k.at(x, y, 34, () => { k.ring(14, 1.7, rim[i]); k.ring(11.8, 0.5, g); box(k, -2, 3, 0, 14, 0.7, 0.4, 0.2, g, { rz: 45 }); box(k, 2, -2, 0, 16, 0.7, 0.4, 0.2, g, { rz: 45 }); }); }); dot(k, 18, 24, 6.8, 4, FLASH); });
  },
  phonescreen(k) {
    k.at(0, 92, 0, () => { k.plate(72, 152, 2.4, 11, D, { face: BLK }); k.at(0, 0, 1.7, () => k.screen(66, 146, { r: 9 })); dot(k, 0, 68, 1.9, 2.4, BLK); hoop(k, 73, 153, 2, 11, 1.4, metal('Grey')); });
    const q = [[17, -2], [8, -1], [3, 8], [1.4, 24], [1.4, 46]]; k.at(-8, 0, 0, () => { belt(k, v => { const i = Math.min(3, Math.floor(v * 4)), t = v * 4 - i; return q[i].map((a, j) => a + (q[i + 1][j] - a) * t); }, v => v < 0.5 ? 30 : 16, 0.5, FLEX, 40); box(k, 0, 2.2, 47, 24, 2, 9, 0.6, D); for (let i = 0; i < 9; i++) box(k, -8 + i * 2, 3.4, 47, 1, 0.5, 7, 0.1, GOLD); for (let i = 0; i < 3; i++) box(k, -4 + i * 4, 2.4, 28, 2.4, 1.2, 3, 0.2, D); });
  },
  flexpart(k) {
    flat(k, 1.2, () => {
      pane(k, 0, -36, 0, 46, 18, 1.2, 3, plastic('Green', 0.4)); k.at(0, -43, 2.4, () => { k.plate(9.6, 4.2, 9, 2, STEEL); pane(k, 0, 0, 4.5, 8, 2.6, 0.8, 1.3, D); }, { rx: 90 }); for (const x of [-18, 18]) k.at(x, -36, 0.7, () => k.ring(2.6, 0.7, GOLD)); for (const [x, y, w] of [[-10, -35, 5], [10, -35, 4], [12, -40, 3]]) box(k, x, y, 1.2, w, 3, 1.8, 0.3, D);
      pane(k, 0, -8, -0.2, 16, 46, 0.5, 2, FLEX); pane(k, 11, 18, -0.2, 38, 13, 0.52, 4, FLEX); pane(k, 24, 34, -0.2, 12, 42, 0.5, 2, FLEX); for (let i = 0; i < 5; i++) { box(k, -5 + i * 2.5, -7, 0.2, 0.7, 40, 0.3, 0.1, TRACE); box(k, 20 + i * 2, 36, 0.2, 0.6, 32, 0.3, 0.1, TRACE); } for (let i = 0; i < 4; i++) box(k, 8, 14.5 + i * 2.4, 0.2, 26, 0.6, 0.3, 0.1, TRACE);
      pane(k, 24, 56, 0.5, 22, 9, 1.6, 1, D); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) box(k, 16.3 + i * 2.2, 56 + s * 2.4, 1.5, 1, 2.6, 0.5, 0.1, GOLD); pane(k, -14, 20, -0.2, 16, 8, 0.48, 3, FLEX); k.at(-22, 20, 0.9, () => { k.disc(5.4, 2.4, STEEL, { steps: 28 }); dot(k, 0, 0, 1.4, 3.4, D, 0.8); });
    }, 20);
  },
  phonebattery(k) {
    const ink = plastic('#2c2d31'); k.at(0, 48, 0, () => { k.plate(62, 92, 5.4, 4, plastic('#26272b', 0.45), { e: 1.5 }); k.at(0, -4, 2.8, () => { pane(k, 0, 12, 0, 50, 46, 0.6, 2, plastic('#e6e6e2', 0.7)); for (let i = 0; i < 4; i++) pane(k, i % 2 ? -5 : 0, 29 - i * 5.4, 0.4, i % 2 ? 32 : 42, 1.8, 0.5, 0.4, plastic('#55585f')); k.at(0, -1, 0.5, () => { hoop(k, 25, 12, 0.8, 2, 1.4, ink); box(k, 13.6, 0, 0, 2.4, 5.6, 0.8, 0.2, ink); for (let i = 0; i < 3; i++) box(k, -7 + i * 6.4, 0, 0, 4.6, 7, 0.8, 0.2, plastic('#2fa552')); }); }); pane(k, 0, 42, 0.1, 61, 8, 5.6, 2, plastic('#b98a2f', 0.4)); pane(k, 0, -30, 2.8, 50, 12, 0.6, 2, plastic('Orange', 0.6)); pane(k, 14, 54, 0, 8, 22, 0.6, 1, FLEX); k.at(14, 64, 0.6, () => { k.plate(16, 6, 2, 1, D); for (let i = 0; i < 5; i++) box(k, -5.6 + i * 2.8, 0, 1.1, 1.4, 3.6, 0.5, 0.1, GOLD); }); });
  },
  phonecamera(k) {
    flat(k, 2, () => { k.plate(44, 42, 3, 8, metal('#83868c', 0.35)); CAMS[3].forEach(([x, y]) => { box(k, x * 1.05, y * 1.05, 3, 17.4, 17.4, 5, 2, metal('#55585f', 0.35)); lens(k, x * 1.05, y * 1.05, 7, 7.4, STEEL); }); dot(k, 14, 15, 2, 2.6, FLASH); dot(k, 14, -15, 1.8, 2.2, D);
      for (const [x, l] of [[-12, 30], [4, 38]]) { pane(k, x, -20 - l / 2, -0.8, 9, l, 0.5, 1, FLEX); for (let q = 0; q < 3; q++) box(k, x - 2.4 + q * 2.4, -20 - l / 2, -0.45, 0.7, l - 4, 0.3, 0.1, TRACE); pane(k, x, -20 - l, 0, 14, 6, 2, 0.8, D); for (let q = 0; q < 5; q++) box(k, x - 4.8 + q * 2.4, -20 - l, 1.1, 1.2, 4, 0.5, 0.1, GOLD); } }, 20);
  },
  phoneback(k, { color = 'Blue', ...o } = {}) {
    const p = design(o.look, o), { w, h } = p, m = plastic(color, p.matte ? 0.7 : 0.15), coil = plastic('#b98a2f'), gap = plastic('#e8e3da', 1), back = (s, face) => {
      hoop(k, w - 2, h - 2, 1.6, p.r, 1.6, m); k.plate(w - 3.5, h - 3.5, 1.4, p.r - 1, face); if (p.bump) { const [x, y, a, b, r] = p.bump; k.at(s * (x - w / 2), h / 2 - y, 0.8, () => { k.plate(Math.min(a, w - 7), b, 1.2, r, s > 0 ? mix(m, WHITE, 0.1) : face); hoop(k, Math.min(a, w - 7), b, 1.6, r, 1.2, STEEL); }); }
      for (const [x, y, r] of [...p.at, p.flash, ...(p.sensor ? [p.sensor] : [])]) k.at(s * (x - w / 2), h / 2 - y, p.bump ? 1.6 : 0.9, () => { spot(k, 0, 0, 0, r, gap, 32); thin(k, r, 0.5, STEEL); }); };
    k.at(-w * 0.42, h / 2, 12, () => back(1, m)); k.at(w * 0.46, h / 2, -12, () => { back(-1, cloth('#33353a')); if (p.apple && o.look !== 'iphone-x' && o.look !== 'iphone-11') k.at(0, -10, 0.8, () => { for (const r of [13, 17, 21]) thin(k, r, 1.1, coil, 48); box(k, 0, -30, 0, 4, 18, 0.6, 0.2, coil); }); });
  },
  carholder(k) {
    const m = plastic('Black', 0.5), g = MID; k.at(0, 5, -50, () => { k.lathe([[0, -5], [38, -5], [40, -3], [36, 4], [26, 10], [0, 10]], RUB); k.at(0, 12, 0, () => k.cyl(24, 8, m)); box(k, 30, 12, 0, 26, 6, 14, 2.5, plastic('Orange')); k.tube([[0, 12, 0], [0, 50, -4], [0, 78, 12]], 7, m); k.at(0, 80, 14, () => k.ball(11, 11, 11, STEEL)); });
    k.at(0, 98, -18, () => { k.at(0, -6, -8, () => k.disc(15, 10, g)); k.plate(62, 92, 14, 14, m, { e: 4 }); pane(k, 0, 4, 7, 44, 64, 2, 8, RUB); for (let i = 0; i < 5; i++) box(k, 0, -16 + i * 10, 8.2, 36, 2, 1.2, 0.5, g); k.both(() => { box(k, 38, 8, 0, 22, 18, 7, 2.5, STEEL); box(k, 48, 8, 10, 8, 46, 28, 3.5, m); box(k, 43.6, 8, 12, 2.4, 40, 20, 1, g); box(k, 45, 8, 23, 10, 46, 5, 2.4, m); box(k, 15, -50, 4, 8, 14, 12, 2, m); box(k, 15, -56, 14, 12, 6, 26, 2.5, m); box(k, 15, -51, 25, 12, 14, 5, 2.4, g); }); }, { rx: -16 });
  },
  phonestand(k, { color = 'Silver' } = {}) {
    const m = metal(color, 0.45), j = metal('Grey', 0.3); flat(k, 3, () => { k.plate(84, 92, 6, 14, m, { e: 1.5 }); k.at(0, 0, 3, () => hoop(k, 60, 66, 0.8, 10, 2, RUB)); }); rod(k, 0, 10, -30, 6.5, 46, j); box(k, 0, 48, -38, 34, 80, 7, 3, m, { rx: -12 }); rod(k, 0, 88, -46, 6.5, 46, j);
    k.at(0, 82, -32, () => { k.plate(80, 98, 6, 12, m, { e: 1.5 }); pane(k, 0, 8, 3.2, 60, 60, 1.2, 8, RUB); k.both(() => { box(k, 24, -50, 11, 18, 6, 26, 2.4, m); box(k, 24, -43, 22, 18, 16, 5, 2.2, m); box(k, 24, -46.6, 11, 15, 1.6, 18, 0.6, RUB); }); }, { rx: -20 });
  },
  stylus(k, { color = 'White' } = {}) { const m = plastic(color, 0.35); flat(k, 4.6, () => { k.at(0, -14, 0, () => penBody(k, m, true), { rz: 62 }); k.at(0, 16, 0, () => penBody(k, m), { rz: 62 }); }); },
  ringgrip(k, { color = 'Black' } = {}) {
    const m = metal(color === 'Black' ? '#4a4c52' : color, 0.35); k.at(0, 22, 0, () => { k.plate(42, 42, 4, 14, m, { e: 1.2 }); k.at(0, 0, 2.2, () => { k.disc(14, 1.6, plastic(color, 0.5)); k.ring(14.6, 0.9, STEEL); }); k.at(0, -14.5, 5, () => { rod(k, 0, 0, 0, 3, 15, STEEL, { steps: 24 }); k.at(0, 0, 0, () => { for (const z of [-1.2, 1.2]) k.at(0, 17.5, z, () => k.ring(15, 2, m)); }, { rx: 58 }); }); });
  },
  tagtracker(k, { color = 'White' } = {}) {
    const L = plastic('Brown', 0.7); k.at(0, 24, 0, () => { k.disc(17, 8, plastic(color, 0.3), { e: 3.2 }); k.at(0, 0, 4, () => { k.disc(12.6, 0.9, STEEL); k.ring(13, 0.4, plastic('#8b8d92')); }); k.ring(19, 3.2, L); pane(k, 0, 26, 0, 13, 22, 5, 5, L); dot(k, 0, 25, 2.8, 2.6, GOLD, 1.4); k.at(0, 42, 0, () => { k.ring(11.5, 1.2, STEEL); k.at(0, 0, 2, () => k.ring(11.5, 1.2, STEEL)); }, { ry: 35 }); });
  },
  smartglasses(k) {
    const m = plastic('Black', 0.3), g = glass('#584c40'); k.at(0, 24, 0, () => { k.both(() => { k.at(34, 0, 0, () => { hoop(k, 54, 43, 5, 15, 4.2, m); pane(k, 0, 0, -0.6, 47, 36, 1.4, 12, glass('#2a221c')); box(k, -9, 5, 0.25, 22, 1, 0.3, 0.1, g, { rz: 50 }); box(k, -5, 3, 0.25, 16, 0.7, 0.3, 0.1, g, { rz: 50 }); }, { ry: 5 }); box(k, 61, 14, -2, 9, 13, 8, 3, m); lens(k, 59.5, 15, 2, 3.8, STEEL); box(k, 65, 13, -42, 5.5, 12, 82, 2.4, m); box(k, 68, 13, -34, 1, 5, 38, 0.4, MID); k.tube([[65, 13, -80], [64.6, 10, -100], [64, -2, -118], [63, -16, -130]], 3.6, m); k.tube([[8, 2, -2], [6, -5, -8]], 1.1, STEEL); k.at(6.5, -5, -8, () => k.ball(1.8, 5, 3.4, plastic('#8b8d92'))); box(k, 66, 6.4, -56, 3, 1, 16, 0.4, D); }); k.tube([[-9, 9, 0], [0, 12, 1], [9, 9, 0]], 3, m); });
  },
  smartring(k) {
    k.at(0, 12.7, 0, () => { k.lathe([[10.2, -4], [11, -4.1], [12.2, -3.4], [12.7, -1.5], [12.7, 1.5], [12.2, 3.4], [11, 4.1], [10.2, 4]], metal('#8d8478', 0.22), { steps: 96 }); k.lathe([[10.2, 4], [10, 0], [10.2, -4]], plastic('#111214', 0.2), { steps: 96 }); for (const a of [-30, 0, 30]) k.at(0, 0, 0, () => k.at(0, 0, -9.7, () => { k.ball(1.9, 1.9, 0.9, plastic('#3a3c41', 0.2)); dot(k, 0, 0, 1, 0.9, glow(a ? '#59e07f' : '#ff5a4a'), 0.3); }), { ry: a }); }, { rx: 72 });
  },
  pentablet(k, { size = 10, screen } = {}) {
    const w = size * 25.4 * 0.872, h = size * 25.4 * 0.49, W = w + 52, H = h + 26, kh = Math.min(12, (H / 2 - 26) / 3), tilt = 0.4, up = screen ? H * Math.sin(tilt) / 2 : 0;
    k.at(0, up + 4.5, 0, () => {
      k.plate(W, H, 9, 10, plastic('Black', 0.6), { e: 2 }); k.at(18, 0, 4.6, () => { k.plate(w + 8, h + 8, 0.8, 4, screen ? BLK : plastic('#33353a', 0.9)); if (screen) k.at(0, 0, 0.9, () => k.screen(w, h)); else for (const x of [-1, 1]) for (const y of [-1, 1]) { box(k, x * (w / 2 - 6), y * h / 2, 0.6, 12, 0.9, 0.4, 0.1, WHITE); box(k, x * w / 2, y * (h / 2 - 6), 0.6, 0.9, 12, 0.4, 0.1, WHITE); } }); k.at(-W / 2 + 19, 0, 4.8, () => { k.ring(11, 1.6, STEEL); k.disc(9, 1.6, D); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) pane(k, 0, s * (19 + i * kh), 0, 17, kh - 2, 2.4, 2, plastic('#6a6d74')); });
      k.at(W * 0.16, -H * 0.1, 5.2, () => k.at(0, 0, 0, () => k.at(0, 76, 0, () => { k.lathe([[0, -76], [0.9, -75], [1.4, -70], [4, -60], [6.4, -42], [5.4, 0], [4.4, 72], [3, 76], [0, 77]], MID, { steps: 28 }); box(k, 0, -30, 5.8, 3.4, 22, 2, 1, STEEL); }), { rx: 50, rz: -36 }));
    }, { rx: screen ? -90 + tilt * 180 / PI : -90 }); if (screen) k.both(() => box(k, W * 0.3, up * 0.9, -H * 0.38, 30, up * 1.8, 6, 2, DARK, { rx: -8 }));
  },
  controller(k, { color, xbox, paddles = 0 } = {}) { k.at(0, 52, 0, () => { pad(k, color || (xbox ? 'Black' : 'White'), xbox); const n = Math.max(0, Math.min(6, Math.round(paddles))); for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; box(k, s * (n > 2 ? 34 : 40), -2 - (i >> 1) * 13, -18, 26, 9, 5, 2.2, STEEL, { rz: s * 24 }); } }, { rx: -40 }); },
  handheld(k) {
    k.at(0, 53, 0, () => {
      k.plate(176, 104, 14, 5, plastic('#26272b', 0.45), { e: 1.5, face: BLK }); k.at(0, 0, 7.4, () => k.screen(156, 88));
      for (const [c, s] of [['Blue', -1], ['Red', 1]]) { const m = plastic(c, 0.4); k.at(s * 106.5, 0, 0, () => { k.plate(36, 104, 14, 16, m, { e: 3 }); box(k, -s * 10, 0, 0, 15.4, 103.6, 13.6, 2, m); box(k, 0, 51, -3, 28, 6, 9, 2.6, D); stick(k, 0, s < 0 ? 25 : -9, 7, DARK, 0.82); four(k, 0, s < 0 ? -9 : 25, 7, [D], 0.86); box(k, -s * 10, 43, 7.4, 7, 2, 1.4, 0.5, D); if (s > 0) box(k, -s * 10, 43, 7.5, 2, 7, 1.4, 0.5, D); pane(k, -s * 7, -30, 7, 7, 7, 1.4, s < 0 ? 1.5 : 3.5, D); }); }
      flat(k, 52, () => { for (let i = 0; i < 7; i++) pane(k, -18 + i * 6, 0, 0, 4, 2, 0.6, 1, plastic('#050506')); pane(k, 60, 0, 0.2, 14, 3, 1, 1.5, MID); }); box(k, 0, -20, -22, 90, 60, 3, 1.4, MID, { rx: 28 });
    }, { rx: -14 });
  },
  ps5(k) {
    const W = plastic('#f3f3f0', 0.35); k.at(-60, 0, 0, () => {
      k.lathe([[0, 0], [76, 0], [76, 4], [70, 8], [0, 8]], D); k.at(0, 204, 0, () => { box(k, 0, 0, -4, 56, 372, 226, 10, plastic('#141518', 0.15)); k.both(() => { wings(k, W); box(k, 28.6, 0, 108.6, 1.6, 350, 2, 0.6, glow('#6aa4ff')); }); for (let i = 0; i < 9; i++) box(k, 0, 170 - i * 5, 109, 48, 1.6, 1, 0.4, plastic('#33353a')); box(k, 14, -40, 109.4, 3, 124, 1, 0.4, MID); portC(k, -12, -10, 109.6); k.at(-12, -34, 109.6, () => portA(k, 0, 0, 0), { rz: 90 }); dot(k, -12, -120, 109.4, 3.6, STEEL); dot(k, -12, -134, 109.4, 2.4, STEEL); });
    }, { ry: 14 }); padOn(k, 95, 110, 'White', false, -8);
  },
  xboxconsole(k) {
    k.at(-60, 0, 0, () => { k.at(0, 3, 0, () => k.cyl(66, 6, D)); k.at(0, 156, 0, () => { k.block(151, 301, 151, 4, plastic('#2a2b2f', 0.6)); flat(k, 150.6, () => { k.plate(146, 146, 0.8, 3, plastic('#0d0e10')); for (let i = -4; i < 5; i++) for (let j = -4; j < 5; j++) if (i * i + j * j < 22) spot(k, i * 15, j * 15, 0.8, 5.2, i + j < 1 && i * i + j * j < 12 ? glow('#58b84a') : plastic('#3f7a42')); }); k.at(-54, 128, 75.8, () => { k.disc(9, 2, MID); k.at(0, 0, 1.2, () => k.ring(6, 0.8, glow('#ffffff'))); }); box(k, -58, 26, 75.6, 4, 130, 1.6, 0.6, plastic('#050506')); dot(k, -48, -40, 75.8, 3.4, plastic('#8b8d92')); portA(k, 54, -126, 75.8); dot(k, -54, -128, 75.8, 4, plastic('#8b8d92')); }); }, { ry: 12 }); padOn(k, 88, 110, 'Black', true, -6);
  },
  retroconsole(k) {
    const m = plastic('#d4d2cb', 0.6), g = plastic('#8d8c8a', 0.6), R = plastic('Red', 0.4); k.at(0, 5, -50, () => {
      box(k, 0, 18, 0, 256, 36, 190, 5, g); box(k, 0, 46, -8, 256, 30, 174, 6, m); box(k, 0, 24, 92, 250, 16, 10, 2, plastic('#3a3a3c')); box(k, 0, 62.4, -28, 150, 4, 86, 2, g); box(k, 0, 64, -24, 118, 3, 26, 1, plastic('#1b1c1f')); box(k, 0, 92, -24, 108, 70, 18, 3, plastic('#5d5c5e', 0.6)); pane(k, 0, 96, -14.6, 82, 48, 1, 2, plastic('Orange')); k.at(0, 92, -13.8, () => { k.shape([[-34, -18], [0, -18], [-17, 12]], 0.8, plastic('Blue'), { e: 0 }); k.shape([[-12, -18], [34, -18], [12, 18]], 1, plastic('#2c4a78'), { e: 0 }); dot(k, 28, 18, 0, 6, plastic('Yellow')); }); k.both(() => { for (let i = 0; i < 7; i++) box(k, 108, 61.4, -84 + i * 9, 26, 1, 3, 0.4, g); });
      k.at(-84, 44, 80, () => { for (const x of [-16, 16]) box(k, x, 0, 0, 25, 11, 5, 2, g); dot(k, -36, 0, -0.6, 2.4, glow('#ff5040'), 2); }); for (const x of [58, 92]) k.at(x, 44, 79.6, () => { k.plate(27, 16, 2, 3, D); for (let i = 0; i < 4; i++) dot(k, -7.5 + i * 5, 2, 1.2, 1.5, STEEL, 0.8); });
    });
    const joy = (x, ry) => k.at(x, 8, 108, () => { k.block(124, 15, 54, 4, m); flat(k, 7.6, () => { k.plate(116, 44, 0.8, 3, plastic('#2c2d31')); cross(k, -40, -2, 1.8, g); for (const q of [-9, 9]) pane(k, q, -5, 1, 11, 4.4, 1.6, 2.2, g); pane(k, 0, 9, 0.8, 34, 4, 0.6, 1, g); for (const q of [28, 45]) { pane(k, q, -5, 0.8, 14.6, 14.6, 0.8, 2, m); dot(k, q, -5, 2, 5.4, R, 2.8); } }); }, { ry });
    joy(-74, 8); joy(74, -10); const c = plastic('#33353a'); cord(k, [[-74, 10, 80], [-60, 10, 66], [10, 6, 64], [40, 22, 56], [56, 47, 34]], 2.2, c); cord(k, [[78, 10, 82], [84, 8, 66], [98, 24, 60], [92, 47, 34]], 2.2, c);
  },
  gamecase(k, { color = 'Blue' } = {}) {
    const m = plastic(color, 0.15), art = { Blue: ['#243d73', '#e08a4a'], Green: ['#2b5b47', '#e6bd33'], Red: ['#5d1c2a', '#e9a15c'] }[color] || ['#2d3550', '#df6f24'], A = plastic(art[0], 0.35), B = plastic(art[1], 0.35), up = mix(A, plastic('#ffffff'), 0.28);
    k.at(0, 85.5, 0, () => { k.block(135, 171, 14, 3, m); k.at(3, -6, 7.1, () => { k.plate(123, 153, 0.8, 1, up); dot(k, 14, 30, 0.6, 25, B); k.at(14, 30, 0.6, () => k.ring(31, 1, B)); const hill = (p, z, c) => k.at(0, 0, z, () => k.shape(p, 1, c, { e: 0 })); hill([[-61, -76], [40, -76], [-22, 10]], 1.1, mix(A, up, 0.45)); hill([[-20, -76], [61, -76], [61, -20], [34, 0]], 1.5, mix(A, up, 0.2)); hill([[-61, -76], [61, -76], [61, -54], [0, -42], [-61, -50]], 1.9, A); }); pane(k, 3, 77.5, 7.1, 123, 9, 0.8, 1, mix(m, WHITE, 0.25)); box(k, -67.4, 0, 0, 0.9, 158, 10.6, 0.3, A); box(k, -67.8, 20, 0, 0.9, 60, 4, 0.3, B); box(k, 67.4, 0, 0, 1, 26, 5, 0.4, deep(m)); box(k, 67.4, 0, 0, 0.6, 165, 0.9, 0.2, deep(m)); });
    k.at(50, 60, 24, () => { k.lathe([[7.5, -0.6], [60, -0.6], [60, 0.6], [22, 0.6]], metal('Silver', 0.12), { steps: 72 }); k.lathe([[22, 0.7], [7.5, 0.7]], WHITE); k.lathe([[46, 0.7], [47, 0.9], [48, 0.7]], plastic('#8b8d92')); }, { rx: 80 });
  },
  chargedock(k) {
    k.at(0, 16, 0, () => { k.loft([{ z: -60, w: 286, h: 20, y: -6, p: 5 }, { z: -50, w: 300, h: 30, p: 5 }, { z: 40, w: 300, h: 26, y: -3, p: 5 }, { z: 58, w: 286, h: 14, y: -9, p: 5 }], plastic('Black', 0.4), { around: 64 }); box(k, 0, -9, 57, 270, 2.4, 5, 1, glow('#6aa4ff')); k.both(() => box(k, 80, 16, 0, 60, 12, 46, 5, MID)); box(k, 0, 40, -10, 14, 70, 46, 5, MID); box(k, 0, 40, 13.6, 4, 50, 2, 0.8, glow('#6aa4ff')); });
    k.at(-86, 100, 0, () => pad(k, 'White'), { rx: -12 }); k.at(86, 100, 0, () => pad(k, 'Black'), { rx: -12 });
  },
  vrheadset(k) {
    const W = plastic('#ecece8', 0.4), G = cloth('#5d6068'); k.at(0, 122, 0, () => {
      k.loft([{ z: -34, w: 150, h: 84, p: 3 }, { z: -12, w: 182, h: 100, p: 3.2 }, { z: 14, w: 180, h: 98, p: 3.2 }, { z: 30, w: 164, h: 84, p: 3 }, { z: 36, w: 120, h: 56, p: 2.8 }], W, { around: 64 }); k.at(0, 0, -42, () => k.loft([{ z: -14, w: 150, h: 92, p: 2.8 }, { z: 14, w: 160, h: 90, p: 3 }], cloth('#26272a')));
      for (const x of [-46, 0, 46]) k.at(x, 4, x ? 34 : 36, () => { k.plate(21, 52, 5, 10.5, D); lens(k, 0, 13, 2.6, 7.5); if (x) lens(k, 0, -11, 2.6, 7.5); else dot(k, 0, -10, 2.8, 4, plastic('#3a1c26', 0.1)); });
      k.at(0, 4, 0, () => belt(k, v => { const a = v * PI; return [86 * Math.cos(a), -46 - 140 * Math.sin(a)]; }, 24, 4, G), { rz: 90 }); belt(k, v => [46 + 46 * Math.sin(v * PI), -20 - 160 * v], 28, 4, G); box(k, 0, 8, -188, 74, 46, 14, 6, plastic('#d4d4d0')); k.both(() => box(k, 90, 4, -42, 9, 22, 66, 4, W));
    });
    k.both(() => k.at(112, 58, 86, () => { k.at(0, 0, 0, () => k.loft([{ z: -22, w: 34, h: 30, p: 2.4 }, { z: -4, w: 33, h: 33, p: 2.4 }, { z: 20, w: 27, h: 31 }, { z: 56, w: 24, h: 27 }, { z: 64, w: 12, h: 13 }], W, { around: 36 }), { rx: 90 }); k.at(0, 22, 2, () => { k.disc(21, 7, D, { e: 2 }); stick(k, -5, 2, 3.4, DARK, 0.7); dot(k, 11, 6, 4, 3.6, plastic('#8b8d92'), 3); dot(k, 9, -6, 4, 3.6, plastic('#8b8d92'), 3); }, { rx: -55 }); box(k, 0, 2, 16, 14, 20, 10, 4, D); }, { rx: -20 }));
  },
  racingwheel(k, { pedals = true } = {}) {
    const m = plastic('Black', 0.5), S = metal('#9a9da3', 0.35); k.at(pedals ? -150 : 0, 0, 0, () => {
      k.at(0, 98, -60, () => { k.loft([{ z: -100, w: 190, h: 120, p: 4 }, { z: -70, w: 244, h: 164, p: 4 }, { z: 40, w: 250, h: 170, p: 4 }, { z: 84, w: 190, h: 140, p: 3 }, { z: 96, w: 120, h: 110 }], m, { around: 56 }); box(k, 0, -86, 10, 270, 18, 190, 6, DARK); for (let i = 0; i < 6; i++) box(k, 0, 85, -62 + i * 14, 130, 3, 6, 1, D);});
      k.at(0, 150, 62, () => {
        k.at(0, 0, -26, () => k.disc(38, 50, DARK)); k.ring(132, 15, RUB); k.at(0, 0, 0.6, () => k.ring(132, 15, plastic('Blue', 0.4), { from: 85, to: 95 })); for (const a of [0, 180, 270]) k.at(0, 0, 0, () => { box(k, 80, 0, 0, 92, 36, 7, 3, S); for (const x of [72, 94]) dot(k, x, 0, 3.4, 7, D, 1.2); }, { rz: a });
        k.at(0, 0, 4, () => { k.disc(52, 22, m, { e: 5 }); k.at(0, 0, 11.4, () => { k.ring(44, 1.4, S); k.disc(20, 2.4, MID); cross(k, -32, 8, 1, plastic('#8b8d92'), 0.7); four(k, 32, 8, 1, ABXY, 0.72); for (const x of [-18, 18]) dot(k, x, -30, 0.8, 4, plastic('#8b8d92'), 2.4); for (let i = 0; i < 5; i++) dot(k, -14 + i * 7, 32, 0.6, 2, i < 3 ? LED : glow('#ff5040'), 1.6); }); }); k.both(() => box(k, 72, 26, -22, 62, 44, 4, 2, S, { rz: 20 }));
      }, { rx: -14 });
    });
    if (pedals) k.at(190, 0, 40, () => { box(k, 0, 10, 0, 300, 20, 190, 6, DARK); box(k, 0, 44, -80, 300, 60, 34, 8, m); for (let i = 0; i < 6; i++) box(k, 0, 20.4, 30 + i * 10, 260, 1.6, 4, 0.6, RUB); for (const [x, w, h] of [[-92, 48, 64], [0, 56, 64], [92, 42, 96]]) { box(k, x, 64, -40, 14, 96, 8, 3, S, { rx: -22 }); k.at(x, 92, -34, () => { k.plate(w, h, 6, 8, S); for (let q = 0; q < 6; q++) dot(k, (q % 2 - 0.5) * 20, (Math.floor(q / 2) - 1) * 17, 3.2, 5, D); }, { rx: -28 }); } });
  },
  flightstick(k) {
    const m = plastic('Black', 0.5), g = MID, R = plastic('Red', 0.35); k.at(0, 20, 0, () => {
      k.loft([{ z: -90, w: 150, h: 26, y: -4, p: 4 }, { z: -76, w: 184, h: 38, p: 4 }, { z: 60, w: 190, h: 38, p: 4 }, { z: 88, w: 150, h: 22, y: -6, p: 4 }], m, { around: 56 }); k.at(0, 20, -10, () => { k.cyl(52, 6, g); k.lathe([[46, 2], [44, 8], [38, 10], [40, 15], [32, 18], [33, 23], [24, 27], [20, 34], [0, 34]], RUB); });
      for (let i = 0; i < 6; i++) k.at(i < 3 ? -74 : 74, 19, 8 + (i % 3) * 22, () => k.cyl(7.5, 6, i === 0 ? R : plastic('#8b8d92'), { steps: 24 })); k.at(72, 18, -48, () => { box(k, 0, 1, 0, 8, 4, 54, 1.5, D); box(k, 0, 14, 6, 6, 26, 8, 2, STEEL, { rx: 14 }); box(k, 0, 28, 10, 22, 12, 18, 4, g); }); box(k, 0, 8, 80, 60, 3, 6, 1, AMBER); k.both(() => { for (const z of [-60, 55]) k.at(70, -18, z, () => k.cyl(13, 6, RUB)); });
    });
    k.at(0, 74, -10, () => {
      k.at(0, 0, 0, () => k.loft([{ z: -150, w: 34, h: 34, y: -12 }, { z: -143, w: 52, h: 50, y: -12, p: 2.4 }, { z: -118, w: 52, h: 54, y: -10, p: 2.4 }, { z: -92, w: 38, h: 46 }, { z: -55, w: 40, h: 50, y: 4 }, { z: -20, w: 42, h: 52, y: 2 }, { z: -6, w: 64, h: 62, p: 2.4 }, { z: 4, w: 64, h: 62, p: 2.4 }, { z: 12, w: 40, h: 40 }], m, { around: 44 }), { rx: 90 });
      k.at(0, 152, -12, () => { k.cyl(10, 4, g); k.at(0, 6, 0, () => k.cyl(5, 12, D, { steps: 24 })); k.at(0, 12, 0, () => k.ball(8, 4.5, 8, g)); }); k.both(() => dot(k, 17, 132, 13, 5, plastic('#8b8d92'), 6)); dot(k, 0, 124, 16, 7, R, 8); box(k, 0, 98, 25, 14, 22, 12, 5, R); pane(k, 0, 56, 28.4, 18, 50, 3, 9, plastic('#3a3c41', 0.9));
    }, { rx: -8 });
  },
};
