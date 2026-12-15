// Makes a QR code in the browser, with no libraries. qr(text) returns rows of true (dark) and false (light), without the white border.
// Only what the cart link needs: plain bytes, sizes 1 to 25 (up to 1273 letters), error correction L, or M when it fits in the same size.
const PER_BLOCK = { L: [7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26], M: [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28] };
const BLOCKS = { L: [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12], M: [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21] };
const bit = (n, i) => (n >>> i & 1) === 1;
const aligned = v => v > 1 ? Math.floor(v / 7) + 2 : 0;
/** How many bytes a size holds, data and correction together. */
const room = v => { const a = aligned(v); return Math.floor(((16 * v + 128) * v + 64 - (a ? (25 * a - 10) * a - 55 : 0) - (v > 6 ? 36 : 0)) / 8); };
const space = (v, level) => room(v) - PER_BLOCK[level][v - 1] * BLOCKS[level][v - 1];

const times = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= (y >>> i & 1) * x; } return z; };
function divisor(degree) {
  const r = new Array(degree).fill(0); r[degree - 1] = 1; let root = 1;
  for (let i = 0; i < degree; i++) { for (let j = 0; j < degree; j++) { r[j] = times(r[j], root); if (j + 1 < degree) r[j] ^= r[j + 1]; } root = times(root, 2); }
  return r;
}
const correction = (data, div) => { const r = div.map(() => 0); for (const b of data) { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= times(c, f); }); } return r; };

const MASKS = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];

export function qr(text) {
  const bytes = [...new TextEncoder().encode(text)], needs = v => Math.ceil((4 + (v < 10 ? 8 : 16) + bytes.length * 8) / 8);
  let v = 1; while (v <= 25 && needs(v) > space(v, 'L')) v++;
  if (v > 25) throw new Error('Too long for a QR code');
  const level = needs(v) <= space(v, 'M') ? 'M' : 'L', size = v * 4 + 17, total = space(v, level);

  // The text as bits, then filled up to the size.
  const bits = [], push = (n, len) => { for (let i = len - 1; i >= 0; i--) bits.push(n >>> i & 1); };
  push(4, 4); push(bytes.length, v < 10 ? 8 : 16); for (const b of bytes) push(b, 8);
  push(0, Math.min(4, total * 8 - bits.length)); push(0, (8 - bits.length % 8) % 8);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let pad = 0xec; data.length < total; pad ^= 0xfd) data.push(pad);

  // Cut into blocks, each with its own correction bytes, and woven together.
  const n = BLOCKS[level][v - 1], ecc = PER_BLOCK[level][v - 1], all = room(v), short = n - all % n, len = Math.floor(all / n) - ecc, div = divisor(ecc), blocks = [];
  for (let i = 0, k = 0; i < n; i++) { const d = data.slice(k, k += len + (i < short ? 0 : 1)); blocks.push({ d, e: correction(d, div) }); }
  const out = []; for (let i = 0; i <= len; i++) for (const b of blocks) if (i < b.d.length) out.push(b.d[i]);
  for (let i = 0; i < ecc; i++) for (const b of blocks) out.push(b.e[i]);

  // The fixed marks.
  const grid = Array.from({ length: size }, () => new Array(size).fill(false)), fixed = grid.map(r => r.slice());
  const put = (x, y, on) => { grid[y][x] = on; fixed[y][x] = true; };
  for (let i = 0; i < size; i++) { put(6, i, i % 2 === 0); put(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = cx + dx, y = cy + dy, far = Math.max(Math.abs(dx), Math.abs(dy)); if (x >= 0 && x < size && y >= 0 && y < size) put(x, y, far !== 2 && far !== 4); }
  const a = aligned(v), step = Math.ceil((v * 4 + 4) / (a * 2 - 2)) * 2, spots = a ? [6, ...Array.from({ length: a - 1 }, (_, i) => size - 7 - (a - 2 - i) * step)] : [];
  spots.forEach((cx, i) => spots.forEach((cy, j) => { if ((!i && !j) || (!i && j === a - 1) || (i === a - 1 && !j)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) put(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
  const format = mask => {
    const d = (level === 'L' ? 1 : 0) << 3 | mask; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const f = (d << 10 | r) ^ 0x5412;
    for (let i = 0; i <= 5; i++) put(8, i, bit(f, i)); put(8, 7, bit(f, 6)); put(8, 8, bit(f, 7)); put(7, 8, bit(f, 8)); for (let i = 9; i < 15; i++) put(14 - i, 8, bit(f, i));
    for (let i = 0; i < 8; i++) put(size - 1 - i, 8, bit(f, i)); for (let i = 8; i < 15; i++) put(8, size - 15 + i, bit(f, i)); put(8, size - 8, true);
  };
  format(0);
  if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25); const f = v << 12 | r; for (let i = 0; i < 18; i++) { const x = size - 11 + i % 3, y = Math.floor(i / 3); put(x, y, bit(f, i)); put(y, x, bit(f, i)); } }

  // The bytes, in a zigzag from the bottom right.
  let i = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let k = 0; k < size; k++) for (let j = 0; j < 2; j++) { const x = right - j, y = (right + 1 & 2) === 0 ? size - 1 - k : k; if (!fixed[y][x] && i < out.length * 8) { grid[y][x] = bit(out[i >>> 3], 7 - (i & 7)); i++; } }
  }

  // Try every mask and keep the one that is easiest to scan.
  const flip = m => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fixed[y][x] && !MASKS[m](x, y)) grid[y][x] = !grid[y][x]; };
  let best = 0, low = Infinity;
  for (let m = 0; m < 8; m++) { flip(m); format(m); const p = penalty(grid); if (p < low) { low = p; best = m; } flip(m); }
  flip(best); format(best);
  return grid;
}

function penalty(g) {
  const n = g.length; let p = 0, dark = 0;
  const line = at => {
    let run = 0, s = '';
    for (let i = 0; i < n; i++) { run = i && at(i) === at(i - 1) ? run + 1 : 1; if (run === 5) p += 3; else if (run > 5) p++; s += at(i) ? 1 : 0; }
    s = `0000${s}0000`; for (let i = 0; i + 11 <= s.length; i++) { const w = s.slice(i, i + 11); if (w === '10111010000' || w === '00001011101') p += 40; }
  };
  for (let i = 0; i < n; i++) { line(x => g[i][x]); line(y => g[y][i]); }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (g[y][x]) dark++; if (x && y && g[y][x] === g[y - 1][x] && g[y][x] === g[y][x - 1] && g[y][x] === g[y - 1][x - 1]) p += 3; }
  return p + Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10;
}
