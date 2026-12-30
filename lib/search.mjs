// In-memory search over the whole catalog. Used to prepare the home page and to check the browser search (public/engine.js) against.
import { idFor } from '../scraper/catalog.mjs';
import { GROUPS, CAT_NAME, GROUP_OF, SPEC_NAMES } from '../scraper/classify.mjs';
import { FEATURE_KEYS, searchWords } from '../scraper/features.mjs';

import { normalize, tokens, SYN, ALIASES, MAIN, MINOR, naturalSort, bins, BY_COUNT, COMMON, discount, mainCat } from '../public/words.js';
import { dealScore, markDeals } from './deals.mjs';
export { normalize, tokens };

const SPEC_ORDER = Object.keys(SPEC_NAMES), EVERYWHERE = new Set([...COMMON, 'condition', 'discount']), FEATURE = new Set(FEATURE_KEYS);

export class Index {
  constructor(catalog) {
    this.built = catalog.built; this.stats = catalog.stats; this.shops = catalog.shops; this.products = catalog.products;
    this.byId = new Map(); this.post = new Map();
    this.products.forEach((p, n) => {
      p.n = n; p.g = GROUP_OF[p.c]; p.h = [...new Set(p.o.map(o => o.h))];
      this.byId.set(p.id, p);
      const main = tokens(`${p.t} ${p.b || ''}`), extra = tokens(`${p.a || ''} ${CAT_NAME[p.c]} ${ALIASES[p.c] || ''} ${searchWords(p.sp)}`);
      const add = (w, weight) => { let l = this.post.get(w); if (!l) this.post.set(w, l = new Map()); if (!l.has(n)) l.set(n, weight); };
      for (const w of main) add(w, 3); for (const w of extra) add(w, 1);
    });
    // Old links and cart items keep working when an item's group changes.
    for (const p of this.products) for (const o of p.o) { const a = idFor(o.u); if (!this.byId.has(a)) this.byId.set(a, p); }
    this.deals = markDeals(this.products);
    this.vocab = [...this.post.keys()].sort();
    this.counts = {}; this.inStock = {}; for (const p of this.products) { this.counts[p.c] = (this.counts[p.c] || 0) + 1; if (p.s === 1) this.inStock[p.c] = (this.inStock[p.c] || 0) + 1; }
  }

  prefixed(w) { // binary search over the sorted vocabulary
    let lo = 0, hi = this.vocab.length; while (lo < hi) { const m = (lo + hi) >> 1; if (this.vocab[m] < w) lo = m + 1; else hi = m; }
    const out = []; for (let i = lo; i < this.vocab.length && out.length < 400 && this.vocab[i].startsWith(w); i++) out.push(this.vocab[i]);
    return out;
  }
  fuzzy(w) { // one typo away
    if (w.length < 4 || /^\d+$/.test(w)) return [];
    const near = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; const x = a.slice(i), y = b.slice(i); return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2)); };
    return this.vocab.filter(v => near(w, v)).sort((a, b) => this.post.get(b).size - this.post.get(a).size).slice(0, 8);
  }

  /** Returns Map(product number -> score) or null when there is no query. */
  match(q) {
    q = normalize(q).replace(/(?:كرت|كروت|بطاقه) (?:ال)?شاشه/g, 'graphics card').replace(/باور ?بانك/g, 'power bank').replace(/مكينه|ماكينه/g, 'machine');
    const words = q.split(/[^\p{L}\p{N}.]+/u).map(w => w.replace(/^\.+|\.+$/g, '')).filter(Boolean).slice(0, 10);
    if (!words.length) return { hits: null };
    let hits = null, fixed = [], changed = false;
    for (const w of words) {
      const got = new Map(), take = (list, k) => { if (list) for (const [n, v] of list) { const s = v * k; if (s > (got.get(n) || 0)) got.set(n, s); } };
      take(this.post.get(w), 1);
      if (SYN[w]) take(this.post.get(SYN[w]), 1);
      if (w.length > 3 && w.endsWith('s')) take(this.post.get(w.slice(0, -1)), 0.95); else if (w.length > 2) take(this.post.get(w + 's'), 0.95);
      const glued = w.match(/^([a-z]{2,})(\d{2,}.*)$/); // "rtx5060" also finds "RTX 5060"
      if (glued) { const a = this.post.get(glued[1]), b = this.post.get(glued[2]); if (a && b) for (const [n, v] of b) if (a.has(n)) got.set(n, Math.max(got.get(n) || 0, v * 0.95)); }
      if (w.length >= 2) for (const v of this.prefixed(w)) if (v !== w) take(this.post.get(v), w.length > 2 ? 0.6 : 0.3);
      if (!got.size) { const alt = this.fuzzy(w); for (const v of alt) take(this.post.get(v), 0.5); if (alt.length) { fixed.push(alt[0]); changed = true; } else fixed.push(w); } else fixed.push(w);
      if (!hits) hits = got; else { const next = new Map(); for (const [n, s] of hits) if (got.has(n)) next.set(n, s + got.get(n)); hits = next; }
      if (!hits.size) break;
    }
    const said = new Set(words.flatMap(w => [w, SYN[w], w.replace(/s$/, '')]).filter(Boolean)), phrase = normalize(q).trim();
    for (const [n, s] of hits) {
      const p = this.products[n], alias = (ALIASES[p.c] || '').split(' ').filter(w => said.has(w)).length, t = normalize(p.t);
      hits.set(n, s / words.length + (MAIN.has(p.c) ? 0.8 : MINOR.has(p.c) ? -1 : 0) + Math.min(alias, 2) * 0.9 + (t.includes(phrase) ? 0.8 : 0) + (t.startsWith(phrase) ? 0.4 : 0) + Math.min(p.o.length, 8) * 0.09 + (p.s === 1 ? 0.4 : p.s === 0 ? -0.4 : 0) + (p.p ? 0 : -0.8) + (p.i ? 0 : -0.3));
    }
    return { hits, corrected: changed ? fixed.join(' ') : null };
  }

  search(params) {
    const { q = '', cat, group, brand = [], shop = [], min, max, stock, multi, sale, deal, sort = 'best', page = 1, size = 36, specs = {} } = params;
    const { hits, corrected } = this.match(q);
    const specKeys = Object.keys(specs), checks = [];
    if (cat?.length) { const s = new Set(cat); checks.push(['cat', p => s.has(p.c)]); }
    if (brand.length) { const s = new Set(brand); checks.push(['brand', p => s.has(p.b)]); }
    if (shop.length) { const s = new Set(shop); checks.push(['shop', p => p.h.some(h => s.has(h))]); }
    if (min != null || max != null) checks.push(['price', p => p.p != null && p.p >= (min ?? 0) && p.p <= (max ?? Infinity)]);
    if (stock) checks.push(['stock', p => p.s === 1]);
    if (multi) checks.push(['multi', p => p.o.length > 1]);
    if (sale) checks.push(['sale', p => !!off(p)]);
    if (deal) checks.push(['deal', p => !!p.deal]);
    const spec = (p, k) => k === 'discount' ? discount(Math.round(off(p) * 1000)) : p.sp[k];
    for (const k of specKeys) if (EVERYWHERE.has(k)) { const s = new Set(specs[k]); checks.push(['s.' + k, p => s.has(spec(p, k))]); }
    const pool = (hits ? [...hits.keys()].map(n => this.products[n]) : this.products).filter(p => !group || p.g === group), counts = {};
    for (const p of pool) if (checks.every(([, ok]) => ok(p))) counts[p.c] = (counts[p.c] || 0) + 1;
    const main = cat?.length === 1 ? cat[0] : mainCat(counts);
    for (const k of specKeys) if (!EVERYWHERE.has(k)) { const s = new Set(specs[k]); checks.push(['s.' + k, p => s.has(p.sp[k])]); }

    const facet = { cat: {}, brand: {}, shop: {}, stock: 0, hidden: 0, multi: 0, sale: 0, deal: 0, specs: {} }, out = [], prices = [];
    const bump = (o, k) => { o[k] = (o[k] || 0) + 1; };
    for (const p of pool) {
      // A filter's own counts ignore that filter, so the other choices stay visible.
      let miss = null, misses = 0; for (const [name, ok] of checks) if (!ok(p)) { miss = name; if (++misses > 1) break; }
      if (misses > 1) continue;
      const all = misses === 0;
      if (all || miss === 'cat') bump(facet.cat, p.c);
      if ((all || miss === 'brand') && p.b) bump(facet.brand, p.b);
      if (all || miss === 'shop') for (const h of p.h) bump(facet.shop, h);
      if ((all || miss === 'stock') && p.s === 1) facet.stock++;
      if (miss === 'stock') facet.hidden++;
      if ((all || miss === 'multi') && p.o.length > 1) facet.multi++;
      if ((all || miss === 'sale') && off(p)) facet.sale++;
      if ((all || miss === 'deal') && p.deal) facet.deal++;
      if ((all || miss === 'price') && p.p) prices.push(p.p);
      for (const k of [...Object.keys(p.sp), 'discount']) if ((all || miss === 's.' + k) && (p.c === main || EVERYWHERE.has(k) || specs[k]) && spec(p, k)) bump(facet.specs[k] ??= {}, spec(p, k));
      if (all) out.push(p);
    }
    const price = p => p.p ?? Infinity;
    const quality = p => Math.min(p.o.length, 8) * 1.2 + (p.s === 1 ? 2 : p.s === 0 ? -3 : 0) + (p.i ? 1 : -2) + (p.p ? 0 : -5) + (p.b ? 0.5 : 0) + (MINOR.has(p.c) ? -2 : 0);
    const by = {
      best: hits ? (a, b) => hits.get(b.n) - hits.get(a.n) || price(a) - price(b) : (a, b) => (b.rank ??= quality(b)) - (a.rank ??= quality(a)) || b.f - a.f,
      low: (a, b) => price(a) - price(b), high: (a, b) => (b.p ?? -1) - (a.p ?? -1), shops: (a, b) => b.o.length - a.o.length || price(a) - price(b),
      gap: (a, b) => gap(b) - gap(a), sale: (a, b) => off(b) - off(a), deal: (a, b) => dealScore(b) - dealScore(a), new: (a, b) => b.f - a.f,
    }[sort] || (() => 0);
    out.sort(by); prices.sort((a, b) => a - b);
    const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n);
    const specFacets = SPEC_ORDER.filter(k => facet.specs[k]).map(k => {
      const v = top(facet.specs[k], k === 'cpuModel' || k === 'fits' ? 40 : 24).filter(([x, n]) => n > 1 || out.length < 60 || specs[k]?.includes(x));
      return { key: k, name: SPEC_NAMES[k], values: BY_COUNT.has(k) ? v : v.sort((a, b) => naturalSort(a[0], b[0])) };
    }).filter(f => f.values.length > 1 || specs[f.key] || f.values[0]?.[1] < out.length || (specKeys.length && FEATURE.has(f.key))); // the same rule as in public/engine.js
    return {
      total: out.length, page, pages: Math.ceil(out.length / size), corrected, items: out.slice((page - 1) * size, page * size).map(card),
      facets: { cat: top(facet.cat, 200), brand: top(facet.brand, 150), shop: top(facet.shop, 150), stock: facet.stock, hidden: facet.hidden, multi: facet.multi, sale: facet.sale, deal: facet.deal, specs: specFacets, price: prices.length ? { min: Math.floor(prices[0]), max: Math.ceil(prices.at(-1)), bins: bins(prices) } : null },
    };
  }

  suggest(q) {
    const { hits } = this.match(q); if (!hits?.size) return { cats: [], items: [] };
    const list = [...hits].sort((a, b) => b[1] - a[1]), n = {};
    for (const [i, s] of list.slice(0, 400)) { const c = this.products[i].c; n[c] = (n[c] || 0) + s; }
    const total = {}; for (const [i] of list) { const c = this.products[i].c; total[c] = (total[c] || 0) + 1; }
    return { cats: Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c]) => ({ id: c, name: CAT_NAME[c], n: total[c] })), items: list.slice(0, 6).map(([i]) => card(this.products[i])) };
  }

  product(id) {
    const p = this.byId.get(id); if (!p) return null;
    const keys = Object.keys(p.sp).filter(k => !FEATURE.has(k));
    const alike = this.products.filter(x => x.c === p.c && x !== p && x.p && x.s !== 0).map(x => {
      const same = keys.filter(k => x.sp[k] === p.sp[k]).length, near = p.p ? Math.max(0, 1 - Math.abs(Math.log(x.p / p.p))) : 0;
      return [x, same * 1.2 + near * 2.5 + (x.b === p.b ? 0.6 : 0) + Math.min(x.o.length, 5) * 0.2 + (x.i ? 0.5 : 0)];
    }).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([x]) => card(x));
    return { ...card(p), id, desc: p.d, group: p.g, offers: p.o, alike };
  }
  many(ids) { return ids.filter(i => this.byId.has(i)).slice(0, 60).map(i => ({ ...card(this.byId.get(i)), id: i })); }

  home() {
    if (this._home) return this._home;
    const pick = (list, n, perCat = 2) => { const c = {}, out = []; for (const p of list) { if ((c[p.c] = (c[p.c] || 0) + 1) > perCat) continue; out.push(card(p)); if (out.length >= n) break; } return out; };
    const solid = this.products.filter(p => p.i && p.b && p.s === 1 && p.o.filter(o => o.p && o.s !== false).length >= 3 && p.m / p.p < 1.7);
    const isCoffee = p => /^coffee/.test(p.g);
    // Variety matters here: at most two of a kind (one for small things) and three from one shop.
    const small = new Set(['powerbank', 'usb-drive', 'memory-card', 'external', 'hdd']), seen = {}, room = (k, max) => (seen[k] = (seen[k] || 0) + 1) <= max;
    const offers = this.deals.filter(p => p.i && p.b && room(p.c, small.has(p.c) ? 1 : 2) && room(bestOffer(p).h, 3)).slice(0, 16).map(card);
    return this._home = {
      deals: offers,
      gaps: pick(solid.filter(p => !isCoffee(p)).sort((a, b) => gap(b) - gap(a)), 12),
      coffee: pick(this.products.filter(p => isCoffee(p) && p.i && p.p && p.s === 1 && ['espresso', 'grinder', 'beans', 'turkish', 'coffee-maker', 'brewer', 'capsule-machine'].includes(p.c)).sort((a, b) => b.o.length - a.o.length || (b.b ? 1 : 0) - (a.b ? 1 : 0)), 12),
      drops: pick(this.products.filter(p => p.i && p.s === 1 && drop(p) > 0.04).sort((a, b) => drop(b) - drop(a)), 12, 3),
      groups: GROUPS.map(g => ({ id: g.id, name: g.name, n: g.cats.reduce((s, [c]) => s + (this.counts[c] || 0), 0), cats: g.cats.filter(([c]) => this.counts[c]).map(([id, name]) => ({ id, name, n: this.counts[id] })) })),
    };
  }
}

export const gap = p => p.p && p.m && p.s !== 0 ? p.m - p.p : 0;
export const bestOffer = p => p.o.find(o => o.p === p.p && o.s !== false) || p.o[0];
/** Discount the shop itself claims on the cheapest offer, as a fraction. */
export const off = p => { const o = bestOffer(p); return o?.w && p.p ? 1 - p.p / o.w : 0; };
/** Price drop we measured ourselves between two visits. */
export const drop = p => { const o = bestOffer(p); return o?.v && p.p && o.v > p.p ? 1 - p.p / o.v : 0; };
export const card = p => { const o = bestOffer(p); return { id: p.id, title: p.t, cat: p.c, brand: p.b, price: p.p, max: p.m, stock: p.s, image: p.i, shops: p.o.length, shop: o?.h, url: o?.u, was: o?.w, before: drop(p) ? o.v : undefined, deal: p.deal, specs: p.sp }; };
