// Turns data/catalog.json into the finished website in dist/: the pages from public/ plus the data cut into small files.
// The browser (public/engine.js) loads only the files it needs, so any free static host can serve the site.
//   data/meta.json            categories, shops, when prices were read, and the folder (version) below
//   data/<version>/table.json one short row per product, in columns: everything needed to filter and sort
//   data/<version>/w/N.json   search words -> products       w/vocab.json  all words, for fixing typos
//   data/<version>/s/CAT.json specs of one category          c/N.json cards   d/N.json offers and descriptions   i/N.json id -> product
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { idFor } from './catalog.mjs';
import { GROUPS, GROUP_OF, SPEC_NAMES } from './classify.mjs';
import { FEATURES, FEATURE_KEYS, searchWords } from './features.mjs';
import { dealScore } from '../lib/deals.mjs';
import { Index, card, off } from '../lib/search.mjs';
import { COMMON, MINOR, tokens } from '../public/words.js';
import { CHUNK, ID_FILES, WORD_FILES, bucket, wordFile } from '../public/engine.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DIST = path.join(ROOT, 'dist');

/** The same order the site shows when nothing is searched, so the first page of a category sits in one or two files. */
const quality = p => Math.min(p.o.length, 8) * 1.2 + (p.s === 1 ? 2 : p.s === 0 ? -3 : 0) + (p.i ? 1 : -2) + (p.p ? 0 : -5) + (p.b ? 0.5 : 0) + (MINOR.has(p.c) ? -2 : 0);

/** Returns Map(file name -> value). Nothing is written, which keeps this easy to test. */
/** When most shops were read. The site uses it to tell which of two copies has the newer prices. */
const middle = list => list.sort((a, b) => a - b)[Math.floor(list.length / 2)] || 0;
export function siteFiles(catalog) {
  const index = new Index(catalog), files = new Map(), version = catalog.built.toString(36), put = (name, value) => files.set(`data/${version}/${name}`, value);
  const order = Object.keys(GROUP_OF), list = [...catalog.products].sort((a, b) => order.indexOf(a.c) - order.indexOf(b.c) || quality(b) - quality(a) || b.f - a.f);
  const shops = catalog.shops.map(s => s.host), shopNo = new Map(shops.map((h, n) => [h, n]));
  const brands = [''], brandNo = new Map([['', 0]]), conditions = [''], cats = [];
  const no = (names, map, v) => { if (!map.has(v)) { map.set(v, names.length); names.push(v); } return map.get(v); };
  const conditionNo = new Map([['', 0]]);
  const t = { cats, brands, conditions, shops, b: [], p: [], m: [], s: '', i: '', h: [], off: [], deal: [], f: [], k: [], common: {} };
  // The few filters that work on every list: one letter per product, 'A' when the shop does not say.
  for (const key of COMMON) t.common[key] = { names: [''], s: '' };
  const letter = (key, v) => { const { names } = t.common[key]; let i = names.indexOf(v || ''); if (i < 0) i = names.push(v) - 1; return String.fromCodePoint(i < 26 ? 65 + i : i < 52 ? 71 + i : 0x100 + i); };
  const words = new Map(), specs = {}, cards = [], details = [], ids = Array.from({ length: ID_FILES }, () => ({}));
  const first = Math.min(...list.map(p => p.f));

  list.forEach((p, n) => {
    if (cats.at(-1)?.[0] !== p.c) cats.push([p.c, n, 0]);
    cats.at(-1)[2]++;
    t.b.push(no(brands, brandNo, p.b || '')); t.p.push(p.p || 0); t.m.push(p.m && p.m !== p.p ? p.m : 0);
    t.s += p.s; t.i += p.i ? 1 : 0;
    const h = p.o.map(o => shopNo.get(o.h)); t.h.push(h.length === 1 ? h[0] : h);
    t.off.push(Math.round(off(p) * 1000)); t.deal.push(Math.round(dealScore(p) * 10)); t.f.push(Math.round((p.f - first) / 36e5)); t.k.push(no(conditions, conditionNo, p.sp.condition || ''));
    for (const key of COMMON) t.common[key].s += letter(key, p.sp[key]);

    const { condition, ...rest } = p.sp, list = specs[p.c] ??= { keys: [], values: {}, rows: [] };
    for (const k in rest) if (!list.values[k]) { list.keys.push(k); list.values[k] = []; }
    list.rows.push(list.keys.flatMap((k, i) => { if (rest[k] == null) return []; let v = list.values[k].indexOf(rest[k]); if (v < 0) v = list.values[k].push(rest[k]) - 1; return [i, v]; }));

    // 3 = the word starts the name, 2 = in the name or brand, 1 = only in another shop's name or the specs.
    const mine = new Map(), name = tokens(p.t);
    for (const w of [...name, ...tokens(p.b)]) mine.set(w, 2);
    if (name[0]) mine.set(name[0], 3);
    for (const w of tokens(`${p.a || ''} ${searchWords(p.sp)}`)) if (!mine.has(w)) mine.set(w, 1);
    for (const [w, v] of mine) { let l = words.get(w); if (!l) words.set(w, l = { last: -1, n: 0, d: [] }); l.d.push((n - l.last) * 4 + v); l.last = n; l.n++; }

    // Features are kept as a short list of keys, engine.js turns them back into specs.
    const has = Object.keys(p.sp).filter(k => FEATURES[k]?.[0] === p.sp[k]);
    cards.push({ ...card(p), specs: Object.fromEntries(Object.entries(p.sp).filter(([k]) => !has.includes(k))), has: has.length ? has.join(' ') : undefined }); details.push({ desc: p.d, offers: p.o });
    for (const id of new Set([p.id, ...p.o.map(o => idFor(o.u))])) ids[bucket(id, ID_FILES)][id] ??= n;
  });
  list.forEach((p, n) => { ids[bucket(p.id, ID_FILES)][p.id] = n; }); // a product's own id always wins

  put('table.json', t);
  for (const [c, v] of Object.entries(specs)) put(`s/${c}.json`, v);
  const shards = Array.from({ length: WORD_FILES }, () => [[], []]), vocab = [...words.keys()].sort();
  for (const w of vocab) { const f = shards[wordFile(w)]; f[0].push(w); f[1].push(words.get(w).d); }
  shards.forEach((f, n) => put(`w/${n}.json`, f));
  const common = vocab.filter(w => w.length > 2 && words.get(w).n > 1 && !/^[\d.]+$/.test(w)); put('w/vocab.json', [common.join(' '), common.map(w => words.get(w).n)]);
  for (let n = 0; n * CHUNK < list.length; n++) { put(`c/${n}.json`, cards.slice(n * CHUNK, (n + 1) * CHUNK)); put(`d/${n}.json`, details.slice(n * CHUNK, (n + 1) * CHUNK)); }
  ids.forEach((m, n) => put(`i/${n}.json`, m));
  put('home.json', index.home());
  files.set('data/meta.json', {
    version, built: catalog.built, checked: middle(catalog.shops.map(s => s.checked).filter(Boolean)), stats: catalog.stats, specs: SPEC_NAMES, features: FEATURE_KEYS, shops: Object.fromEntries(catalog.shops.map(s => [s.host, s.name])),
    groups: GROUPS.map(g => ({ id: g.id, name: g.name, cats: g.cats.filter(([c]) => index.counts[c]).map(([id, name]) => ({ id, name, n: index.counts[id], now: index.inStock[id] || 0 })) })),
  });
  return files;
}

export function buildSite(catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'catalog.json'), 'utf8')), out = DIST) {
  const files = siteFiles(catalog), version = files.get('data/meta.json').version, data = path.join(out, 'data'); let bytes = 0, largest = 0;
  fs.mkdirSync(data, { recursive: true });
  fs.cpSync(path.join(ROOT, 'public'), out, { recursive: true });
  const write = (name, value) => { const f = path.join(out, name), body = JSON.stringify(value); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, body); const n = Buffer.byteLength(body); bytes += n; largest = Math.max(largest, n); };
  for (const [name, value] of files) if (name !== 'data/meta.json') write(name, value);
  write('data/meta.json', files.get('data/meta.json')); // last, so visitors never see a half-written version
  for (const d of fs.readdirSync(data)) if (d !== version && d !== 'meta.json') fs.rmSync(path.join(data, d), { recursive: true, force: true });
  return { files: files.size, bytes, largest, version };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const t = Date.now(), r = buildSite(); console.log(`Website ready in dist/: ${r.files} data files, ${Math.round(r.bytes / 1e6)} MB, largest ${(r.largest / 1e6).toFixed(1)} MB (${Date.now() - t} ms)`);
}
