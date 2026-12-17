// Kingston XS2000 portable SSD, every capacity (they share one casing).
// Size 69.54 x 32.58 x 13.5 mm and the lettering are from Kingston's datasheet (kingston.com/datasheets/sxs2000_en.pdf).
// The rest is measured from product photos: the dish, the rounded end, the black band, the USB-C opening and the small light.
// No photo shows the back, so it is left plain.
import { Mesh, inside, outline, slope, smooth } from '../three-d.js';

const L = 69.54 / 2, W = 32.58 / 2, H = 13.5 / 2, BAND = 4.5; // half sizes; BAND is half the height of the black band
const SILVER = { color: [0.80, 0.80, 0.775], metal: 1, rough: 0.5, grain: 0.1 }, BLACK = { color: [0.055, 0.055, 0.06], metal: 0, rough: 0.55 };
const RIM = { color: [0.1, 0.1, 0.105], metal: 0, rough: 0.35 }, HOLE = { color: [0.008, 0.008, 0.008], metal: 0, rough: 1 }, PIN = { color: [0.2, 0.2, 0.21], metal: 0.3, rough: 0.5 };
const X0 = -L + 1.5, X1 = L - 0.65, Y = W - 0.8, CORNER = 1.1, BEVEL = 0.95, END = 10; // the silver shell sits inside the black band and curves down over END mm

const top = x => BAND + (H - BAND) * Math.sqrt(1 - (1 - Math.min(1, Math.max(0.0005, (x - X0) / END))) ** 2);
function height(x, y, dish) {
  const edge = Math.max(0, inside(x, y, X0, X1, -Y, Y, CORNER)), z = top(x), b = Math.min(BEVEL, z - BAND), k = Math.min(1, edge / BEVEL);
  return z - b * (1 - Math.sqrt(1 - (1 - k) ** 2)) - (dish ? 0.55 * smooth(-0.4, 3.8, inside(x, y, -24.8, 26.4, -13.7, 13.7, 6.5)) : 0);
}
const spread = t => { const s = (1 - Math.cos(t * Math.PI)) / 2; return t * 0.45 + s * 0.55; }; // more points near the edges, where it curves

// the lettering: 17 mm wide, a little right of the middle, in a picture with clear space around it
const INK = { w: 1024, h: 320, x: -9.07, y: 3.2, mm: 19.8 };
const LOGO = 'M8.31 18.66L8.31 26.64C8.31 29.62 8.65 31.01 11.69 31.01L11.69 31.29L-0.02 31.29L-0.02 31.01C3.46 31.01 3.04 27.3 3.04 24.32L3.04 15.8C3.04 12.82 3.66 6.92 0.18 6.92L0.18 6.64L11.41 6.64L11.41 6.92C8.53 6.92 8.31 8.66 8.31 11.64L8.31 17.88L8.81 17.88C13.5 13.26 14.03 12.44 14.35 11.92C16.7 8.12 14.47 7 13.18 7L13.18 6.58L22.74 6.58L22.74 7C21.11 7 18.03 9.52 16.22 11L9.18 18.02C18.78 18.48 18.58 23.44 19.66 27.16C20.27 29.26 20.67 30.56 22.97 31.01L22.97 31.24L14.41 31.24C13.1 24.02 12.48 18.02 8.31 18.64L8.31 18.66ZM30.98 19.68C30.98 23.1 31.54 24.06 33.53 24.06L33.53 24.3L23.57 24.3L23.57 24.06C25.6 24.06 25.76 21.72 25.76 19.68L25.76 10.7C25.76 8.32 25.26 7.04 23.23 7.04L23.23 6.62L31 6.62L31 19.7L30.98 19.68ZM28.3 0C29.81 0 31.08 1.26 31.08 2.76C31.08 4.26 29.81 5.52 28.3 5.52C26.79 5.52 25.52 4.26 25.52 2.76C25.52 1.26 26.79 0 28.3 0ZM41.4 8.8C43.16 6.32 44.32 6.26 46.34 6.26C51.11 6.26 51.51 9.88 51.51 12.96L51.51 19.7C51.51 23 51.87 24.08 53.72 24.08L53.72 24.32L44.24 24.32L44.24 24.08C45.91 24.08 45.91 22.64 45.91 19.7L45.91 12.86C45.91 10.4 46.2 7.3 44.28 7.3C42.11 7.3 42.03 9.02 41.43 10.02L41.43 19.72C41.43 22.62 41.61 24.1 43.26 24.1L43.26 24.34L33.94 24.34L33.94 24.1C35.79 24.1 36.09 22.56 36.09 19.72L36.09 10.7C36.09 8.22 35.65 7.02 33.59 7.02L33.59 6.6L41.4 6.6L41.4 8.8ZM90.74 6.6L94.41 6.6L93.78 7.84L90.74 7.84L90.74 18.46C90.74 23.8 93.86 23.36 95.15 22.2L95.23 22.54C92.43 24.78 90.54 24.3 89.84 24.3C87.14 24.3 85.43 22.4 85.43 19.86L85.43 7.84L82.41 7.84L82.41 7.7C84.76 6.9 88.63 3.76 90.42 1.16L90.74 1.16L90.74 6.6ZM93.3 15.64C93.3 11.38 97.15 6.26 101.86 6.26C106.16 6.26 110.27 10.82 110.27 15.34C110.27 20.66 105.64 24.62 101.86 24.62C97.25 24.62 93.3 20.52 93.3 15.64ZM104.85 15.16C104.85 9.78 104.65 6.62 101.83 6.62C98.73 6.62 98.96 10.72 98.96 15.16C98.96 20.54 98.96 24.3 101.83 24.3C105.08 24.3 104.85 20.54 104.85 15.16ZM116.87 8.8C118.62 6.32 119.79 6.26 121.8 6.26C126.58 6.26 126.98 9.88 126.98 12.96L126.98 19.7C126.98 23 127.34 24.08 129.19 24.08L129.19 24.32L119.69 24.32L119.69 24.08C121.36 24.08 121.36 22.64 121.36 19.7L121.36 12.86C121.36 10.4 121.62 7.3 119.73 7.3C117.56 7.3 117.48 9.02 116.87 10.02L116.87 19.72C116.87 22.62 117.03 24.1 118.7 24.1L118.7 24.34L109.38 24.34L109.38 24.1C111.24 24.1 111.54 22.56 111.54 19.72L111.54 10.7C111.54 8.22 111.09 7.02 109.04 7.02L109.04 6.6L116.85 6.6L116.85 8.78L116.87 8.8ZM62.82 21.6C62.28 22.3 61.51 24.6 58.64 24.6C55.32 24.6 52.8 21.58 52.8 15.56C52.8 10.66 55.96 6.32 59.6 6.32C62.18 6.32 63.19 8.6 63.19 8.6L63.19 6.74L71.14 6.74L71.14 7.12C71.14 7.12 68.52 6.6 68.52 10.32L68.52 23.94C68.26 27.64 66.65 30.18 60.19 31.98L60.23 31.57C63.93 28.88 63.15 25 62.82 21.58L62.82 21.6ZM63.29 14.74C63.29 10.74 62.98 6.84 60.39 6.84C58.57 6.84 58.11 9.98 58.11 15.68C58.11 20.46 58.51 23.66 60.35 23.66C61.96 23.66 63.29 20.04 63.29 16.18L63.29 14.74ZM69.45 18.66L71.98 18.66C71.64 24.2 75.53 24.2 76.45 24.2C78.14 24.2 79.67 22.88 79.67 21.42C79.67 16.92 70.23 18.84 70.23 12C70.23 8.9 72.61 6.3 76.17 6.3C81.95 6.3 82.61 9.74 82.61 10.94L80.46 10.94C80.66 10.08 80.3 6.56 76.63 6.56C73.63 6.56 73.75 9 73.75 9.16C73.75 13.52 83.96 11.94 83.96 18.38C83.96 21.62 81.2 24.34 77.5 24.54C71.1 24.88 69.43 20.28 69.43 18.66L69.45 18.66ZM125.17 5.1C125.17 4.1 125.99 3.28 127.02 3.28C128.05 3.28 128.85 4.1 128.85 5.1C128.85 6.1 128.02 6.94 127.02 6.94C126.01 6.94 125.16 6.12 125.16 5.1ZM128.57 5.1C128.57 4.22 127.92 3.52 127.02 3.52C126.11 3.52 125.47 4.22 125.47 5.1C125.47 5.98 126.13 6.7 127.02 6.7C127.9 6.7 128.57 6 128.57 5.1ZM127.94 6.12L127.64 6.12L127.06 5.18L126.59 5.18L126.59 6.12L126.33 6.12L126.33 4.08L127.24 4.08C127.78 4.08 127.96 4.28 127.96 4.62C127.96 5.02 127.68 5.18 127.32 5.18L127.94 6.12ZM126.98 4.98C127.28 4.98 127.7 5.02 127.7 4.62C127.7 4.3 127.44 4.26 127.18 4.26L126.59 4.26L126.59 4.98L126.98 4.98Z';

function shell(m, side, dish) {
  const f = (x, y) => height(x, y, dish);
  m.grid(240, 120, SILVER, (u, v) => {
    const y = -Y + 2 * Y * spread(v), over = Math.max(0, Math.abs(y) - (Y - CORNER)), cut = CORNER - Math.sqrt(Math.max(0, CORNER ** 2 - over ** 2)), x = X0 + cut + (X1 - X0 - 2 * cut) * spread(u), n = slope(f, x, y);
    return { p: [x, y, side * f(x, y)], n: [n[0], n[1], side * n[2]], uv: dish ? [(x - INK.x) / INK.mm, (INK.y - y) / (INK.mm * INK.h / INK.w)] : undefined };
  });
  const o = outline(X0, X1, -Y, Y, CORNER);
  m.grid(o.length, 1, SILVER, (u, v) => { const p = o[Math.round(u * o.length) % o.length]; return { p: [p.x, p.y, side * (BAND + (f(p.x, p.y) - BAND) * v)], n: [p.nx, p.ny, 0] }; });
}

export function build() {
  const m = new Mesh(), o = outline(-L, L, -W, W, 1.3), lip = 0.35, turns = 24;
  shell(m, 1, true); shell(m, -1, false);
  // the black band, rounded outwards at the end without the port
  const bend = (x, z) => x + 1.5 * Math.abs(z / BAND) ** 2.4 * (1 - smooth(-L, -L + 5, x));
  m.grid(o.length, turns, BLACK, (u, v) => {
    const p = o[Math.round(u * o.length) % o.length], z = -BAND + 2 * BAND * v, near = Math.min(1, Math.max(0, Math.abs(z) - (BAND - lip)) / lip), cut = lip * (1 - Math.sqrt(1 - near * near));
    const back = Math.max(0, -p.nx) * Math.sign(z) * Math.abs(z / BAND) ** 1.4 * 1.0, tip = Math.sign(z) * near * 0.7, l = Math.hypot(1, back + tip);
    return { p: [bend(p.x - p.nx * cut, z), p.y - p.ny * cut, z], n: [p.nx / l, p.ny / l, (back + tip) / l] };
  });
  for (const s of [1, -1]) m.fan(o.map(p => [bend(p.x - p.nx * lip, BAND), p.y - p.ny * lip, s * BAND]), [0, 0, s], BLACK);
  // the USB-C opening and the light, on the flat end
  const on = (y, w, h, r, out, c) => m.fan(outline(y - w / 2, y + w / 2, -h / 2, h / 2, r).map(p => [L + out, p.x, p.y]), [1, 0, 0], c);
  on(4, 9.6, 3.8, 1.9, 0.01, RIM); on(4, 8.94, 3.2, 1.6, 0.03, HOLE); on(4, 6.7, 0.7, 0.2, 0.05, PIN); on(-11.4, 1, 1, 0.5, 0.02, PIN);
  return m;
}
export const inkColor = [0.17, 0.17, 0.17];
export function ink() {
  const c = document.createElement('canvas'); c.width = INK.w; c.height = INK.h;
  const g = c.getContext('2d'), k = INK.w / 150; g.setTransform(k, 0, 0, k, 10 * k, 7 * k); g.fill(new Path2D(LOGO)); return c;
}
