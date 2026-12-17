// Computers, screens, PC parts and desk gear.
import { plastic, metal, cloth, glass, glow, mix, PORTS } from './kit.js';

const TAU = Math.PI * 2, rep = (n, fn) => { for (let i = 0; i < n; i++) fn(i, i - (n - 1) / 2); }, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dark = plastic('#17181c', 0.6), hole = plastic('#0c0d10', 0.8), grey = plastic('#5b5e64'), pcb = plastic('#1d2a26', 0.45), gold = metal('Gold', 0.3), steel = metal(), chip = plastic('#202227', 0.35), pale = plastic('#d9dade'), led = glow('#7fd4ff'), ok = glow('#5fe08a'), blade = plastic('#4a4d55', 0.4);
/** A neighbouring tone of the body colour, for buttons and seams. */
const shade = (c = 'Black', t = 0.35) => mix(plastic(c), plastic(c === 'Black' ? '#7a7d84' : '#101114'), t);
const seam = c => plastic(c === 'Black' ? '#0c0d10' : '#3a3c42');
const hue = t => ({ ...glow(), color: [0, 1 / 3, 2 / 3].map(o => 0.12 + 0.88 * clamp(Math.abs((((t + o) % 1) + 1) % 1 * 6 - 3) - 1, 0, 1)) });

/** Draws fn lying on its back at height y: its front faces up and its top points away from the viewer. */
const lay = (k, y, fn) => k.at(0, y, 0, fn, { rx: -90 });
/** Draws fn on the right (s = 1) or left (s = -1) face of something. */
const side = (k, s, x, fn) => k.at(x, 0, 0, fn, { ry: s * 90 });
const box = (k, x, y, z, w, h, d, r, m) => k.at(x, y, z, () => k.block(w, h, d, r, m));
const quad = (k, x, y, z, w, h, m, n = 1) => { const j = k.n; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.point([x + a * w / 2, y + b * h / 2, z], [0, 0, n], m); k.i.push(j, j + 1, j + 2, j, j + 2, j + 3); };
/** A light 20-triangle box standing forward d from its back at z, narrowing by s. */
const put = (k, x, y, z, w, h, d, m, s = 0) => k.at(x, y, z, () => {
  const b = Math.min(w, h, d) * 0.14, R = [[w / 2, h / 2, 0], [w / 2 - s, h / 2 - s, d - b], [w / 2 - s - b, h / 2 - s - b, d]], C = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (let i = 0; i < 2; i++) for (let q = 0; q < 4; q++) {
    const a = C[q], c = C[(q + 1) % 4], lo = R[i], hi = R[i + 1], t = hi[2] - lo[2], g = lo[0] - hi[0], l = Math.hypot(t, g) || 1, n = [(a[0] + c[0]) / 2 * t / l, (a[1] + c[1]) / 2 * t / l, g / l], j = k.n;
    for (const [e, r] of [[a, lo], [c, lo], [c, hi], [a, hi]]) k.point([e[0] * r[0], e[1] * r[1], r[2]], n, m); k.i.push(j, j + 1, j + 2, j, j + 2, j + 3);
  }
  quad(k, 0, 0, d, R[2][0] * 2, R[2][1] * 2, m); quad(k, 0, 0, 0, w, h, m, -1);
});
/** Like box, with plain edges and few triangles. */
const crate = (k, x, y, z, w, h, d, m) => put(k, x, y, z - d / 2, w, h, d, m);
const spot = (k, x, y, z, r, m, n = 18) => k.fan(Array.from({ length: n }, (_, i) => [x + r * Math.cos(i / n * TAU), y + r * Math.sin(i / n * TAU), z]), [0, 0, 1], m);
const dot = (k, x, y, z, r, d, m, steps = 20) => k.at(x, y, z, () => k.disc(r, d, m, { steps }));
const bar = (k, x, y, z, w, h, d, r, m, o) => k.at(x, y, z, () => k.plate(w, h, d, r, m, o));
const ring = (k, x, y, z, R, r, m, o) => k.at(x, y, z, () => k.ring(R, r, m, o));
const slots = (k, x, y, z, n, dx, dy, w, h, m = hole, f = 1) => rep(n, (_, c) => quad(k, x + c * dx, y + c * dy, z, w, h, m, f));
const rowsOf = (list, width, gap, big) => { const rows = [[]]; let x = 0; for (const t of (list || []).filter(t => PORTS[t])) { const w = (PORTS[t][0] + gap) * big; if (x && x + w - gap * big > width) { rows.push([]); x = 0; } rows.at(-1).push(t); x += w; } return rows[0].length ? rows : []; };
const drawRows = (k, rows, gap, big, step) => rep(rows.length, (i, c) => k.at(0, -c * step, 0.3, () => k.ports(rows[i], { gap, big })));
/** The real sockets in rows no wider than width, facing the viewer. Nothing at all when they are unknown. recess: draws the dark well they sit in. */
const sockets = (k, list, { width = 120, gap = 5, big = 1, step = 12 * big, recess } = {}) => {
  const rows = rowsOf(list, width, gap, big); if (!rows.length) return;
  if (recess) { const w = Math.max(...rows.map(r => r.reduce((a, t) => a + (PORTS[t][0] + gap) * big, 0))) + 8 * big, h = rows.length * step + 4 * big; bar(k, 0, 0, 0, w + 5, h + 5, 1.6, 6, recess, { e: 0.6 }); bar(k, 0, 0, 0.9, w, h, 0.6, 4, hole, { e: 0 }); k.at(0, 0, 1.4, () => drawRows(k, rows, gap, big, step)); } else drawRows(k, rows, gap, big, step);
};
const behind = (k, x, y, z, fn) => k.at(x, y, z, fn, { ry: 180 });
const screw = (k, x, y, z, r = 2.6) => { spot(k, x, y, z, r, metal('Grey')); quad(k, x, y, z + 0.3, r * 1.2, r * 0.35, hole); quad(k, x, y, z + 0.4, r * 0.35, r * 1.2, hole); };
const label = (k, x, y, z, w, h, stripe = '#d9793a') => { bar(k, x, y, z, w, h, 0.4, 1.5, pale, { e: 0.1 }); quad(k, x, y + h * 0.3, z + 0.35, w * 0.86, h * 0.16, plastic(stripe)); quad(k, x - w * 0.15, y + h * 0.06, z + 0.35, w * 0.56, h * 0.05, dark); quad(k, x - w * 0.22, y - h * 0.07, z + 0.35, w * 0.42, h * 0.05, dark); slots(k, x, y - h * 0.28, z + 0.35, 16, w * 0.05, 0, w * 0.022, h * 0.2, dark); };

/** A strip of pairs of points: at(t) gives the two ends, coloured through the rainbow. */
const ribbon = (k, n, at, from = 0, to = 1) => { const s = k.n; for (let i = 0; i <= n; i++) for (const p of at(i / n)) k.point(p, [0, 0, 1], hue(from + (to - from) * i / n)); for (let i = 0; i < n; i++) { const q = s + i * 2; k.i.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } };
const halo = (k, r, w, z) => ribbon(k, 48, t => [r - w / 2, r + w / 2].map(q => [q * Math.cos(t * TAU), q * Math.sin(t * TAU), z]));
const band = (k, x, y, z, w, h, from = 0, to = 0.9) => ribbon(k, 24, t => [-0.5, 0.5].map(q => h > w ? [x + q * w, y + (t - 0.5) * h, z] : [x + (t - 0.5) * w, y + q * h, z]), from, to);
/** A square plate with a round opening; c cuts the corners. */
const hoop = (k, w, R, d, m, c = w * 0.06) => {
  const N = 64, at = u => { const a = u * TAU, C = Math.cos(a), S = Math.sin(a); return [C, S, Math.min(w / 2 / Math.max(Math.abs(C), Math.abs(S)), (w - c) / (Math.abs(C) + Math.abs(S)))]; };
  for (const s of [-1, 1]) k.grid(N, 1, m, (u, v) => { const [C, S, t] = at(u), r = v ? t : R; return { p: [C * r, S * r, s * d / 2], n: [0, 0, s] }; });
  k.grid(N, 1, m, (u, v) => { const [C, S] = at(u); return { p: [C * R, S * R, (v - 0.5) * d], n: [-C, -S, 0] }; });
  k.grid(N, 1, m, (u, v) => { const [C, S, t] = at(u); return { p: [C * t, S * t, (v - 0.5) * d], n: Math.abs(C) > Math.abs(S) ? [Math.sign(C), 0, 0] : [0, Math.sign(S), 0] }; });
};
const fan = (k, w, d, frame, wing, light) => {
  hoop(k, w, w * 0.475, d, frame); k.blades(w * 0.97, d, frame, light ? plastic('#b9bfca', 0.35) : wing);
  if (light) { halo(k, w * 0.45, w * 0.04, d / 2 - 0.5); halo(k, w * 0.13, w * 0.02, d * 0.4 + 0.4); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) spot(k, a * w * 0.435, b * w * 0.435, d / 2 + 0.3, w * 0.018, hole);
  rep(4, i => k.at(0, 0, 0, () => put(k, w * 0.3, 0, -d / 2, w * 0.37, w * 0.03, d * 0.12, frame), { rz: i * 90 + 25 }));
};
const lens = (k, x, y, z, r) => k.at(x, y, z, () => { k.ring(r, r * 0.14, metal('#8d9098')); k.disc(r * 0.95, 1.6, dark); k.at(0, 0, 1, () => { k.ring(r * 0.68, r * 0.07, metal('#6a6c73')); k.ball(r * 0.58, r * 0.58, r * 0.25, glass('#1a2740')); spot(k, -r * 0.2, r * 0.22, r * 0.27, r * 0.09, pale); }); });

// ---------------------------------------------------------------- keyboards and mice
const ones = n => Array(n).fill(1), BASE = [[...ones(13), 2], [1.5, ...ones(12), 1.5], [1.75, ...ones(11), 2.25], [2.25, ...ones(10), 2.75], [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25]], G = ones(4), N3 = [-0.25, 1, 1, 1];
const TKL = [[1, -1, ...G, -0.5, ...G, -0.5, ...G, ...N3], [...BASE[0], ...N3], [...BASE[1], ...N3], [...BASE[2], -3.25], [...BASE[3], -1.25, 1, -1], [...BASE[4], ...N3]], LAP = [ones(15), ...BASE.slice(0, 4), [1.25, 1, 1, 1.25, 5.5, 1, 1, 1, 1, 1]];
const ROWS = { 60: BASE, tkl: TKL, full: TKL.map((r, i) => [...r, -0.25, ...(i === 5 ? [2, 1, 1] : G)]), 75: [ones(16), [...BASE[0], 1], [...BASE[1], 1], [...BASE[2], 1], [2.25, ...ones(10), 1.75, 1, 1], [1.25, 1.25, 1.25, 6.25, ...ones(6)]], lap: LAP, lapnum: LAP.map(r => [...r, ...G]) };
const units = r => r.reduce((s, v) => s + Math.abs(v), 0);
/** Keys seen from above, centred. Negative widths are gaps; first = height of the top row, after = the space below it. */
const keys = (k, rows, ux, uy, m, { d = 8, s = 2, gap = 1, first = 1, after = 0, accent, light, mark = pale } = {}) => {
  const W = units(rows[0]); let y = (rows.length - 1 + first + after) / 2 * uy;
  rows.forEach((row, j) => {
    const h = j ? 1 : first; let x = -W / 2;
    for (const u of row) {
      const w = Math.abs(u), cx = (x + w / 2) * ux, cy = y - h * uy / 2, special = accent && (w === 2.25 && x > 0 || j === 0 && x === -W / 2);
      if (u > 0) { put(k, cx, cy, 0, w * ux - gap, h * uy - gap, d, special ? accent : m, s); if (w < 3) quad(k, cx - (w - 1) * ux * 0.3, cy + uy * h * 0.1, d + 0.15, ux * 0.18, uy * 0.18 * h, light ? hue((cx / ux / W + 0.5) * 0.9) : mark); }
      x += w;
    }
    y -= (h + (j ? 0 : after)) * uy;
  });
};
const marks = c => ['White', 'Silver', 'Beige', 'Yellow', 'Pink', 'Gold'].includes(c) ? grey : pale;
const aKeyboard = (k, color = 'Black', layout = 'full', light, knob) => {
  const all = ROWS[layout] || ROWS.full, cut = { full: 4, tkl: 3, 75: 1 }[ROWS[layout] ? layout : 'full'] || 0, rows = knob && cut ? [[...all[0].slice(0, -cut), -cut], ...all.slice(1)] : all, U = 19.05, after = rows.length === 6 && layout !== '75' ? 0.25 : 0, W = units(rows[0]) * U, H = (rows.length + after) * U, body = plastic(color);
  k.at(0, 17, 0, () => {
    box(k, 0, 0, 0, W + 13, 17, H + 13, 5, body); box(k, 0, -3, 0, W + 14.5, 4, H + 14.5, 2, shade(color));
    lay(k, 8.6, () => {
      if (light) band(k, 0, 0, 0.3, W + 2, H + 2); else quad(k, 0, 0, 0.3, W + 2, H + 2, dark);
      keys(k, rows, U, U, color === 'Black' ? plastic('#3a3c43', 0.6) : mix(body, plastic('White'), 0.25), { d: 9, after, accent: light ? null : plastic(color === 'Orange' ? 'Grey' : '#d9793a'), light, mark: marks(color) });
      if (knob && cut) k.at(W / 2 - cut * U / 2, H / 2 - U / 2, 0, () => { dot(k, 0, 0, 1, 10.5, 2, dark, 32); dot(k, 0, 0, 8, 8.6, 15, metal(color === 'Black' ? '#8d9098' : 'Silver'), 40); rep(20, i => k.at(0, 0, 0, () => put(k, 8.5, 0, 2, 0.8, 1, 12, steel), { rz: i * 18 })); quad(k, 0, 5.5, 15.8, 1.2, 4, dark); });
    });
    if (knob && !cut) k.at(W / 2 - 34, 7, -H / 2 - 4, () => { k.cyl(7, 26, metal(), { steps: 32 }); for (const y of [-8, -4, 0, 4, 8]) k.at(0, y, 0, () => k.cyl(7.3, 1, dark, { steps: 32, e: 0.2 })); }, { rz: 90 });
  }, { rx: 5 });
  k.both(() => box(k, W / 2 - 30, 8, -H / 2, 26, 16, 6, 2, dark));
};
/** Part of the outline of a loft section as points, for seams that lie on the skin. */
const skin = (s, from, to, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = (from + (to - from) * i / n) * Math.PI / 180, e = 2 / (s.p || 2), C = Math.cos(a), S = Math.sin(a); return [(s.x || 0) + s.w / 2 * Math.sign(C) * Math.abs(C) ** e, s.y + s.h / 2 * Math.sign(S) * Math.abs(S) ** e, s.z]; });
const wheel = (k, x, y, z, color, light) => k.at(x, y, z, () => { k.cyl(10, 7, dark, { steps: 32 }); if (light) for (const s of [-2, 2]) k.at(0, s, 0, () => k.cyl(10.4, 1.4, hue(0.5 + s * 0.04), { steps: 32, e: 0.2 })); else k.cyl(10.3, 2.5, shade(color, 0.6), { steps: 32, e: 0.3 }); }, { rz: 90 });
const MOUSE = [{ z: -62, w: 44, h: 11, y: 10, p: 3 }, { z: -55, w: 56, h: 19, y: 11.5, p: 3 }, { z: -25, w: 59, h: 30, y: 16, p: 2.8 }, { z: 8, w: 60, h: 37, y: 19.5, p: 2.6 }, { z: 38, w: 63, h: 30, y: 16, p: 2.6 }, { z: 55, w: 48, h: 17, y: 11, p: 2.6 }, { z: 61, w: 26, h: 8, y: 9, p: 2.4 }];
/** Splits a button count: left, right and wheel are 3, then side buttons, then buttons behind the wheel, or a thumb grid from 9 up. */
const buttonsOf = (n = 3) => n >= 9 ? { thumb: 0, top: 1, grid: Math.min(20, n) - 4 } : { thumb: clamp(n - 3, 0, 2), top: clamp(n - 5, 0, 3), grid: 0 };
const aMouse = (k, color = 'Black', light, buttons) => {
  const { thumb, top, grid } = buttonsOf(buttons), cols = Math.ceil(grid / 3);
  const line = seam(color); k.loft(MOUSE, plastic(color)); k.tube(MOUSE.slice(0, 4).map(s => [0, s.y + s.h / 2, s.z]), 0.8, line); k.tube(skin(MOUSE[3], 22, 158), 0.7, line);
  wheel(k, 0, 26, -36, color, light); rep(top, i => box(k, 0, [33.4, 36.4, 38.2][i], [-18, -7, 4][i], 6.5, 5, 8.5, 2.2, shade(color, 0.55)));
  rep(thumb, (_, c) => k.at(-29.4, 23, c * 23, () => k.ball(2.6, 3.4, 10.5, shade(color, 0.5)), { rz: -12 }));
  if (grid) k.at(-29.2, 17, 2, () => { box(k, 0, 0, 0, 3, 23, cols * 8.6 + 4, 1.4, line); rep(grid, i => box(k, -1.8, 7 - i % 3 * 7, (Math.floor(i / 3) - (cols - 1) / 2) * 8.6, 2.6, 5.8, 7.4, 1.2, shade(color, 0.55))); }, { rz: -7 });
  k.both(() => k.tube([[25, 4, -50], [30, 8, -20], [30.4, 10, 10], [30, 8, 35], [22, 5, 54]], 1.5, light ? hue(0.8) : line));
  if (light) k.at(0, 31, 43, () => lay(k, 0, () => k.disc(7, 4, hue(0.55))), { rx: 28 });
};

// ---------------------------------------------------------------- screens
/** A flat panel with enough points across to be bent. */
const sheet = (k, w, h, d, m) => { for (const s of [1, -1]) { k.grid(40, 1, m, (u, v) => ({ p: [(u - 0.5) * w, (v - 0.5) * h, s * d / 2], n: [0, 0, s] })); k.grid(40, 1, m, (u, v) => ({ p: [(u - 0.5) * w, s * h / 2, (v - 0.5) * d], n: [0, s, 0] })); k.grid(1, 1, m, (u, v) => ({ p: [s * w / 2, (u - 0.5) * h, (v - 0.5) * d], n: [s, 0, 0] })); } };
/** Wraps everything fn draws around an upright cylinder of radius R whose middle is in front of the viewer's side, keeping depth z in place at the centre. */
const wrap = (k, R, z, fn) => {
  const from = k.n; fn(); for (let i = from * 14; i < k.v.length; i += 14) { const v = k.v, a = v[i] / R, r = R + z - v[i + 2], S = Math.sin(a), C = Math.cos(a), [nx, nz] = [v[i + 3], v[i + 5]]; v[i] = r * S; v[i + 2] = z + R - r * C; v[i + 3] = nx * C - nz * S; v[i + 5] = nx * S + nz * C; for (const q of [0, 2]) { k.box[0][q] = Math.min(k.box[0][q], v[i + q]); k.box[1][q] = Math.max(k.box[1][q], v[i + q]); } }
};
/** The raised middle of a screen's back: slopes up from the edges to a flat top, depth behind the panel. */
const hump = (k, w, h, depth, m) => {
  const s = q => { const t = clamp((1 - Math.abs(q)) / 0.36, 0, 1); return t * t * (3 - 2 * t); }, f = (u, v) => depth * s(u) * s(v), e = 0.01;
  k.grid(60, 36, m, (a, b) => { const u = a * 2 - 1, v = b * 2 - 1, x = (f(u + e, v) - f(u - e, v)) / (e * w), y = (f(u, v + e) - f(u, v - e)) / (e * h), l = Math.hypot(x, y, 1); return { p: [u * w / 2, v * h / 2, -f(u, v)], n: [-x / l, -y / l, -1 / l] }; });
};
const panel = (k, w, h, d, m, { bent, rim = 6, chin = rim, r = 5 } = {}) => { if (bent) sheet(k, w, h, d, m); else k.plate(w, h, d, r, m); k.at(0, (chin - rim) / 2, d / 2 + Math.max(0.5, w / 900), () => k.screen(w - rim * 2, h - rim - chin)); };
const ofSize = (s, wide) => wide && s >= 49 ? [s * 24.46, s * 6.88] : wide ? [s * 23.35, s * 10.1] : [s * 22.14, s * 12.45];

// ---------------------------------------------------------------- PC parts
const BOARD = { atx: [244, 305], matx: [244, 244], itx: [170, 170] };
/** A motherboard seen from the front, rear sockets on the left. Returns where its parts are. */
const mainboard = (k, kind = 'atx', { light, slots: n = 0, m2 = 0, ports } = {}) => {
  if (!BOARD[kind]) kind = 'atx'; const [W, H] = BOARD[kind], L = -W / 2, T = H / 2, itx = kind === 'itx', sx = L + (itx ? 88 : 108), sy = T - 80, sink = metal('#8d9097', 0.45), slot = plastic('#101115', 0.4), dx = itx ? W / 2 - 30 : sx + 50, gpuY = T - (itx ? 160 : 178);
  bar(k, 0, 0, 1, W, H, 2, 3, pcb, { e: 0.3 }); for (const x of [L + 6, W / 2 - 6]) for (const y of [T - 6, 6 - T]) spot(k, x, y, 2.4, 3.6, gold);
  box(k, L + 15, sy, 19, 32, 138, 34, 4, plastic('#3a3c42')); put(k, L + 15, sy, 36, 5, 110, 0.8, sink);
  side(k, -1, L - 1, () => {
    k.at(17, sy, 0, () => sockets(k, ports, { width: 134, step: 10.5, gap: 4 }), { rz: 90 });
  });
  rep(6, i => { put(k, sx - 8, T - 9 - i * 4.2, 2, itx ? 72 : 92, 3, 26 - i, sink); put(k, L + 37 + i * 4.2, sy - 2, 2, 3, 88, 26 - i, sink); });
  bar(k, sx, sy, 4, 62, 68, 4, 4, steel); bar(k, sx, sy, 6.4, 46, 48, 2, 2, slot, { e: 0.3 }); bar(k, sx, sy, 7.4, 37, 39, 1.2, 1, gold, { e: 0.3 }); k.tube([[sx + 36, sy - 30, 5], [sx + 36, sy + 32, 5], [sx + 30, sy + 36, 6]], 1.3, steel);
  rep(n, i => { const x = dx + i * (n > 2 || itx ? 9.6 : 19.2); put(k, x, sy, 2, 7, 138, 8, i % 2 ? plastic('#6c7078') : slot); quad(k, x, sy, 10.2, 1.8, 126, hole); for (const s of [-1, 1]) put(k, x, sy + s * 69, 2, 7, 6, 15, pale); });
  crate(k, W / 2 - 6, sy - 12, 8, 10, 54, 13, slot); for (const x of [-8, -4]) slots(k, W / 2 + x, sy - 12, 14.8, 10, 0, 5, 2.6, 2.6, grey); put(k, L + 46, T - 4.5, 2, 20, 8, 12, slot);
  const pcie = (y, w, m) => { put(k, L + 46 + w / 2, y, 2, w, 8, 11, m); quad(k, L + 46 + w / 2, y, 13.2, w - 5, 2, hole); }, drivesAt = (itx ? [[L + 96, 20]] : kind === 'matx' ? [[L + 96, 20], [L + 96, -19], [W / 2 - 62, 14], [L + 96, -57]] : [[L + 96, 20], [L + 96, -19], [L + 96, -59], [W / 2 - 62, -18], [W / 2 - 62, -101]]).map(([x, y]) => [x, gpuY + y, x > 0 ? 60 : 100]);
  for (const [x, y, l] of drivesAt.slice(0, m2)) { crate(k, x, y, 7, l, 21, 9, sink); slots(k, x, y, 11.8, l / 20, 16, 0, 2, 15, dark); dot(k, x + l / 2 - 5, y, 11.5, 2.4, 1, dark, 16); }
  if (itx && m2 > 1) k.at(0, gpuY + 40, 0, () => bar(k, 0, 0, 1, 80, 22, 2, 1, chip), { ry: 180 });
  pcie(gpuY, 90, steel); if (!itx) pcie(gpuY - 38, 26, slot); if (kind === 'atx') { pcie(gpuY - 80, 90, slot); pcie(gpuY - 100, 26, slot); }
  if (!itx) { const y = -T + (kind === 'atx' ? 66 : 42); box(k, W / 2 - 42, y, 7, 56, 52, 10, 4, sink); k.at(W / 2 - 42, y, 12.4, () => slots(k, 0, 0, 0, 4, 10, 0, 3, 36, dark), { rz: -30 }); for (const q of [12, -14]) put(k, W / 2 - 6, y + q, 2, 12, 20, 12, slot); dot(k, W / 2 - (kind === 'matx' ? 16 : 45), gpuY + 18, 4, 10, 3.4, steel, 28); }
  rep(itx ? 5 : 9, (_, c) => put(k, c * (itx ? 26 : 23) + 8, -T + 6, 2, 14, 5, 8, slot)); for (const [x, y] of [[L + 70, sy - 46], [L + 80, sy - 46], [L + 90, sy - 46], [sx + 41, sy + 10], [sx + 41, sy], [sx + 41, sy - 10]]) dot(k, x, y, 6, 3.4, 9, steel, 14);
  if (light) band(k, W / 2 - 1.5, 0, 2.5, 2.5, H - 14); return { sx, sy, dx, n, gpuY, L, T };
};
/** A memory stick facing the viewer, standing on its contacts. */
const stick = (k, color = 'Black', light, laptop) => {
  const w = laptop ? 69.6 : 133, h = laptop ? 30 : 31, n = laptop ? 46 : 70, step = (w - 6) / n, cut = laptop ? -8 : 6, m = metal(color === 'Black' ? '#5a5d65' : color, 0.45), faces = fn => { for (const ry of [0, 180]) k.at(0, 0, 0, () => fn(!ry), { ry }); };
  bar(k, 0, h / 2, 0, w, h, 1.3, 0.6, laptop ? plastic('Green') : pcb, { e: 0.2 }); faces(front => { rep(n, (_, c) => { if (Math.abs(c * step - (front ? cut : -cut)) > 2.4) quad(k, c * step, 2.4, 0.75, step * 0.62, 3.8, gold); }); quad(k, front ? cut : -cut, 1.6, 0.8, 2.6, 3.4, hole); });
  if (laptop) return faces(front => {
    for (const x of [-24, -9, 9, 24]) put(k, x, 16.5, 0.6, 10, 13, 1.1, chip); put(k, 0, 25.5, 0.6, 5, 4, 1, chip); rep(9, (_, c) => put(k, c * 7, 7.5, 0.6, 2.4, 1.2, 0.7, gold)); if (front) label(k, 17, 17, 1.95, 26, 15);
  });
  faces(() => { k.at(0, 0, 2.2, () => k.shape([[-65, 8], [65, 8], [65, 30], [52, 37], [-52, 37], [-65, 30]], 2.8, m, { e: 0.7 })); for (const q of [-1, 1]) rep(3, i => k.at(q * (28 + i * 11), 21, 3.6, () => put(k, 0, 0, 0, 3.5, 20, 0.8, dark), { rz: q * -28 })); put(k, 0, 20, 3.5, 30, 10, 0.8, shade(color, 0.6)); });
  if (light) { box(k, 0, 38, 0, 122, 7, 5.5, 2, plastic('White', 0.3)); faces(() => band(k, 0, 38.8, 3, 119, 5)); lay(k, 41.7, () => band(k, 0, 0, 0, 119, 4.4)); }
};
/** A graphics card with its fans towards the viewer, resting on its long edge. */
const card = (k, color = 'Black', fans = 2, light, ports) => {
  const n = clamp(fans, 1, 3), s = 98, end = n === 1 ? 34 : 13, W = n * s + end * 2, H = 118, body = plastic(color), trim = color === 'Black' ? metal('#85888f') : dark, fin = metal('#b4b7bc');
  k.at(0, H / 2 + 8, 6, () => {
    rep(n, (_, c) => k.at(c * s, 0, 8, () => { hoop(k, s, 45.5, 22, body, 0.01); k.at(0, 0, -1, () => k.blades(92, 17, body, light ? plastic('#9aa0ab', 0.35) : blade)); if (light) halo(k, 47.2, 2.6, 11.5); else for (const from of [20, 200]) ring(k, 0, 0, 11.1, 46.8, 1, trim, { from, to: from + 50 }); }));
    k.both(() => { box(k, W / 2 - end / 2, 0, 8, end, H, 22, 3, body); for (const y of [-1, 1]) k.at(W / 2 - end / 2 - 1, y * 36, 19.1, () => put(k, 0, 0, 0, 4, 34, 1.2, trim), { rz: y * 14 }); }); for (const y of [-1, 1]) box(k, 0, y * (H / 2 - 5), 8, W, 10, 22, 2.5, body);
    for (let i = 1; i < n; i++) for (const rz of [0, 180]) k.at((i - n / 2) * s, 0, 19.5, () => k.at(0, 44, 0, () => k.shape([[-13, 8], [0, -14], [13, 8]], 1.6, trim, { e: 0.4 })), { rz });
    rep(Math.floor((W - 12) / 5), (_, c) => put(k, c * 5, 0, -23, 1.6, H - 8, 21, fin)); for (const y of [-30, 34]) k.at(0, y, -14, () => k.cyl(3.4, W - 6, metal('#c08a62'), { steps: 14 }), { rz: 90 });
    bar(k, 0, -2, -24, W - 3, H - 2, 1.8, 2, pcb, { e: 0.3 }); bar(k, 0, 0, -27, W, H, 2.4, 4, metal(color === 'Black' ? '#4a4c53' : color)); rep(6, (_, c) => k.at(-W * 0.22 + c * 13, 0, -28.6, () => quad(k, 0, 0, 0, 4, 62, trim, -1), { rz: 24 }));
    k.at(-W / 2 + 92 - (n === 1 ? 25 : 0), -H / 2 - 3.5, -24, () => { for (const ry of [0, 180]) k.at(0, 0, 0, () => { quad(k, 0, 0, 0.9, 85, 9, pcb); rep(28, (i, c) => { if (i !== (ry ? 22 : 5)) quad(k, c * 3, -0.5, 1.1, 1.9, 7, gold); }); }, { ry }); });
    box(k, W * 0.3, H / 2 + 1, -12, 34, 10, 10, 1, dark); lay(k, H / 2 + 6.4, () => slots(k, W * 0.3, 12, 0, 6, 5, 0, 3, 3, grey)); lay(k, H / 2 + 0.4, () => light ? band(k, -W * 0.15, -8, 0.2, W * 0.5, 6) : quad(k, -W * 0.15, -8, 0.2, W * 0.4, 4, trim));
    k.at(-W / 2 - 1.5, 2, -6, () => { box(k, 0, 0, 0, 1.6, H + 12, 42, 0.6, steel); side(k, -1, -0.9, () => { k.at(9, 0, 0, () => sockets(k, ports, { width: 112, gap: 6 }), { rz: 90 }); slots(k, -10, 4, 0.2, 9, 0, 11, 14, 5); }); });
  });
};
const tubes = (k, r, ...list) => list.forEach(p => k.tube(p, r, cloth('#26272b')));
const pump = (k, color, light) => { k.cyl(33, 34, plastic(color)); k.at(0, 17.4, 0, () => { k.cyl(29, 1.6, glass()); lay(k, 1.1, () => { if (light) { halo(k, 26.5, 4, 0); halo(k, 9, 2.4, 0); } else { k.ring(26, 0.9, steel); k.ring(8, 0.7, steel); } }); }); };
/** The body of a drive lying down, with its data and power contacts towards the viewer. */
const drive = (k, w, h, d, m) => lay(k, d / 2, () => { k.plate(w, h, d, 3, m, { e: 0.6 }); k.at(0, -h / 2 - 0.1, 0, () => { quad(k, w * 0.1, 0, 0.4, w * 0.5, d * 0.62, hole); quad(k, w * 0.02, 0, 0.7, w * 0.27, 1.2, gold); quad(k, w * 0.255, 0, 0.7, w * 0.13, 1.2, gold); }, { rx: 90 }); });
const TOWER = { full: [235, 515, 490, 'atx'], mid: [215, 465, 430, 'atx'], mini: [205, 400, 375, 'matx'], small: [180, 315, 340, 'itx'] };

export const views = {
  laptop: { yaw: -0.5, pitch: 0.38 }, tower: { yaw: 0.8, pitch: 0.2 }, office: { yaw: 0.6, pitch: 0.25 }, monitor: { yaw: -0.4, pitch: 0.12 }, tv: { yaw: -0.4, pitch: 0.1 }, aio: { yaw: -0.4, pitch: 0.25 }, tvbox: { pitch: 0.6 }, minipc: { pitch: 0.45 }, workserver: { yaw: -0.45, pitch: 0.4 },
  keyboard: { yaw: -0.35, pitch: 0.8 }, combo: { yaw: -0.3, pitch: 0.85 }, mouse: { yaw: 2.6, pitch: 0.6 }, mousepad: { yaw: -0.4, pitch: 0.75 }, gpu: { yaw: 0.5, pitch: 0.3 }, motherboard: { yaw: 0.45, pitch: 0.95 }, cpu: { pitch: 0.75 }, ram: { pitch: 0.3 }, psu: { yaw: -0.6, pitch: 0.6 },
  m2: { yaw: -0.4, pitch: 0.85 }, ssd25: { yaw: -0.45, pitch: 0.75 }, hdd: { pitch: 0.75 }, external: { pitch: 0.65 }, enclosure: { yaw: -0.6, pitch: 0.55 }, paste: { yaw: -0.4, pitch: 0.6 }, usbdrive: { yaw: 2.5, pitch: 0.55 }, memorycard: { yaw: -0.3, pitch: 0.95 }, cardreader: { pitch: 0.55 }, liquidcooler: { yaw: -0.4, pitch: 0.3 },
  laptopkeyboard: { yaw: -0.3, pitch: 0.95 }, laptopscreen: { yaw: -0.4, pitch: 0.2 }, laptopbattery: { yaw: -0.4, pitch: 0.75 },
};

export const shapes = {
  laptop(k, { size = 15.6, gaming, mac, ports, color = gaming ? 'Black' : 'Silver' } = {}) {
    const [sw, sh] = ofSize(size), W = sw + 14, D = sh + (gaming ? 48 : 34), H = gaming ? 21 : mac ? 13 : 15, body = !mac && color === 'Black' || gaming ? plastic(color, 0.45) : metal(color, 0.5), num = size >= 15.5 && !mac, list = (ports || []).filter(t => PORTS[t]), right = list.filter((t, i) => ['audio', 'sd'].includes(t) || i % 2), left = list.filter((t, i) => !(['audio', 'sd'].includes(t) || i % 2)), long = l => l.reduce((a, t) => a + PORTS[t][0] + 7, -7), rows = ROWS[num ? 'lapnum' : 'lap'], u = Math.min(19, (W - 24) / units(rows[0])), v = Math.min(18.5, D * 0.076), kw = units(rows[0]) * u, kh = v * 5.65, ky = D / 2 - 30 - kh / 2, lid = gaming ? 8 : 5.5;
    k.at(0, H / 2 + 3, 0, () => {
      k.block(W, H, D, 2.6, body); k.both(() => { for (const z of [25 - D / 2, D / 2 - 22]) box(k, W / 2 - 35, -H / 2 - 1, z, 40, 4, 10, 1.5, dark); });
      for (const [s, l] of [[1, right], [-1, left]]) if (l.length) side(k, s, s * W / 2, () => k.at(s * (D / 2 - 22 - long(l) / 2), 0, 0.2, () => k.ports(l, { gap: 7 })));
      lay(k, H / 2, () => {
        bar(k, 0, ky, 0.1, kw + 6, kh + 6, 0.8, 4, gaming || mac ? dark : shade(color, 0.3), { e: 0.2 }); if (gaming) band(k, 0, ky, 0.8, kw, kh);
        k.at(0, ky, 0.7, () => keys(k, rows, u, v, plastic(color === 'White' ? 'White' : '#25262b', 0.6), { d: 1.6, s: 0.4, gap: gaming ? 3 : 2.4, first: 0.65, light: gaming, mark: marks(color === 'White' ? color : '') }));
        const tw = mac ? W * 0.44 : Math.min(W * 0.33, 125), th = D / 2 + ky - kh / 2 - 14, tx = num ? -2 * u : 0; bar(k, tx, 6 - D / 2 + th / 2, 0.1, tw + 1.8, th + 1.8, 0.6, 4, shade(color, 0.6), { e: 0.1 }); bar(k, tx, 6 - D / 2 + th / 2, 0.4, tw, th, 0.8, 3.5, mix(body, plastic(color === 'White' ? 'Grey' : 'Black'), 0.15), { e: 0.2 }); if (!mac) slots(k, 0, D / 2 - 19, 0.5, 30, W / 36, 0, W / 60, 2.2);
      });
      if (gaming) { k.at(0, 0, -D / 2, () => k.both(() => { quad(k, W * 0.3, 0, -0.5, W * 0.27, 14, hole, -1); rep(12, (_, c) => put(k, W * 0.3 + c * 7.5, 0, -2, 2, 14, 2, shade(color, 0.5))); })); band(k, 0, -H * 0.2, D / 2 + 0.5, W * 0.8, 2.6); } else quad(k, 0, H / 2 - 6, D / 2 + 0.4, 44, 1.6, shade(color, 0.6));
    });
    k.at(0, H + 3, (gaming ? 24 : 5) - D / 2, () => {
      k.at(0, 1.5, 0, () => k.cyl(4.5, W * 0.72, dark, { steps: 20 }), { rz: 90 });
      k.at(0, sh / 2 + 12, 0, () => { k.plate(W, sh + 20, lid, 8, body); bar(k, 0, 0, lid / 2, W - 3, sh + 17, 0.8, 7, dark, { e: 0.2 }); k.at(0, 1, lid / 2 + 0.9, () => k.screen(sw, sh, { r: 3 })); if (mac) bar(k, 0, sh / 2 - 2.5, lid / 2 + 1.3, 30, 8, 0.6, 2.5, hole, { e: 0.1 }); if (gaming) k.both(() => k.at(W * 0.2, 0, -lid / 2 - 1, () => put(k, 0, 0, 0, 5, sh * 0.8, 1.4, shade(color, 0.6)), { rz: -20 })); else ring(k, 0, 0, -lid / 2, 13, 1, shade(color, 0.5)); });
    }, { rx: -18 });
  },
  tower(k, { color = 'Black', glass: open = true, fans = 3, light, size = 'mid', ports } = {}) {
    const [W, H, D, kind] = TOWER[size] || TOWER.mid, white = color === 'White', body = plastic(color), f = 120, n = clamp(fans, 0, Math.floor((H - 30) / f)), F = D / 2, trim = shade(color, 0.5), frame = plastic(white ? 'White' : '#25262b'), wing = plastic(white ? 'White' : '#50535b', 0.4), inner = plastic(white ? '#d6d6d4' : '#2c2d33');
    k.at(0, H / 2 + 14, 0, () => {
      for (const s of [-1, 1]) box(k, 0, s * (H / 2 - 4), 0, W, 8, D, 3, body); box(k, W / 2 - 3, 0, 0, 6, H, D, 2.5, body); box(k, 0, 0, 3 - F, W, H, 6, 2, body); k.both(() => { for (const z of [45 - F, F - 45]) crate(k, W / 2 - 25, -H / 2 - 7, z, 30, 14, 45, dark); });
      lay(k, H / 2 + 0.4, () => { bar(k, 0, 25, 0, W - 50, D - 110, 1, 6, dark, { e: 0.3 }); slots(k, 0, 25, 0.9, Math.floor((D - 120) / 9), 0, 9, W - 60, 4, trim); k.at(35 - W / 2, 20 - F, 0, () => { dot(k, 0, 0, 0, 7, 3, trim, 28); k.ring(7.6, 0.7, light ? hue(0.55) : steel); }); });
      if (n) { const rest = (H - n * f) / 2; k.at(0, 0, F - 13, () => { rep(n, (_, c) => k.at(0, -c * f, 0, () => fan(k, f, 25, frame, wing, light))); k.both(() => box(k, W / 4 + f / 4, 0, 0, (W - f) / 2, H, 27, 5, body)); for (const s of [-1, 1]) crate(k, 0, s * (H / 2 - rest / 2), 0, W - 8, rest, 26, body); }); }
      else { box(k, 0, 0, F - 10, W, H, 22, 6, body); bar(k, 0, 0, F + 1.4, W - 34, H - 40, 1, 10, trim, { e: 0.3 }); slots(k, 0, 0, F + 2.4, Math.floor((H - 60) / 12), 0, 12, W - 50, 5); }
      k.at(0, 0, -F, () => { quad(k, 0, 50 - H / 2, -0.6, 150, 78, steel, -1); quad(k, 45, 50 - H / 2, -1.2, 30, 22, hole, -1); slots(k, -20, 50 - H / 2, -1.2, 5, 0, 13, 70, 6, hole, -1); quad(k, W / 2 - 40, H / 2 - 95, -0.6, 40, 145, grey, -1); behind(k, W / 2 - 40, H / 2 - 95, -0.8, () => sockets(k, ports, { width: 38, gap: 3 })); if (size !== 'small') { slots(k, W / 2 - 75, H / 2 - 235, -0.6, 5, 0, 19, 90, 10, steel, -1); for (const r of [12, 24, 36, 48]) ring(k, 75 - W / 2, H / 2 - 90, -0.6, r, 2, hole); } });
      if (!open) { box(k, 3 - W / 2, 0, 0, 6, H, D, 2.5, body); side(k, -1, -W / 2, () => { bar(k, 0, 0, 0, D - 60, H - 50, 1.2, 8, mix(body, plastic('Grey'), 0.15), { e: 0.6 }); slots(k, D / 2 - 110, 0, 1.2, 10, 0, 14, 90, 5); }); return; }
      const base = size === 'small' ? 66 : 92, floor = -H / 2 + 8 + base, [bw] = BOARD[kind]; crate(k, 1.5, floor - base / 2, -4, W - 11, base, D - 46, inner); side(k, -1, 6.6 - W / 2, () => { slots(k, 90 - D / 2, floor - base / 2, 0.6, 4, 0, 11, 110, 4); if (light) band(k, -4, floor - 3, 0.6, D - 52, 3); });
      crate(k, W / 2 - 6.4, 0, 0, 1.4, H - 12, D - 30, inner); crate(k, 0, 0, 6.6 - F, W - 10, H - 12, 1.4, inner); k.at(2 - W / 2, 0, 0, () => { crate(k, 0, 0, 7 - F, 4, H, 14, body); for (const s of [-1, 1]) crate(k, 0, s * (H / 2 - 9), 0, 4, 18, D - 4, body); });
      k.at(W / 2 - 8, (H / 2 - 8 + floor) / 2 + 2, 12 + bw / 2 - F, () => {
        const b = mainboard(k, kind, { light, slots: kind === 'itx' ? 2 : 4, m2: 1 }), len = Math.min(size === 'small' ? 230 : 285, D - 75);
        k.at(b.L + len / 2 + 2, b.gpuY, 14, () => { box(k, 0, 1, 56, len, 40, 110, 5, plastic(white ? 'White' : '#3a3c43', 0.35)); crate(k, 0, 23, 56, len, 3, 112, metal('#8a8d94')); bar(k, 0, 2, 111.4, len * 0.82, 20, 1.2, 5, trim, { e: 0.3 }); if (light) band(k, 0, 2, 112.8, len * 0.72, 5, 0.45, 0.95); });
        k.at(b.sx, b.sy, 24, () => pump(k, white ? 'White' : '#303238', light), { rx: 90 }); tubes(k, 5, [[b.sx + 28, b.sy + 8, 26], [b.sx + 60, b.sy + 18, 62], [b.sx + 72, b.sy + 48, 70], [b.sx + 74, b.T + 8, 55]], [[b.sx + 28, b.sy - 8, 26], [b.sx + 74, b.sy, 66], [b.sx + 92, b.sy + 40, 74], [b.sx + 94, b.T + 8, 55]]);
        rep(b.n, i => { if (b.n === 2 || i % 2) k.at(b.dx + i * 9.6, b.sy, 8, () => { put(k, 0, 0, 0, 6, 132, 36, plastic(white ? 'White' : '#4a4c54')); if (light) band(k, 0, 0, 36.6, 5, 128); else quad(k, 0, 0, 36.6, 2, 110, steel); }); });
      }, { ry: -90 });
      if (size !== 'small') k.at(76 - W / 2, H / 2 - 90, 21 - F, () => fan(k, f, 25, frame, wing, light));
    });
  },
  office(k, { color = 'Black', ports } = {}) {
    const W = 165, H = 355, D = 300, F = D / 2, body = plastic(color), trim = shade(color, 0.45), flap = mix(body, plastic('Grey'), 0.2);
    k.at(0, H / 2 + 8, 0, () => {
      box(k, 0, 0, -8, W, H, D - 16, 3, color === 'Black' ? metal('#4a4c53', 0.6) : body); box(k, 0, 0, F - 10, W + 2, H + 2, 26, 8, body); k.both(() => { for (const z of [40 - F, F - 40]) box(k, W / 2 - 22, -H / 2 - 4, z, 22, 9, 22, 2, dark); });
      k.at(0, 0, F + 3.2, () => {
        for (const y of [42, 88]) bar(k, 0, H / 2 - y, 0, 146, 40, 2, 3, trim); quad(k, 0, H / 2 - 42, 1.4, 130, 1.6, hole); bar(k, 55, H / 2 - 54, 1.2, 14, 5, 1.6, 1.5, body); dot(k, 50, 40, 1, 11, 4, trim, 32); ring(k, 50, 40, 2.6, 11.5, 1, steel); quad(k, 50, 60, 0.6, 6, 2, led);
        slots(k, 0, -88, 0.5, 13, 0, 11, 136, 5);
      });
      for (const s of [-1, 1]) side(k, s, s * W / 2, () => { bar(k, -s * -8, 0, 0, D - 60, H - 40, 1.2, 6, flap); slots(k, s * 50, 60, 1.2, 9, 0, 9, 80, 4); });
      k.at(0, 0, -F - 0.6, () => { quad(k, 0, H / 2 - 48, 0, 148, 84, steel, -1); quad(k, 40, H / 2 - 48, -0.5, 28, 20, hole, -1); for (const r of [10, 20, 30]) ring(k, -30, H / 2 - 48, -0.5, r, 1.6, hole); quad(k, 50, 10, 0, 40, 140, grey, -1); behind(k, 50, 10, -0.2, () => sockets(k, ports, { width: 38, gap: 3 })); slots(k, 20, -115, 0, 4, 0, 18, 100, 10, steel, -1); });
    });
  },
  aio(k, { color = 'White', size = 24, ports } = {}) {
    const [w, h] = ofSize(size), body = plastic(color), chin = 46, W = w + 12, H = h + 12 + chin;
    k.at(0, H / 2 + 70, -40, () => { bar(k, 0, chin / 2, 6, W - 4, H - chin - 4, 1, 5, dark, { e: 0.1 }); panel(k, W, H, 12, body, { rim: 8, chin: chin + 4, r: 8 }); box(k, 0, -H * 0.1, -20, W * 0.8, H * 0.66, 32, 14, body); slots(k, 0, 14 - H / 2, 6.7, 40, W / 60, 0, W / 130, 5, shade(color, 0.7)); behind(k, -W * 0.23, -H * 0.24, -36.2, () => sockets(k, ports, { width: W * 0.26, big: 1.6, recess: shade(color, 0.3) })); });
    k.at(0, 92, -74, () => k.block(110, 170, 10, 4, metal()), { rx: -8 }); box(k, 0, 5, -50, 240, 8, 170, 4, metal()); k.at(-40, -2, 150, () => aKeyboard(k, color, 'tkl')); k.at(205, 0, 155, () => aMouse(k, color));
  },
  minipc(k, { color = 'Black', ports } = {}) {
    const front = rowsOf(ports, 66, 4, 1), W = 130, H = 46, body = plastic(color), trim = shade(color, 0.4);
    k.at(0, H / 2 + 4, 0, () => {
      lay(k, 0, () => k.plate(W, W, H, 18, body, { e: 4 })); lay(k, -H / 2 - 1.5, () => k.plate(W - 20, W - 20, 5, 14, dark)); lay(k, H / 2, () => { bar(k, 0, 0, 0, W - 14, W - 14, 1, 13, trim, { e: 0.4 }); for (const r of [44, 37, 30, 23, 16]) k.ring(r, 1, seam(color)); });
      k.at(0, 0, W / 2, () => { k.at(-12, 2, 0, () => drawRows(k, front.slice(0, 3), 4, 1, 11)); dot(k, 38, 2, 0, 8, 2.4, trim, 28); ring(k, 38, 2, 1.2, 6, 0.6, led); }); for (const s of [-1, 1]) side(k, s, s * W / 2, () => slots(k, 0, 0, 0.4, 14, 5.6, 0, 2.6, 22));
      slots(k, 0, 13, -W / 2 - 0.6, 12, 7, 0, 4, 5, hole, -1); if (front.length > 3) behind(k, 0, -4, -W / 2, () => drawRows(k, front.slice(3), 4, 1, 11));
    });
  },
  workserver(k) {
    const W = 434, H = 87, D = 640, F = D / 2, body = metal('#9b9ea4', 0.55), face = plastic('#2a2c33');
    k.at(0, H / 2, 0, () => {
      box(k, 0, 0, -10, W, H, D - 20, 2, body); box(k, 0, 0, F - 8, W, H, 18, 2, face); k.both(() => { box(k, W / 2 + 12, 0, F - 4, 26, H, 12, 3, face); dot(k, W / 2 + 12, 0, F + 4, 7, 6, steel); for (const y of [-30, 30]) spot(k, W / 2 + 15, y, F + 2.6, 3.4, hole); });
      k.at(0, 0, F + 1.4, () => {
        rep(4, (_, i) => rep(3, (_, j) => k.at(i * 102 - 8, j * 27, 0, () => { box(k, 0, 0, 1, 98, 24.5, 5, 1.5, plastic('#484b54')); slots(k, 6, 0, 4, 11, 6, 0, 3.4, 15); box(k, -40, 0, 4, 11, 18, 4, 1.5, plastic('#7c808a')); quad(k, 45, 6, 4.1, 3, 3, ok); quad(k, 45, -2, 4.1, 3, 3, led); })));
        spot(k, 207, 28, 0.6, 4, ok); spot(k, 207, 14, 0.6, 2.5, led);
      });
      lay(k, H / 2, () => { quad(k, 0, 180 - F, 0.6, W - 4, 2, dark); bar(k, 0, 60, 0.6, 90, 26, 2, 5, dark); slots(k, 0, 60 - F, 0.6, 24, 16, 0, 9, 30, dark); for (const x of [-1, 1]) for (const y of [150 - F, 210 - F, F - 40]) screw(k, x * (W / 2 - 14), y, 0.8, 4); label(k, -110, -20, 0.8, 110, 70, 'Blue'); });
      for (const s of [-1, 1]) side(k, s, s * W / 2, () => { box(k, s * 40, 0, 1, D - 120, 34, 4, 1.5, steel); slots(k, s * 40, 0, 3.6, 5, 100, 0, 30, 8, dark); });
      k.at(0, 0, -F - 0.8, () => { for (const x of [-170, -90]) { quad(k, x, 0, 0, 72, 76, steel, -1); quad(k, x, -18, -0.6, 28, 20, hole, -1); for (const r of [6, 12, 18]) ring(k, x, 16, -0.6, r, 1.2, hole); } slots(k, 80, 18, 0, 3, 0, 16, 190, 8, dark, -1); });
    });
  },
  nas(k, { color = 'Black', bays = 2, ports } = {}) {
    const n = clamp(bays, 1, 8), W = n * 33 + 42, H = 168, D = 225, F = D / 2, body = plastic(color), trim = shade(color, 0.3);
    k.at(0, H / 2 + 5, 0, () => {
      k.block(W, H, D, 6, body); k.both(() => { for (const z of [30 - F, F - 30]) box(k, W / 2 - 16, -H / 2 - 2, z, 16, 8, 16, 2, dark); });
      k.at(0, 0, F, () => {
        rep(n, (_, c) => k.at(c * 33 - 13, 6, 0, () => { quad(k, 0, 0, 0.3, 32.6, 138, hole); bar(k, 0, 0, 2, 30.5, 136, 5, 3, trim); slots(k, 0, -12, 4.9, 11, 0, 8, 19, 3.6); bar(k, 0, 54, 4.6, 19, 17, 3, 3, shade(color, 0.6)); quad(k, 0, 40, 4.9, 8, 1.8, ok); }));
        k.at(W / 2 - 14, 0, 0, () => { for (const [y, m] of [[62, ok], [50, led], [38, led]]) spot(k, 0, y, 0.4, 2, m); dot(k, 0, -46, 0, 7.5, 3, trim, 28); ring(k, 0, -46, 1.6, 7, 0.7, led); });
      });
      for (const s of [-1, 1]) side(k, s, s * W / 2, () => slots(k, 0, 0, 0.4, 9, 0, 11, 120, 4, mix(body, hole, 0.8))); k.at(0, 12, 3 - F, () => fan(k, Math.min(92, W - 10), 10, dark, grey), { ry: 180 }); behind(k, 0, -60, -F, () => sockets(k, ports, { width: W - 22 }));
    });
  },
  monitor(k, { color = 'Black', curved, curve, wide, portable, ports, foot = 'plate', shell, base, halo: lit, size = portable ? 15.6 : 27 } = {}) {
    const [w, h] = ofSize(size, wide), body = plastic(color), trim = shade(color, 0.3);
    if (portable) {
      k.at(0, 2, 20, () => k.at(0, h / 2 + 12, 0, () => { panel(k, w + 12, h + 22, 8, color === 'Black' ? metal('#55585f') : body, { rim: 6, chin: 15 }); side(k, 1, w / 2 + 6, () => k.at(0, -h * 0.2, 0, () => sockets(k, ports, { gap: 6 }), { rz: 90 })); }), { rx: -18 });
      k.at(0, 0, -78, () => k.at(0, h * 0.33, 0, () => k.block(w * 0.8, h * 0.66, 3, 1.4, trim)), { rx: 14 }); box(k, 0, 2, -28, w * 0.8, 4, 105, 2, trim); return;
    }
    const W = w + 12, H = h + 22, R = curve || (curved ? 1500 : 0), up = H / 2 + 95, bw = Math.min(290, w * 0.45), hw = W * 0.88, hh = H * 0.84, deep = 34, back = shell ? plastic(shell, 0.35) : plastic(color === 'Black' ? '#2f3035' : color, 0.6), stand = base ? metal(base, 0.4) : body;
    const head = () => k.at(0, up, 20, () => {
      panel(k, W, H, 12, body, { bent: R, rim: 5, chin: 17 }); k.at(0, 0, -5.5, () => hump(k, hw, hh, deep, back)); spot(k, W / 2 - 26, 8 - H / 2, 7, 2, led); const z = -5.5 - deep;
      for (const s of [-1, 1]) slots(k, s * hw * 0.2, hh * 0.24, z - 0.5, 10, hw * 0.022, 0, hw * 0.009, hh * 0.07, hole, -1);
      const room = hw * 0.32 - 44, big = 1.6; if (lit) behind(k, 0, 0, z - 1, () => { halo(k, 78, 5, 0); ring(k, 0, 0, 0, 66, 2, trim); }); behind(k, -44 - room / 2, -hh * 0.17, z - 0.4, () => sockets(k, ports, { width: room, big, recess: trim }));
    }); if (R) wrap(k, R, 20, head); else head();
    k.at(0, up, -26, () => { box(k, 0, 0, 3, 84, 84, 14, 6, trim); k.at(0, 0, -8, () => k.cyl(19, 46, shade(color, 0.6), { steps: 32 }), { rz: 90 }); }); box(k, 0, (up + 30) / 2, -44, 50, up + 30, 16, 7, trim); behind(k, 0, up * 0.36, -52.4, () => { ring(k, 0, 0, 0, 14, 2, body); spot(k, 0, 0, 0.3, 13, hole); }); if (foot === 'v') {
      const reach = Math.min(310, w * 0.27), deepV = 175; k.both(() => k.at(reach / 2, 8, -44 + deepV / 2, () => k.block(Math.hypot(reach, deepV), 13, 30, 6, stand), { ry: -Math.atan2(deepV, reach) * 180 / Math.PI })); box(k, 0, 9, -62, 62, 17, 70, 8, stand);
    } else k.at(0, 0, -12, () => lay(k, 6, () => k.plate(bw, 205, 12, 16, stand, { e: 3 })));
  },
  tv(k, { size = 55, ports } = {}) {
    const [w, h] = ofSize(size), W = w + 14, H = h + 24, m = metal('#4a4c53', 0.5), hw = W * 0.86, hh = H * 0.78, z = -51;
    k.at(0, H / 2 + 70, 0, () => { panel(k, W, H, 22, plastic(), { rim: 6, chin: 17, r: 6 }); bar(k, 0, 8 - H / 2, 11.6, W - 4, 10, 2.4, 3, metal('Grey')); spot(k, 0, 8 - H / 2, 14, 3, glow('#c8402f')); k.at(0, -H * 0.08, 0, () => { k.at(0, 0, -10.5, () => hump(k, hw, hh, 40, plastic('#2f3035', 0.6))); for (const x of [-150, 150]) for (const y of [-100, 100]) ring(k, x, y, z, 7, 2, steel); slots(k, 0, -hh * 0.27, z - 0.6, 14, 26, 0, 14, 24, hole, -1); behind(k, -hw * 0.22, -hh * 0.05, z - 0.8, () => sockets(k, ports, { width: hw * 0.22, big: 3, recess: grey })); }); });
    k.both(() => k.at(W * 0.36, 0, 0, () => { for (const s of [1, -1]) { k.tube([[0, 84, s * 2], [6, 45, s * 45], [14, 7, s * 130]], 7, m); box(k, 14, 3, s * 130, 24, 6, 34, 3, dark); } }));
  },
  tvbox(k, { ports } = {}) {
    k.at(-38, 0, 0, () => { lay(k, 14, () => { k.plate(102, 102, 23, 20, plastic('Black', 0.3), { e: 4 }); bar(k, 0, 0, 11.6, 74, 74, 0.8, 14, plastic('#45474e', 0.75), { e: 0.2 }); ring(k, 0, 0, 12, 15, 1, led); }); lay(k, 1.5, () => k.plate(84, 84, 3, 14, dark)); quad(k, 0, 13, 51.4, 12, 3, led); behind(k, 0, 14, -51, () => sockets(k, ports, { width: 76, step: 9, gap: 4 })); });
    k.at(48, 0, 8, () => lay(k, 9, () => { k.plate(40, 148, 16, 12, plastic('Black', 0.35), { e: 5 }); k.at(0, 0, 8, () => { for (const [x, c] of [[-10, 'Red'], [10, 'Grey']]) dot(k, x, 62, 0, 4.5, 2.6, plastic(c)); dot(k, 0, 35, 0, 15, 2.4, grey, 36); dot(k, 0, 35, 0.8, 6.5, 2.6, pale, 28); for (const y of [8, -6]) for (const x of [-10, 10]) dot(k, x, y, 0, 4.8, 2.6, grey); for (const [x, c] of [[-10, 'Red'], [10, 'Blue']]) { bar(k, x, -27, 0, 9.5, 22, 2.8, 4.7, grey); bar(k, x, -50, 0, 14, 7, 2.6, 3, plastic(c)); } }); }), { ry: -10 });
  },
  keyboard(k, { color = 'Black', layout = 'full', light, wheel: knob } = {}) { aKeyboard(k, color, String(layout), light, knob); },
  mouse(k, { color = 'Black', light, vertical, trackball, buttons } = {}) {
    const body = plastic(color), trim = shade(color, 0.5), line = seam(color), { thumb, top, grid } = buttonsOf(buttons);
    if (vertical) return k.at(0, 0, 0, () => {
      const S = [{ z: -60, w: 26, h: 40, y: 34, p: 2.6 }, { z: -50, w: 38, h: 60, y: 35, p: 2.8 }, { z: -15, w: 46, h: 76, y: 37, p: 2.7 }, { z: 20, w: 52, h: 76, y: 35, p: 2.5 }, { z: 48, w: 44, h: 54, y: 28, p: 2.3 }, { z: 60, w: 22, h: 28, y: 22 }], at = a => S.slice(0, 3).map(s => skin(s, a, a, 1)[0]);
      k.loft([{ z: -58, w: 50, h: 9, y: 6, x: 2, p: 3 }, { z: -45, w: 70, h: 11, y: 6.5, p: 3 }, { z: 20, w: 82, h: 12, y: 7, p: 3 }, { z: 52, w: 60, h: 10, y: 6, p: 3 }, { z: 60, w: 30, h: 7, y: 5 }], trim);
      k.at(-18, 6, 0, () => { k.loft(S, body); k.tube(at(12), 0.8, line); k.tube(skin(S[2], -48, 62), 0.8, line); k.at(21, 46, -36, () => { k.cyl(10, 7.5, seam('Black'), { steps: 32 }); k.cyl(10.4, 3, light ? hue(0.5) : shade(color, 0.9), { steps: 32, e: 0.3 }); }); rep(grid ? Math.min(6, grid) : thumb, (i, c) => k.at(-23.4, grid ? 52 - i % 2 * 11 : 46, grid ? (Math.floor(i / 2) - 1) * 18 - 4 : c * 24 - 4, () => k.ball(3, 4, grid ? 7.5 : 10, trim))); rep(top, i => k.at(6, 75, 2 + i * 13, () => k.ball(4, 2, 5, trim))); }, { rz: -24 });
    }, { ry: 92 });
    if (trackball) {
      const S = [{ z: -66, w: 58, h: 12, y: 9, x: 8, p: 3 }, { z: -55, w: 78, h: 24, y: 13, x: 4, p: 2.8 }, { z: -15, w: 92, h: 40, y: 20.5, p: 2.5 }, { z: 25, w: 88, h: 46, y: 23.5, x: 4, p: 2.4 }, { z: 55, w: 72, h: 28, y: 15, x: 8, p: 2.4 }, { z: 68, w: 34, h: 10, y: 8, x: 8 }];
      k.loft(S, body); k.tube(S.slice(0, 3).map(s => skin(s, 72, 72, 1)[0]), 0.8, line); k.tube(skin(S[2], 20, 112), 0.8, line); k.at(-31, 30, -8, () => { k.at(0, 0, 0, () => k.ring(18.5, 2, line), { rx: -90 }); k.ball(17, 17, 17, plastic(color === 'Blue' ? 'Red' : '#3566b8', 0.12)); }, { rz: 32 }); wheel(k, 13, 29, -42, color, light); rep(Math.min(2, thumb + top), i => k.at(-8 - i * 9, 34 - i * 3, -38, () => k.ball(3, 2.4, 9, trim))); return;
    }
    aMouse(k, color, light, buttons);
  },
  combo(k, { color = 'Black' } = {}) { k.at(-50, 0, 0, () => aKeyboard(k, color)); k.at(232, 0, 8, () => aMouse(k, color)); },
  mousepad(k, { color = 'Black', w = 450, d = 400 } = {}) { // the near right corner rolls up to show the rubber below
    const m = cloth(color), rub = plastic('#1c1d20', 0.9), hem = cloth(color === 'Black' ? '#85888f' : '#2b2c31'), r = 14, R = Math.min(w, d) * 0.09, from = (w + d) / 2 - R * 2.9, C = Math.SQRT1_2;
    const roll = (x, z, up) => { const s = (x + z - from) * C; if (s <= 0) return { p: [x, up, z], n: [0, 1, 0] }; const a = s / R, q = R - up, go = (q * Math.sin(a) - s) * C; return { p: [x + go, R - q * Math.cos(a), z + go], n: [-Math.sin(a) * C, Math.cos(a), -Math.sin(a) * C] }; };
    const edge = (u, v) => { const z = (v - 0.5) * d, o = Math.max(0, Math.abs(z) - d / 2 + r); return [(u * 2 - 1) * (w / 2 - r + Math.sqrt(Math.max(0, r * r - o * o))), z]; };
    k.grid(90, 80, m, (u, v) => roll(...edge(u, v), 4)); k.grid(90, 80, rub, (u, v) => { const q = roll(...edge(u, v), 0.5); return { p: q.p, n: q.n.map(x => -x) }; });
    const path = [], full = []; for (const [a, b, q] of [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]]) for (let i = 0; i <= 6; i++) { const t = (q + i * 15) * Math.PI / 180; path.push([a * (w / 2 - r) + r * Math.cos(t), b * (d / 2 - r) + r * Math.sin(t)]); }
    path.forEach((p, i) => { const q = path[(i + 1) % path.length], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 14)); for (let s = 0; s < n; s++) full.push([p[0] + (q[0] - p[0]) * s / n, p[1] + (q[1] - p[1]) * s / n]); }); k.tube([...full, full[0]].map(([x, z]) => roll(x, z, 2.2).p), 2.3, hem, { straight: true });
    for (const [o, t] of [[0.2, 0.05], [0.28, 0.018], [0.33, 0.01]]) k.grid(60, 1, mix(m, hem, 0.45), (u, v) => roll((u - 0.5) * (w - 24), d * (0.16 * Math.sin(u * 5 + 0.4) - o * 0.9 + (v - 0.5) * t * 2), 4.6));
  },
  gpu(k, { color = 'Black', fans = 2, light, ports } = {}) { card(k, color, fans, light, ports); },
  motherboard(k, { board = 'atx', slots: n, m2, ports } = {}) { lay(k, 3, () => mainboard(k, board, { slots: n, m2, ports })); },
  cpu(k, { amd } = {}) {
    const cap = metal('#c4c6ca', 0.35), w = amd ? 40 : 37.5, h = amd ? 40 : 45, z = amd ? 3.4 : 3.9, dots = (x, y, rz) => k.at(0, 0, 0, () => { for (const q of [-1, 1]) rep(3, i => put(k, q * x + (i - 1) * 1.4, y - (i % 2) * 1.2, 0.7, 0.8, 1.1, 0.6, gold)); }, { rz });
    lay(k, 1, () => {
      k.plate(w, h, 1.4, 0.8, plastic('#2f6b46', 0.4), { e: 0.2 });
      if (amd) { bar(k, 0, 0, 1.9, 35, 22, 2.6, 2.2, cap, { e: 0.5 }); bar(k, 0, 0, 1.9, 22, 35, 2.6, 2.2, cap, { e: 0.5 }); for (const a of [-1, 1]) for (const b of [-1, 1]) bar(k, a * 14.5, b * 14.5, 1.6, 6.4, 6.4, 2, 1.6, cap, { e: 0.4 }); for (const r of [0, 90, 180, 270]) dots(0, 18.6, r); } else { bar(k, 0, 0, 1.5, 33, 39, 1.7, 1.5, cap, { e: 0.3 }); bar(k, 0, 0, 2.7, 29, 31, 2, 1.5, cap, { e: 0.5 }); for (const r of [0, 180]) dots(9, 21.4, r); }
      for (const [y, l, t] of [[5, 17, 1.5], [1.6, 13, 0.9], [-0.6, 15, 0.9]]) quad(k, 0, y, z, l, t, grey); quad(k, -5, -6, z, 4.2, 4.2, grey); k.fan([[0.8, 0.8], [2.8, 0.8], [0.8, 2.8]].map(([x, y]) => [x - w / 2, y - h / 2, 0.95]), [0, 0, 1], gold); rep(28, (_, a) => rep(32, (_, b) => { if (Math.abs(a) > 5 || Math.abs(b) > 6) quad(k, a * w * 0.034, b * h * 0.0295, -0.9, 0.8, 0.8, gold, -1); }));
    });
  },
  ram(k, { color = 'Black', sticks = 1, light, laptop } = {}) { rep(clamp(sticks, 1, 4), (_, c) => k.at(-c * 8, 0, c * (laptop ? 18 : 26), () => stick(k, color, light, laptop))); },
  psu(k, { color = 'Black' } = {}) {
    const W = 150, H = 86, D = 150, body = plastic(color, 0.65), trim = shade(color, 0.4);
    k.at(0, H / 2, 0, () => {
      box(k, 0, -6, 0, W, H - 12, D, 1.5, body);
      lay(k, H / 2 - 6, () => { hoop(k, W, 67, 12, body, 3); quad(k, 0, 0, 0.4, W - 4, W - 4, hole); k.at(0, 0, 2.5, () => k.blades(140, 5, dark, blade)); for (const r of [16, 28, 40, 52, 64]) ring(k, 0, 0, 6.2, r, 1, steel); for (const rz of [45, 135]) k.at(0, 0, 5.4, () => put(k, 0, 0, 0, 134, 2, 1.4, steel), { rz }); dot(k, 0, 0, 6.8, 15, 1.6, trim, 36); for (const x of [-67, 67]) for (const y of [-67, 67]) screw(k, x, y, 6.5, 3); });
      k.at(0, 0, D / 2, () => {
        rep(9, (_, y) => rep(17, (_, x) => { const X = x * 8 + (y % 2 ? 4 : 0), Y = y * 7.6 - 2; if (X < 22 || Y > 24 && X < 68) spot(k, X, Y, 0.4, 3.3, hole, 6); })); bar(k, 48, -8, 0.6, 40, 50, 1.6, 3, dark); bar(k, 48, -17, 1.4, 29, 22, 1.8, 4, plastic('#3a3c43')); quad(k, 48, -17, 2.5, 23, 16, hole); for (const [x, y] of [[-6, -2], [6, -2], [0, 2]]) put(k, 48 + x, y - 17, 2.4, 2, 5, 2, steel);
        box(k, 48, 6, 2, 20, 12, 4, 1.5, plastic('#3a3c43')); quad(k, 43, 6, 4.3, 1.4, 6, pale); ring(k, 53, 6, 4.2, 2.4, 0.5, pale);
      });
      side(k, 1, W / 2, () => { bar(k, 0, -4, 0.2, 120, 50, 0.8, 3, trim, { e: 0.2 }); label(k, 0, -4, 0.7, 106, 40); }); side(k, -1, -W / 2, () => bar(k, 0, -4, 0.2, 120, 50, 0.8, 3, trim, { e: 0.2 }));
      k.at(0, 0, -D / 2, () => { bar(k, 0, -4, 0.3, 138, 60, 1, 3, trim); for (const r of [13, 16]) ring(k, 40, -8, 1, r, 1.4, dark); spot(k, 40, -8, 1.2, 12, hole); slots(k, -30, -4, 1.2, 5, 0, 9, 60, 4); }, { ry: 180 });
    });
  },
  m2(k, { sink } = {}) {
    const h = 80, m = metal('#6a6d75', 0.5); lay(k, 1, () => k.at(0, 0, 0, () => {
      bar(k, 0, 0, 0, 22, h, 0.8, 0.6, plastic('#1c3a30', 0.4), { e: 0.1 }); rep(38, (_, c) => { if (Math.abs(c * 0.54 - 5.6) > 0.9) quad(k, c * 0.54, 2 - h / 2, 0.55, 0.36, 3.6, gold); }); quad(k, 5.6, 1.7 - h / 2, 0.6, 1.3, 3.6, hole); spot(k, 0, h / 2 - 3.4, 0.5, 3.2, gold); spot(k, 0, h / 2 - 3.2, 0.7, 1.9, hole);
      if (sink) { bar(k, 0, 0, 2.2, 23, 68, 3.4, 1.2, m); rep(7, (_, c) => box(k, c * 3.1, 0, 6.4, 1.6, 65, 6, 0.5, m)); for (const y of [-19, 19]) box(k, 0, y, 6.2, 22.6, 5, 7.4, 1, dark); return; }
      for (const y of [18, -3]) bar(k, 0, y, 1.1, 17, 18, 1.4, 0.4, chip, { e: 0.15 }); bar(k, -2, -22, 1.1, 12, 12, 1.4, 0.3, plastic('#3a3d45', 0.25), { e: 0.15 }); rep(8, (_, c) => { put(k, 8, c * 1.8 - 22, 0.4, 1.6, 0.9, 0.7, gold); put(k, c * 2.2, -32, 0.4, 0.9, 1.6, 0.6, pale); }); label(k, 0, 7.5, 1.95, 19, 37);
    }, { rz: -90 }));
  },
  ssd25(k) { drive(k, 70, 100, 7, metal('#5a5d65', 0.45)); lay(k, 7, () => { bar(k, 0, 2, 0, 60, 86, 0.4, 2, plastic('#1b1c20', 0.6), { e: 0.1 }); k.fan([[-30, 44, 0.6], [-30, 8, 0.6], [30, 32, 0.6], [30, 44, 0.6]], [0, 0, 1], plastic('#d9793a')); for (const [x, y, w, h] of [[-10, -8, 32, 4.5], [-15, -16, 22, 2.4], [-13, -22, 26, 2.4]]) quad(k, x, y, 0.6, w, h, pale); for (const x of [-32.4, 32.4]) for (const y of [-47, 47]) screw(k, x, y, 0.3, 1.6); }); },
  hdd(k, { small } = {}) {
    const [w, h, d] = small ? [70, 100, 9.5] : [101.6, 147, 26], q = w / 101.6, e = d * 0.07, z = e * 2, top = metal('#c4c6ca', 0.45), rim = metal('#94979d'); drive(k, w, h, d * 0.86, small ? metal('#6b6e75') : plastic('#2a2b30', 0.6));
    lay(k, d * 0.86, () => {
      bar(k, 0, 2 * q, e, w - 3, h - 8 * q, z, 5 * q, top, { e: 0.6 }); dot(k, 0, 22 * q, z, 45 * q, 1.6, top, 64); dot(k, 0, 22 * q, z + 0.6, 12 * q, 1.8, rim, 40); ring(k, 0, 22 * q, z + 0.8, 45 * q, 0.6, rim); ring(k, 0, 22 * q, z + 0.8, 30 * q, 0.4, rim); label(k, -8 * q, -43 * q, z + 1, 70 * q, 38 * q, 'Green'); dot(k, 38 * q, -44 * q, z + 0.2, 8 * q, 1.4, rim, 30);
      for (const x of [-1, 1]) for (const y of [-1, 0.75, 1]) screw(k, x * (w / 2 - 6 * q), y * (h / 2 - 8 * q) + 2 * q, z + 0.4, 3.2 * q);
    });
    for (const s of [-1, 1]) side(k, s, s * w / 2, () => { for (const x of [-h * 0.3, h * 0.3]) spot(k, x, d * 0.36, 0.4, 1.8, hole); });
  },
  external(k, { color = 'Black', ssd, ports } = {}) {
    const body = plastic(color, 0.45), trim = shade(color, 0.45);
    if (ssd) { lay(k, 6, () => { k.plate(58, 100, 11, 13, body, { e: 4 }); bar(k, 0, 0, 5.3, 45, 87, 0.9, 8, mix(body, plastic('Grey'), 0.3), { e: 0.4 }); rep(7, (_, c) => bar(k, 0, c * 5 - 14, 5.8, 34, 1.8, 0.8, 0.9, trim, { e: 0.2 })); ring(k, 14, 34, 5.6, 5, 1.3, trim); spot(k, 14, 34, 6, 4.2, hole); }); k.at(0, 6, 50, () => sockets(k, ports)); return; }
    lay(k, 8, () => { k.plate(80, 115, 15, 8, body, { e: 3 }); k.at(0, 0, 7.4, () => { rep(11, i => bar(k, 0, 49 - i * 6, 0, 70, 2.6, 1.6, 1.2, trim, { e: 0.4 })); quad(k, -16, -36, 0.5, 34, 3, mix(trim, pale, 0.6)); quad(k, -23, -42, 0.5, 20, 1.8, mix(trim, pale, 0.4)); spot(k, 30, -46, 0.6, 1.8, led); }); });
    k.at(0, 8, 57.5, () => sockets(k, ports)); side(k, 1, 40, () => quad(k, 0, 8, 0.3, 90, 1, trim));
  },
  enclosure(k, { ports } = {}) {
    const body = plastic('#3a3c43', 0.45); k.at(0, 8.5, -20, () => { for (const s of [-1, 1]) box(k, 0, s * 6.9, 0, 82, 3.2, 128, 1.5, body); k.both(() => box(k, 40, 0, 0, 5, 17, 128, 2.4, body)); box(k, 0, 0, -62, 82, 17, 5, 2, body); lay(k, 8.6, () => { slots(k, 0, 18, 0.2, 11, 0, 6, 60, 2, grey); quad(k, 0, -50, 0.2, 14, 1.6, led); k.fan([[-7, -38, 0.3], [7, -38, 0.3], [0, -30, 0.3]], [0, 0, 1], grey); }); side(k, 1, 42.5, () => quad(k, 0, 0, 0.3, 100, 1.4, grey)); behind(k, 0, 0, -64.5, () => sockets(k, ports)); });
    k.at(0, 4.2, 46, () => { drive(k, 70, 100, 7, metal('#a8abb1')); lay(k, 7, () => label(k, 0, -18, 0.2, 58, 52)); });
  },
  casefan(k, { color = 'Black', light, count = 1 } = {}) { rep(clamp(count, 1, 6), (_, c) => k.at(c * 128, 60, 0, () => fan(k, 120, 25, plastic(color), color === 'Black' ? blade : mix(plastic(color), plastic('White'), 0.2), light))); },
  aircooler(k, { color = 'Black' } = {}) {
    const cu = metal('#c98d62', 0.3), fin = metal(color === 'White' ? 'White' : '#a9acb2', 0.4), body = plastic(color); box(k, 0, 5, 0, 42, 10, 42, 2, cu); box(k, 0, 13, 0, 48, 9, 44, 2, steel); for (const s of [-1, 1]) box(k, 0, 12, s * 32, 92, 4, 11, 1.5, steel);
    for (const z of [-15, -5, 5, 15]) k.both(() => { k.tube([[10, 11, z], [34, 14, z * 1.05], [47, 28, z * 1.15], [49, 48, z * 1.2], [49, 152, z * 1.2]], 3.1, cu); k.at(49, 157, z * 1.2, () => k.cyl(3.2, 5, cu, { steps: 16 })); }); rep(38, i => lay(k, 41 + i * 2.95, () => put(k, 0, 0, 0, 124, 50, 0.7, fin)));
    box(k, 0, 154, 0, 126, 5, 52, 2, body); lay(k, 156.8, () => { for (const y of [-12, 12]) quad(k, 0, y, 0, 80, 1.4, shade(color, 0.7)); }); k.at(0, 95, 39, () => fan(k, 120, 25, body, color === 'Black' ? blade : plastic('White'))); k.both(() => k.tube([[61, 140, 50], [64, 130, 24], [63, 95, 2], [64, 60, 24], [61, 50, 50]], 1, steel));
  },
  liquidcooler(k, { color = 'Black', fans = 2, light } = {}) {
    const n = clamp(fans, 1, 3), W = n * 120 + 34, body = plastic(color), fin = metal('#5e6169'), px = -W * 0.1, e = W / 2 - 9;
    k.at(0, 62, -70, () => { k.both(() => box(k, W / 2 - 9, 0, 0, 18, 120, 27, 4, body)); for (const y of [-58, 58]) box(k, 0, y, 0, W, 5, 27, 1.5, body); rep(13, (_, c) => put(k, 0, c * 8.7, -12, W - 34, 2, 23, fin)); slots(k, 0, 0, -10, Math.floor((W - 34) / 4), 4, 0, 2.6, 112, fin, -1); quad(k, 0, 0, -2, W - 34, 112, dark); rep(n, (_, c) => k.at(c * 120, 0, 26.5, () => fan(k, 120, 25, body, color === 'Black' ? blade : plastic('White'), light))); });
    k.at(px, 17, 70, () => { pump(k, color, light); box(k, 0, -14, 0, 92, 4, 20, 2, steel); box(k, 0, -14, 0, 20, 4, 92, 2, steel); for (const z of [-9, 9]) k.at(34, -1, z, () => k.cyl(6.5, 14, dark, { steps: 20 }), { rz: 90 }); }); for (const y of [40, 84]) k.at(e + 12, y, -70, () => k.cyl(7, 10, dark, { steps: 20 }), { rz: 90 });
    tubes(k, 5.5, [[px + 40, 16, 79], [px + 95, 16, 92], [e + 25, 20, 70], [e + 62, 34, 0], [e + 50, 41, -52], [e + 16, 40, -70]], [[px + 40, 16, 61], [px + 85, 18, 68], [e + 8, 32, 48], [e + 48, 66, 0], [e + 44, 84, -50], [e + 16, 84, -70]]);
  },
  paste(k) {
    const m = plastic('#e4e5e7', 0.25), cap = plastic('#d9793a'), wrap = (r, a, b, c) => k.lathe([[r - 0.1, a], [r, a], [r, b], [r - 0.1, b]], c, { steps: 36 });
    k.at(0, 16, 0, () => {
      k.lathe([[0, -38], [8.4, -38], [8.4, 30], [7.6, 33], [2.6, 35], [2.4, 43], [0, 43]], m, { steps: 36 }); wrap(8.6, 10, 29, plastic('#8b8f96')); wrap(8.75, -26, 12, plastic('#22242a')); wrap(8.95, -8, -2, cap); k.at(0, 46, 0, () => { k.cyl(4.4, 13, cap, { steps: 24 }); rep(10, i => k.at(0, 0, 0, () => box(k, 4.4, 0, 0, 1, 11, 1, 0.4, plastic('#c2672c')), { ry: i * 36 })); });
      lay(k, -38, () => k.plate(18, 32, 2.4, 8.5, m)); box(k, 0, -54, 0, 10, 32, 2, 0.8, m); box(k, 0, -54, 0, 2, 32, 10, 0.8, m); k.at(0, -71, 0, () => k.cyl(8.6, 2.6, m, { steps: 32 }));
    }, { rz: -90 });
    k.at(8, 1.2, 34, () => lay(k, 0, () => { k.plate(50, 13, 2, 3, cap); bar(k, -27, 0, 0, 14, 17, 1.2, 1.5, m); }), { ry: 14 });
  },
  usbdrive(k, { color = 'Black', typec } = {}) {
    const trim = shade(color, 0.45); k.at(0, 5, 0, () => {
      lay(k, 0, () => { k.plate(19, 42, 9, 5, plastic(color, 0.4), { e: 2 }); bar(k, 0, 1, 4.4, 13, 26, 0.7, 3, trim, { e: 0.2 }); ring(k, 0, -16.8, 4.4, 2.6, 0.9, steel); spot(k, 0, -16.8, 4.7, 2, hole); quad(k, 0, 16.5, 4.7, 4, 1.2, led); }); k.at(0, 0, 25, () => k.ring(6.5, 0.9, steel), { rx: 72 });
      k.at(0, 0, -21, () => {
        if (typec) { k.at(0, 0, 4, () => k.plate(8.4, 2.8, 9, 1.4, steel, { e: 0.2 })); bar(k, 0, 0, 8.7, 7.2, 1.8, 0.3, 0.9, hole, { e: 0 }); quad(k, 0, 0, 9, 5.4, 0.5, gold); return; }
        for (const s of [-1, 1]) box(k, 0, s * 2, 6, 12.2, 0.5, 13, 0.1, steel); k.both(() => box(k, 5.9, 0, 6, 0.5, 4.5, 13, 0.1, steel)); box(k, 0, -0.8, 5.6, 11, 1.9, 12, 0.2, plastic('Blue')); lay(k, 2.3, () => { for (const x of [-3, 3]) quad(k, x, -7, 0.2, 2.2, 2.2, hole); });
      }, { ry: 180 });
    });
  },
  memorycard(k, { micro } = {}) {
    const back = (n, w, x, y, h) => k.at(0, 0, 0, () => slots(k, x, y, micro ? 0.7 : 1.2, n, w, 0, w * 0.68, h, gold), { ry: 180 });
    if (micro) return lay(k, 0.6, () => { k.shape([[-5.5, -7.5], [5.5, -7.5], [5.5, 1.2], [4.7, 2.2], [4.7, 7.5], [-4.2, 7.5], [-4.2, 3.4], [-5.5, 2.2]], 1, plastic('#2b2c32', 0.4), { e: 0.15 }); quad(k, 0, -6.6, 0.65, 9.6, 0.5, grey); quad(k, 0, -2.9, 0.62, 9.6, 5, plastic('Red')); quad(k, 0.2, 2, 0.62, 7.6, 3, pale); quad(k, -1.2, 2, 0.7, 3.6, 0.8, dark); quad(k, -1.6, -2.9, 0.7, 4.4, 1.4, pale); back(8, 1.05, -0.2, 5.2, 2.8); });
    lay(k, 1.1, () => { k.shape([[-12, -16], [12, -16], [12, 12], [8, 16], [-12, 16]], 2.1, plastic('#2e3036', 0.45), { e: 0.3 }); bar(k, 0.4, -3.5, 1.1, 20, 21, 0.3, 1, plastic('Blue'), { e: 0 }); quad(k, 0.4, 2.5, 1.35, 20, 6, pale); for (const [x, y, w, h] of [[-3.6, 3.2, 9, 1.2], [-4.6, 1.4, 7, 0.8]]) quad(k, x, y, 1.5, w, h, dark); quad(k, -4, -5, 1.5, 8, 2.6, pale); quad(k, 6, -9.5, 1.5, 5, 4, plastic('Yellow')); slots(k, -1.5, 12.2, 1.15, 8, 2.4, 0, 1.4, 4, grey); quad(k, -11.2, 6, 1.15, 1.6, 6, hole); put(k, -11.7, 7, -0.6, 1.6, 2.6, 1.9, pale); back(9, 2.45, 1, 12, 4.6); });
  },
  cardreader(k) {
    k.at(0, 7.5, 0, () => {
      lay(k, 0, () => { k.plate(62, 44, 14, 8, plastic('#3a3c43', 0.45), { e: 2.5 }); bar(k, 0, 2, 6.8, 44, 24, 0.8, 5, grey, { e: 0.2 }); quad(k, 20, -15, 7.2, 6, 1.6, led); }); quad(k, -9, 1.5, 22.3, 27, 3.4, hole); quad(k, 18, 1.5, 22.3, 14, 2.4, hole);
      k.at(-9, 1.5, 24, () => lay(k, 0, () => { k.plate(24, 28, 2.1, 1, plastic('Blue')); quad(k, 0, -7, 1.3, 20, 8, pale); quad(k, -4, -6, 1.5, 9, 1.4, dark); })); k.at(18, 1.5, 24, () => lay(k, 0, () => { k.plate(11, 15, 1, 1, dark); quad(k, 0, -3.5, 0.8, 8, 4, plastic('Red')); }));
      box(k, 0, 0, -29, 12.2, 4.6, 16, 0.4, steel); quad(k, 0, 0, -37.3, 11, 3.6, hole, -1); lay(k, 2.4, () => { for (const x of [-3, 3]) quad(k, x, 31, 0.2, 2.2, 2.2, hole); });
    });
  },
  webcam(k, { color = 'Black' } = {}) {
    const body = plastic(color, 0.4), trim = shade(color, 0.3); k.at(0, 62, 0, () => { k.plate(96, 32, 24, 16, body, { e: 5 }); bar(k, 0, 0, 12, 86, 22, 1.2, 11, glass('#15161a'), { e: 0.4 }); lens(k, 0, 0, 12.8, 10); k.both(() => slots(k, 30, 0, 13, 5, 2.6, 0, 1.1, 9, grey)); spot(k, 17, 0, 13, 1.4, ok); });
    box(k, 0, 43, -2, 26, 14, 16, 4, trim); k.at(0, 36, -2, () => k.cyl(5, 34, dark, { steps: 24 }), { rz: 90 }); box(k, 0, 33, 6, 44, 6, 34, 2.5, body); box(k, 0, 27, 21, 44, 14, 5, 2, body); k.at(0, 18, -10, () => k.block(38, 34, 6, 2.5, trim), { rx: 14 }); box(k, 0, 3, -6, 40, 6, 34, 2.5, trim);
  },
  meetingcam(k) {
    const W = 460; k.at(0, 48, 0, () => {
      k.plate(W, 66, 62, 30, plastic('#3a3c43', 0.45), { e: 8 }); k.both(() => { bar(k, W * 0.29, 0, 31, W * 0.34, 50, 2, 22, cloth('Grey'), { e: 0.8 }); rep(13, (_, a) => rep(5, (_, b) => spot(k, W * 0.29 + a * 10.5, b * 8, 32.6, 2, dark, 8))); spot(k, 35, 0, 34.1, 4, glass('#33415a')); });
      bar(k, 0, 0, 31, 100, 60, 5, 26, glass('#111216'), { e: 1.5 }); lens(k, 0, 0, 34, 21); quad(k, 0, -26, 34.1, 26, 2, ok); lay(k, 33, () => rep(4, (_, c) => dot(k, c * 22, 0, 0, 6, 2, grey)));
    });
    box(k, 0, 10, 0, 150, 16, 40, 5, dark); box(k, 0, 3, 0, 200, 6, 80, 3, dark);
  },
  laptopkeyboard(k) {
    lay(k, 2, () => {
      k.plate(352, 122, 2, 4, metal('#7a7d84'), { e: 0.4 }); quad(k, 0, 0, 1.3, 345, 115, dark); k.at(0, 0, 1.4, () => keys(k, ROWS.lapnum, 18.1, 19.6, plastic('#33353b', 0.6), { d: 2.4, s: 0.6, gap: 2.2, first: 0.7 })); k.both(() => { for (const y of [-40, 40]) { bar(k, 178, y, 0, 8, 11, 1, 3, steel); spot(k, 179, y, 0.8, 1.8, hole); } });
      for (const [x, w] of [[-60, 34], [30, 14]]) { bar(k, x, -82, -0.6, w, 46, 0.6, 1, plastic('#d9b27a', 0.4), { e: 0.1 }); quad(k, x, -101, 0, w - 2, 6, plastic('Blue')); slots(k, x, -81, 0, Math.floor(w / 2), 1.9, 0, 0.8, 30, plastic('#a8763f')); }
    });
  },
  laptopscreen(k, { size = 15.6 } = {}) {
    const [w, h] = ofSize(size), al = metal('#b4b7bc'); k.at(0, 4, 0, () => k.at(0, h / 2 + 8, 0, () => {
      bar(k, 0, 0, 0, w + 8, h + 14, 3, 1.5, al, { e: 0.4 }); bar(k, 0, 0, 1.6, w + 7, h + 13, 0.6, 1.2, hole, { e: 0.1 }); k.at(0, 3, 2.4, () => k.screen(w, h)); k.both(() => { for (const y of [-h * 0.42, h * 0.42]) { bar(k, w / 2 + 8, y, -0.4, 14, 13, 1, 3, al, { e: 0.2 }); spot(k, w / 2 + 11, y, 0.5, 2, hole); } });
      k.at(0, 0, -1.5, () => { bar(k, 0, 12, 0.2, w - 10, h - 24, 0.8, 3, plastic('#cfd1d5', 0.5), { e: 0.1 }); bar(k, 0, 4 - h / 2, 0.6, w * 0.8, 15, 1.4, 1, plastic('Green')); rep(14, (_, c) => put(k, c * w * 0.053, 4 - h / 2, 1.3, 8, 6, 1.2, chip)); bar(k, w * 0.2, 5 - h / 2, 2.4, 24, 6, 2, 0.6, pale); label(k, -w * 0.2, 10, 0.9, 90, 46, 'Blue'); }, { ry: 180 });
    }), { rx: -14 });
  },
  laptopbattery(k) {
    const W = 290, H = 84, m = plastic('#2b2c32', 0.55); lay(k, 4, () => {
      k.plate(W, H, 7, 3, m, { e: 0.8 }); rep(4, (_, c) => bar(k, c * 70, -4, 3.5, 67, 68, 1, 3, plastic('#44464e', 0.45), { e: 0.4 })); label(k, 35, -4, 4.2, 124, 56); for (const [x, y, w, h] of [[-104, 12, 44, 3], [-110, 4, 32, 2], [-107, -2, 38, 2]]) quad(k, x, y, 4.4, w, h, pale); quad(k, -48, -4, 4.4, 24, 24, plastic('Yellow')); k.fan([[-57, -12, 4.8], [-39, -12, 4.8], [-48, 4, 4.8]], [0, 0, 1], dark); quad(k, -48, -6, 5.2, 1.8, 7, plastic('Yellow'));
      for (const [x, y] of [[9 - W / 2, H / 2 + 3], [0, H / 2 + 3], [W / 2 - 9, H / 2 + 3], [9 - W / 2, -H / 2 - 3], [W / 2 - 9, -H / 2 - 3]]) { bar(k, x, y, -1.5, 15, 12, 3, 5, m); ring(k, x, y, 0.2, 2.6, 0.9, gold); }
      ['Black', 'Black', 'Yellow', 'White', 'Red', 'Red'].forEach((c, i) => k.tube([[50 + i * 2.4, H / 2 - 2, 0], [50 + i * 2.4, H / 2 + 10, 0.5], [60 + i * 2.2, H / 2 + 19, 0], [66 + i * 2.2, H / 2 + 28, 0]], 1, plastic(c))); bar(k, 71.5, H / 2 + 31, 0, 20, 8, 4.5, 1, pale); slots(k, 71.5, H / 2 + 31, 2.5, 6, 2.6, 0, 1.3, 5, gold);
    });
  },
};
