// Building parts for the example shapes. Everything is in millimetres and stands as it does in real life:
// x = left to right, y = up, z = towards the viewer. Parts are drawn around their own middle and placed with at().
import { Mesh } from '../three-d.js';

const norm = ([x, y, z]) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], TAU = Math.PI * 2;
const hex = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 1.15);

/** Materials. Colours are '#rrggbb' or the name of one of these. */
export const COLORS = { Black: '#37383c', Grey: '#74777c', White: '#f1f1ee', Red: '#b3262b', Orange: '#df6f24', Green: '#3f7a52', Silver: '#c9cbce', Blue: '#2f5f9e', Pink: '#e6aebb', Purple: '#75609f', Beige: '#d9c9ae', Yellow: '#e6bd33', Brown: '#6b4630', Gold: '#cfae78' };
export const plastic = (c = 'Black', rough = 0.5) => ({ color: hex(COLORS[c] || c), metal: 0, rough });
export const metal = (c = 'Silver', rough = 0.4) => ({ color: hex(COLORS[c] || c), metal: 1, rough, grain: 0.05 });
export const cloth = (c = 'Black') => ({ color: hex(COLORS[c] || c), metal: 0, rough: 1, grain: 0.5 });
export const glass = (c = '#0b0c0f') => ({ color: hex(c), metal: 0, rough: 0.06 });
/** Gives its own light: lamps, screens, RGB. */
export const glow = (c = '#ffffff') => ({ color: hex(c), metal: -1, rough: 1 });
export const mix = (a, b, t) => ({ ...a, color: a.color.map((v, i) => v + (b.color[i] - v) * t) });

export class Kit extends Mesh {
  constructor() { super(); this.m = [1, 0, 0, 0, 1, 0, 0, 0, 1]; this.o = [0, 0, 0]; }
  point(p, n, m, uv) { return super.point(this.go(p).map((v, i) => v + this.o[i]), norm(this.go(n)), m, uv); }
  go([x, y, z]) { const m = this.m; return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z]; }
  /** Draws what fn() draws, moved to x, y, z and turned (degrees; x tips, y spins, z leans). flip: true mirrors left and right. */
  at(x, y, z, fn, { rx = 0, ry = 0, rz = 0, flip = false } = {}) {
    const { m, o } = this, [a, b, c] = [rx, ry, rz].map(d => d * Math.PI / 180), [ca, sa, cb, sb, cc, sc] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)], f = flip ? -1 : 1;
    const r = [];
    const X = [cc, ca * sc, sa * sc], Y = [-sc, ca * cc, sa * cc], Z = [0, -sa, ca], spin = ([x, y, z]) => [cb * x + sb * z, y, -sb * x + cb * z];
    const cols = [spin(X).map(v => v * f), spin(Y), spin(Z)]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[j * 3 + i] = cols[i][j];
    const moved = this.go([x, y, z]), full = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) full[i * 3 + j] = m[i * 3] * r[j] + m[i * 3 + 1] * r[3 + j] + m[i * 3 + 2] * r[6 + j];
    this.m = full; this.o = o.map((v, i) => v + moved[i]); fn(); this.m = m; this.o = o;
  }
  /** The same thing on the left and on the right. */
  both(fn) { fn(); this.at(0, 0, 0, fn, { flip: true }); }
  /** A box w wide, h high, d deep with edges rounded by r. */
  block(w, h, d, r, m) {
    const half = [w / 2, h / 2, d / 2]; r = Math.min(r, ...half) * 0.999; const inner = half.map(v => v - r), S = 4;
    const line = k => { const l = []; for (let s = 0; s <= S; s++) l.push(inner[k] + r * Math.tan(s / S * Math.PI / 4)); return [...l.map(v => -v).reverse(), ...l]; };
    for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
      const u = (a + 1) % 3, v = (a + 2) % 3, U = line(u), V = line(v), start = this.n;
      for (const y of V) for (const x of U) { const p = []; p[a] = s * half[a]; p[u] = x; p[v] = y; const c = p.map((q, k) => Math.max(-inner[k], Math.min(inner[k], q))), n = norm(sub(p, c)); this.point(r > 0 ? c.map((q, k) => q + n[k] * r) : p, n, m); }
      for (let y = 0; y < V.length - 1; y++) for (let x = 0; x < U.length - 1; x++) { const q = start + y * U.length + x, t = q + U.length; this.i.push(q, q + 1, t, q + 1, t + 1, t); }
    }
  }
  /** A flat plate facing the viewer: w by h, d thick, corners rounded by r, edges softened by e. `face` is the material of the front. */
  plate(w, h, d, r, m, { e = Math.min(d / 2, 1), face = m } = {}) {
    r = Math.min(r, w / 2, h / 2); this.slab((k => { const o = []; for (let q = 0; q < 4; q++) for (let s = 0; s <= 10; s++) { const a = (q + s / 10) * Math.PI / 2, sx = q === 0 || q === 3 ? 1 : -1, sy = q < 2 ? 1 : -1; o.push([sx * (w / 2 - r) + r * Math.cos(a), sy * (h / 2 - r) + r * Math.sin(a), Math.cos(a), Math.sin(a)]); } return o; })(), d, e, m, face);
  }
  /** A flat plate with any outline that bulges outwards: points [x, y] counter-clockwise. */
  shape(points, d, m, { e = Math.min(d / 2, 1), face = m } = {}) {
    const N = points.length, out = [];
    points.forEach((p, i) => { const q = points[(i + 1) % N], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, n = [(q[1] - p[1]) / l, -(q[0] - p[0]) / l]; out.push([...p, ...n], [...q, ...n]); }); this.slab(out, d, e, m, face);
  }
  slab(o, d, e, m, face) {
    const S = e > 0 ? 4 : 0, ring = []; for (let s = 0; s <= S; s++) { const a = S ? -Math.PI / 2 + s / S * Math.PI / 2 : 0; ring.push([e * (1 - Math.cos(a)), -d / 2 + (S ? e * (1 + Math.sin(a)) : 0), Math.cos(a), Math.sin(a)]); }
    const all = [...ring, ...[...ring].reverse().map(([i, z, c, s]) => [i, -z, c, -s])];
    this.grid(o.length, all.length - 1, m, (u, v) => { const [x, y, nx, ny] = o[Math.round(u * o.length) % o.length], [i, z, c, s] = all[Math.round(v * (all.length - 1))]; return { p: [x - nx * i, y - ny * i, z], n: [nx * c, ny * c, s] }; });
    for (const s of [-1, 1]) this.fan(o.map(([x, y, nx, ny]) => [x - nx * e, y - ny * e, s * d / 2]), [0, 0, s], s > 0 ? face : m);
  }
  /** Spins a side view around the upright axis: profile is [[radius, height], ...] from bottom to top. Corners sharper than 40 degrees stay sharp. `part` < 1 makes only part of the turn. */
  lathe(profile, m, { steps = 48, part = 1 } = {}) {
    const seg = []; for (let i = 0; i + 1 < profile.length; i++) { const [a, b] = [profile[i], profile[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > 1e-6) seg.push({ a, b, n: [(b[1] - a[1]) / l, (a[0] - b[0]) / l] }); }
    const soft = (p, q) => p && q && p.n[0] * q.n[0] + p.n[1] * q.n[1] > 0.76 ? [p.n[0] + q.n[0], p.n[1] + q.n[1]] : null;
    seg.forEach((s, i) => { const lo = soft(seg[i - 1], s) || s.n, hi = soft(s, seg[i + 1]) || s.n; this.grid(steps, 1, m, (u, v) => { const t = u * TAU * part, [r, y] = v ? s.b : s.a, n = v ? hi : lo; return { p: [r * Math.sin(t), y, r * Math.cos(t)], n: norm([n[0] * Math.sin(t), n[1], n[0] * Math.cos(t)]) }; }); });
  }
  /** A standing cylinder: radius r, height h, edges softened by e. r2 is the radius at the top when it differs. */
  cyl(r, h, m, { e = Math.min(r, h / 2, 1), r2 = r, steps = 48 } = {}) {
    const p = [[0, -h / 2]]; for (let s = 0; s <= 4; s++) { const a = s / 4 * Math.PI / 2; p.push([r - e + e * Math.sin(a), -h / 2 + e - e * Math.cos(a)]); } for (let s = 0; s <= 4; s++) { const a = s / 4 * Math.PI / 2; p.push([r2 - e + e * Math.cos(a), h / 2 - e + e * Math.sin(a)]); } p.push([0, h / 2]); this.lathe(p, m, { steps });
  }
  /** A cylinder whose round end faces the viewer (lenses, buttons, wheels). */
  disc(r, d, m, o) { this.at(0, 0, 0, () => this.cyl(r, d, m, o), { rx: 90 }); }
  /** A ring facing the viewer: R to the middle of the tube, r the thickness of the tube. `from` and `to` in degrees make an arc, 0 = right, 90 = top. */
  ring(R, r, m, { from = 0, to = 360 } = {}) { const a = from * Math.PI / 180, b = to * Math.PI / 180; this.grid(Math.max(8, Math.round(72 * (to - from) / 360)), 12, m, (u, v) => { const t = a + (b - a) * u, f = v * TAU, n = [Math.cos(f) * Math.cos(t), Math.cos(f) * Math.sin(t), Math.sin(f)]; return { p: [R * Math.cos(t) + r * n[0], R * Math.sin(t) + r * n[1], r * n[2]], n }; }); }
  /** A ball, or an egg when the three radii differ. */
  ball(rx, ry, rz, m) { this.grid(36, 20, m, (u, v) => { const a = u * TAU, b = (v - 0.5) * Math.PI, d = [Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a)]; return { p: [d[0] * rx, d[1] * ry, d[2] * rz], n: norm([d[0] / rx, d[1] / ry, d[2] / rz]) }; }); }
  /** A round bar bent smoothly through points. straight: true keeps the corners. */
  tube(points, r, m, { straight = false } = {}) {
    const P = points, c = (a, b, d, e, t) => 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3), path = [], S = straight ? 1 : 10;
    for (let i = 0; i + 1 < P.length; i++) for (let s = 0; s < S; s++) { const [a, b, d, e] = [P[i - 1] || P[i], P[i], P[i + 1], P[i + 2] || P[i + 1]]; path.push(b.map((_, k) => straight ? b[k] : c(a[k], b[k], d[k], e[k], s / S))); } path.push(P.at(-1));
    let side = null; const rings = path.map((p, i) => { const t = norm(sub(path[i + 1] || p, path[i - 1] || p)); if (!side) side = norm(cross(t, Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])); const d = side[0] * t[0] + side[1] * t[1] + side[2] * t[2]; side = norm(side.map((v, k) => v - d * t[k])); return { p, t, a: side, b: cross(t, side) }; });
    this.grid(14, rings.length - 1, m, (u, v) => { const q = rings[Math.round(v * (rings.length - 1))], f = u * TAU, n = q.a.map((x, k) => x * Math.cos(f) + q.b[k] * Math.sin(f)); return { p: q.p.map((x, k) => x + n[k] * r), n }; });
    for (const [q, s] of [[rings[0], -1], [rings.at(-1), 1]]) this.fan(Array.from({ length: 14 }, (_, i) => q.p.map((x, k) => x + r * (q.a[k] * Math.cos(i / 14 * TAU) + q.b[k] * Math.sin(i / 14 * TAU)))), q.t.map(v => v * s), m);
  }
  /** A smooth body through cross-sections, for mice, grips, seats and bags. Each section is { z, w, h, x = 0, y = 0, p = 2 }: a slice facing the viewer, w wide and h high around x, y; p = 2 is an ellipse, 4 and up is boxy. Give them in order of z. Ends are closed. */
  loft(sections, m, { around = 48, steps = 8 } = {}) {
    const S = sections.map(s => ({ x: 0, y: 0, p: 2, ...s })), N = (S.length - 1) * steps, c = (a, b, d, e, t) => 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3);
    const cut = v => { const f = Math.min(v * (S.length - 1), S.length - 1 - 1e-9), i = Math.floor(f), t = f - i, q = {}; for (const k of ['x', 'y', 'z', 'w', 'h', 'p']) q[k] = c((S[i - 1] || S[i])[k], S[i][k], S[i + 1][k], (S[i + 2] || S[i + 1])[k], t); return q; };
    const P = (u, v) => { const q = cut(v), a = u * TAU, C = Math.cos(a), D = Math.sin(a), e = 2 / q.p; return [q.x + Math.max(0, q.w) / 2 * Math.sign(C) * Math.abs(C) ** e, q.y + Math.max(0, q.h) / 2 * Math.sign(D) * Math.abs(D) ** e, q.z]; };
    this.grid(around, N, m, (u, v) => { const E = 0.004, v0 = Math.max(0, v - E), v1 = Math.min(1, v + E), p = P(u, v), q = cut(v); let n = norm(cross(sub(P(u + E, v), P(u - E, v)), sub(P(u, v1), P(u, v0)))); const out = [p[0] - q.x, p[1] - q.y, 0]; if (n[0] * out[0] + n[1] * out[1] < 0) n = n.map(x => -x); return { p, n }; });
    for (const [v, s] of [[0, -1], [1, 1]]) if (cut(v).w > 0.5) this.fan(Array.from({ length: around }, (_, i) => P(i / around, v)), [0, 0, Math.sign(S.at(-1).z - S[0].z) * s], m);
  }
  /** A lit screen facing the viewer, w by h, optionally bent back by `bend` mm at the sides. */
  screen(w, h, { bend = 0, r = 0, a = '#3b1d12', b = '#d98a4a' } = {}) {
    const A = glow(a), B = glow(b), C = glow('#f6dcb4'), start = this.n, nu = 40, c = r / h, rows = r ? [...Array.from({ length: 11 }, (_, i) => c * (1 - Math.cos(i / 10 * Math.PI / 2))), ...Array.from({ length: 19 }, (_, i) => c + (1 - 2 * c) * (i + 1) / 20), ...Array.from({ length: 11 }, (_, i) => 1 - c * (1 - Math.sin(i / 10 * Math.PI / 2)))] : Array.from({ length: 25 }, (_, i) => i / 24), nv = rows.length - 1; // more rows where the corners curve
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = rows[j], x0 = (u - 0.5) * w, y = (v - 0.5) * h, over = Math.max(0, Math.abs(y) - (h / 2 - r)), lim = w / 2 - (r - Math.sqrt(Math.max(0, r * r - over * over))), x = Math.max(-lim, Math.min(lim, x0)); // soft waves in the site's own browns
      const s = Math.sin(u * 4 + v * 2.2) * 0.5 + 0.5, t = Math.max(0, Math.min(1, (v - 0.25 - 0.3 * s) * 2.2)), q = Math.exp(-(((v - 0.25 - 0.3 * s) * 9) ** 2)); this.point([x, y, bend * (2 * u - 1) ** 2], [0, 0, 1], mix(mix(B, A, t), C, q * 0.6)); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = start + j * (nu + 1) + i, t = q + nu + 1; this.i.push(q, q + 1, t, q + 1, t + 1, t); }
  }
  /** A cooling fan facing the viewer, w wide. light: a glow colour for RGB. */
  blades(w, d, frame, blade = frame, light) {
    const R = w / 2 - 4; this.ring(R + 1, 2.6, frame); this.disc(R * 0.32, d * 0.8, blade); if (light) this.ring(R - 3, 1.4, light);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; this.grid(6, 4, blade, (u, v) => { const r = R * (0.3 + 0.62 * v), t = a + v * 0.5 + (u - 0.5) * 0.52, z = (0.5 - u) * d * 0.55; return { p: [r * Math.cos(t), r * Math.sin(t), z], n: norm([-0.5 * Math.sin(t), 0.5 * Math.cos(t), 1]) }; }); }
  }
  /** One socket at true size, facing the viewer: hdmi, dp, usbc, usba, vga, dvi, lan, audio, sd, lightning or power. */
  port(type) {
    const [w, h] = PORTS[type], rim = metal('Silver', 0.35), hole = plastic('#0a0a0b', 0.9), tongue = plastic(type === 'usba' || type === 'vga' ? 'Blue' : '#2c2d30');
    const cut = { hdmi: [[0, 0.3], [0.14, 0]], dp: [[0, 0.4], [0, 0]], vga: [[0, 0], [0.1, 0]], dvi: [[0, 0], [0.04, 0]] }[type], o = g => { const a = w / 2 + g, b = h / 2 + g, k = w * (cut?.[1][0] || 0); return type === 'dp' ? [[-a, -b], [a - h * 0.4, -b], [a, -b + h * 0.4], [a, b], [-a, b]] : [[-a + k, -b], [a - k, -b], [a, -b + h * 0.45], [a, b], [-a, b], [-a, -b + h * 0.45]]; };
    const face = (g, d, m) => cut ? this.shape(o(g), d, m, { e: 0.1 }) : this.plate(w + g * 2, h + g * 2, d, ['usbc', 'lightning', 'audio', 'power'].includes(type) ? h / 2 + g : 0.4, m, { e: 0.1 });
    face(0.7, 0.6, type === 'sd' ? plastic('#1b1b1d') : type === 'lan' ? plastic('#8b8e93') : rim); this.at(0, 0, 0.35, () => face(0, 0.2, type === 'vga' ? tongue : hole));
    if (['hdmi', 'dp', 'usbc', 'dvi', 'usba'].includes(type)) this.at(0, type === 'usba' ? h * 0.2 : 0, 0.5, () => this.plate(w * 0.72, h * (type === 'usba' ? 0.34 : 0.24), 0.2, 0.2, tongue, { e: 0 }));
    if (type === 'lan') { this.at(0, -h / 2 - 0.1, 0.5, () => this.plate(w * 0.45, 2.4, 0.2, 0.1, hole, { e: 0 })); for (let n = 0; n < 8; n++) this.at((n - 3.5) * 1.02, h / 2 - 1.6, 0.5, () => this.plate(0.45, 2.4, 0.2, 0.1, metal('Gold'), { e: 0 })); }
    if (type === 'vga') for (let r = 0; r < 3; r++) for (let n = 0; n < 5; n++) this.at((n - 2) * 2.3 + (r === 1 ? -1.1 : 0), (1 - r) * 2, 0.5, () => this.plate(0.9, 0.9, 0.1, 0.45, hole, { e: 0 }));
  }
  /** A row of sockets with `gap` mm between them, its middle at the origin. list: ['hdmi', 'usbc', ...]. Returns the width. big makes them larger than life so they can be seen on large items. */
  ports(list, { gap = 5, big = 1 } = {}) {
    const all = list.reduce((a, t) => a + (PORTS[t][0] + gap) * big, -gap * big); let x = -all / 2;
    for (const t of list) { const w = PORTS[t][0] * big; this.at(x + w / 2, 0, 0, () => { const m = this.m; this.m = m.map(v => v * big); this.port(t); this.m = m; }); x += w + gap * big; } return all;
  }
}
/** Width and height of each socket in mm. */
export const PORTS = { hdmi: [14, 4.6], dp: [16, 4.8], usbc: [8.9, 3.2], usba: [13.1, 5.7], vga: [17, 8.4], dvi: [25, 8.6], lan: [11.7, 8], audio: [5.6, 5.6], sd: [24, 2.6], lightning: [7.7, 2.6], power: [8, 8] };
