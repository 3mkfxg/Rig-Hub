// The main colour of an item, taken from its picture, for the 3D models. colors.py reads the pictures and writes colors.json.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { COLORS } from '../public/shapes/kit.js';
import { colorOf, lab } from '../public/models.js';

let read; try { read = JSON.parse(fs.readFileSync(new URL('./colors.json', import.meta.url), 'utf8')); } catch { read = {}; }
export const keyOf = url => crypto.createHash('sha1').update(url).digest('base64url').slice(0, 9);
const SCREEN = new Set(['monitor', 'tv', 'laptop', 'aio', 'tablet', 'phone', 'foldphone', 'handheld', 'watch', 'smartwatch', 'pentablet', 'pos', 'projectorscreen', 'laptopkeyboard']); // the picture on the screen is not the colour of the item, so only its outer edge counts
const FRAME = new Set(['monitor', 'tv', 'aio', 'pos', 'laptopkeyboard']); // always black, grey, silver or white: any other colour at the edge is the picture on the screen
const LIT = new Set(['keyboard', 'combo', 'mouse', 'mousepad', 'tower', 'office', 'casefan', 'liquidcooler', 'aircooler', 'ram', 'gpu', 'laptop', 'headphones', 'psu', 'coolingpad', 'speaker', 'partyspeaker']); // coloured lights are not the colour of the item
const parse = s => (s.match(/.{8}/g) || []).map(x => ({ hex: x.slice(0, 6), share: +x.slice(6) })), far = (a, b) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]));

/** Returns a colour like "5a2137", or nothing when the picture does not show one clearly. `seen` can be given for tests. */
export function paintOf(p, shape, seen = p.image && read[keyOf(p.image)]) {
  // a picture without a plain background is only trusted for phones, which often fill it
  if (!seen || !shape) return; const full = seen[0] === '~'; if (full) { if (shape !== 'phone' && shape !== 'foldphone') return; seen = seen.slice(1); } const [whole, edge] = seen.split('|').map(parse), plain = c => { const [, a, b] = lab(c.hex); return Math.hypot(a, b) < 9; }; let list = (SCREEN.has(shape) && edge.length ? edge : whole).filter(c => !FRAME.has(shape) || plain(c)); if (!list.length) return;
  if (LIT.has(shape) && /rgb|gaming|light/i.test(p.title + ' ' + (p.specs?.light || ''))) { const calm = list.filter(plain); if (calm.reduce((n, c) => n + c.share, 0) >= 20) list = calm; }
  const said = COLORS[colorOf(p)]; let best = said && list.filter(c => c.share >= 8 && far(c.hex, said) < 26).sort((a, b) => b.share - a.share)[0]; // when the shop names a colour and the picture has it, that is the one
  if (/phone$/.test(shape)) { const vivid = list.find(c => c.share >= (full ? 25 : 20) && Math.hypot(...lab(c.hex).slice(1)) > 18 && lab(c.hex)[0] > 25); if (vivid && (!best || /Black|Grey/.test(colorOf(p)))) best = vivid; } // a clear colour in the picture beats a vague name
  if (!best) { best = list[0]; if (/phone$/.test(shape) && lab(best.hex)[0] < 25) best = list.find(c => c.share >= 20 && lab(c.hex)[0] >= 25) || best; if (shape === 'laptop' && lab(best.hex)[0] < 40) best = list.find(c => c.share >= 22 && lab(c.hex)[0] > 52) || best; } // the black around a screen is not the colour of the item
  if (best.share < 30 && !said) return; if (best.share < 8) return;
  const rgb = best.hex.match(/../g).map(x => parseInt(x, 16)), top = Math.max(...rgb), up = top < 58 ? 58 / Math.max(top, 1) : 1; // pure black would hide the shape
  return rgb.map(v => Math.round(Math.min(242, top < 12 ? 56 : v * up)).toString(16).padStart(2, '0')).join('');
}
