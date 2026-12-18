// Usage: node scraper/scrape.mjs [--only host,host] [--minutes 60] [--feeds]
//   --minutes  time limit per shop; the next run continues where this one stopped
//   --feeds    only the shops with a fast product feed (Shopify / WooCommerce)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSites } from './sites.mjs';
import { Client, cleanupBrowsers, sleep } from './http.mjs';
import { KEPT } from './classify.mjs';
import { extractProduct, joinText, lines, links, locs, num, strip, decode, MONEY } from './extract.mjs';

export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const RAW = path.join(ROOT, 'data', 'raw');
const HISTORY = 60, DAY = 864e5, RECHECK = 20 * 36e5, FORGET = 15 * DAY, RECHECK_EMPTY = 45 * DAY;

const json = t => { try { return JSON.parse(t); } catch { return null; } };
const load = host => json(fs.existsSync(path.join(RAW, host + '.json')) ? fs.readFileSync(path.join(RAW, host + '.json'), 'utf8') : '') || { host, items: {}, seen: {} };
const save = s => { const f = path.join(RAW, s.host + '.json'); fs.writeFileSync(f + '.tmp', JSON.stringify(s)); fs.renameSync(f + '.tmp', f); };
const lastSave = new Map();
function autosave(s) { const n = Date.now(), l = lastSave.get(s.host); if (!l) lastSave.set(s.host, n); else if (n - l > 60000) { lastSave.set(s.host, n); save(s); } }

/** Store an item, keeping its first-seen date, previous price and price history (hist: [[from this time, price], ...], oldest first, only once a price changed). */
export function put(state, url, item) {
  const old = state.items[url], now = Date.now(), x = { ...item, t: now, first: old?.first ?? now };
  if (x.full === x.desc) delete x.full;
  for (const k of Object.keys(x)) if (x[k] === '' || x[k] == null) delete x[k];
  if (old?.price && x.price && old.price !== x.price) { x.prev = old.price; x.changed = now; }
  else if (old?.prev) { x.prev = old.prev; x.changed = old.changed; }
  // Items that changed before hist existed start it from prev and changed.
  let hist = old?.hist || (old?.prev ? [[old.first, old.prev], ...(old.price ? [[old.changed, old.price]] : [])] : null);
  const known = hist?.at(-1)[1] ?? old?.price ?? old?.last;
  if (x.price && known && known !== x.price) hist = [...(hist || [[old.first, known]]), [now, x.price]].slice(-HISTORY);
  if (hist) x.hist = hist;
  else if (!x.price && known) x.last = known; // no price on this read: remember it, so a change after the gap is still noticed
  state.items[url] = x;
}
/** A feed is a full snapshot: drop what vanished, unless so much is missing that the feed looks broken. */
function prune(state, started) {
  const all = Object.entries(state.items), gone = all.filter(([, i]) => i.t < started);
  if (gone.length < all.length * 0.5) for (const [u] of gone) delete state.items[u];
}

async function shopify(c, state, first) {
  const started = Date.now(), o = c.site.origin, cur = json((await c.get(o + '/meta.json')).text)?.currency || 'JOD';
  let page = 1, products = first;
  while (products?.length) {
    for (const p of products) {
      const vs = p.variants || [], open = vs.filter(v => v.available);
      const v = (open.length ? open : vs).slice().sort((a, b) => a.price - b.price)[0]; if (!v) continue;
      const price = num(v.price), was = num(v.compare_at_price);
      put(state, `${o}/products/${p.handle}`, {
        title: strip(p.title), price, was: was > price ? was : null, currency: cur, stock: open.length > 0, image: p.images?.[0]?.src, brand: strip(p.vendor), sku: v.sku,
        cats: strip([p.product_type, ...[].concat(p.tags || [])].filter(Boolean).join(' > ')).slice(0, 200), desc: strip(p.body_html).slice(0, KEPT), full: lines(p.body_html), variants: vs.length > 1 ? vs.length : null,
      });
    }
    if (products.length < 250 || page >= 100) break;
    products = json((await c.get(`${o}/products.json?limit=250&page=${++page}`)).text)?.products;
    if (!products) return; // interrupted: keep what we had
  }
  prune(state, started);
}

async function woo(c, state, first) {
  const started = Date.now(), o = c.site.origin; let page = 1, list = first;
  while (Array.isArray(list) && list.length) {
    for (const p of list) {
      const pr = p.prices || {}, f = 10 ** (pr.currency_minor_unit ?? 2), price = num(Number(pr.price) / f), reg = num(Number(pr.regular_price) / f);
      put(state, p.permalink, {
        title: strip(p.name), price, was: reg > price ? reg : null, currency: pr.currency_code || 'JOD', stock: p.is_in_stock, image: p.images?.[0]?.src, brand: strip(p.brands?.[0]?.name), sku: p.sku,
        cats: (p.categories || []).map(x => strip(x.name)).join(' > ').slice(0, 200), desc: strip(p.short_description || p.description).slice(0, KEPT), full: joinText(lines(p.short_description), lines(p.description)),
      });
    }
    list = json((await c.get(`${o}/wp-json/wc/store/v1/products?per_page=100&page=${++page}`)).text);
  }
  if (Array.isArray(list)) prune(state, started);
}

/** Run `work` over a queue with the shop's concurrency until the queue, the clock or the shop's patience runs out. */
async function pool(c, next, deadline, work) {
  let active = 0;
  await Promise.all(Array.from({ length: c.concurrency }, async () => {
    while (Date.now() < deadline && !c.dead) {
      const u = next();
      if (u === undefined) { if (!active) break; await sleep(200); continue; }
      active++;
      try { await work(u); } catch (e) { c.lastError = e.message; }
      active--;
    }
  }));
}

async function readPage(c, state, url) {
  const r = await c.get(url);
  if (r.status === 404 || r.status === 410) { delete state.items[url]; state.seen[url] = Date.now(); return r; }
  if (r.status !== 200) { if (r.status === -1) state.seen[url] = Date.now(); return r; }
  const item = c.site.must && !c.site.must.test(r.text) ? null : extractProduct(r.text, url, c.site);
  if (item) { put(state, url, item); delete state.seen[url]; } else state.seen[url] = Date.now();
  return r;
}

/** Many shops list every product twice (Arabic and English). Keep the English page when there is one. */
export function oneLanguage(urls) {
  const en = /\/en(-gb)?\//i, ar = /\/ar(-[a-z]+)?\//i, english = urls.filter(u => en.test(u.loc));
  return english.length > urls.length * 0.3 ? english : urls.filter(u => !ar.test(u.loc));
}

async function sitemap(c, state, deadline) {
  const { site } = c, main = site.origin + '/sitemap.xml', asset = /\.(jpe?g|png|webp|gif|pdf|svg)(\?|$)/i;
  const queue = site.sitemap ? [site.origin + site.sitemap] : c.robots.sitemaps.length ? [...c.robots.sitemaps] : [main], urls = new Map(), done = new Set();
  const drain = async () => {
    while (queue.length && done.size < 80) {
      const s = queue.shift(); if (done.has(s)) continue; done.add(s);
      const r = await c.raw(s, 90000), l = locs(r.text);
      if (/<sitemapindex/i.test(r.text)) queue.push(...l.map(x => x.loc).filter(u => /product/i.test(u.split('/').pop()) || !/(blog|page|categor|tag|author|image|post)s?([-_]sitemap|[-_]?\d*\.xml)/i.test(u.split('/').pop())));
      else for (const x of l) if (!asset.test(x.loc)) urls.set(x.loc, x);
    }
  };
  await drain();
  if (!urls.size && !done.has(main)) { queue.push(main); await drain(); }
  let list = [...urls.values()].filter(u => (!site.include || site.include.test(u.loc)) && !site.exclude?.test(u.loc));
  list = oneLanguage(list).filter(u => c.robots.allowed(u.loc)).slice(0, site.max || 25000);
  state.known = list.length;
  if (!list.length) { c.lastError = (await c.raw(site.origin + '/')).status ? 'Sitemap has no product links' : 'Shop did not answer our requests'; return; }
  const now = Date.now(), want = [], keep = new Set(list.map(x => x.loc));
  for (const { loc, mod } of list) {
    const it = state.items[loc], seen = state.seen[loc];
    if (!it && !seen) want.push([0, loc]);
    else if (it && (now - it.t > RECHECK || mod > it.t)) want.push([it.t, loc]);
    else if (!it && now - seen > RECHECK_EMPTY) want.push([seen, loc]);
  }
  want.sort((a, b) => a[0] - b[0] || Math.random() - 0.5); // new pages first, in random order so a partial run still covers everything
  for (const u of Object.keys(state.items)) if (!keep.has(u) && now - state.items[u].t > FORGET) delete state.items[u];
  let k = 0;
  await pool(c, () => want[k++]?.[1], deadline, async u => { await readPage(c, state, u); autosave(state); });
}

async function crawl(c, state, deadline) {
  const { site } = c, o = site.origin, home = o + (site.start || '/'), host = new URL(o).host, max = site.max || 1000, now = Date.now();
  const bad = /\.(css|js|png|jpe?g|svg|ico|webp|gif|pdf|xml|json|woff2?)(\?|$)|add-to-cart|\/cart|login|register|wishlist|compare|checkout|account|sort=|order=/i;
  const follow = [home], pages = [], known = new Set(follow); let count = 0;
  for (const [u, i] of Object.entries(state.items)) { known.add(u); if (now - i.t > RECHECK) pages.push(u); }
  const next = () => count >= max ? undefined : (follow.length && (pages.length < 20 || count % 4 === 0)) ? follow.shift() : pages.shift() ?? follow.shift();
  await pool(c, next, deadline, async u => {
    count++;
    const r = site.include.test(u) && u !== home ? await readPage(c, state, u) : await c.get(u);
    if (r.status !== 200) return;
    for (const l of links(r.text, r.url || u)) {
      if (known.has(l) || bad.test(l) || new URL(l).host !== host || !c.robots.allowed(l)) continue;
      if (site.include.test(l)) { known.add(l); pages.push(l); } else if (site.follow.test(l)) { known.add(l); follow.push(l); }
    }
    autosave(state);
  });
}

/** Shops whose category pages already show name, link and price on each product box. */
async function cards(c, state, deadline) {
  const { site } = c, o = site.origin, start = o + (site.start || '/');
  const cats = links((await c.get(start)).text, start).filter(u => site.include.test(u) && c.robots.allowed(u));
  await pool(c, () => cats.shift(), deadline, async u => {
    const r = await c.get(u), cat = decodeURIComponent(new URL(u).pathname).split('/').slice(2).join(' ').replace(/-/g, ' ');
    for (const box of r.text.split(site.box).slice(1)) {
      const link = box.match(site.link), price = num(strip(box.slice(0, 12000)).match(new RegExp(MONEY.source, 'i'))?.[0]);
      if (!link || !price) continue;
      put(state, new URL(decode(link[1]), o).href, { title: strip(link[2]), price, currency: 'JOD', cats: cat, image: box.match(/(?:data-bg|src)="(https?:[^"]+)"/)?.[1] });
    }
    autosave(state);
  });
}

async function acs(c, state) {
  const t = (await c.get(c.site.origin + '/products')).text, started = Date.now();
  for (const p of json(t.match(/const products = (\[[\s\S]*?\]);\s*\n/)?.[1]) || []) {
    if (p.visibility === false || /unsplash/.test(p.images?.[0] || '')) continue; // template demo items
    const price = num(p.price), was = num(p.originalPrice);
    put(state, `${c.site.origin}/products?lang=en&product=${p.id}`, {
      title: strip(p.nameEn || p.nameAr), price, was: was > price ? was : null, currency: 'JOD', stock: p.inStock, image: p.images?.[0] && new URL(p.images[0], c.site.origin + '/').href,
      brand: String(p.brand || '').replace(/^brand-/, ''), sku: p.sku, cats: String(p.category || '').replace(/^cat-/, ''), desc: strip(p.descriptionEn).slice(0, KEPT), full: lines(p.descriptionEn),
    });
  }
  prune(state, started);
}

async function dejabrew(c, state) {
  const t = strip((await c.get(c.site.url)).text);
  for (const name of ['Espresso Blend', 'Filter / American']) {
    const m = t.match(new RegExp(name + '.{0,80}?([\\d.]+) ?JD'));
    if (m) put(state, `${c.site.url}#${name.toLowerCase().replace(/\W+/g, '-')}`, { title: `DejaBrew ${name} Coffee Beans`, brand: 'DejaBrew', price: num(m[1]), currency: 'JOD', cats: 'coffee beans' });
  }
}

export async function scrapeSite(site, { minutes = 60, feeds = false } = {}) {
  const state = load(site.host), t0 = Date.now(), deadline = t0 + minutes * 6e4;
  if (site.type === 'skip') { save({ host: site.host, status: 'skipped', why: site.why, checked: t0, items: {}, seen: {} }); return { host: site.host, skipped: site.why }; }
  const c = await new Client(site).init(); let type = site.type, sticky = false;
  if (feeds && (type || state.type && !/shopify|woo/.test(state.type))) return { host: site.host, skipped: 'no feed' };
  try {
    if (!type) {
      const s = json((await c.get(site.origin + '/products.json?limit=250&page=1')).text)?.products;
      if (s?.length) { type = 'shopify'; await shopify(c, state, s); }
      else {
        const w = json((await c.get(site.origin + '/wp-json/wc/store/v1/products?per_page=100&page=1')).text);
        if (Array.isArray(w) && w.length) { type = 'woo'; await woo(c, state, w); } else if (/shopify|woo/.test(state.type)) sticky = true; // its feed is down right now: keep the old items and try again next time
        else type = 'sitemap';
      }
      c.bad = 0;
    }
    if (sticky) type = state.type;
    else if (!feeds) await { sitemap, crawl, cards, acs, dejabrew }[type]?.(c, state, deadline);
  } catch (e) { c.lastError = e.message; }
  const count = Object.keys(state.items).length;
  Object.assign(state, { type, checked: Date.now(), status: count ? 'ok' : 'empty', why: count ? undefined : c.dead ? 'Shop refused our requests' : c.lastError || 'No products found' });
  save(state);
  return { host: site.host, type, items: count, known: state.known, requests: c.requests, secs: Math.round((Date.now() - t0) / 1000), stopped: c.dead || undefined, err: c.lastError };
}

export async function scrapeAll({ only, minutes = 60, feeds = false, log = console.log } = {}) {
  fs.mkdirSync(RAW, { recursive: true });
  const sites = loadSites(path.join(ROOT, 'urls.txt')).filter(s => !only || only.includes(s.host)), results = []; let i = 0;
  await Promise.all(Array.from({ length: 60 }, async () => {
    while (i < sites.length) { const r = await scrapeSite(sites[i++], { minutes, feeds }); results.push(r); log(`[${results.length}/${sites.length}]`, JSON.stringify(r)); }
  }));
  cleanupBrowsers();
  return results;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = n => { const k = process.argv.indexOf('--' + n); return k < 0 ? undefined : process.argv[k + 1]; };
  const t = Date.now(), lock = path.join(ROOT, 'data', 'scrape.lock'), full = !arg('only') && !process.argv.includes('--feeds');
  fs.mkdirSync(RAW, { recursive: true });
  const other = Number(fs.existsSync(lock) && fs.readFileSync(lock, 'utf8'));
  if (other) { let alive = true; try { process.kill(other, 0); } catch { alive = false; } if (alive) { console.error('Another update is already running.'); process.exit(2); } }
  fs.writeFileSync(lock, String(process.pid)); process.on('exit', () => fs.rmSync(lock, { force: true }));
  await scrapeAll({ only: arg('only')?.split(','), minutes: Number(arg('minutes') || 60), feeds: process.argv.includes('--feeds') });
  console.log(`Scrape finished in ${Math.round((Date.now() - t) / 60000)} min`);
  const { buildCatalog } = await import('./catalog.mjs');
  const { stats } = buildCatalog();
  if (full) fs.writeFileSync(path.join(ROOT, 'data', 'updates.json'), JSON.stringify({ full: Date.now(), feeds: Date.now() }));
  (await import('./site.mjs')).buildSite();
  console.log(`Catalog: ${stats.offers} offers, ${stats.products} products, ${stats.shops} shops`);
  process.exit(0);
}
