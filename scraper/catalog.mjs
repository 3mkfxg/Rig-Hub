// Reads data/raw/*.json, sorts items into categories, groups the same product across shops, writes data/catalog.json.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { loadSites } from './sites.mjs';
import { KEPT, SHOWN, classify, brandOf, specsOf, sanePrice } from './classify.mjs';
import { shareBoards } from './more-specs.mjs';
import { boardWifi } from './features.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const RAW = path.join(ROOT, 'data', 'raw');
export const CATALOG = path.join(ROOT, 'data', 'catalog.json');
const RATE = { JOD: 1, JD: 1, USD: 0.709 };

// ------------------------------------------------------------ matching the same product across shops
// Words that make two otherwise identical names different products.
const VARIANT = new Set('pro max plus ultra mini lite air fe se ti super xt xtx gre slim fold flip edge elite essential premium ventus gaming3x trio suprim windforce eagle aero aorus strix tuf prime dual phoenix rog astral shadow inspire titan advanced deluxe express touch barista classic wired wireless digital disc refurbished used renewed open compatible original vertuo duo kids junior xl tkl he active magnetic v2 v3 v4 v5 ii iii iv combo kit bundle refill left right mono colour color magenta cyan yellow decaf oled curved turbo note neo core play go fit gt series watch buds tab pad s e x y nano compact wifi lte 5g 4g ddr4 ddr5 case cover protector battery screen strap keyboard cable charger only starter white-edition'.split(' '));
const NOISE = new Set('the a an and with for of in on by to from new original genuine official brand warranty year years jordan amman jo international version global middle east edition model color colour black white grey gray silver blue red green pink purple gold beige brown orange titanium natural midnight starlight graphite space deep sky ice dark light high quality best price buy online best gaming laptop notebook computer pc desktop monitor mouse headset headphones speaker smartphone mobile phone smart card graphics graphic processor memory storage internal drive solid state power supply bank inch fhd full hd display up gen generation windows win home dos free gb ram ssd nvme rgb argb usb type bluetooth wireless rechargeable support supports w use set pcs piece ips led core cores threads thread cache ghz mhz hz ms nits includes include plus+'.split(' '));
const COLOURS = new Set('black white grey gray silver blue red green pink purple gold beige brown orange'.split(' '));
const SPECISH = /^(?:\d+(?:gb|tb|mb|g|t|hz|khz|mhz|ghz|w|wh|mah|ah|mm|cm|m|ms|k|p|v|va|a|in|inch|mp|dpi|fps|bit|bar|ml|l|kg|gr|gm|rpm|mbps|gbps|nits|x|pcs|th|st|nd|rd|yr|years?|cores?|threads?|ports?|way|key|keys|btn|oz|lm|db)|\d+x\d+(?:\w{0,3})?|i[3579]\d{0,5}[a-z]{0,3}\d?|ryzen\d*|r[3579]|ddr\d\w?|gddr\d\w?|lpddr\d\w?|rtx\d*\w*|gtx\d*\w*|rx\d+\w*|pcie\w*|usb\w*|cat\d\w*|gen\d\w*|wifi\d\w?|win\d+\w*|type\w|m2|h264|h265|ip\d\d|ipx\d|2d|3d|\d+d|1080p|1440p|2160p|4k|8k|2k|u?w?q?hd|core\d*|ultra\d|\d{4,5}(?:h|hx|hs|u|hk|k|kf|f|x|x3d|g|y|p)|1ms|80plus|m[1-5]|lga\d+|am[45]|a?[bhxz]\d{3}[emi]+|(?:ax|ac|be|axe|bt|hdmi|dp|hdr|displayhdr|sata|rj|cl|n|qi|pd|gan|ps|xbox|android|ios|v|ver|rev)\d{1,5}\w?|80211\w*|sata\w*)$/;

const tokenCache = t => t.toLowerCase()
  .replace(/(\d)[\s-]?(gb|tb|hz|mhz|w|mah|mm|inch|")/g, '$1$2').replace(/"/g, 'inch').replace(/(\d),(\d{3})/g, '$1$2').replace(/\b(rtx|gtx|rx|gt|arc)[\s-]+([ab]?\d{3,4})/g, '$1$2')
  .replace(/\b(ti|super|xt)\b/g, ' $1 ').split(/[\s,|/()[\]{}:;•·–—+&*!?"']+/).map(w => w.replace(/[^\p{L}\p{N}.]/gu, '').replace(/^\.+|\.+$/g, '')).filter(w => w && !/^\d{1,2}$/.test(w) || /^\d{1,2}$/.test(w));

/** A manufacturer's model number, e.g. 15fa2082wm or fx607vu: letters and digits, not just a spec. */
const isCode = w => w.length >= 5 && w.length <= 24 && /\d/.test(w) && /[a-z]/.test(w) && !SPECISH.test(w) && !w.includes('.') && /^[a-z0-9]+$/.test(w);

function signature(x) {
  const all = tokenCache(x.title), tok = new Set(), codes = new Set(), variants = new Set(), nums = new Set();
  for (const w of all) {
    if (isCode(w)) codes.add(w);
    if (VARIANT.has(w) && !COLOURS.has(w)) variants.add(w);
    if (/\d/.test(w)) nums.add(w);
    if (!NOISE.has(w) || VARIANT.has(w)) tok.add(w);
  }
  for (const m of x.title.matchAll(/\b(\d{3}-\d{6}|[A-Z0-9]{4,}(?:-[A-Z0-9]{2,})+)\b/g)) { const c = m[1].toLowerCase().replace(/-/g, ''); if (/\d{4}|\d.*\d/.test(c) && !SPECISH.test(c)) codes.add(c); }
  const sku = String(x.sku || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  x.mpn = sku.length >= 6 && sku.length <= 24 && /\d/.test(sku) && (/[a-z]/.test(sku) || sku.length >= 9) && !SPECISH.test(sku) ? sku : null;
  x.tok = tok; x.codes = codes; x.variants = variants; x.nums = nums;
}

export const SPEC_MUST_AGREE = ['cpu', 'cpuModel', 'gpu', 'ram', 'storage', 'size', 'capacity', 'vram', 'memory', 'speed', 'watts', 'condition', 'weight', 'platform', 'system', 'type', 'connection', 'refresh', 'length', 'chipset', 'fits', 'original', 'ports', 'radiator', 'resolution'];
const same = (a, b) => { if (a.size !== b.size) return false; for (const v of a) if (!b.has(v)) return false; return true; };

// Electronic parts have nearly the same names ("Gearmotor 100:1", "Gearmotor 150:1"), so one shop's parts are never joined and every number must agree.
const PARTS = /^(?:maker-|print3d|filament|resin)/, PART_WORDS = /\b(?:black|white|grey|gray|silver|blue|red|green|pink|purple|gold|yellow|orange|expansion|shield|adapter|case|holder|cable)\b/gi;
const partWords = x => x.partWords ??= new Set((x.title.match(PART_WORDS) || []).map(w => w.toLowerCase()));

/** "B760-PLUS WIFI" and "B760-PLUS" are two boards with two prices. One shop writing Wi-Fi in the name and another not mentioning it anywhere is enough to keep them apart. */
const namedWifi = x => x.namedWifi ??= !/^(?:No Wi-Fi)?$/.test(boardWifi(x.title, '') || '');
export const otherWifi = (a, b) => (namedWifi(a) && !b.sp.hasWifi) || (namedWifi(b) && !a.sp.hasWifi);

function conflict(a, b) {
  if (a.cat === 'motherboard' && otherWifi(a, b)) return true;
  if (PARTS.test(a.cat) && (a.host === b.host || !same(a.nums, b.nums) || !same(partWords(a), partWords(b)))) return true;
  if (a.brand && b.brand && a.brand !== b.brand) return true;
  for (const k of SPEC_MUST_AGREE) if (a.sp[k] && b.sp[k] && a.sp[k] !== b.sp[k]) return true;
  if ((a.sp.condition || '') !== (b.sp.condition || '')) return true;
  if (a.price && b.price && Math.max(a.price, b.price) / Math.min(a.price, b.price) > 2.2) return true;
  return false;
}

const COARSE = new Set(['phone', 'tablet', 'console', 'cpu']); // the spec set plus the model name fully identifies these

// These come in several storage/RAM versions. When a shop does not say which, only a close price counts as the same item.
const VERSIONED = new Set(['phone', 'tablet', 'laptop', 'desktop', 'console', 'smartwatch', 'tv', 'ssd', 'hdd', 'external', 'usb-drive', 'memory-card', 'ram']);
const spread = (a, b) => a.price && b.price ? Math.max(a.price, b.price) / Math.min(a.price, b.price) : 1;
const vague = (a, b) => VERSIONED.has(a.cat) && ['storage', 'ram', 'capacity', 'size'].some(k => !a.sp[k] !== !b.sp[k] || (k !== 'size' && k !== 'capacity' && a.cat !== 'tv' && a.cat !== 'smartwatch' && !a.sp[k] && !b.sp[k] && ['phone', 'tablet', 'laptop', 'desktop'].includes(a.cat)));

function similar(a, b, idf) {
  if (conflict(a, b)) return false;
  if (vague(a, b) && spread(a, b) > 1.18) return false;
  let dot = 0, na = 0, nb = 0;
  for (const w of a.tok) { const v = idf(w); na += v * v; if (b.tok.has(w)) dot += v * v; }
  for (const w of b.tok) { const v = idf(w); nb += v * v; }
  const cos = dot / (Math.sqrt(na * nb) || 1);
  if (a.gtin && a.gtin === b.gtin) return cos > 0.2;
  const shared = [...a.codes].some(c => b.codes.has(c) || b.mpn === c) || (a.mpn && (b.mpn === a.mpn || b.codes.has(a.mpn)));
  const clash = !shared && a.codes.size && b.codes.size; // both name a model number and they differ
  if (shared) return cos > 0.25;
  if (clash) return false;
  if (!same(a.variants, b.variants) || spread(a, b) > 1.7) return false;
  if (a.cat === 'cpu') return !!a.sp.cpuModel && a.sp.cpuModel === b.sp.cpuModel;
  // Every number in the shorter name has to appear in the longer one: "S25" is not "S26".
  const [s, l] = a.nums.size <= b.nums.size ? [a, b] : [b, a];
  for (const n of s.nums) if (!l.nums.has(n)) return false;
  if (COARSE.has(a.cat)) return cos > 0.72 && !!(a.sp.storage ? b.sp.storage : !b.sp.storage);
  return cos > (a.nums.size && b.nums.size ? 0.8 : 0.9);
}

function cluster(items) {
  const out = [], byCat = Map.groupBy ? Map.groupBy(items, i => i.cat) : items.reduce((m, i) => m.set(i.cat, [...(m.get(i.cat) || []), i]), new Map());
  for (const list of byCat.values()) {
    const df = new Map(); for (const x of list) for (const w of x.tok) df.set(w, (df.get(w) || 0) + 1);
    // A "model number" printed by many different brands is really a spec (AX3000, LGA1700...).
    const makers = new Map(); for (const x of list) if (x.brand) for (const c of x.codes) makers.set(c, (makers.get(c) || new Set()).add(x.brand));
    for (const x of list) for (const c of x.codes) if (makers.get(c)?.size > 2) x.codes.delete(c);
    const N = list.length, idf = w => Math.log(1 + N / (df.get(w) || 1)) * (VARIANT.has(w) ? 0.6 : 1);
    // Try short, clear names first as cluster seeds.
    list.sort((a, b) => (b.price != null) - (a.price != null) || a.tok.size - b.tok.size);
    const index = new Map(), groups = [];
    const keysOf = x => [...x.codes, ...(x.mpn ? [x.mpn] : []), ...(x.gtin ? ['g' + x.gtin] : []), ...[...x.tok].filter(w => !COLOURS.has(w)).sort((p, q) => (df.get(p) || 0) - (df.get(q) || 0)).slice(0, 5)];
    for (const x of list) {
      let best = null; const tried = new Set(), keys = keysOf(x);
      outer: for (const k of keys) for (const g of (index.get(k) || []).slice(-150)) {
        if (tried.has(g)) continue; tried.add(g);
        if (similar(x, g[0], idf) && g.every(y => !conflict(x, y) && !(vague(x, y) && spread(x, y) > 1.18))) { best = g; break outer; }
      }
      if (!best) { best = []; groups.push(best); }
      best.push(x);
      for (const k of keys) { const l = index.get(k); if (!l) index.set(k, [best]); else if (!l.includes(best)) l.push(best); }
    }
    out.push(...groups);
  }
  return out;
}

// ------------------------------------------------------------ build
const arabic = s => (s.match(/[؀-ۿ]/g) || []).length / s.length > 0.25;
export const idFor = url => crypto.createHash('sha1').update(url).digest('base64url').slice(0, 9).replace(/[-_]/g, 'x');

/** The item's price history in JOD: [[from this time, price], ...]. Without a current price it ends with the last known one. */
function historyOf(i, host, price, jod) {
  const out = [];
  i.hist.forEach(([t, p], n) => {
    if (host === 'action.jo' && p === 5 && !(price && n === i.hist.length - 1)) return; // its sold-out price, see below
    const v = jod(p); if (v && v !== out.at(-1)?.[1]) out.push([t, v]);
  });
  if (price && out.at(-1)?.[1] !== price) out.push([i.t, price]);
  return out.length ? out : undefined;
}

/** The longest description any of the shops gave, in English if there is one. */
function fullest(list) { const all = list.map(x => x.full).filter(Boolean), english = all.filter(t => !arabic(t)); return (english.length ? english : all).sort((a, b) => b.length - a.length)[0]; }

/** The folders can be changed for tests. */
export function buildCatalog({ urls = path.join(ROOT, 'urls.txt'), raw = RAW, out = CATALOG } = {}) {
  const sites = loadSites(urls), items = [], shops = [];
  for (const site of sites) {
    let s; try { s = JSON.parse(fs.readFileSync(path.join(raw, site.host + '.json'), 'utf8')); } catch { s = { items: {}, status: 'pending', why: 'Not checked yet' }; }
    let kept = 0; const before = items.length;
    const usual = {}; for (const i of Object.values(s.items)) if (i.image) usual[i.image] = (usual[i.image] || 0) + 1;
    for (const [url, i] of Object.entries(s.items)) {
      if (!i.title) continue;
      i.url = url; i.title = i.title.replace(/\s*[|–-]\s*(?:amman[- ]jordan|jordan|الأردن)\s*$/i, '').trim();
      if (i.title.length < 3) continue;
      const cat = classify(i, site.host); if (!cat) continue;
      const rate = RATE[String(i.currency || 'JOD').toUpperCase()]; if (!rate) continue;
      // This shop shows "5 JOD" on everything it has sold out of.
      const jod = p => { const v = p ? sanePrice(cat, p * rate) : null; return v && Math.round(v * 1000) / 1000; };
      const price = site.host === 'action.jo' && i.stock === false ? null : jod(i.price);
      const was = price && i.was && i.was * rate > price && i.was * rate < price * 4 ? Math.round(i.was * rate * 1000) / 1000 : null;
      const x = { title: i.title, desc: i.desc?.slice(0, SHOWN), full: i.full || (i.desc?.length >= KEPT - 2 ? i.desc + '...' : i.desc), sku: i.sku, gtin: /^\d{8,14}$/.test(i.gtin || '') ? i.gtin : null, url, host: site.host, cat, price, was, stock: i.stock ?? null, image: usual[i.image] > 15 ? null : i.image, t: i.t, first: i.first, prev: i.changed > Date.now() - 30 * 864e5 ? jod(i.prev) : null, changed: i.changed, hist: i.hist && historyOf(i, site.host, price, jod) };
      x.brand = brandOf(i, cat, site.host); x.sp = specsOf(i, cat); signature(x); items.push(x); kept++;
    }
    shops.push({ host: site.host, name: site.name, url: site.origin, status: s.status || 'pending', why: s.why, checked: s.checked, found: Object.keys(s.items).length, listed: items.length - before, known: s.known });
  }
  const products = cluster(items).map(g => {
    // One offer per shop: the cheapest one in stock.
    const rank = (a, b) => (a.price == null) - (b.price == null) || (a.stock === false) - (b.stock === false) || a.price - b.price;
    const offers = [...g].sort(rank).filter((o, i, l) => l.findIndex(p => p.host === o.host) === i);
    const names = [...g].sort((a, b) => arabic(a.title) - arabic(b.title) || Math.abs(a.title.length - 75) - Math.abs(b.title.length - 75));
    const best = offers[0], live = offers.filter(o => o.price && o.stock !== false), sp = {};
    for (const x of names) for (const [k, v] of Object.entries(x.sp)) sp[k] ??= v;
    if (names.some(x => x.sp.finish && x.sp.finish !== sp.finish)) delete sp.finish; // sold in several colours
    const prices = (live.length ? live : offers).map(o => o.price).filter(Boolean);
    const image = best.image || names.find(x => x.image)?.image;
    return {
      id: idFor(g.map(x => x.url).sort()[0]), t: names[0].title, c: g[0].cat, b: g.find(x => x.brand)?.brand, p: prices.length ? Math.min(...prices) : null, m: prices.length ? Math.max(...prices) : null,
      s: offers.some(o => o.stock === true) ? 1 : offers.every(o => o.stock === false) ? 0 : 2, i: image, d: fullest(names), f: Math.min(...g.map(x => x.first || x.t)), sp,
      a: [...new Set(g.map(x => x.title).filter(t => t !== names[0].title))].slice(0, 4).join(' ').slice(0, 400) || undefined,
      o: offers.map(o => ({ h: o.host, u: o.url, t: o.title !== names[0].title ? o.title : undefined, p: o.price ?? undefined, w: o.was ?? undefined, s: o.stock ?? undefined, at: o.t, f: o.first || o.t, ph: o.hist, v: o.prev ?? undefined, vc: o.prev ? o.changed : undefined })),
    };
  });
  shareBoards(products);
  const stats = { offers: items.length, products: products.length, compared: products.filter(p => p.o.length > 1).length, shops: shops.filter(s => s.listed).length };
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out + '.tmp', JSON.stringify({ built: Date.now(), stats, shops, products })); fs.renameSync(out + '.tmp', out);
  return { stats, products, shops };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const t = Date.now(), { stats, products } = buildCatalog(); console.log(stats, `${Date.now() - t}ms`);
  if (process.argv.includes('--report')) {
    const by = {}; for (const p of products) (by[p.c] ??= []).push(p);
    for (const [c, l] of Object.entries(by).sort((a, b) => b[1].length - a[1].length)) { console.log(`\n## ${c} ${l.length} (${l.filter(p => p.o.length > 1).length} compared)`); for (let i = 0; i < 9; i++) { const p = l[Math.floor(Math.random() * l.length)]; console.log(`  ${p.t.slice(0, 100)} | ${p.b || '-'} | ${p.p}`); } }
  }
}
