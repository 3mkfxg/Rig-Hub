// Search, filters and product data, all in the visitor's browser. The files it reads are made by scraper/site.mjs.
import { ALIASES, BY_COUNT, MAIN, MINOR, SYN, bins, discount, mainCat, naturalSort, normalize, tokens } from './words.js';

export const CHUNK = 64, ID_FILES = 256, WORD_FILES = 400;
export const bucket = (s, n) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h % n; };
/** Words that start with the same two letters share a file, so "lap" finds "laptop" with one download. */
export const wordFile = w => bucket(w.slice(0, 2), WORD_FILES);

const near = (a, b) => { // one typo away
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
};
const notFound = () => Object.assign(new Error('Not found'), { status: 404 });

export class Engine {
  /** read(name) returns the parsed file data/<name>, or throws. */
  constructor(read) { this.read = read; this.reset(); }
  reset() { this.files = new Map(); this._table = null; this.meta = null; }

  async open() {
    const meta = await this.read('meta.json');
    if (meta.version !== this.meta?.version) { this.reset(); this.meta = meta; }
    return meta;
  }
  file(name) {
    let f = this.files.get(name);
    if (!f) {
      f = this.read(`${this.meta.version}/${name}`); this.files.set(name, f); f.catch(() => this.files.delete(name));
      if (this.files.size > 400) for (const k of this.files.keys()) if (k !== 'table.json') { this.files.delete(k); break; }
    }
    return f;
  }
  /** Run a request. If new prices were published meanwhile the old files are gone, so move to the new version and try again. */
  async call(name, ...args) {
    if (!this.meta) await this.open();
    const version = this.meta.version;
    try { return await this[name](...args); } catch (e) {
      if (e.status === 404 && e.message === 'Not found') throw e;
      await this.open(); if (this.meta.version === version) throw e;
      return this[name](...args);
    }
  }

  table() {
    return this._table ??= this.file('table.json').then(t => {
      const n = t.p.length; t.n = n; t.cat = new Array(n); t.rank = new Float32Array(n); t.count = new Uint8Array(n);
      for (const [c, start, size] of t.cats) t.cat.fill(c, start, start + size);
      t.group = Object.fromEntries(this.meta.groups.flatMap(g => g.cats.map(c => [c.id, g.id])));
      t.catRow = Object.fromEntries(t.cats.map(c => [c[0], c]));
      const names = Object.fromEntries(this.meta.groups.flatMap(g => g.cats.map(c => [c.id, c.name])));
      t.catWords = new Map(); // a category's everyday names match everything in it
      for (const [c] of t.cats) for (const w of tokens(`${names[c]} ${ALIASES[c] || ''}`)) t.catWords.set(w, [...(t.catWords.get(w) || []), c]);
      for (let i = 0; i < n; i++) {
        const shops = typeof t.h[i] === 'number' ? (t.h[i] = [t.h[i]]) : t.h[i]; t.count[i] = shops.length;
        t.rank[i] = Math.min(shops.length, 8) * 1.2 + (t.s[i] === '1' ? 2 : t.s[i] === '0' ? -3 : 0) + (t.i[i] === '1' ? 1 : -2) + (t.p[i] ? 0 : -5) + (t.b[i] ? 0.5 : 0) + (MINOR.has(t.cat[i]) ? -2 : 0);
      }
      return t;
    }).catch(e => { this._table = null; throw e; });
  }
  async specs(cat) {
    const f = await this.file(`s/${cat}.json`);
    return f.read ??= f.rows.map(r => { const o = {}; for (let i = 0; i < r.length; i += 2) { const k = f.keys[r[i]]; o[k] = f.values[k][r[i + 1]]; } return o; });
  }
  async cards(list) {
    const need = [...new Set(list.map(n => Math.floor(n / CHUNK)))], got = new Map(await Promise.all(need.map(async k => [k, await this.file(`c/${k}.json`)])));
    // The yes/no features come as a short list of keys, see scraper/site.mjs.
    return list.map(n => { const { has, ...c } = got.get(Math.floor(n / CHUNK))[n % CHUNK]; return has ? { ...c, specs: { ...c.specs, ...Object.fromEntries(has.split(' ').map(k => [k, this.meta.specs[k]])) } } : c; });
  }

  /** Add every product holding a word to `got`, keeping its best score. */
  async match(q) {
    q = normalize(q).replace(/(?:كرت|كروت|بطاقه) (?:ال)?شاشه/g, 'graphics card').replace(/باور ?بانك/g, 'power bank').replace(/مكينه|ماكينه/g, 'machine');
    const words = q.split(/[^\p{L}\p{N}.]+/u).map(w => w.replace(/^\.+|\.+$/g, '')).filter(Boolean).slice(0, 10);
    if (!words.length) return { hits: null };
    const t = await this.table(), shard = async w => this.file(`w/${wordFile(w)}.json`);
    const each = (d, f) => { let n = -1; for (const x of d) { n += x >> 2; f(n, x & 3); } };
    const plural = w => w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w.length > 2 ? w + 's' : null, glue = w => w.match(/^([a-z]{2,})(\d{2,}.*)$/);
    await Promise.all([...new Set(words.flatMap(w => [w, SYN[w], plural(w), ...(glue(w)?.slice(1) || [])]).filter(Boolean))].map(shard));

    let hits = null, changed = false; const fixed = [], starts = new Uint8Array(t.n);
    for (const [at, w] of words.entries()) {
      const got = new Map(), add = (n, s) => { if (s > (got.get(n) || 0)) got.set(n, s); };
      const list = async x => { const f = await shard(x), i = f[0].indexOf(x); return i < 0 ? null : f[1][i]; };
      const take = async (x, k) => {
        const d = x && await list(x); if (d) each(d, (n, v) => { add(n, (v > 1 ? 3 : 1) * k); if (v === 3 && at === 0 && k === 1) starts[n] = 1; });
        for (const c of t.catWords.get(x) || []) { const [, start, size] = t.catRow[c]; for (let n = start; n < start + size; n++) add(n, k); }
      };
      await take(w, 1); await take(SYN[w], 1); await take(plural(w), 0.95);
      const glued = glue(w); // "rtx5060" also finds "RTX 5060"
      if (glued) { const a = await list(glued[1]), b = await list(glued[2]); if (a && b) { const has = new Set(); each(a, n => has.add(n)); each(b, (n, v) => { if (has.has(n)) add(n, (v > 1 ? 3 : 1) * 0.95); }); } }
      if (w.length >= 2) {
        const f = await shard(w), k = w.length > 2 ? 0.6 : 0.3; let taken = 0;
        for (let i = 0; i < f[0].length && taken < 400; i++) if (f[0][i] !== w && f[0][i].startsWith(w)) { taken++; each(f[1][i], (n, v) => add(n, (v > 1 ? 3 : 1) * k)); }
        for (const x of t.catWords.keys()) if (x !== w && x.startsWith(w)) for (const c of t.catWords.get(x)) { const [, start, size] = t.catRow[c]; for (let n = start; n < start + size; n++) add(n, k); }
      }
      if (!got.size && w.length >= 4 && !/^\d+$/.test(w)) {
        const [all, sizes] = await this.file('w/vocab.json'), alt = [...new Map([...[...t.catWords].map(([v, c]) => [v, c.reduce((sum, x) => sum + t.catRow[x][2], 0)]), ...all.split(' ').map((v, i) => [v, sizes[i]])])].filter(([v]) => near(w, v)).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([v]) => v);
        await Promise.all(alt.map(v => take(v, 0.5)));
        fixed.push(alt[0] || w); if (alt.length) changed = true;
      } else fixed.push(w);
      if (!hits) hits = got; else { const next = new Map(); for (const [n, s] of hits) if (got.has(n)) next.set(n, s + got.get(n)); hits = next; }
      if (!hits.size) break;
    }
    const said = new Set(words.flatMap(w => [w, SYN[w], w.replace(/s$/, '')]).filter(Boolean)), alias = {};
    for (const [c] of t.cats) alias[c] = Math.min((ALIASES[c] || '').split(' ').filter(w => said.has(w)).length, 2) * 0.9 + (MAIN.has(c) ? 0.8 : MINOR.has(c) ? -1 : 0);
    for (const [n, s] of hits) {
      const full = s / words.length; // close to 3 means every word is in the name itself
      hits.set(n, full + alias[t.cat[n]] + (full > 2.8 ? 0.8 : 0) + (starts[n] ? 0.4 : 0) + Math.min(t.count[n], 8) * 0.09 + (t.s[n] === '1' ? 0.4 : t.s[n] === '0' ? -0.4 : 0) + (t.p[n] ? 0 : -0.8) + (t.i[n] === '1' ? 0 : -0.3));
    }
    return { hits, corrected: changed ? fixed.join(' ') : null };
  }

  async search(params) {
    const { q = '', cat, group, brand = [], shop = [], min, max, stock, multi, sale, deal, sort = 'best', page = 1, size = 36, specs = {} } = params;
    const [t, { hits, corrected }] = await Promise.all([this.table(), this.match(q)]);
    const numbers = (list, names) => new Set(list.map(v => names.indexOf(v))), checks = [];
    // Filters that work on every list have their own column in the table: a function from product number to its value.
    const letters = ({ names, s }) => n => { const c = s.charCodeAt(n); return names[c < 91 ? c - 65 : c < 256 ? c - 71 : c - 256]; };
    const columns = { condition: n => t.conditions[t.k[n]], discount: n => discount(t.off[n]) }; for (const k in t.common) columns[k] = letters(t.common[k]);
    const other = Object.fromEntries(Object.entries(specs).filter(([k]) => !columns[k]));
    let pool = hits ? [...hits.keys()] : null;
    if (!pool) { // only walk the categories that can match; a chosen category still needs the others for its filter counts
      const cats = t.cats.filter(([c]) => !group || t.group[c] === group); pool = []; for (const [, start, n] of cats) for (let i = start; i < start + n; i++) pool.push(i);
    } else if (group) pool = pool.filter(n => t.group[t.cat[n]] === group);
    if (cat?.length) { const s = new Set(cat); checks.push(['cat', n => s.has(t.cat[n])]); }
    if (brand.length) { const s = numbers(brand, t.brands); checks.push(['brand', n => s.has(t.b[n])]); }
    if (shop.length) { const s = numbers(shop, t.shops); checks.push(['shop', n => t.h[n].some(h => s.has(h))]); }
    if (min != null || max != null) checks.push(['price', n => t.p[n] && t.p[n] >= (min ?? 0) && t.p[n] <= (max ?? Infinity)]);
    if (stock) checks.push(['stock', n => t.s[n] === '1']);
    if (multi) checks.push(['multi', n => t.count[n] > 1]);
    if (sale) checks.push(['sale', n => t.off[n] > 0]);
    if (deal) checks.push(['deal', n => t.deal?.[n] > 0]);
    for (const k in columns) if (specs[k]) { const s = new Set(specs[k]); checks.push(['s.' + k, n => s.has(columns[k](n))]); }

    // Specs are one file per category: read them for the category the list is mostly about, or for every category when a spec filter is on.
    const seen = cat?.length ? cat.filter(c => t.catRow[c]) : [...new Set(pool.map(n => t.cat[n]))], sp = {};
    const counts = {}; if (cat?.length !== 1) for (const n of pool) if (checks.every(([, ok]) => ok(n))) counts[t.cat[n]] = (counts[t.cat[n]] || 0) + 1;
    const main = cat?.length === 1 ? cat[0] : mainCat(counts), wanted = Object.keys(other).length ? seen : t.catRow[main] ? [main] : [];
    await Promise.all(wanted.map(async c => { sp[c] = await this.specs(c); }));
    const spec = n => sp[t.cat[n]]?.[n - t.catRow[t.cat[n]][1]] || {};
    for (const k of Object.keys(other)) { const s = new Set(other[k]); checks.push(['s.' + k, n => s.has(spec(n)[k])]); }

    const facet = { cat: {}, brand: [], shop: [], stock: 0, hidden: 0, multi: 0, sale: 0, deal: 0, specs: {} }, out = [], prices = [], bump = (o, k) => { o[k] = (o[k] || 0) + 1; };
    for (const n of pool) {
      // A filter's own counts ignore that filter, so the other choices stay visible.
      let miss = null, misses = 0; for (const [name, ok] of checks) if (!ok(n)) { miss = name; if (++misses > 1) break; }
      if (misses > 1) continue;
      const all = misses === 0;
      if (all || miss === 'cat') bump(facet.cat, t.cat[n]);
      if ((all || miss === 'brand') && t.b[n]) bump(facet.brand, t.b[n]);
      if (all || miss === 'shop') for (const h of t.h[n]) bump(facet.shop, h);
      if ((all || miss === 'stock') && t.s[n] === '1') facet.stock++;
      if (miss === 'stock') facet.hidden++;
      if ((all || miss === 'multi') && t.count[n] > 1) facet.multi++;
      if ((all || miss === 'sale') && t.off[n] > 0) facet.sale++;
      if ((all || miss === 'deal') && t.deal?.[n] > 0) facet.deal++;
      if ((all || miss === 'price') && t.p[n]) prices.push(t.p[n]);
      for (const k in columns) if (all || miss === 's.' + k) { const v = columns[k](n); if (v) bump(facet.specs[k] ??= {}, v); }
      if (wanted.length) { const s = spec(n), on = t.cat[n] === main; for (const k in s) if (!columns[k] && (on || specs[k]) && (all || miss === 's.' + k)) bump(facet.specs[k] ??= {}, s[k]); }
      if (all) out.push(n);
    }
    const price = n => t.p[n] || Infinity, gap = n => t.p[n] && t.m[n] && t.s[n] !== '0' ? t.m[n] - t.p[n] : 0;
    out.sort({
      best: hits ? (a, b) => hits.get(b) - hits.get(a) || price(a) - price(b) : (a, b) => t.rank[b] - t.rank[a] || t.f[b] - t.f[a],
      low: (a, b) => price(a) - price(b), high: (a, b) => (t.p[b] || -1) - (t.p[a] || -1), shops: (a, b) => t.count[b] - t.count[a] || price(a) - price(b),
      gap: (a, b) => gap(b) - gap(a), sale: (a, b) => t.off[b] - t.off[a], deal: (a, b) => (t.deal?.[b] || 0) - (t.deal?.[a] || 0), new: (a, b) => t.f[b] - t.f[a],
    }[sort] || (() => 0)); prices.sort((a, b) => a - b);
    const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n), named = (o, names, n) => top(o, n).map(([i, c]) => [names[i], c]);
    const small = new Set(this.meta.features), busy = Object.keys(specs).length, specFacets = Object.keys(this.meta.specs).filter(k => facet.specs[k]).map(k => {
      const v = top(facet.specs[k], k === 'cpuModel' || k === 'fits' ? 40 : 24).filter(([x, n]) => n > 1 || out.length < 60 || specs[k]?.includes(x));
      return { key: k, name: this.meta.specs[k], values: BY_COUNT.has(k) ? v : v.sort((a, b) => naturalSort(a[0], b[0])) };
    }).filter(f => f.values.length > 1 || specs[f.key] || f.values[0]?.[1] < out.length || (busy && small.has(f.key))); // a single choice that every item has is no choice, but a feature must not vanish while the visitor is ticking
    return {
      total: out.length, page, pages: Math.ceil(out.length / size), corrected, items: await this.cards(out.slice((page - 1) * size, page * size)),
      facets: { cat: top(facet.cat, 200), brand: named(facet.brand, t.brands, 150), shop: named(facet.shop, t.shops, 150), stock: facet.stock, hidden: facet.hidden, multi: facet.multi, sale: facet.sale, deal: facet.deal, specs: specFacets, price: prices.length ? { min: Math.floor(prices[0]), max: Math.ceil(prices.at(-1)), bins: bins(prices) } : null },
    };
  }

  async suggest(q) {
    const t = await this.table(), { hits } = await this.match(q); if (!hits?.size) return { cats: [], items: [] };
    const list = [...hits].sort((a, b) => b[1] - a[1]), score = {}, total = {}, names = Object.fromEntries(this.meta.groups.flatMap(g => g.cats.map(c => [c.id, c.name])));
    for (const [i, s] of list.slice(0, 400)) score[t.cat[i]] = (score[t.cat[i]] || 0) + s;
    for (const [i] of list) if (t.s[i] === '1') total[t.cat[i]] = (total[t.cat[i]] || 0) + 1;
    return { cats: Object.entries(score).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c]) => ({ id: c, name: names[c], n: total[c] || 0 })), items: await this.cards(list.slice(0, 6).map(([i]) => i)) };
  }

  async find(id) { const ids = await this.file(`i/${bucket(id, ID_FILES)}.json`); return Object.hasOwn(ids, id) ? ids[id] : undefined; }
  /** Every item of a category that is in stock and has a price, with its specs. Rig AI reads the prices of parts with it. */
  async priced(cat) {
    const t = await this.table(), row = t.catRow[cat]; if (!row) return [];
    const [, start, size] = row, sp = await this.specs(cat), out = [];
    for (let n = start; n < start + size; n++) if (t.p[n]) out.push({ n, price: t.p[n], stock: Number(t.s[n]), condition: t.conditions[t.k[n]] || '', sp: sp[n - start] });
    return out;
  }
  async product(id) {
    const n = await this.find(id); if (n == null) throw notFound();
    const [[c], d] = await Promise.all([this.cards([n]), this.file(`d/${Math.floor(n / CHUNK)}.json`)]);
    return { ...c, id, ...d[n % CHUNK] };
  }
  async many(ids) {
    const found = (await Promise.all(ids.slice(0, 60).map(async id => [id, await this.find(id)]))).filter(([, n]) => n != null), cards = await this.cards(found.map(([, n]) => n));
    return cards.map((c, i) => ({ ...c, id: found[i][0] }));
  }
  async alike(id) {
    const n = await this.find(id); if (n == null) return [];
    const t = await this.table(), [, start, size] = t.catRow[t.cat[n]], sp = await this.specs(t.cat[n]), mine = sp[n - start], small = new Set(this.meta.features), keys = Object.keys(mine).filter(k => !small.has(k)), list = [];
    for (let x = start; x < start + size; x++) {
      if (x === n || !t.p[x] || t.s[x] === '0') continue;
      const s = sp[x - start], same = keys.filter(k => s[k] === mine[k]).length + (t.k[n] && t.k[x] === t.k[n] ? 1 : 0), close = t.p[n] ? Math.max(0, 1 - Math.abs(Math.log(t.p[x] / t.p[n]))) : 0;
      list.push([x, same * 1.2 + close * 2.5 + (t.b[x] === t.b[n] ? 0.6 : 0) + Math.min(t.count[x], 5) * 0.2 + (t.i[x] === '1' ? 0.5 : 0)]);
    }
    return this.cards(list.sort((a, b) => b[1] - a[1]).slice(0, 8).map(([x]) => x));
  }
  home() { return this.file('home.json'); }
}
