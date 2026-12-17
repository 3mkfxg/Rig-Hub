// Lists the pictures whose colours matter: items with a 3D model, except kinds that always look the same. Used by colors.py.
import fs from 'node:fs';
import { CATALOG } from './catalog.mjs';
import { modelFor } from '../public/models.js';

const PLAIN = new Set(['motherboard', 'm2', 'cpu', 'phonescreen', 'laptopscreen', 'screenprotector', 'lensprotector', 'flexpart', 'phonebattery', 'laptopbattery', 'toolkit', 'paste', 'groundcoffee', 'syrup', 'paperrolls', 'filterpapers']); // always look the same
const out = new Set(); for (const p of JSON.parse(fs.readFileSync(CATALOG, 'utf8')).products) { const s = p.i && modelFor({ title: p.t, cat: p.c, specs: p.sp })?.shape; if (s && !PLAIN.has(s)) out.add(p.i); }
process.stdout.write([...out].join('\n') + '\n'); console.error(out.size, 'pictures');
