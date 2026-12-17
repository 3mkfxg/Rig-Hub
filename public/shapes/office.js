import { plastic, metal, glass, glow, mix, PORTS } from './kit.js';

const BK = plastic('#292a2e'), DK = plastic('#121316', 0.7), WH = plastic('White', 0.4), GY = plastic('#9a9da2'), CH = plastic('#3a3c41'), SV = metal(), ST = metal('#8d9095', 0.35), GD = metal('#d8b15c', 0.3), GL = glass(), NAVY = glass('#1b2744'), PLUM = glass('#4b3a78'), IR = plastic('#6a3a44', 0.2), RUB = plastic('#1e1f22', 0.9), PAPER = plastic('#f8f7f3', 0.9), PCB = plastic('#1d4a37', 0.4);
const BLUE = glow('#4aa3ff'), GREEN = glow('#57d977'), WARM = glow('#ffd79a'), ICE = glow('#e8f4ff'), RED = plastic('Red', 0.35);
const TOP = { rx: -90 }, BACK = { ry: 180 }, RIGHT = { ry: 90 }, TINTS = { Black: '#26272b', Cyan: '#1597c9', Magenta: '#c92a7c', Yellow: '#eec522' };
const tints = t => t === 'Tri-colour' ? ['Cyan', 'Magenta', 'Yellow'] : [TINTS[t] ? t : 'Black'];
const dark = c => ['Black', 'Brown', 'Blue', 'Purple', 'Green', 'Red'].includes(c);
const row = (n, gap, fn) => { for (let i = 0; i < n; i++) fn((i - (n - 1) / 2) * gap, i); };
const tag = (k, x, y, z, w, h, m, r = 0, d = 0.8) => k.at(x, y, z, () => k.plate(w, h, d, r, m, { e: 0 }));
const dot = (k, x, y, z, r, m, d = 0.8) => k.at(x, y, z, () => k.disc(r, d, m, { e: Math.min(d / 3, r / 4), steps: 24 }));
const put = (k, x, y, z, w, h, d, r, m, turn) => k.at(x, y, z, () => k.block(w, h, d, r, m), turn);
const bar = (k, x, y, z, w, h, d, m) => k.at(x, y, z, () => k.plate(w, h, d, 0, m, { e: 0 }));
const pole = (k, x, y, z, r, l, m, o) => k.at(x, y, z, () => k.cyl(r, l, m, o), { rz: 90 });
const slots = (k, x, y, z, n, w, h, gap, m = DK) => row(n, gap, q => tag(k, x, y + q, z, w, h, m, h / 2));
const grille = (k, x, y, z, n, w, h, gap, m = DK) => row(n, gap, q => tag(k, x + q, y, z, w, h, m, w / 2));
const jack = (k, x, y, z, lit = true) => { tag(k, x, y, z, 14, 13, ST, 1); tag(k, x, y - 0.6, z + 0.5, 11.6, 8.6, DK); tag(k, x, y + 4.4, z + 0.5, 5.5, 2.6, DK); tag(k, x, y - 3.6, z + 0.9, 8, 1.2, GD); if (lit) tag(k, x - 5, y + 5, z + 0.6, 2, 1.4, GREEN); };
const socket = (k, x, y, z) => { tag(k, x, y + 10, z, 4.6, 9, DK, 0.6); for (const s of [-1, 1]) tag(k, x + s * 11, y - 8, z, 7.6, 4.8, DK, 0.6); };
const pins = k => { bar(k, 0, 10, -11, 4, 8, 22, GD); for (const s of [-1, 1]) bar(k, s * 11, -11, -9, 6.3, 4, 18, GD); };
const plugA = k => { put(k, 0, 0, 7, 12, 4.6, 14, 0.6, SV); for (const s of [-1, 1]) k.at(s * 3, 2.4, 8, () => tag(k, 0, 0, 0, 2.2, 2.4, DK, 0, 0.5), TOP); tag(k, 0, 0, 14, 10.8, 3.4, DK); tag(k, 0, 0.7, 14.4, 10, 1.2, plastic('#2f6fc2')); };
const known = list => (Array.isArray(list) ? list : []).filter(t => PORTS[t]);
const wide = (list, gap = 6) => list.reduce((a, t) => a + PORTS[t][0] + gap, 0);
/** Sockets around x, y in as many rows as needed to stay within w. */
const fit = (k, list, x, y, z, w, { gap = 6, big = 1, step = 13 } = {}) => { const rows = []; let left = 0; for (const t of known(list)) { const q = (PORTS[t][0] + gap) * big; if (!rows.length || q > left) { rows.push([]); left = w; } rows.at(-1).push(t); left -= q; } rows.forEach((l, i) => k.at(x, y + ((rows.length - 1) / 2 - i) * step * big, z, () => k.ports(l, { gap, big }))); };
/** The end of a lead: a grip and the plug of that type, or only the grip when the type is not known. */
const plug = (k, type, m = BK) => {
  const P = PORTS[type], [w, h] = P || [7, 3]; put(k, 0, 0, -10, w + 4, h + 4, 22, 3, m); if (!P) return;
  if (type === 'audio' || type === 'power') { k.at(0, 0, 8, () => k.disc(type === 'audio' ? 1.75 : 2.75, 15, type === 'audio' ? GD : SV, { steps: 20 })); return; }
  if (type === 'lan') { put(k, 0, 0, 10, w, h, 20, 0.6, glass('#bcd4e2')); row(8, 1.12, x => k.at(x, h / 2, 16, () => tag(k, 0, 0, 0, 0.6, 6, GD), TOP)); return; }
  k.at(0, 0, 5, () => k.plate(w * 0.94, h * 0.84, 10, type === 'usbc' || type === 'lightning' ? h * 0.42 : 0.5, SV, { e: 0.2 }));
  if (type === 'lightning') row(8, 0.8, x => k.at(x, h * 0.42, 6.5, () => tag(k, 0, 0, 0, 0.5, 4, GD, 0, 0.4), TOP)); else tag(k, 0, 0, 10, w * 0.82, h * 0.55, type === 'vga' ? plastic('Blue') : DK, 0.4); if (type === 'usba') tag(k, 0, h * 0.14, 10.5, w * 0.76, h * 0.22, plastic('#2f6fc2'));
};
const cage = (k, x, y, z) => { tag(k, x, y, z, 15, 11.5, SV, 1); tag(k, x, y, z + 0.5, 13, 9.5, DK, 1); };
const dome = (k, r, h, m, steps = 48) => k.lathe(Array.from({ length: 11 }, (_, i) => [r * Math.cos(i / 20 * Math.PI), h * Math.sin(i / 20 * Math.PI)]), m, { steps });
const ribs = (k, R, h, n, m, deep = 0.9) => k.grid(n * 6, 1, m, (u, v) => { const t = u * Math.PI * 2, r = R + deep * Math.cos(n * t), s = Math.sin(n * t) * 0.8, l = Math.hypot(1, s); return { p: [r * Math.sin(t), (v - 0.5) * h, r * Math.cos(t)], n: [(Math.sin(t) + s * Math.cos(t)) / l, 0, (Math.cos(t) - s * Math.sin(t)) / l] }; });
const eye = (k, R, body = DK, trim = ST) => { k.disc(R, R * 0.4, body, { steps: 40 }); k.at(0, 0, R * 0.2, () => { k.ring(R * 0.85, R * 0.07, trim); k.ball(R * 0.72, R * 0.72, R * 0.14, NAVY); }); k.at(0, 0, R * 0.33, () => k.ball(R * 0.32, R * 0.32, R * 0.04, PLUM)); dot(k, -R * 0.25, R * 0.28, R * 0.34, R * 0.07, glow('#cfdcff'), R * 0.02); };
const paddle = (k, h, m = BK) => { k.at(0, 6, 0, () => k.cyl(6, 12, m, { steps: 24 })); k.at(0, 13, 0, () => k.ball(6.5, 6.5, 6.5, m)); k.at(0, h / 2 + 16, 0, () => k.plate(17, h, 8, 5, m, { e: 2.5 })); };
/** An open box that narrows from W x H in front to w x h at the back, d deep. */
const taper = (k, W, H, w, h, d, m) => { const c = (x, y, z) => [[-x, -y], [x, -y], [x, y], [-x, y]].map(([p, q]) => [p / 2, q / 2, z]), a = c(W, H, 0), b = c(w, h, -d); [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([x, y], i) => { const j = (i + 1) % 4, s = (x ? W - w : H - h) / 2, l = Math.hypot(d, s); k.fan([a[i], a[j], b[j], b[i]], [x * d / l, y * d / l, -s / l], m); }); k.fan(b, [0, 0, -1], m); };
const rackbox = (k, d, m) => { put(k, 0, 0, -d / 2, 440, 43, d, 2, m); k.both(() => { k.at(231, 0, -1.5, () => k.plate(20, 43, 3, 1, m)); for (const y of [-15, 15]) tag(k, 233, y, 0, 10, 6, plastic('#e8e2d8'), 3); }); };
const sheet = (k, w, h, m = PAPER) => k.plate(w, h, 1, 0.5, m, { e: 0 });
const squares = (k, cols, rows, gx, gy, w, h, z, m) => row(rows, gy, (y, j) => row(cols, gx, (x, i) => k.at(x, -y, z, () => k.plate(w, h, 3, Math.min(w, h) / 4, typeof m === 'function' ? m(i, j) : m, { e: 0.8 }))));
const feet = (k, x, z, r, m = RUB) => k.both(() => { for (const s of [-1, 1]) k.at(x, 3, s * z, () => k.cyl(r, 6, m, { steps: 24 })); });
const swirl = (k, m) => { for (let r = 14; r < 39; r += 4) k.ring(r, 0.35, m); };

const printers = {
  laser(k, c, M, scan) {
    const P = dark(c) ? plastic('#55575d') : CH, w = 390, d = 360;
    put(k, 0, 112, 0, w, 206, d, 14, M); k.both(() => put(k, w / 2 - 22, 232, 0, 44, 52, d, 12, M)); put(k, 0, 232, -d / 2 + 50, w, 52, 100, 12, M);
    put(k, 0, 216, 40, w - 90, 8, 250, 3, DK); k.at(0, 232, 50, () => sheet(k, 210, 240), { rx: -82 });
    tag(k, 0, 92, d / 2, w - 24, 1.8, DK); tag(k, 0, 60, d / 2, 130, 20, DK, 6); tag(k, 0, 170, d / 2, 260, 1.8, DK); k.at(w / 2, 150, 0, () => grille(k, 60, 0, 0, 10, 4, 60, 12), RIGHT);
    if (scan) { put(k, 0, 284, -10, w, 46, d - 20, 12, M); k.both(() => put(k, w / 2 - 22, 250, -90, 40, 50, 160, 4, M)); tag(k, 0, 290, d / 2 - 20, w - 14, 1.6, DK); put(k, 0, 330, -50, w - 40, 50, 220, 16, M); k.at(20, 366, -50, () => sheet(k, 215, 150), { rx: -65 }); k.at(20, 360, -60, () => k.plate(240, 120, 6, 8, P), { rx: -65 }); }
    k.at(scan ? 0 : w / 2 - 24, scan ? 282 : 256, scan ? d / 2 - 4 : 110, () => { k.plate(scan ? 250 : 36, scan ? 50 : 120, 16, 6, P); if (scan) { k.at(-70, 0, 8.6, () => k.screen(80, 36)); squares(k, 4, 2, 24, 18, 14, 11, 8, GY); dot(k, 104, 0, 8, 10, plastic('Green'), 3); } else { dot(k, 0, 40, 8, 10, GREEN, 2); dot(k, 0, 10, 8, 10, GY, 3); tag(k, 0, -28, 8, 26, 34, GL, 2); } }, scan ? { rx: -25 } : TOP);
  },
  inkjet(k, c, M, scan, tank) {
    const w = 430, d = 330, P = dark(c) ? plastic('#55575d') : BK, z = d / 2;
    put(k, 0, 70, 0, w, 130, d, 16, M); put(k, 0, 154, -6, w, 34, d - 14, 12, M); tag(k, 0, 136, z - 2, w - 20, 2, DK); k.at(0, 170.5, -8, () => tag(k, 0, 0, 0, w - 50, d - 70, mix(M, GY, 0.2), 10, 1.6), TOP);
    tag(k, 0, 58, z, 270, 52, DK, 6); put(k, 0, 30, z + 45, 240, 6, 120, 3, P); k.at(0, 40, z + 45, () => { sheet(k, 210, 160); k.at(0, -6, 1.2, () => k.screen(180, 130)); }, { rx: -86 });
    k.at(tank ? -60 : 0, 112, z + 3, () => { k.plate(220, 40, 14, 8, P); k.at(0, 0, 7.8, () => k.screen(64, 28)); k.both(() => { for (const x of [56, 82]) dot(k, x, 0, 7, 8, GY, 2); }); }, { rx: -15 });
    if (tank) k.at(w / 2 - 58, 66, z + 10, () => { k.plate(100, 104, 40, 10, P); row(4, 22, (x, i) => { tag(k, x, 0, 20, 17, 72, glass('#d7dde0'), 3); tag(k, x, -14, 20.5, 15, 42, plastic(Object.values(TINTS)[i], 0.2), 2.5); }); });
    if (scan) { k.at(0, 178, -100, () => k.plate(260, 14, 70, 6, P)); k.at(0, 215, -135, () => sheet(k, 210, 110), { rx: -20 }); }
  },
  '3d'(k, c, M) {
    const O = plastic('Orange', 0.45); put(k, 0, 30, 0, 400, 44, 400, 8, M); feet(k, 160, 160, 18); k.both(() => { put(k, 180, 260, -40, 30, 440, 40, 4, M); bar(k, 180, 260, -19.6, 8, 420, 1, DK); k.at(160, 250, -40, () => k.cyl(4, 420, SV, { steps: 16 })); put(k, 180, 200, -18, 44, 50, 14, 4, BK); });
    put(k, 0, 484, -40, 420, 28, 40, 4, M); put(k, 0, 70, 0, 60, 24, 380, 4, BK); put(k, 0, 92, 10, 250, 6, 250, 3, CH); k.at(0, 95.2, 10, () => { for (let i = -2; i < 3; i++) { tag(k, i * 45, 0, 0, 1, 220, GY, 0, 0.8); tag(k, 0, i * 45, 0, 220, 1, GY, 0, 1.2); } }, TOP);
    put(k, 0, 200, -12, 330, 24, 20, 3, CH); bar(k, 0, 200, -1.5, 320, 6, 1, DK); put(k, 10, 200, 14, 64, 76, 46, 8, BK); k.at(10, 206, 38, () => k.blades(42, 10, GY, GY)); k.at(10, 154, 14, () => k.cyl(4, 22, GD, { r2: 10, e: 0.5, steps: 20 }));
    k.at(10, 95, 14, () => k.lathe([[0, 0], [30, 0], [42, 12], [45, 22], [38, 34], [26, 42], [24, 48], [0, 48]], O));
    k.at(-80, 570, -40, () => { for (const s of [-1, 1]) k.at(0, 0, s * 32, () => k.disc(92, 5, BK)); k.disc(76, 58, O); dot(k, 0, 0, 35, 26, GY); for (let i = 0; i < 5; i++) k.at(0, 0, 0, () => dot(k, 0, 58, 34.8, 13, O), { rz: i * 72 }); }); put(k, -80, 530, -40, 24, 80, 50, 4, BK); k.tube([[-20, 560, -30], [40, 420, 0], [10, 238, 14]], 2.4, WH);
    k.at(120, 34, 206, () => { k.plate(120, 70, 12, 6, BK); k.at(-14, 0, 6.6, () => k.screen(78, 50)); dot(k, 43, 0, 8, 11, GY, 6); }, { rx: -20 });
  },
  receipt(k, c, M) {
    put(k, 0, 64, 0, 145, 124, 190, 12, M); put(k, 0, 132, -24, 140, 20, 138, 9, mix(M, GY, 0.15)); tag(k, 0, 112, 95, 130, 1.4, DK); k.at(0, 126, 62, () => tag(k, 0, 0, 0, 100, 14, DK, 2, 2), TOP);
    const bend = v => 62 - 26 * v * v; k.grid(1, 16, PAPER, (u, v) => ({ p: [(u - 0.5) * 80, 126 + 110 * v, bend(v)], n: [0, 0.3, 0.95] })); row(8, 10, (y, i) => { const v = (70 + y) / 110; k.at(i % 2 ? -8 : 0, 196 + y, bend(v) + 0.7, () => tag(k, 0, 0, 0, i % 2 ? 46 : 62, 2.6, BK, 0, 0.4), { rx: -Math.atan(0.47 * v) * 57.3 }); });
    row(3, 14, (x, i) => dot(k, 44 + x, 92, 95, 3, i ? GREEN : BLUE)); dot(k, -50, 92, 95, 7, GY, 3); k.at(72.5, 50, 0, () => grille(k, 20, 0, 0, 8, 3, 44, 9), RIGHT);
  },
  plotter(k, c, M) {
    const w = 1300, L = dark(c) ? ST : BK; k.both(() => { put(k, 520, 380, 0, 50, 640, 70, 10, L); put(k, 520, 50, 0, 60, 40, 620, 16, L); for (const z of [-1, 1]) pole(k, 520, 24, z * 270, 24, 30, RUB, { e: 8 }); put(k, 610, 800, 0, 130, 260, 330, 40, M); }); bar(k, 0, 160, 0, 1040, 30, 30, L);
    put(k, 0, 770, -30, w - 240, 180, 260, 14, M); put(k, 0, 890, -40, w - 230, 60, 230, 26, mix(M, DK, 0.75)); put(k, 0, 862, 102, w - 240, 14, 16, 4, ST);
    k.grid(1, 24, PAPER, (u, v) => ({ p: [(u - 0.5) * 900, 850 - 560 * v, 112 + 70 * Math.sin(Math.min(1, v * 2) * 1.57)], n: [0, 0.1, 1] })); k.at(0, 430, 186, () => k.screen(800, 250));
    k.at(610, 936, 70, () => { k.plate(110, 90, 14, 8, BK); k.at(0, 0, 8, () => k.screen(92, 70)); }, { rx: -45 }); pole(k, 0, 690, -200, 60, 1000, PAPER);
  },
  photo(k, c, M) {
    put(k, 0, 34, 0, 180, 60, 130, 10, M); tag(k, -10, 22, 65, 120, 24, DK, 3); put(k, -10, 12, 105, 112, 8, 100, 3, BK); k.at(-10, 19, 108, () => { sheet(k, 100, 120); k.at(0, 0, 1, () => k.screen(92, 108)); }, TOP);
    k.at(0, 64, 0, () => { tag(k, -35, 5, 0, 90, 70, BK, 4); k.at(-35, 5, 1.2, () => k.screen(80, 58)); row(3, 24, y => dot(k, 45, y, 0, 8, GY, 3)); dot(k, 72, 24, 0, 5, GREEN, 2); }, TOP); k.at(90, 34, 0, () => grille(k, 0, 0, 0, 7, 3, 24, 8), RIGHT);
  },
};

const high = pitch => ({ yaw: -0.45, pitch });
export const views = { mobilerouter: high(0.85), remote: high(0.95), calculator: high(0.95), crimper: high(0.95), powerstrip: high(0.75), hub: high(0.55), adapter: high(0.55), netplug: high(0.6), wifiusb: high(0.4), bluetoothdongle: high(0.55), poeinjector: high(0.45), splitterbox: high(0.45), router: high(0.5), drone: high(0.5), lens: high(0.6), domecam: { yaw: -0.35, pitch: -0.3 }, turretcam: { yaw: -0.35, pitch: -0.2 }, bulletcam: { yaw: -0.85, pitch: 0.15 }, handscanner: { yaw: -1, pitch: 0.2 }, torch: { yaw: -1, pitch: 0.3 }, toner: high(0.45), drum: high(0.5), ribbon: high(0.5), flatbed: high(0.45), airpurifier: high(0.45), camerabattery: high(0.8), slr: { yaw: -0.4, pitch: 0.25 }, inverter: high(0.45) };

export const shapes = {
  router(k, { color = 'Black', antennas = 4, lan } = {}) {
    const M = plastic(color), T = dark(color) ? plastic('#45474c') : plastic('#d5d7d9'), A = color === 'White' ? WH : BK, side = Math.min(2, Math.ceil(Math.max(0, antennas - 4) / 2)), back = antennas - 2 * side;
    put(k, 0, 21, 0, 250, 30, 165, 11, M); feet(k, 95, 55, 9);
    k.at(0, 36, 0, () => { k.plate(96, 150, 3, 12, T); dot(k, 0, 20, 1.4, 16, M, 1.4); k.both(() => slots(k, 86, 6, 0, 11, 54, 3.4, 11)); }, TOP); row(6, 12, (x, i) => tag(k, x, 24, 82.5, 4.5, 2.4, i > 3 ? GREEN : BLUE, 1));
    if (lan > 0) k.at(0, 0, 0, () => fit(k, Array(lan).fill('lan'), 0, 21, 82.8, 235, { gap: 7 }), BACK);
    row(back, back > 1 ? Math.min(90, 216 / (back - 1)) : 0, x => k.at(x, 33, -74, () => paddle(k, 150, A), { rz: -x * 0.11, rx: -6 })); k.both(() => row(side, 80, z => k.at(130, 22, z - 5, () => paddle(k, 150, A), { rz: -14 })));
  },
  mesh(k, { count = 2 } = {}) {
    row(count, 165, (x, i) => k.at(x, 0, i % 2 ? -50 : 0, () => { k.at(0, 4, 0, () => k.cyl(48, 8, RUB)); k.at(0, 92, 0, () => k.cyl(55, 170, WH, { e: 12 })); k.at(0, 177, 0, () => k.lathe([[30, 0.4], [28, 1.5], [0, 2]], GY)); k.lathe([[55.4, 158], [55.4, 160.5]], GY); tag(k, 0, 26, 54.8, 16, 3, GREEN, 1.5, 1.4); for (let j = 0; j < 20; j++) k.at(0, 177.4, 0, () => k.at(0, 0, 0, () => tag(k, 0, 36, 0, 2.4, 8, DK, 1), TOP), { ry: j * 18 }); }));
  },
  mobilerouter(k) {
    k.at(0, 8, 0, () => { k.plate(106, 66, 15, 14, BK, { e: 4 }); k.at(0, 0, 7.6, () => { tag(k, -6, 0, 0, 78, 50, GL, 4); row(4, 6, (x, i) => tag(k, -28 + x, 8 + i * 2, 0.6, 3.6, 6 + i * 4, GREEN, 0.5)); tag(k, 18, 11, 0.6, 16, 8, WH, 1.5); tag(k, 17, 11, 1.1, 12, 5, GREEN, 0.5); tag(k, 27, 11, 0.6, 2, 4, WH); for (let i = 1; i < 4; i++) k.at(-6, -17, 0.8, () => k.ring(i * 5, 0.9, BLUE, { from: 45, to: 135 })); dot(k, -6, -17, 0.6, 1.8, BLUE); dot(k, 43, 0, 0, 5.5, GY, 1.6); }); }, TOP);
    k.at(53, 8, 0, () => tag(k, 0, 0, 0, 16, 4, GY, 2, 1.4), RIGHT);
  },
  netswitch(k, { ports = 0, rack, sfp = 0 } = {}) {
    const M = plastic('#30343b', 0.45), rows = ports > 8 || (rack && sfp > 8) ? 2 : 1, per = Math.ceil(ports / rows), cols = Math.ceil(sfp / rows), leds = (x, z) => row(2, 8, (y, i) => dot(k, x, y, z, 1.8, i ? GREEN : BLUE));
    const front = (left, pitch, z) => { for (let i = 0; i < ports; i++) { const c = i % per, x = left + (c + 0.5) * pitch + Math.floor(c / 6) * 4, y = rows > 1 ? (i < per ? 7.5 : -7.5) : 0; if (ports > 10) jack(k, x, y, z); else k.at(x, y, z + 0.3, () => k.port('lan')); } const at = left + per * pitch + Math.floor(Math.max(0, per - 1) / 6) * 4 + (ports ? 8 : 0); for (let i = 0; i < sfp; i++) cage(k, at + (i % cols + 0.5) * 17, rows > 1 ? (i < cols ? 7 : -7) : 0, z); };
    if (rack || ports >= 24) return k.at(0, 24, 100, () => { rackbox(k, 210, M); front(-197, Math.min(16, (392 - cols * 17 - Math.floor(per / 6) * 4) / per || 16), 0); leds(-207, 0); k.at(220, 0, -105, () => grille(k, 0, 0, 0, 14, 4, 24, 11), RIGHT); });
    const body = per * 16 + Math.floor(Math.max(0, per - 1) / 6) * 4 + (ports && sfp ? 8 : 0) + cols * 17, w = Math.max(100, body + 46), h = rows > 1 ? 44 : 27; k.at(0, h / 2 + 3, 0, () => { put(k, 0, 0, 0, w, h, 100, 4, M); front(9 - body / 2, 16, 50); leds(-w / 2 + 9, 50); k.at(0, h / 2, 0, () => grille(k, 0, 5, 0, 8, 3.4, 50, w / 11), TOP); }); feet(k, w / 2 - 16, 34, 6);
  },
  accesspoint(k) { k.at(0, 102, 0, () => { k.lathe([[0, -14], [84, -14], [88, -12], [88, -4], [99, -3], [102, 2], [99, 8], [88, 14], [66, 19], [40, 21.5], [0, 22]], WH, { steps: 72 }); k.lathe([[88.4, -11], [88.4, -5]], GY); k.at(0, 21.4, 0, () => k.ring(34, 1.8, BLUE), TOP); }, { rx: 90 }); },
  extender(k) {
    k.at(0, 70, 0, () => { k.plate(74, 118, 34, 16, WH, { e: 6 }); k.at(0, 0, 17, () => { tag(k, 0, 8, 0, 40, 72, plastic('#dcdedf'), 12); row(4, 12, (y, i) => tag(k, 0, 12 + y, 0.6, 14 - i * 2.4, 3.4, i > 2 ? GY : BLUE, 1.7)); dot(k, 0, -18, 0.6, 6.5, WH, 2); }); k.both(() => { k.at(41, 22, 0, () => k.disc(9, 18, WH), RIGHT); k.at(45, 18, 0, () => k.at(0, 52, 0, () => k.plate(15, 104, 9, 6, WH, { e: 3 })), { rz: -8 }); }); k.at(0, 4, -17, () => pins(k)); k.at(37, -26, 0, () => slots(k, 0, 0, 0, 6, 18, 2.4, 7), RIGHT); });
  },
  antenna(k) {
    k.at(0, 7, 0, () => k.cyl(31, 14, BK, { r2: 25, e: 3 })); k.at(0, 17, 0, () => k.cyl(8, 8, GD, { steps: 6, e: 0.4 })); k.at(0, 20, 0, () => paddle(k, 165)); k.tube([[0, 4, -28], [10, 3, -60], [70, 3, -50], [90, 3, 10], [62, 5, 40]], 1.8, RUB);
    k.at(54, 6, 47, () => { k.disc(3.6, 18, RUB); k.at(0, 0, 13, () => { k.disc(5, 10, GD, { steps: 6, e: 0.4 }); k.disc(1, 15, GD); }); }, { ry: -50 });
  },
  wifiusb(k, { antenna } = {}) {
    k.at(0, 8, 0, () => { put(k, 0, 0, 0, 24, 11, 58, 4.5, BK); k.at(0, 0, 29, () => plugA(k)); k.at(0, 5.5, 0, () => { tag(k, 0, 6, 0, 14, 26, plastic('#4b4d53', 0.15), 4); dot(k, 0, -18, 0, 1.8, BLUE); tag(k, 0, -13, 0, 8, 1.6, GY, 0.8); }, TOP); if (antenna) { pole(k, 0, 0, -36, 7, 20, BK); k.at(0, 4, -36, () => paddle(k, 135)); } }, { ry: -62 });
  },
  wificard(k) {
    const H = plastic('#a5262b', 0.4); k.at(0, 45, 0, () => { k.plate(108, 64, 1.6, 2, PCB); tag(k, 4, -35, 0, 34, 8, PCB, 1, 1.6); row(13, 2.4, x => tag(k, 4 + x, -35.5, 0.8, 1.5, 6, GD, 0, 0.5)); k.at(6, 4, 9, () => k.plate(76, 48, 10, 4, H)); row(9, 8.4, x => bar(k, 6 + x, 4, 17, 2.4, 46, 8, H)); dot(k, -42, -24, 0.8, 4, GD); for (const s of [-26, 26]) dot(k, 48, s, 0.8, 2.4, DK); put(k, -44, 22, 3, 8, 12, 5, 1, DK);
      put(k, -56, 10, 4, 1.6, 118, 19, 0.6, SV); put(k, -50, 68, 4, 13, 1.6, 19, 0.6, SV); for (const y of [20, -16]) { pole(k, -60, y, 4, 4, 12, GD, { steps: 20 }); pole(k, -72, y, 4, 6, 14, BK); k.at(-80, y, 4, () => paddle(k, 118), { rz: y > 0 ? 8 : 24 }); } });
  },
  bluetoothdongle(k) { k.at(0, 4, 0, () => { put(k, 0, 0, -4, 15.5, 7.6, 10, 3, BK); plugA(k); k.at(0, 3.6, -4, () => tag(k, 0, 0, 0, 5, 1.4, BLUE, 0.7, 0.8), TOP); }, { ry: -30 }); },
  poeinjector(k, { ports } = {}) {
    k.at(0, 18, 0, () => { put(k, 0, 0, 0, 62, 32, 130, 6, BK); fit(k, ports, 0, -2, 65.3, 58, { gap: 5, step: 12 }); tag(k, 0, 9.5, 65, 46, 1.4, GY); k.at(0, 16, 0, () => { tag(k, 0, 8, 0, 44, 64, plastic('#d8dadc'), 3, 0.6); slots(k, 0, 14, 0.4, 4, 34, 2, 8, GY); dot(k, 0, -40, 0, 2.4, GREEN); tag(k, 0, -14, 0.5, 34, 8, plastic('#2f6fc2'), 1); }, TOP); }); k.tube([[0, 14, -62], [0, 10, -85], [40, 4, -95], [75, 4, -50], [78, 4, 10]], 3.6, RUB);
  },
  netplug(k) {
    const C = glass('#bcd4e2'), D = glass('#8fb2c8'), wires = ['Orange', 'White', 'Green', 'Blue', 'White', 'Green', 'Brown', 'White'];
    [[-15, 0, -25], [5, -8, 10], [26, 4, -40]].forEach(([x, z, ry]) => k.at(x, 6, z, () => { put(k, 0, 0, 0, 11.7, 8, 21.5, 0.6, C); row(8, 1.12, (q, i) => { tag(k, q, 1.2, 10.7, 0.5, 5, GD, 0, 0.5); k.at(q, 4, 7.4, () => tag(k, 0, 0, 0, 0.5, 6, GD, 0, 0.5), TOP); k.at(q, 4, -0.6, () => tag(k, 0, 0, 0, 0.75, 9, plastic(wires[i]), 0, 0.3), TOP); }); put(k, 0, 4.2, -7, 8, 0.8, 4, 0.3, D); k.at(0, -5, -2, () => k.plate(6, 16, 1, 0.5, C), { rx: -80 }); k.at(5.85, 0, 0, () => { tag(k, 0, 1, 0, 14, 0.5, D, 0, 0.3); tag(k, 0, -1.6, 0, 18, 0.5, D, 0, 0.3); }, RIGHT); }, { ry }));
  },
  patchpanel(k) {
    k.at(0, 24, 30, () => { k.plate(482, 44, 3, 1.5, BK); k.both(() => { for (const y of [-15, 15]) tag(k, 232, y, 1.5, 11, 6.5, plastic('#e8e2d8'), 3.2); }); row(4, 108, g => { tag(k, g, 14, 1.5, 98, 8, WH, 1); row(6, 16.6, x => { tag(k, g + x, 14, 2, 0.8, 8, GY, 0, 0.8); jack(k, g + x, -4, 1.5, false); dot(k, g + x, -15, 1.5, 1.4, GY); }); k.at(g, 0, -26, () => { k.plate(96, 24, 8, 1, WH); grille(k, 0, 0, 4, 16, 1.4, 20, 5.6, GY); }, BACK); }); put(k, 0, 0, -14, 432, 36, 24, 2, PCB); put(k, 0, -18, -50, 436, 2, 70, 0.8, BK); });
  },
  netcabinet(k) {
    const M = plastic('#34363b'), I = plastic('#55585e'); k.at(0, 260, 0, () => { k.both(() => { put(k, 291, 0, 0, 18, 500, 450, 4, M); bar(k, 235, 0, 190, 22, 440, 6, ST); row(16, 26, y => tag(k, 238, y, 193, 7, 7, DK, 0, 2)); }); for (const s of [-1, 1]) put(k, 0, s * 241, 0, 600, 18, 450, 4, M); put(k, 0, 0, -218, 580, 480, 14, 2, I); k.at(0, 251, 0, () => grille(k, 0, 0, 0, 12, 8, 200, 24), TOP); k.at(300.4, 60, 0, () => slots(k, 0, 0, 0, 8, 240, 7, 18), RIGHT);
      [150, 90, 20].forEach((y, i) => k.at(0, y, 200, () => { rackbox(k, 160, i ? BK : plastic('#5b5f66')); row(16, 22, x => { tag(k, x, 0, 0, 14, 12, i ? ST : GY, 1); tag(k, x, -0.6, 0.6, 10, 8, DK, 1); }); })); put(k, 0, -130, 70, 440, 110, 260, 4, BK); k.at(-130, -130, 200.8, () => k.screen(110, 60)); row(3, 50, x => dot(k, 80 + x, -130, 200, 14, GY, 4));
      row(9, 36, (x, i) => k.tube([[x - 6, 150, 204], [x, 120, 226], [x + 4, 90, 204]], 3, plastic(['Blue', 'Yellow', 'Red'][i % 3])));
      k.at(-298, 0, 228, () => k.at(285, 0, 0, () => { k.both(() => put(k, 270, 0, 0, 32, 490, 14, 4, M)); for (const s of [-1, 1]) put(k, 0, s * 230, 0, 540, 32, 14, 4, M); bar(k, 0, 0, 0, 512, 432, 5, glass('#3a4a55')); dot(k, 270, 0, 8, 9, SV, 5); }), { ry: -100 }); });
  },
  crimper(k) {
    const H = plastic('#2764a8', 0.55); k.at(0, 14, 0, () => { k.both(() => { k.tube([[8, 18, 0], [20, -10, 0], [34, -50, 0]], 6, ST); k.tube([[26, -30, 0], [40, -70, 0], [44, -120, 0], [38, -158, 0]], 10.5, H); k.at(37, -160, 0, () => k.ball(11, 8, 11, BK)); row(4, 14, y => k.at(44, -108 + y, 0, () => k.cyl(11.4, 5, BK))); });
      k.at(0, 45, 0, () => { k.shape([[-32, -38], [32, -38], [38, -10], [38, 42], [20, 52], [-20, 52], [-38, 42], [-38, -10]], 16, ST, { e: 2 }); k.at(0, 6, 8, () => { tag(k, 0, 18, 0, 46, 16, DK, 1); tag(k, 0, 14, 0.5, 13, 9, plastic('#e2e4e6')); row(8, 1.4, x => tag(k, x, 15, 1, 0.6, 6, GD, 0, 0.5)); tag(k, 0, -8, 0, 50, 10, DK, 1); tag(k, 0, -10, 0.5, 44, 4, SV); k.both(() => dot(k, 26, -30, 0, 4.5, BK, 3)); dot(k, 0, -32, 0, 8, BK, 4); dot(k, 0, -32, 2, 4, SV, 2); }); }); }, TOP);
  },
  hub(k, { color = 'Grey', ports, plug: end } = {}) {
    const all = known(typeof ports === 'number' ? Array(ports).fill('usba') : ports), n = all.length > 4 ? Math.ceil(all.length / 2) : all.length, sides = [all.slice(0, n), all.slice(n)], w = Math.max(84, ...sides.map(l => wide(l) + 14)), M = metal(color, 0.45);
    k.at(0, 9, 0, () => { put(k, 0, 0, 0, w, 15, 36, 2.5, M); sides.forEach((l, i) => k.at(0, 0, 0, () => k.at(0, 0, 18.2, () => k.ports(l, { gap: 6 })), { ry: i * 180 })); k.at(w / 2 - 10, 7.5, 0, () => dot(k, 0, 0, 0, 1.4, WH), TOP); for (const z of [-10, 10]) bar(k, 0, -8, z, w - 20, 2, 4, RUB);
      k.tube([[-w / 2, 0, 0], [-w / 2 - 28, 0, -2], [-w / 2 - 56, -4, 18], [-w / 2 - 50, -4, 52]], 2.6, RUB); put(k, -w / 2 - 4, 0, 0, 12, 8, 9, 3, RUB); k.at(-w / 2 - 47, -4, 72, () => plug(k, end, M), { ry: 8 }); });
  },
  adapter(k, { color = 'Black', from, to } = {}) {
    const M = plastic(color, 0.45), w = Math.max(27, (PORTS[to]?.[0] || 0) + 9), x = w / 2 + 34; k.at(0, 8, 0, () => { put(k, 0, 0, 0, w, 15, 44, 3, M); if (PORTS[to]) k.at(0, 0, 22.2, () => k.port(to)); k.at(0, 7.5, 2, () => tag(k, 0, 0, 0, w * 0.55, 22, mix(M, GY, 0.25), 4, 0.6), TOP); put(k, 0, 0, -24, 9, 7, 10, 3, RUB); k.tube([[0, 0, -24], [4, -2, -48], [x - 12, -3, -56], [x + 2, -3, -28], [x, -3, -4]], 2.5, RUB); k.at(x, -2, 16, () => plug(k, from, M)); });
  },
  splitterbox(k, { ports } = {}) {
    const all = known(ports), w = Math.max(130, wide(all, 12) + 52), x = 20; k.at(0, 14, 0, () => { put(k, 0, 0, 0, w, 22, 66, 3, CH); k.at(x, -1, 33.3, () => k.ports(all, { gap: 12 })); dot(k, -w / 2 + 12, 0, 33, 4, ST, 2); dot(k, -w / 2 + 24, 0, 33, 1.6, BLUE); k.at(0, 11, 0, () => { tag(k, -w / 2 + 27, 4, 0, 26, 26, ST, 4); slots(k, 24, 4, 0, 4, w * 0.42, 2.4, 7); }, TOP); k.both(() => put(k, w / 2 + 3, -9, 0, 14, 2, 24, 1, CH)); });
  },
  bulletcam(k, { color = 'White' } = {}) {
    const M = plastic(color, 0.4), hood = (R, S, n) => k.grid(24, 1, M, (u, v) => { const a = (0.1 + 0.8 * u) * Math.PI, r = v ? S : R, z = R === S ? (v - 0.5) * 176 : 88; return { p: [Math.cos(a) * r, Math.sin(a) * r, z], n: n ? [n * Math.cos(a), n * Math.sin(a), 0] : [0, 0, 1] }; });
    k.at(0, 90, 0, () => { k.disc(34, 150, M, { e: 5 }); k.at(0, 0, 14, () => { hood(41, 41, 1); hood(38, 38, -1); hood(38, 41, 0); }); k.at(0, 0, 75, () => { dot(k, 0, 0, 0, 29, GL, 1.4); k.at(0, 0, 2, () => eye(k, 12)); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; dot(k, 21 * Math.cos(a), 21 * Math.sin(a), 0.8, 3, IR, 1); } }); }, { rx: 8 });
    k.tube([[0, 66, -48], [0, 46, -66], [0, 40, -112]], 11, M); k.at(0, 40, -122, () => { k.disc(40, 16, M, { e: 4 }); for (let i = 0; i < 3; i++) { const a = i * 2.09 + 0.5; dot(k, 29 * Math.cos(a), 29 * Math.sin(a), 8, 4, GY); } });
  },
  domecam(k, { color = 'White' } = {}) {
    const M = plastic(color, 0.4); k.at(0, 78, 0, () => k.cyl(62, 18, M, { e: 3 })); k.at(0, 60, 0, () => k.cyl(50, 24, M, { r2: 60, e: 3 })); k.at(0, 48.5, 0, () => k.ring(44, 3, mix(M, GY, 0.4)), TOP); k.at(0, 48, 0, () => dome(k, 42, 42, glass('#15171c')), { rx: 180 });
    k.at(0, 48, 0, () => k.at(0, 0, 38, () => { k.disc(17, 8, M, { e: 2 }); k.at(0, 0, 4, () => eye(k, 12)); }), { rx: 32 }); for (let i = 0; i < 3; i++) k.at(0, 0, 0, () => dot(k, 0, 78, 62, 3, GY, 2), { ry: i * 120 + 40 });
  },
  turretcam(k, { color = 'White' } = {}) {
    const M = plastic(color, 0.4); k.at(0, 92, 0, () => k.cyl(58, 22, M, { e: 4 })); k.at(0, 74, 0, () => k.cyl(47, 22, M, { r2: 56, e: 3 })); k.lathe([[58.3, 83.5], [58.3, 85]], GY); k.at(0, 50, 0, () => { k.ball(44, 44, 44, M); k.at(0, 0, 41, () => { k.at(0, 0, -5, () => k.disc(31, 18, M, { e: 2 })); dot(k, 0, 0, 4, 28, GL, 1.6); k.at(-7, 3, 6, () => eye(k, 13)); dot(k, 15, 3, 4.8, 6, plastic('#e9dfb2', 0.15), 2); for (const x of [-8, 4]) dot(k, x, -18, 4.8, 3, IR, 1.4); }); }, { rx: 14 });
  },
  indoorcam(k, { color = 'White' } = {}) {
    const M = plastic(color, 0.35); k.at(0, 3, 0, () => k.cyl(37, 6, GY)); k.at(0, 22, 0, () => k.cyl(39, 34, M, { r2: 35, e: 5 })); k.at(0, 41, 0, () => k.cyl(30, 6, DK, { e: 0.5 })); k.at(0, 78, 0, () => { k.ball(42, 42, 42, M); k.both(() => k.at(36, 0, 0, () => k.disc(22, 12, M, { e: 5 }), RIGHT)); k.at(0, 0, 33, () => k.plate(54, 52, 20, 20, GL, { e: 5 })); k.at(0, 3, 43.5, () => eye(k, 15)); dot(k, 0, -18, 43, 1.8, BLUE); for (const x of [-20, 20]) dot(k, x, 6, 43, 2.2, IR); });
    tag(k, 0, 22, 37, 14, 2.4, DK, 1.2, 2); 
  },
  recorder(k, { ports } = {}) {
    k.at(0, 32, 0, () => { put(k, 0, 0, -4, 320, 50, 232, 3, CH); k.at(0, 0, 114, () => k.plate(324, 52, 12, 5, BK)); tag(k, 0, 5, 120, 310, 30, GL, 3); tag(k, 0, -16, 120, 310, 1.4, ST); row(4, 14, (x, i) => dot(k, -118 + x, 6, 120.6, 2.6, [BLUE, GREEN, GREEN, GY][i])); k.at(108, 5, 120.6, () => { k.ring(9, 1.2, GY); dot(k, 0, 0, 0, 5, GY, 2); }); k.at(0, 25, 0, () => k.both(() => slots(k, 80, 20, 0, 8, 90, 4, 11)), TOP); k.at(160, 0, 0, () => grille(k, 10, 0, 0, 12, 4, 30, 12), RIGHT);
      k.at(0, 0, 0, () => { fit(k, ports, 0, 0, 120.4, 290, { gap: 9 }); grille(k, -128, 0, 120, 3, 3, 26, 7); }, BACK); }); feet(k, 130, 84, 12);
  },
  doorbell(k) { k.at(0, 68, 0, () => { k.plate(50, 134, 24, 16, ST, { e: 4 }); tag(k, 0, 0, 12, 44, 128, GL, 14, 1); k.at(0, 38, 13, () => eye(k, 13)); slots(k, 0, 8, 12.6, 3, 18, 1.6, 4, GY); k.at(0, -32, 12.6, () => { k.ring(16, 1.8, BLUE); dot(k, 0, 0, 0, 13.5, plastic('#4c4e54', 0.25), 4); tag(k, 0, -2.4, 2, 9, 7, WH, 1); k.at(0, 1.4, 2, () => k.shape([[-6.6, 0], [6.6, 0], [0, 5.4]], 0.8, WH, { e: 0 })); }); }); },
  printer(k, { color, kind = 'laser', scan = true, tank, ports } = {}) { const c = color || (kind === 'receipt' || kind === '3d' ? 'Black' : 'White'); (printers[kind] || printers.laser)(k, c, plastic(c, 0.45), scan, tank); const [y, z, w, big] = { inkjet: [60, 165, 260, 1.4], '3d': [30, 200, 300, 2], receipt: [40, 95, 110, 1], plotter: [815, 160, 700, 2.6], photo: [34, 65, 130, 1] }[kind] || [70, 180, 260, 1.4]; k.at(0, 0, 0, () => fit(k, ports, 0, y, z + 0.3, w, { big }), BACK); },
  toner(k, { tint = 'Black' } = {}) {
    const T = tints(tint), n = T.length, w = 240 / n; k.at(0, 48, 0, () => { put(k, 0, 8, -18, 320, 62, 84, 14, BK); put(k, 0, -22, 4, 326, 34, 90, 8, CH); pole(k, 0, -14, 48, 14, 306, plastic('#2f8f8c', 0.12)); pole(k, 0, 5, 42, 7, 310, RUB); k.both(() => put(k, 160, -10, 24, 12, 62, 92, 8, CH)); pole(k, 168, -14, 48, 9, 6, GY); k.at(168, 6, -14, () => ribs(k, 18, 8, 22, GY, 1.4), { rz: 90 }); pole(k, 168, 6, -14, 17, 8, GY);
      T.forEach((t, i) => k.at((i - (n - 1) / 2) * w, 39.4, -18, () => { k.plate(w, 50, 1.4, 4, plastic(t === 'Black' ? '#4a4d53' : TINTS[t], 0.3), { e: 0 }); tag(k, 0, 0, 0.8, w * 0.5, 28, WH, 3); slots(k, 0, 0, 1.3, 3, w * 0.36, 2.4, 7, GY); }, TOP)); k.tube([[-46, 34, -56], [-40, 56, -66], [40, 56, -66], [46, 34, -56]], 5, plastic(n > 1 || tint === 'Black' ? 'Grey' : TINTS[T[0]])); });
  },
  inkcartridge(k, { tint = 'Black' } = {}) {
    const T = tints(tint), n = T.length; k.at(0, 40, 0, () => { put(k, 0, 0, 0, 38, 48, 62, 4, BK); put(k, 0, 25, 2, 40, 9, 66, 3, CH); T.forEach((t, i) => { const s = i - (n - 1) / 2, m = plastic(t === 'Black' ? '#4a4d53' : TINTS[t], 0.3); k.at(s * 30 / n, 29.4, 2, () => tag(k, 0, 0, 0, 30 / n, 52, m, 1.5, 1.6), TOP); tag(k, s * 30 / n, 4, 31, 30 / n, 30, m, 1.5); k.at(19, 1, -s * 46 / n, () => tag(k, 0, 0, 0, 46 / n, 28, m, 2), RIGHT); }); tag(k, 0, 6, 31.5, 18, 9, WH, 2); k.at(19.5, 1, 0, () => tag(k, 0, 0, 0, 24, 10, WH, 2), RIGHT);
      put(k, 0, -29, 12, 26, 14, 30, 2, BK); put(k, 0, -37, 12, 20, 3, 24, 1, ST); k.at(0, -26, 27, () => { tag(k, 0, 0, 0, 22, 11, plastic('#a56a35', 0.4), 1); row(6, 3.2, x => row(3, 3, y => tag(k, x, y, 0.5, 2.2, 1.9, GD, 0.4, 0.5))); }); });
  },
  inkbottle(k, { tint = 'Black' } = {}) {
    const T = tints(tint), n = T.length, C = plastic(TINTS[T[0]], 0.3), a = u => (u - 0.5) * 1.3; k.lathe([[0, 0], [23, 0], [25, 2], [25, 88], [24, 94], [19, 101], [12, 105], [12, 110]], n > 1 ? WH : plastic(TINTS[T[0]], 0.2)); T.forEach((t, i) => k.lathe([[25.4, 16 + i * 58 / n], [25.4, 16 + (i + 1) * 58 / n]], n > 1 ? plastic(TINTS[t], 0.3) : PAPER)); k.grid(12, 1, n > 1 ? PAPER : C, (u, v) => ({ p: [25.8 * Math.sin(a(u)), 28 + v * 34, 25.8 * Math.cos(a(u))], n: [Math.sin(a(u)), 0, Math.cos(a(u))] }));
    k.at(0, 43, 26, () => { const m = n > 1 ? C : PAPER; k.disc(5, 0.8, m, { e: 0.1, steps: 24 }); k.at(0, 4, 0, () => k.shape([[-4.4, -2], [4.4, -2], [0, 7]], 0.8, m, { e: 0 })); }); k.at(0, 117, 0, () => { k.cyl(16, 18, BK, { e: 1.5 }); ribs(k, 16.2, 14, 30, BK, 0.5); }); k.at(0, 133, 0, () => k.cyl(8, 16, BK, { r2: 5, e: 1 }));
  },
  ribbon(k) {
    const core = plastic('#c39a6a', 0.9), F = plastic('#1c1c20', 0.12), roll = (y, z, r) => { pole(k, 0, y, z, r, 104, F, { e: 0.6 }); pole(k, 0, y, z, 15.4, 118, core, { e: 0.4 }); pole(k, 0, y, z, 12.5, 119, DK, { e: 0.1 }); }; roll(33, -45, 32); roll(20, 50, 18);
    k.grid(1, 24, F, (u, v) => ({ p: [(u - 0.5) * 104, 65.2 - 27.4 * v - 9 * Math.sin(v * Math.PI), -45 + 95 * v], n: [0, 0.95, 0.3] }));
  },
  drum(k) {
    k.at(0, 34, 0, () => { put(k, 0, -18, -24, 340, 26, 70, 6, CH); put(k, 0, 8, -50, 340, 44, 20, 6, CH); pole(k, 0, 6, 4, 21, 316, plastic('#2a9a92', 0.08)); pole(k, 0, 22, -24, 7, 316, RUB); k.both(() => { put(k, 166, 0, -14, 14, 58, 88, 9, CH); pole(k, 174, 6, 4, 10, 6, WH); pole(k, 176, 6, 4, 4, 4, DK); }); k.at(152, 6, 4, () => ribs(k, 24, 10, 36, WH, 1.4), { rz: 90 }); k.at(0, 30.2, -50, () => { tag(k, 0, 0, 0, 120, 12, plastic('#2f6fc2'), 3); tag(k, 100, 0, 0, 40, 12, WH, 2); }, TOP); row(2, 200, x => put(k, x, 14, -66, 50, 14, 18, 5, GY)); });
  },
  flatbed(k) {
    const w = 430, d = 290; put(k, 0, 24, 0, w, 40, d, 9, BK); k.at(0, 44, 0, () => { tag(k, 0, -4, 0, w - 50, d - 50, WH, 3); tag(k, 0, -4, 0.6, w - 78, d - 72, glass('#4b6a76'), 1, 1); tag(k, -100, -4, 1, 12, d - 76, glow('#d8f4ff'), 0, 1.6); }, TOP); k.at(0, 46, -d / 2 + 8, () => k.at(0, d / 2 - 6, -8, () => { k.plate(w, d, 16, 9, BK, { e: 4 }); tag(k, 0, 0, 8, w - 40, d - 44, WH, 4, 1.4); }), { rx: -24 }); k.both(() => pole(k, 150, 42, -d / 2 + 4, 9, 50, ST));
    row(4, 30, (x, i) => dot(k, 120 + x, 26, d / 2, 8, i ? GY : GREEN, 2.5)); tag(k, -120, 26, d / 2, 110, 2, ST); feet(k, 180, 110, 12);
  },
  feederscanner(k) {
    put(k, 0, 62, -10, 300, 112, 130, 24, WH); put(k, 0, 70, 22, 290, 92, 90, 22, CH); tag(k, 0, 34, 67, 236, 12, DK, 3, 2); put(k, 0, 12, 100, 236, 8, 130, 4, CH); k.at(0, 22, 118, () => sheet(k, 210, 110), { rx: -85 }); k.at(0, 180, -66, () => { k.plate(236, 170, 8, 12, CH); for (let i = 0; i < 3; i++) k.at(i * 3 - 3, 16 + i * 3, 6 + i * 1.6, () => sheet(k, 210, 190)); slots(k, 0, 40, 10.2, 8, 160, 3, 14, GY); k.both(() => put(k, 112, -50, 10, 8, 60, 12, 3, GY)); }, { rx: -24 });
    k.at(104, 76, 67, () => { k.plate(50, 60, 3, 8, GL); k.at(0, 12, 1.9, () => k.screen(34, 20)); dot(k, 0, -14, 1.6, 8, BLUE, 2.4); }); dot(k, -118, 92, 67, 4, GREEN, 2);
  },
  handscanner(k) {
    const Y = plastic('#e0a02c', 0.5); k.at(0, 152, 10, () => { k.loft([{ z: -62, w: 26, h: 20, p: 2.6, y: -6 }, { z: -48, w: 50, h: 42, p: 2.8, y: -2 }, { z: 0, w: 56, h: 46, p: 3 }, { z: 42, w: 70, h: 44, p: 4 }, { z: 62, w: 74, h: 42, p: 5 }], BK); k.at(0, 0, 62, () => { k.plate(74, 43, 6, 8, RUB, { e: 2 }); tag(k, 0, 0, 3, 60, 29, glass('#7c1418'), 4, 1); tag(k, 0, 0, 3.6, 52, 2.4, glow('#ff4038'), 1); }); k.at(0, 23, -6, () => { tag(k, 0, 0, 0, 26, 44, Y, 8, 1.6); dot(k, 0, -14, 1, 4, GREEN, 1.4); }, TOP); }, { rx: 8 });
    k.at(0, 70, 0, () => k.loft([{ z: -62, w: 44, h: 50, y: 26, p: 2.8 }, { z: -40, w: 38, h: 42, y: 22, p: 2.6 }, { z: 10, w: 34, h: 38, y: 12, p: 2.4 }, { z: 50, w: 38, h: 48, y: 4, p: 2.4 }, { z: 78, w: 40, h: 60, p: 2.4 }], plastic('#3a3c41', 0.8)), TOP); k.at(0, 108, 18, () => k.plate(14, 34, 12, 5, Y, { e: 3 }), { rx: 16 }); k.tube([[0, 12, -28], [0, -6, -34], [0, -16, -60], [30, -18, -100], [80, -18, -90]], 3.2, RUB);
  },
  pos(k, { ports } = {}) {
    const cols = ['#d98a4a', '#3f7a52', '#2f5f9e', '#b3262b']; put(k, 0, 10, 0, 230, 20, 200, 10, BK); put(k, 0, 80, -40, 90, 150, 40, 14, BK, { rx: -10 }); k.at(0, 215, 0, () => { k.plate(360, 225, 30, 10, BK, { e: 4 }); tag(k, 0, 0, 15, 346, 211, GL, 5); k.at(0, 4, 15.8, () => { tag(k, 0, 0, 0, 326, 190, glow('#efe6da')); tag(k, 0, 86, 0.8, 326, 18, glow('#6b4630')); row(4, 40, (y, j) => row(5, 40, (x, i) => tag(k, x - 58, y - 10, 0.8, 34, 34, glow(cols[(i + j * 2) % 4]), 4))); tag(k, 106, 14, 0.8, 98, 110, glow('#ffffff'), 3); row(5, 18, (y, i) => tag(k, 92, 22 + y, 1.6, 58 - i % 2 * 14, 5, glow('#9d958a'))); tag(k, 106, -66, 0.8, 98, 34, glow('#3f9a5a'), 5); }); put(k, 190, 8, -4, 18, 150, 34, 5, CH); tag(k, 190, 8, 13, 4, 140, DK); k.at(0, 0, 0, () => { tag(k, 0, 66, 15, 240, 40, CH, 5); fit(k, ports, 0, 66, 15.8, 230, { big: 1.2 }); }, BACK); }, { rx: -14 });
  },
  labelprinter(k) {
    put(k, 0, 66, 0, 176, 128, 200, 18, plastic('#e4e5e6', 0.45)); put(k, 0, 112, -8, 178, 60, 186, 20, plastic('#4a4d53')); k.at(0, 142.4, -14, () => tag(k, 0, 0, 0, 100, 90, GL, 10, 1.4), TOP); tag(k, 0, 72, 100, 130, 10, DK, 3, 1.6); dot(k, 66, 106, 85, 8, GREEN, 3); k.at(88, 46, 0, () => grille(k, 20, 0, 0, 8, 4, 30, 12), RIGHT);
    k.at(0, 72, 100, () => { k.grid(1, 14, PAPER, (u, v) => ({ p: [(u - 0.5) * 108, -46 * v * v, 96 * v], n: [0, 0.8, 0.6] })); const on = (v, fn) => k.at(0, -46 * v * v + 1.2, 96 * v, fn, { rx: -90 + Math.atan(0.96 * v) * 57.3 }); on(0.7, () => row(14, 5.7, (x, i) => tag(k, x, 0, 0, 5.7 * (0.3 + (i * 7 % 5) / 9), 22, DK))); on(0.3, () => { slots(k, -16, 0, 0, 2, 56, 3, 8, BK); tag(k, 36, 0, 0, 16, 16, BK); }); });
  },
  paperrolls(k) {
    const E = plastic('#d0cdc5', 0.9), K = plastic('#a98152', 0.9), face = () => { swirl(k, E); dot(k, 0, 0, 0, 9.5, K, 1.2); dot(k, 0, 0, 0.8, 7, DK, 1); }; for (const [x, y] of [[-41, 40], [41, 40], [0, 110]]) k.at(x, y, 0, () => { k.disc(40, 80, PAPER, { e: 0.8 }); k.at(0, 0, 40, face); });
    k.at(112, 40, 52, () => { k.cyl(40, 80, PAPER, { e: 0.8 }); k.at(0, 40, 0, face, TOP); }); k.grid(16, 1, PAPER, (u, v) => ({ p: [112 - 85 * u, v * 79, 92 + 8 * u * u], n: [0, 0, 1] }));
  },
  ups(k, { outlets = 0 } = {}) {
    put(k, 0, 108, 0, 130, 204, 320, 8, BK); k.at(0, 108, 160, () => { k.plate(130, 206, 16, 9, CH, { e: 4 }); tag(k, 0, 44, 8, 84, 60, GL, 6); k.at(0, 44, 8.6, () => { tag(k, 0, 0, 0, 70, 46, glow('#4f93d8'), 2); tag(k, -14, 4, 0.6, 26, 16, ICE, 1); row(4, 6, (x, i) => tag(k, 18 + x, -4 + i * 2.5, 0.6, 4, 8 + i * 5, ICE)); tag(k, -8, -14, 0.6, 38, 3, ICE); }); k.at(0, -8, 8, () => { k.ring(13, 1.6, GREEN); dot(k, 0, 0, 0, 11, GY, 4); }); slots(k, 0, -62, 8, 6, 90, 3.4, 9); });
    k.at(65, 148, 20, () => slots(k, 0, 0, 0, 7, 180, 5, 13), RIGHT); k.at(0, 108, -160, () => { const c = outlets > 8 ? 3 : 2, r = Math.ceil(outlets / c), q = c > 2 ? 41 : 48; for (let i = 0; i < outlets; i++) { const x = (i % c - (c - 1) / 2) * (q + 1), y = 98 - q / 2 - Math.floor(i / c) * Math.min(q + 3, 194 / r); tag(k, x, y, 0, q - 3, q - 4, GY, 4); socket(k, x, y, 0.7); } if (!r) slots(k, 0, 30, 0, 6, 80, 4, 12); }, BACK); k.both(() => { for (const z of [-120, 120]) put(k, 50, 4, z, 24, 8, 40, 2, RUB); });
  },
  powerstrip(k, { outlets = 4, ports } = {}) {
    const p = 52, all = known(ports), cols = Math.ceil(all.length / 4), L = 20 + cols * 22, w = outlets * p + L + 8; k.at(0, 20, 0, () => { k.plate(w, 66, 32, 12, WH, { e: 4 }); k.at(-w / 2, 0, 16, () => { row(outlets, p, x => { const q = L + outlets * p / 2 + x; tag(k, q, 0, 0, 47, 54, plastic('#d5d7d8'), 6); socket(k, q, -5, 0.6); put(k, q, 20.5, 1, 14, 5, 4, 1, RED); }); dot(k, 11, 0, 0, 4, glow('#ff6a4a'), 1.6); all.forEach((t, i) => k.at(29 + Math.floor(i / 4) * 22, (1.5 - i % 4 - (4 - Math.min(4, all.length - Math.floor(i / 4) * 4)) / 2) * 13, 0.3, () => k.port(t))); }); }, TOP);
    k.tube([[-w / 2, 18, 0], [-w / 2 - 30, 14, 0], [-w / 2 - 55, 5, 30], [-w / 2 - 30, 5, 75], [-w / 2 + 20, 10, 82]], 4.2, WH); k.at(-w / 2 + 40, 10, 82, () => { k.plate(48, 46, 18, 10, WH, { e: 3 }); k.at(0, 0, -9, () => pins(k)); }, { rx: 90 });
  },
  inverter(k) {
    const B = metal('#2f62a6', 0.45); k.at(0, 42, 0, () => { put(k, 0, 0, 0, 180, 64, 250, 6, B); row(12, 14, x => bar(k, x, 35, 0, 4, 8, 246, B)); k.both(() => { row(4, 14, y => bar(k, 93, y, 0, 8, 4, 246, B)); put(k, 104, -34, 0, 26, 3, 180, 1, BK); }); for (const s of [-1, 1]) put(k, 0, 2, s * 126, 196, 78, 8, 4, BK); k.at(0, 0, 130, () => { tag(k, -46, 0, 0, 52, 52, WH, 5, 1.6); socket(k, -46, -1, 1); tag(k, 8, 10, 0, 18, 26, GY, 3); put(k, 8, 10, 2, 13, 20, 5, 2, RED); dot(k, 26, 14, 0, 2.6, GREEN); dot(k, 26, 4, 0, 2.6, RED); k.at(62, 0, 2, () => k.blades(50, 8, GY, GY)); });
      [['#b3262b', 1], ['#222326', -1]].forEach(([c, s]) => { const m = plastic(c); k.at(s * 34, 0, -138, () => k.disc(9, 22, m)); k.tube([[s * 34, 0, -140], [s * 34 + 8, -10, -180], [130 + s * 14, -34, -170], [146 + s * 14, -36, -60], [146 + s * 16, -36, 40]], 5, m); for (const t of [-1, 1]) k.at(146 + s * 16 + t * 4, -34, 66, () => k.plate(8, 62, 8, 3, m, { e: 2 }), { rx: -90, ry: t * 5 }); k.at(146 + s * 16, -34, 52, () => k.disc(3, 5, ST), { rx: 90 }); }); });
  },
  powerstation(k, { ports, outlets = 0 } = {}) {
    const O = plastic('Orange'), M = plastic('#3b3d42'); k.at(0, 112, 0, () => { put(k, 0, 0, 0, 300, 200, 200, 18, M); k.both(() => put(k, 142, 0, 0, 26, 206, 206, 12, O)); k.at(0, 0, 100, () => { k.plate(244, 168, 4, 8, BK); tag(k, 0, 44, 2, 92, 52, GL, 5); k.at(-16, 44, 3, () => { k.ring(17, 2.4, GREEN, { from: -200, to: 60 }); tag(k, 0, 0, 0, 9, 16, WARM, 2); row(3, 10, y => tag(k, 40, y, 0, 18, 3, ICE, 1)); }); [[-84, 42], [84, 42], [-84, -14], [84, -14]].slice(0, outlets).forEach(([x, y]) => { tag(k, x, y, 2, 52, 52, GY, 6, 1.6); socket(k, x, y - 1, 3); }); fit(k, ports, 0, -20, 2.4, outlets > 2 ? 110 : 210, { big: 1.2, gap: 9 }); row(3, 34, (x, i) => dot(k, x, -62, 2, 8, i ? GY : O, 3)); });
      k.at(155, 0, 0, () => slots(k, 0, 0, 0, 8, 110, 5, 14), RIGHT); k.tube([[-112, 96, 0], [-104, 136, 0], [0, 142, 0], [104, 136, 0], [112, 96, 0]], 11, BK); }); k.both(() => { for (const z of [-70, 70]) put(k, 110, 6, z, 40, 12, 24, 4, RUB); });
  },
  rackpdu(k) { k.at(0, 24, 50, () => { rackbox(k, 60, BK); row(7, 48, x => { tag(k, 34 + x, 0, 0, 42, 38, GY, 4, 1); socket(k, 34 + x, -1, 0.7); }); tag(k, -168, 0, 0, 24, 30, DK, 3); put(k, -168, 0, 1, 17, 23, 6, 2, RED); dot(k, -200, 8, 0, 2.6, GREEN); dot(k, -200, -8, 0, 5, GY, 2); }); k.tube([[-150, 24, -8], [-150, 18, -50], [-60, 5, -90], [60, 5, -80]], 5, RUB); },
  shredder(k) {
    const rnd = (i, q) => { const a = Math.sin(i * q) * 4375; return a - Math.floor(a); }; k.at(0, 290, 0, () => taper(k, 330, 210, 290, 180, 280, CH), TOP); put(k, 0, 318, 0, 345, 76, 225, 22, BK); k.at(0, 356, 0, () => { tag(k, 0, 6, 0, 250, 26, ST, 8, 1.6); tag(k, 0, 6, 1, 232, 12, DK, 5, 1.2); tag(k, 0, -60, 0, 120, 26, GL, 8, 1.6); row(3, 22, (x, i) => dot(k, x - 14, -60, 1, 4, i ? GY : GREEN, 1.4)); put(k, 42, -60, 3, 20, 14, 6, 4, GY); }, TOP);
    k.at(0, 160, 98.5, () => { tag(k, 0, 0, 1, 150, 170, glass('#7b868e'), 14, 3); for (let i = 0; i < 60; i++) k.at((rnd(i, 12.9) - 0.5) * 112, -62 + rnd(i, 78.2) * 70, 3 + i * 0.06, () => k.plate(4, 32, 0.6, 0, i % 7 ? PAPER : plastic('#9fc0da'), { e: 0 }), { rz: rnd(i, 12.9) * 300 }); }, { rx: 3 }); k.at(0, 400, -6, () => { sheet(k, 210, 140); row(5, 20, (y, i) => tag(k, i % 2 ? -20 : 0, y + 14, 0.6, i % 2 ? 130 : 170, 4, GY)); }, { rx: -4 }); k.both(() => { for (const z of [-70, 70]) pole(k, 120, 7, z, 14, 14, RUB, { e: 4 }); });
  },
  remote(k) {
    const B = plastic('#6a6d73'), z = 8.5; k.at(0, 9, 0, () => { k.plate(46, 178, 17, 14, BK, { e: 5 }); dot(k, -12, 74, z, 5.5, RED, 2.4); dot(k, 12, 74, z, 5.5, GY, 2.4); k.at(0, 44, z, () => { k.ring(14, 3.4, B); dot(k, 0, 0, 0, 8, GY, 3); for (let i = 0; i < 4; i++) k.at(0, 0, 3.5, () => k.at(0, 14, 0, () => k.shape([[-1.8, -1], [1.8, -1], [0, 1.6]], 0.6, WH, { e: 0 })), { rz: i * 90 }); }); k.both(() => { k.at(12, 8, z, () => k.plate(10, 24, 4, 5, B)); tag(k, 12, 14, z + 2, 5, 1.2, WH); }); tag(k, 12, 14, z + 2.2, 1.2, 5, WH); k.at(0, -30, 0, () => squares(k, 3, 4, 13, 11, 9.5, 7.5, z, B)); row(4, 9.6, (x, i) => tag(k, x, -62, z, 7, 4, plastic(['Red', 'Green', 'Yellow', 'Blue'][i]), 1.5, 2)); }, TOP);
  },
  torch(k) {
    const M = metal('#4a4c52', 0.45); k.at(0, 22, 0, () => { k.at(0, 0, 0, () => { k.lathe([[0, -78], [11, -78], [13, -76], [13, -58], [12, -56], [12, 24], [13, 28], [20, 42], [21, 44], [21, 68], [20, 70], [17.5, 70], [12, 58], [4, 56]], M); k.at(0, -16, 0, () => ribs(k, 12.6, 62, 34, M, 0.6)); row(3, 6, y => k.lathe([[21.2, 55 + y], [21.2, 57 + y]], DK)); k.at(0, -67, 0, () => ribs(k, 13.4, 14, 26, RUB, 0.5)); }, { rx: 90 }); dot(k, 0, 0, 66, 16.5, glow('#fff0c4'), 1); dot(k, 0, 0, 66.6, 7, glow('#ffffff'), 1); k.at(0, 12.6, 22, () => { k.plate(11, 14, 4, 5, RUB); dot(k, 0, 0, 2, 2.4, GREEN); }, TOP); k.tube([[0, -2, -76], [6, -12, -98], [30, -19, -104], [44, -19, -84], [24, -19, -70], [6, -14, -84], [0, -2, -76]], 1.4, RUB); });
  },
  calculator(k) {
    const seg = { 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd' }, at = { a: [0, 6, 1], g: [0, 0, 1], d: [0, -6, 1], f: [-3.4, 3], b: [3.4, 3], e: [-3.4, -3], c: [3.4, -3] };
    k.at(0, 12, 0, () => { k.plate(104, 152, 14, 9, BK, { e: 3 }); k.at(0, 0, 7, () => { tag(k, 0, 48, 0, 90, 44, plastic('#4a4d53', 0.3), 5); tag(k, 0, 43, 0.6, 80, 24, plastic('#b9c8ae', 0.25), 2); tag(k, 22, 62, 0.6, 36, 8, glass('#3a2a34'), 1); [1, 2, 3, 4, 5].forEach((n, i) => { for (const s of seg[n]) { const [x, y, flat] = at[s]; tag(k, -14 + i * 11 + x, 43 + y, 1.2, flat ? 5.4 : 1.3, flat ? 1.3 : 5.2, DK); } }); k.at(0, -26, 0, () => squares(k, 5, 5, 18, 17, 14.5, 12, 1.4, (i, j) => !i && j === 4 ? plastic('Orange') : i > 3 || j === 4 ? plastic('#8a8d93') : plastic('#e6e6e2'))); }); }, { rx: -86 });
  },
  intercom(k) {
    k.at(-40, 85, 0, () => { k.plate(220, 150, 22, 12, WH, { e: 4 }); tag(k, -18, 0, 11, 172, 112, GL, 5); k.at(-18, 0, 11.8, () => k.screen(160, 96)); row(4, 25, (y, i) => dot(k, 88, y + 8, 11, 8.5, [RED, GY, GY, plastic('Green')][i], 3)); slots(k, 88, -52, 11, 4, 16, 1.8, 4.5); });
    k.at(128, 82, 10, () => { k.plate(62, 144, 24, 8, SV, { e: 3 }); tag(k, 0, 38, 12, 48, 48, GL, 8); k.at(0, 40, 13.4, () => eye(k, 14)); slots(k, 0, 2, 12, 5, 30, 2, 5); k.at(0, -38, 12, () => { k.ring(15, 1.6, BLUE); dot(k, 0, 0, 0, 13, ST, 4); }); });
  },
  bulb(k) {
    const W = { color: [1.15, 1.02, 0.74], metal: 0, rough: 0.35 }; k.at(0, 4, 0, () => k.cyl(6, 8, BK, { r2: 10 })); k.lathe([[8, 8], ...Array.from({ length: 25 }, (_, i) => [12.2 + Math.cos(i * Math.PI / 3), 9 + i * 0.85]), [13, 31]], SV); k.lathe([[13.4, 30], [14, 34], [20, 48], [28, 62], [30, 66]], WH); for (let i = 0; i < 14; i++) k.at(0, 0, 0, () => k.at(0, 48, 20.4, () => tag(k, 0, 0, 0, 2, 20, GY, 1), { rx: 30 }), { ry: i * 360 / 14 }); k.lathe([[30, 66], [30.6, 72], [29.6, 84], [26, 95], [19, 104], [10, 109], [0, 110.5]], W);
  },
  wallswitch(k) { k.at(0, 45, 0, () => { k.plate(88, 88, 9, 6, WH, { e: 2.5 }); row(2, 33, x => { tag(k, x, 0, 4.5, 33, 64, GY, 2); k.at(x, 0, 5.6, () => { k.plate(31, 62, 5, 2, WH, { e: 1.2 }); tag(k, 0, 23, 2.5, 9, 2.2, x < 0 ? BLUE : GY, 1); }, { rx: x < 0 ? 4 : -4 }); }); k.at(0, 0, -14, () => k.plate(64, 64, 24, 4, GY)); }); },
  sensor(k) {
    k.at(-14, 52, 0, () => { k.plate(62, 102, 30, 14, WH, { e: 6 }); k.at(0, 16, 12, () => { const L = (a, b, r = 24.4) => ({ p: [r * Math.cos(b) * Math.sin(a), r * Math.sin(b), 0.76 * r * Math.cos(b) * Math.cos(a)], n: [Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a)] }); k.ball(24, 24, 18, plastic('#e4e7e5', 0.25)); for (let i = -2; i < 3; i++) { k.grid(24, 1, GY, (u, v) => L((u - 0.5) * 3, i * 0.42 + v * 0.04)); k.grid(1, 20, GY, (u, v) => L(i * 0.45 + u * 0.04, (v - 0.5) * 2.8)); } }); dot(k, 0, -24, 15, 2.4, glow('#ff6a4a')); tag(k, 0, -36, 15, 20, 1.2, GY); });
    k.at(44, 32, 6, () => { k.plate(26, 62, 13, 5, WH, { e: 2.5 }); dot(k, 0, 18, 6.5, 1.8, BLUE); }); k.at(66, 32, 6, () => k.plate(12, 44, 12, 4, WH, { e: 2.5 }));
  },
  airpurifier(k) {
    k.at(0, 165, 0, () => k.cyl(105, 320, WH, { e: 12 })); k.at(0, 4, 0, () => k.cyl(98, 10, RUB)); const G = plastic('#8f9297'); for (let r = 0; r < 9; r++) for (let i = 0; i < 24; i++) k.at(0, 34 + r * 18, 0, () => tag(k, 0, 0, 104.8, 5, 11, G, 2.4), { ry: (i + r % 2 / 2) * 15 });
    k.at(0, 325, 0, () => { dot(k, 0, 0, 0, 84, DK, 1.4); for (let i = 1; i < 7; i++) k.at(0, 0, 2, () => k.ring(27 + i * 9, 1.7, CH)); for (let i = 0; i < 12; i++) k.at(0, 0, 1.6, () => tag(k, 0, 56, 0, 3, 56, CH), { rz: i * 30 }); dot(k, 0, 0, 2, 28, plastic('#2c2e33', 0.2), 5); k.at(0, 0, 5, () => { k.ring(20, 1.6, GREEN); row(2, 9, x => tag(k, x, 0, 0, 5, 11, ICE, 1.5)); }); }, TOP); dot(k, 0, 238, 104.8, 5, BLUE, 1.6);
  },
  doorlock(k) {
    k.at(0, 160, 0, () => { k.plate(74, 310, 26, 14, plastic('#3a3c41', 0.35), { e: 4 }); tag(k, 0, 62, 13, 64, 170, GL, 10); k.at(0, 134, 14, () => eye(k, 8)); row(4, 24, (y, j) => row(3, 19, (x, i) => { dot(k, x, y + 66, 13.6, 6.6, plastic('#30343c', 0.2), 1); dot(k, x, y + 66, 14.2, 2.2, j || i === 1 ? ICE : GY); })); k.at(0, -52, 13, () => { k.disc(26, 12, ST, { e: 3 }); k.at(0, 0, 22, () => k.disc(11, 40, ST)); k.at(52, 0, 40, () => k.plate(128, 22, 14, 10, ST, { e: 5 })); k.at(0, 0, 47, () => { k.ring(8.4, 1, BLUE); dot(k, 0, 0, 0, 7, GL, 1.4); }); }); dot(k, 0, -118, 13, 9, SV, 3); tag(k, 0, -118, 14.6, 2.4, 9, DK, 1); });
  },
  smartplug(k) { k.at(0, 36, 0, () => { k.plate(62, 66, 44, 16, WH, { e: 6 }); tag(k, 0, 0, 22, 50, 54, plastic('#dcdedf'), 12); socket(k, 0, -3, 22.6); k.at(31, 8, 6, () => dot(k, 0, 0, 0, 6, GY, 3), RIGHT); tag(k, 0, 22, 22.6, 12, 2.4, BLUE, 1.2); k.at(0, 0, -22, () => pins(k)); }); },
  slr(k, { color = 'Black' } = {}) {
    const M = plastic(color, 0.5), T = color === 'Black' ? M : RUB; k.at(0, 48, 0, () => { put(k, 4, 0, 0, 128, 88, 44, 12, M); put(k, 4, -6, 0, 129.2, 56, 45.2, 8, RUB); k.at(-50, -2, 14, () => k.loft([{ z: -42, w: 34, h: 42, p: 2.8 }, { z: 0, w: 34, h: 46, p: 2.8 }, { z: 34, w: 33, h: 46, p: 2.8, y: -2 }, { z: 46, w: 28, h: 34, p: 2.6 }], T), TOP); put(k, 6, 48, -2, 56, 26, 46, 10, M); put(k, 6, 47, 18, 40, 16, 18, 6, M); k.at(6, 61, -6, () => { tag(k, 0, 0, 0, 20, 20, SV, 1, 1.4); tag(k, 0, 0, 1, 11, 18, DK); }, TOP);
      k.at(-50, 45, 18, () => { k.cyl(8, 5, SV); k.at(0, 3, 0, () => k.cyl(5, 3, SV)); }); k.at(50, 48, -2, () => { k.cyl(12, 10, BK); ribs(k, 12, 8, 30, BK, 0.5); k.at(0, 5, 0, () => dot(k, 0, 4, 0, 1.4, WH), TOP); }); k.at(-38, 47, -8, () => { k.cyl(9, 6, BK); ribs(k, 9, 5, 24, BK, 0.5); });
      k.at(8, -2, 22, () => { k.at(0, 0, 2, () => k.disc(33, 8, ST)); k.at(0, 0, 0, () => { k.lathe([[31, 0], [31, 14], [33, 17], [34, 46], [36, 50], [36, 66], [33, 68], [30, 68], [26, 60], [0, 60]], plastic('#232427', 0.5)); k.at(0, 31, 0, () => ribs(k, 34.2, 22, 46, RUB, 0.8)); k.lathe([[31.3, 8], [31.3, 10]], WH); k.lathe([[36.3, 57], [36.3, 59]], RED); }, { rx: 90 }); k.at(0, 0, 60, () => { k.ring(25, 1.4, CH); k.ball(24, 24, 5, NAVY); }); k.at(0, 0, 64.6, () => k.ball(10, 10, 1, PLUM)); dot(k, -8, 9, 64.8, 2, glow('#cfdcff')); });
      k.at(0, 0, -22, () => { tag(k, 12, -6, 0.8, 78, 54, GL, 3, 1.4); k.at(12, -6, 1.8, () => k.screen(70, 47)); dot(k, 58, -4, 0.8, 8, GY, 2); dot(k, 58, -4, 1.6, 4, BK, 3); tag(k, -6, 48, 2, 30, 16, RUB, 5, 4); tag(k, -6, 48, 4.2, 20, 10, GL, 3); }, BACK); k.both(() => k.at(64, 34, 0, () => k.ring(5, 1.2, SV), RIGHT)); });
  },
  lens(k, { color = 'Black' } = {}) {
    k.lathe([[0, 0], [25, 0], [25, 4], [31, 4], [31, 8]], SV); k.lathe([[31, 8], [33, 10], [33, 24], [35, 28], [35, 58], [38, 64], [39, 68], [39, 96], [37.5, 98], [35, 98], [32, 88], [28, 84]], plastic(color, 0.45)); k.at(0, 43, 0, () => ribs(k, 35.4, 24, 44, RUB, 0.9)); k.at(0, 80, 0, () => ribs(k, 39.3, 14, 60, RUB, 0.8)); k.lathe([[39.4, 91.2], [39.4, 92.8]], RED); k.at(0, 85, 0, () => { k.ring(28.4, 1.2, ST); k.ball(27.6, 27.6, 5, NAVY); k.at(0, 0, 4.5, () => k.ball(12, 12, 1.2, PLUM)); dot(k, -9, 10, 5, 2.2, glow('#cfdcff')); }, TOP); tag(k, 0, 17, 33, 20, 8, GL, 1.5, 1.4); row(5, 3.6, x => tag(k, x, 17, 33.5, 0.7, 5, WH)); put(k, 33, 17, 0, 5, 9, 14, 2, GY);
  },
  instantcamera(k, { color } = {}) {
    const M = !color ? plastic('#a9cfdf', 0.4) : color === 'White' || color === 'Black' ? plastic(color, 0.4) : mix(plastic(color, 0.4), WH, 0.35); k.at(0, 60, 0, () => { put(k, 0, 0, 0, 110, 116, 54, 24, M); k.at(-38, -8, 22, () => k.loft([{ z: -42, w: 20, h: 14, p: 2.6 }, { z: 0, w: 23, h: 24, p: 2.6 }, { z: 40, w: 20, h: 14, p: 2.6 }], M), TOP); k.at(12, -10, 28, () => { k.disc(35, 12, M, { e: 4 }); k.at(0, 0, 12, () => k.disc(29, 14, mix(M, WH, 0.4), { e: 3 })); k.at(0, 0, 19, () => { k.ring(24, 1.6, ST); eye(k, 19); }); }); k.at(30, 42, 26, () => { k.plate(30, 18, 4, 5, ST); tag(k, 0, 0, 2, 26, 14, plastic('#f4f6f2', 0.08), 4); }); tag(k, 0, 42, 27, 16, 13, GL, 4, 1.4); dot(k, -34, 40, 27, 6, ST, 5); k.at(0, 58, -8, () => tag(k, 0, 0, 0, 66, 6, DK, 2, 1.4), TOP); k.at(0, 78, -8, () => { k.plate(54, 52, 1.2, 1, PAPER, { e: 0 }); k.at(0, 4, 1, () => k.screen(46, 34)); }); tag(k, 0, -4, -27, 78, 84, mix(M, GY, 0.2), 8); });
  },
  compactcamera(k) {
    const M = metal('#b9bcc1', 0.4); k.at(0, 31, 0, () => { k.plate(102, 60, 24, 11, M, { e: 5 }); k.at(-41, 0, 12, () => k.plate(9, 42, 5, 4, RUB, { e: 2 })); k.at(8, -2, 12, () => { k.disc(25, 6, ST); k.at(0, 0, 10, () => k.disc(21.5, 16, M, { e: 1 })); k.at(0, 0, 22, () => k.disc(18, 14, M, { e: 1 })); k.at(0, 0, 28, () => eye(k, 15)); }); tag(k, -24, 20, 12, 18, 8, plastic('#f4f6f2', 0.08), 2, 1.2); dot(k, 40, 20, 12, 2.4, plastic('Orange', 0.2)); k.at(-26, 31, 0, () => { k.cyl(8, 5, ST); k.at(0, 3, 0, () => k.cyl(5, 3, M)); }); k.at(30, 31, 0, () => { ribs(k, 9, 6, 28, ST, 0.4); k.cyl(9, 6, ST); }); k.at(0, 0, -12, () => { tag(k, 10, 0, 0, 68, 48, GL, 2); k.at(10, 0, 0.8, () => k.screen(62, 42)); dot(k, -36, -4, 0, 8, ST, 2); }, BACK); });
  },
  tripod(k) {
    const leg = (a, b, r, m) => k.tube([a, b].map(t => [0, 560 - 550 * t, 18 + 232 * t]), r, m, { straight: true }); for (let i = 0; i < 3; i++) k.at(0, 0, 0, () => { put(k, 0, 556, 20, 34, 44, 38, 8, ST); leg(0, 0.42, 13, BK); leg(0.4, 0.46, 16, RUB); leg(0.42, 0.74, 10, ST); leg(0.72, 0.77, 13, RUB); leg(0.74, 1, 7.5, BK); k.at(0, 12, 249, () => k.ball(13, 12, 13, RUB)); k.tube([[0, 400, 10], [0, 420, 76]], 4, ST, { straight: true }); }, { ry: i * 120 + 20 });
    k.at(0, 560, 0, () => k.cyl(28, 34, BK)); k.at(0, 535, 0, () => k.cyl(12, 280, ST)); k.at(0, 400, 0, () => k.cyl(16, 14, BK)); pole(k, 36, 580, 0, 9, 24, BK);
    k.at(0, 685, 0, () => { k.cyl(24, 26, BK); put(k, 0, 34, 0, 34, 46, 40, 8, BK); pole(k, 0, 36, 0, 20, 60, ST); put(k, 0, 66, 0, 62, 12, 78, 4, BK); put(k, 0, 75, 0, 46, 7, 56, 3, RUB); k.at(0, 82, 0, () => k.cyl(3.4, 10, SV, { steps: 16 })); k.tube([[18, 30, -10], [60, -5, -90], [100, -60, -190]], 5, ST, { straight: true }); k.tube([[70, -19, -115], [102, -63, -195]], 10, RUB, { straight: true }); });
  },
  gimbal(k) {
    const M = plastic('#4a4d53', 0.45); k.at(0, 0, 0, () => k.loft([{ z: 0, w: 34, h: 38, p: 3 }, { z: 30, w: 35, h: 39, p: 3 }, { z: 110, w: 37, h: 40, p: 3 }, { z: 140, w: 40, h: 40, p: 2.4 }], M), TOP); k.at(0, 112, 20, () => { dot(k, 0, 0, 0, 10, BK, 4); k.at(0, 0, 4, () => k.ball(6, 6, 4, GY)); dot(k, 0, -24, 0, 6, RED, 3); tag(k, 0, 16, 0, 12, 2, GREEN, 1, 1.4); }); slots(k, 0, 40, 19.4, 7, 22, 2, 8, RUB);
    k.at(0, 154, 0, () => k.cyl(22, 30, BK, { e: 3 })); k.lathe([[22.3, 152], [22.3, 154]], ST); k.tube([[0, 166, -10], [50, 172, -30], [98, 200, -42], [98, 250, -42]], 9, M); k.at(98, 252, -42, () => { k.disc(20, 28, BK, { e: 3 }); dot(k, 0, 0, 14, 14, ST, 1.4); }); k.tube([[90, 252, -34], [40, 252, -30], [0, 252, -20]], 8, M); k.at(0, 252, -16, () => k.disc(17, 20, BK)); put(k, 0, 252, -5, 30, 84, 9, 4, BK); for (const s of [-1, 1]) put(k, 0, 252 + s * 41, 3, 34, 9, 18, 3, BK);
    k.at(0, 252, 5, () => { k.plate(160, 75, 8.4, 11, ST, { e: 2 }); tag(k, 0, 0, 4.2, 156, 71, GL, 9); k.at(0, 0, 4.9, () => k.screen(148, 64)); });
  },
  studiolight(k) {
    k.at(0, 1130, 0, () => { taper(k, 620, 620, 130, 130, 260, plastic('#2b2c30', 0.8)); tag(k, 0, 0, 0, 600, 600, glow('#fff3da'), 4, 6); k.both(() => put(k, 305, 0, 2, 18, 626, 22, 6, BK)); for (const s of [-1, 1]) put(k, 0, s * 305, 2, 626, 18, 22, 6, BK); k.at(0, 0, -280, () => k.disc(72, 60, GY)); k.at(0, 0, -390, () => k.disc(62, 180, BK, { e: 8 })); }, { rx: 10 });
    k.at(0, 0, -290, () => { put(k, 0, 1060, 0, 40, 160, 40, 8, BK); k.at(0, 780, 0, () => k.cyl(12, 560, ST)); k.at(0, 420, 0, () => k.cyl(17, 620, BK)); for (const y of [140, 400, 730]) k.at(0, y, 0, () => k.cyl(25, 46, RUB)); pole(k, 34, 730, 0, 12, 30, RUB); for (let i = 0; i < 3; i++) k.at(0, 0, 0, () => { k.tube([[0, 400, 18], [0, 14, 330]], 11, BK, { straight: true }); k.tube([[0, 140, 14], [0, 190, 188]], 7, ST, { straight: true }); k.at(0, 15, 330, () => k.ball(15, 15, 15, RUB)); }, { ry: i * 120 + 60 }); });
  },
  cameracage(k) {
    const M = metal('#4a4d54', 0.5), wood = plastic('#8a5a38', 0.6), hole = (x, y, z) => { for (const [r, d, m] of [[3.4, 0.8, SV], [2.4, 1.8, DK]]) k.at(x, y, z, () => k.disc(r, d, m, { e: 0, steps: 16 })); }; k.at(0, 60, 0, () => { k.both(() => { put(k, 78, 0, 0, 14, 112, 38, 4, M); row(7, 15, y => hole(78, y, 19)); put(k, 46, 82, 0, 14, 50, 22, 4, M); hole(46, 72, 11); }); k.at(85, 0, 0, () => row(7, 15, y => { hole(-8, y, 0); hole(8, y, 0); }), RIGHT); for (const s of [-1, 1]) { put(k, 0, s * 52, 0, 166, 14, 42, 4, M); row(9, 16, x => hole(x, s * 52, 21)); } k.at(0, 59, 0, () => row(9, 16, x => { hole(x, 13, 0); hole(x, -13, 0); }), TOP);
      put(k, 0, 110, 0, 124, 12, 24, 5, M); k.at(0, 110, 0, () => k.loft([{ z: -44, w: 26, h: 26, p: 2.8 }, { z: -20, w: 32, h: 30, p: 2.6 }, { z: 20, w: 32, h: 30, p: 2.6 }, { z: 44, w: 26, h: 26, p: 2.8 }], wood), RIGHT); k.at(0, -44, 6, () => { k.cyl(9, 4, SV); k.at(0, 5, 0, () => k.cyl(3.2, 8, SV, { steps: 16 })); }); k.tube([[-82, -44, 0], [-104, -44, 0], [-104, 44, 0], [-82, 44, 0]], 6, M, { straight: true }); put(k, -104, 0, 0, 22, 78, 34, 9, wood); });
  },
  camerabattery(k) {
    k.at(0, 10.5, 0, () => { k.plate(39, 56, 20, 4, CH, { e: 2 }); k.at(0, 0, 10, () => { tag(k, 0, -3, 0, 33, 42, plastic('#d5d7d9', 0.4), 2, 0.6); tag(k, 0, 10.5, 0.4, 33, 15, plastic('Orange', 0.4), 1, 0.6); k.at(0, -6, 0.7, () => { k.shape([[-5, -1], [2, -1], [3, 9]], 0.5, BK, { e: 0 }); k.shape([[5, 1], [-2, 1], [-3, -9]], 0.5, BK, { e: 0 }); }); slots(k, 0, -19, 0.5, 2, 26, 1.2, 3, GY); }); k.at(0, -28, 0, () => row(5, 5.4, x => { tag(k, x - 3, 0, 0, 3.8, 10, DK, 0.6); tag(k, x - 3, 0, 0.5, 2.4, 8.4, GD, 0.3); }), { rx: 90 }); }, TOP);
  },
  actioncam(k) {
    k.at(0, 38, 0, () => { put(k, 0, 0, 0, 71, 50, 30, 7, plastic('#3d4046', 0.7)); tag(k, -16, -1, 15, 30, 32, GL, 3); k.at(-16, -1, 15.8, () => k.screen(25, 25)); k.at(18, 6, 15, () => { k.plate(29, 29, 8, 6, BK, { e: 2 }); k.at(0, 0, 4, () => eye(k, 11.5)); }); dot(k, 30, -18, 15, 1.4, glow('#ff4038')); slots(k, 14, -18, 15, 2, 14, 1.4, 3.4); k.at(-14, 25, 0, () => { tag(k, 0, 0, 0, 20, 12, ST, 6, 2); dot(k, 0, 0, 1, 3.6, RED, 1); }, TOP); k.at(35.5, 0, 0, () => tag(k, 0, 0, 0, 14, 30, plastic('#55585e'), 3), RIGHT); for (const x of [-5, 5]) k.at(x, -30, 0, () => { k.at(0, 0, 0, () => { k.plate(13, 13, 3, 6, ST); dot(k, 0, 0, 1.5, 2.8, DK); }, RIGHT); bar(k, 0, 3, 0, 3, 6, 13, ST); }); k.at(0, 0, -15, () => { tag(k, 0, 0, 0, 60, 40, BK, 2); k.at(0, 0, 0.8, () => k.screen(54, 35)); }, BACK); });
  },
  camera360(k) { k.at(0, 64, 0, () => { k.plate(47, 126, 25, 9, CH, { e: 4 }); for (const ry of [0, 180]) k.at(0, 40, 0, () => k.at(0, 0, 12.5, () => { k.disc(19, 4, ST, { e: 1 }); k.at(0, 0, 2, () => k.ball(15.5, 15.5, 13, NAVY)); k.at(0, 0, 14.2, () => k.ball(6, 6, 1.4, PLUM)); k.at(0, 0, 2, () => k.ring(17, 1, BK)); dot(k, -5, 6, 14, 1.6, glow('#cfdcff')); }), { ry }); tag(k, 0, -14, 12.5, 32, 46, GL, 4); k.at(0, -14, 13.3, () => k.screen(27, 40)); dot(k, 0, -48, 12.5, 6.5, ST, 3); dot(k, 0, -48, 14, 3, RED, 1); k.at(23.5, -10, 0, () => { tag(k, 0, 0, 0, 10, 30, plastic('#55585e'), 3, 1); dot(k, 0, 28, 0, 3.4, GY, 2); }, RIGHT); }); },
  pocketcam(k) {
    k.at(0, 60, 0, () => { k.plate(38, 120, 28, 9, plastic('#36383d', 0.6), { e: 5 }); tag(k, 0, 24, 14, 33, 56, GL, 4); k.at(0, 24, 14.8, () => k.screen(29, 50)); dot(k, -8, -20, 14, 5.4, GY, 3); dot(k, 8, -20, 14, 5.4, RED, 3); slots(k, 0, -40, 14, 5, 24, 1.4, 4); });
    const M = plastic('#4a4d53', 0.5); k.at(0, 125, 0, () => k.cyl(14, 12, BK)); k.at(0, 133, 0, () => k.cyl(12, 8, ST, { e: 1.5 })); put(k, 19, 156, -3, 8, 40, 16, 4, M); put(k, 8, 139, -3, 26, 7, 16, 3, M); pole(k, 13, 162, 0, 10, 8, BK); k.at(-5, 162, 2, () => { put(k, 0, 0, 0, 30, 27, 26, 8, BK); k.at(0, 0, 13, () => eye(k, 11)); });
  },
  drone(k) {
    const M = plastic('#c3c6ca', 0.45), wing = Array.from({ length: 24 }, (_, i) => { const a = i / 24 * 6.283; return [52 + 50 * Math.cos(a), 9 * Math.sin(a) * (1 - 0.35 * Math.cos(a))]; }); k.at(0, 60, 0, () => { k.loft([{ z: -92, w: 40, h: 26, p: 3 }, { z: -74, w: 66, h: 46, p: 3.2 }, { z: 0, w: 78, h: 56, p: 3.2, y: 2 }, { z: 60, w: 66, h: 48, p: 3 }, { z: 88, w: 48, h: 30, p: 3, y: -2 }], M); k.at(0, 30, 20, () => { tag(k, 0, 0, 0, 40, 60, plastic('#7c7f85'), 8, 3); row(4, 7, x => dot(k, x, -20, 1.4, 2, GREEN, 1)); }, TOP); for (const x of [-15, 15]) dot(k, x, 4, 88, 5, GL, 3);
      k.at(0, -20, 86, () => { put(k, 0, 8, -12, 24, 14, 20, 4, ST); k.both(() => put(k, 18, 0, 0, 5, 22, 18, 2, ST)); put(k, 0, 0, 2, 30, 26, 26, 7, BK); k.at(0, 0, 15, () => eye(k, 10.5)); });
      for (const z of [-1, 1]) k.both(() => { k.tube([[28, 4, z * 46], [80, 8, z * 80], [142, 4, z * 118]], 7.5, M); k.at(146, 8, z * 120, () => { k.cyl(14, 26, plastic('#5a5d63')); k.at(0, 17, 0, () => k.cyl(7, 8, ST)); for (const b of [0, 180]) k.at(0, 20, 0, () => k.at(0, 0, 0, () => { k.shape(wing, 1.6, BK, { e: 0 }); tag(k, 94, 0, 0.8, 8, 6, plastic('Orange'), 3, 1); }, TOP), { ry: b + (z > 0 ? 25 : -35) }); k.tube([[0, -10, 0], [3, -56, 0]], 5, M); dot(k, 0, -4, 14, 3, z > 0 ? GREEN : RED, 1); }); }); });
  },
  projector(k, { color = 'White', ports } = {}) {
    const M = plastic(color, 0.4); k.at(0, 64, 0, () => { put(k, 0, 0, 0, 330, 104, 250, 20, M); k.at(-84, 2, 124, () => { k.disc(48, 12, GY, { e: 3 }); k.at(0, 0, 8, () => k.disc(42, 18, BK, { e: 2 })); k.at(0, 0, 18, () => eye(k, 35)); }); slots(k, 66, 2, 125, 8, 150, 4.6, 9.5); k.at(165, 0, 0, () => grille(k, 0, 0, 0, 14, 6, 64, 13), RIGHT); k.at(0, 52, 0, () => { tag(k, 70, -10, 0, 84, 84, mix(M, GY, 0.3), 10); k.at(70, -10, 0.6, () => { k.ring(23, 4.5, GY); dot(k, 0, 0, 0, 12, WH, 3); row(2, 60, x => row(2, 60, y => dot(k, x, y, 0, 5, GY, 2))); }); dot(k, 130, -10, 0, 8, RED, 3); tag(k, -84, -74, 0, 60, 18, mix(M, GY, 0.4), 6); put(k, -84, -74, 2, 44, 8, 8, 3, GY); }, TOP);
      k.at(0, 0, 0, () => fit(k, ports, 0, 0, 125.4, 280, { big: 1.3, gap: 8 }), BACK); }); k.both(() => { for (const z of [-90, 90]) k.at(130, 7, z, () => k.cyl(13, 14, RUB)); });
  },
  miniprojector(k, { color = 'White' } = {}) {
    const M = plastic(color, 0.4); k.at(0, 5, 0, () => k.cyl(52, 10, M, { e: 4 })); k.at(0, 14, 0, () => k.cyl(14, 14, GY)); k.both(() => { k.tube([[0, 18, 0], [40, 24, 0], [60, 50, 0], [60, 88, 0]], 6, M); k.at(57, 90, 0, () => k.disc(14, 13, M, { e: 3 }), RIGHT); }); k.at(0, 92, 0, () => { k.disc(50, 136, M, { e: 7 }); k.at(0, 0, 68, () => { dot(k, 0, 0, 0, 42, GL, 2); k.at(0, 0, 2, () => eye(k, 24)); dot(k, 26, 22, 1, 2.6, IR); }); for (const z of [38, -34]) k.at(0, 0, z, () => k.ring(50, 0.9, GY)); for (let i = 0; i < 40; i++) k.at(0, 0, 0, () => k.at(0, 50, -48, () => tag(k, 0, 0, 0, 3, 14, DK, 1.5), TOP), { rz: i * 9 }); k.at(0, 50, 18, () => row(3, 11, x => dot(k, x, 0, 0, 3.4, GY, 2)), TOP); }, { rx: -14 });
  },
  projectorscreen(k) {
    const w = 1700, h = 960; k.at(0, 1120, 0, () => { tag(k, 0, 0, 0, w, h, plastic('#1b1c1f', 0.9), 0, 4); k.at(0, 0, 5, () => k.screen(w - 92, h - 92, { a: '#8a4f32', b: '#f0b87a' })); put(k, 0, h / 2 + 30, -14, w + 60, 70, 70, 26, WH); put(k, 0, -h / 2 - 12, 0, w + 30, 32, 34, 12, BK); k.both(() => put(k, w / 2 + 28, h / 2 + 30, -14, 18, 78, 78, 16, BK)); });
    k.at(0, 0, -60, () => { k.at(0, 900, 0, () => k.cyl(18, 1500, BK)); k.at(0, 560, 0, () => k.cyl(24, 700, ST)); k.at(0, 320, 0, () => k.cyl(40, 70, RUB)); for (let i = 0; i < 3; i++) k.at(0, 0, 0, () => { k.tube([[0, 330, 20], [0, 18, 470]], 15, BK, { straight: true }); k.at(0, 18, 470, () => k.ball(22, 18, 22, RUB)); }, { ry: i * 120 + 60 }); });
  },
  nightlight(k) {
    const W = { color: [1.2, 0.98, 0.64], metal: 0, rough: 0.4 }; k.at(0, 8, 0, () => k.cyl(48, 16, plastic('#b9855a', 0.6), { e: 4 })); k.lathe([[30, 16], [27, 30], [24, 50], [25, 72]], { ...W, color: [1.15, 1.02, 0.8] }); k.at(0, 72, 0, () => { dome(k, 62, 56, W, 64); k.lathe([[20, 0], [56, -5], [61, -4], [62, 0]], WARM); for (const [a, b, r] of [[0.1, 0.65, 10], [-0.75, 0.5, 8], [0.85, 0.45, 8], [-0.35, 1.05, 7], [0.6, 1.0, 6], [1.6, 0.6, 9], [2.6, 0.6, 9], [-1.7, 0.7, 9], [-2.6, 0.5, 8]]) k.at(0, 0, 0, () => k.at(0, 56 * Math.sin(b) - 1, 62 * Math.cos(b) - 1, () => k.ball(r, r, 2.6, glow('#fffaf0')), { rx: -b * 57.3 }), { ry: a * 57.3 }); }); dot(k, 0, 8, 48, 4, GD, 2);
  },
};
