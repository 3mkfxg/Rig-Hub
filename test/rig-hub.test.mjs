import test from 'node:test';
import assert from 'node:assert/strict';
import { classify, specsOf, brandOf, sanePrice } from '../scraper/classify.mjs';
import { num, textPrice, extractProduct } from '../scraper/extract.mjs';
import { parseRobots } from '../scraper/http.mjs';
import { oneLanguage } from '../scraper/scrape.mjs';
import { Index } from '../lib/search.mjs';
import { cartTotal, toText, toXlsx } from '../public/cart.js';
import { siteFiles } from '../scraper/site.mjs';
import { Engine } from '../public/engine.js';
import { isDue, looksRight, nextMidnight, waitFor } from '../scraper/nightly.mjs';
import fs from 'node:fs';
import { adsOff, branchProblem } from '../scraper/publish.mjs';

test('items land in the right category', () => {
  const cases = {
    'ASUS Dual GeForce RTX 5060 OC Edition 8GB GDDR7 Graphics Card': 'gpu', 'AMD Ryzen 7 7800X3D Desktop Processor AM5': 'cpu', 'GIGABYTE B550M DS3H DDR4 Motherboard For AMD': 'motherboard',
    'Corsair Vengeance DDR5 32GB (2x16GB) 6000 MHz': 'ram', 'Lexar NM610 PRO 500GB NVMe SSD': 'ssd', 'Seasonic CORE GX-650 650W 80+ Gold Power Supply': 'psu', 'DeepCool Assassin IV Black CPU Cooler': 'cooling',
    'Dell Vostro 3530 Core i5-1334U 8GB RAM 512GB SSD 15.6': 'laptop', 'MIDAS Gaming PC Build || Intel Core i7-12700KF - GeForce RTX 5070 Graphics Card': 'desktop', 'MSI PRO MP251P MONITOR 25 INCH FHD IPS 100Hz': 'monitor',
    'Apple iPhone 18 Pro Max 256GB': 'phone', 'Silicone Case for iPhone 17 Pro Max with MagSafe': 'phone-case', 'Logitech M171 Wireless Mouse': 'mouse', 'Vention 8K HDMI Cable 10M': 'cable', 'Samsung 55-inch QLED 4K Smart TV': 'tv',
    "De'Longhi Dedica Espresso Machine EC685": 'espresso', 'Arzum Okka Turkish Coffee Machine': 'turkish', 'Moulinex Coffee Grinder 180W': 'grinder', 'Ethiopia Single Origin Coffee Beans 250g': 'beans', 'HARIO V60 Glass Coffee Dripper 02': 'brewer',
    'LG Front Load Washing Machine 8KG': null, 'Samsung Refrigerator 600L': null, 'Forever52 Eyeshadow makeup palette': null,
  };
  for (const [title, want] of Object.entries(cases)) assert.equal(classify({ title }, 'shop.jo'), want, title);
});

test('specs and brands are read from titles', () => {
  const laptop = specsOf({ title: 'ASUS TUF Gaming F16 Laptop, Intel Core i7-14650HX, RTX 5060 8GB, 16GB DDR5, 1TB SSD, 16 Inch 165Hz' }, 'laptop');
  assert.deepEqual(laptop, { cpu: 'Core i7', cpuModel: '14650HX', gpu: 'RTX 5060', ram: '16GB', storage: '1TB', size: '16"', refresh: '165Hz' });
  assert.equal(specsOf({ title: 'Kingston Fury 32GB (2x16GB) DDR5 6000MHz' }, 'ram').capacity, '32GB');
  assert.equal(brandOf({ title: 'شاحن يوجرين 65 واط' }, 'charger', 'x'), 'UGREEN');
});

test('prices are parsed safely', () => {
  assert.equal(num('1,299.00 JOD'), 1299); assert.equal(num('1,299'), 1299); assert.equal(num('12,50'), 12.5); assert.equal(num('0.00'), null); assert.equal(num('٢٥٫٥'), 25.5);
  assert.equal(sanePrice('laptop', 5), null); assert.equal(sanePrice('cable', 5), 5);
  assert.deepEqual(textPrice('<h1>Printer</h1><p>Old Price : 320 JOD</p><p>Discount Amount : 30 JOD</p><p>Offer Price : <span>290 JOD</span></p>'), { price: 290, was: 320 });
});

test('structured data gives the product, not a related item', () => {
  const ld = o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`, prod = (name, price) => ({ '@type': 'Product', name, offers: { '@type': 'Offer', price, priceCurrency: 'JOD', availability: 'https://schema.org/InStock' } });
  const r = extractProduct(`<h1>Right one</h1>${ld([prod('Other', 1), prod('Other 2', 2), prod('Right one', 99), prod('Other 3', 3)])}`, 'https://x.jo/p/1');
  assert.equal(r.title, 'Right one'); assert.equal(r.price, 99); assert.equal(r.stock, true);
  assert.equal(extractProduct('<h1>About us</h1>', 'https://x.jo/about'), null);
});

test('robots.txt is obeyed', () => {
  const r = parseRobots('User-agent: Googlebot\nDisallow: /\n\nUser-agent: *\nDisallow: /cart\nDisallow: /*?sort=\nAllow: /cart/help\nCrawl-delay: 20\nSitemap: /sitemap.xml', 'https://x.jo');
  assert.equal(r.allowed('https://x.jo/p/1'), true); assert.equal(r.allowed('https://x.jo/cart/1'), false); assert.equal(r.allowed('https://x.jo/cart/help'), true); assert.equal(r.allowed('https://x.jo/c?sort=a'), false);
  assert.equal(r.delay, 20); assert.deepEqual(r.sitemaps, ['https://x.jo/sitemap.xml']);
});

test('only one language version is kept', () => {
  const u = s => ({ loc: 'https://x.jo' + s });
  assert.deepEqual(oneLanguage([u('/en/a'), u('/ar/a')]), [u('/en/a')]); assert.deepEqual(oneLanguage([u('/a'), u('/ar/a')]), [u('/a')]);
});

const product = (id, t, c, p, extra = {}) => ({ id, t, c, b: extra.b ?? null, p, m: p, s: 1, f: 1, i: 'https://x/i.jpg', sp: extra.sp || {}, o: [{ h: extra.h || 'a.jo', u: 'https://a.jo/' + id, p, s: true, at: 1 }] });
const ix = new Index({ built: 1, stats: {}, shops: [], products: [
  product('1', 'ASUS Dual RTX 5060 8GB', 'gpu', 409, { b: 'ASUS', sp: { gpu: 'RTX 5060' } }), product('2', 'MSI RTX 5070 12GB', 'gpu', 700, { b: 'MSI', sp: { gpu: 'RTX 5070' }, h: 'b.jo' }),
  product('3', "De'Longhi Dedica Espresso Machine", 'espresso', 109, { b: "De'Longhi" }), product('4', 'iPhone 17 256GB', 'phone', 689, { b: 'Apple' }), product('5', 'Clear Case for iPhone 17', 'phone-case', 9) ] });
const ids = p => ix.search(p).items.map(i => i.id);

test('search finds glued words, typos, apostrophes and Arabic', () => {
  assert.deepEqual(ids({ q: 'rtx5060' }), ['1']); assert.deepEqual(ids({ q: 'delonghi' }), ['3']); assert.deepEqual(ids({ q: 'esspresso' }), ['3']);
  assert.deepEqual(ids({ q: 'كرت شاشة' }).sort(), ['1', '2']); assert.equal(ids({ q: 'iphone 17' })[0], '4', 'the phone ranks above its case');
});
test('filters combine, and a filter keeps showing its own alternatives', () => {
  const r = ix.search({ cat: ['gpu'], brand: ['ASUS'] });
  assert.equal(r.total, 1); assert.deepEqual(Object.fromEntries(r.facets.brand), { ASUS: 1, MSI: 1 });
  assert.deepEqual(ids({ cat: ['gpu'], min: 500 }), ['2']); assert.deepEqual(ids({ shop: ['b.jo'] }), ['2']); assert.deepEqual(ids({ cat: ['gpu'], specs: { gpu: ['RTX 5060'] } }), ['1']);
});

test('the cart downloads as text and Excel', () => {
  const line = { title: 'Cable <1m> & "adapter" كيبل', category: 'Cables', brand: 'UGREEN', shop: 'Shop A', qty: 3, price: 0.1, stock: 1, url: 'https://a.jo/p?x=1&y=2' };
  const lines = [line, { ...line, title: 'Sold out', price: 50, qty: 1, stock: 0 }, { ...line, title: 'Ask', price: null, qty: 2, stock: 1 }];
  assert.equal(cartTotal(lines), 0.3); assert.equal(cartTotal([]), 0);
  const text = toText(lines); assert.match(text, /TOTAL: 0\.30 JOD/); assert.match(text, /كيبل/); assert.match(text, /On request/);
  const file = Buffer.from(toXlsx(lines)), body = file.toString('utf8');
  assert.equal(file.readUInt32LE(0), 0x04034b50); assert.equal(file.readUInt16LE(file.length - 12), 7);
  assert.ok(body.includes('Cable &lt;1m&gt; &amp; &quot;adapter&quot; كيبل')); assert.ok(body.includes('<f>E2*F2</f><v>0.3</v>')); assert.ok(body.includes('SUM(G2:G4)'));
});

const catalog = { built: Date.UTC(2026, 11, 13, 20), stats: { products: 6 }, shops: [{ host: 'a.jo', name: 'A' }, { host: 'b.jo', name: 'B' }], products: [
  product('p1', 'ASUS Dual RTX 5060 8GB', 'gpu', 409, { b: 'ASUS', sp: { gpu: 'RTX 5060' } }), product('p2', 'MSI RTX 5070 12GB', 'gpu', 700, { b: 'MSI', sp: { gpu: 'RTX 5070' }, h: 'b.jo' }),
  product('p3', "De'Longhi Dedica Espresso Machine", 'espresso', 109, { b: "De'Longhi" }), product('p4', 'iPhone 17 256GB', 'phone', 689, { b: 'Apple', sp: { condition: 'Used' } }), product('p5', 'Clear Case for iPhone 17', 'phone-case', 9), product('p6', 'Palit RTX 5060 8GB', 'gpu', 380, { sp: { gpu: 'RTX 5060' } }) ] };
const engineFor = c => { const files = siteFiles(c); return { files, engine: new Engine(async n => { if (!files.has('data/' + n)) throw new Error('gone'); return JSON.parse(JSON.stringify(files.get('data/' + n))); }) }; };

test('the browser search gives the same results as the full search', async () => {
  const { engine } = engineFor(structuredClone(catalog)), full = new Index(structuredClone(catalog));
  for (const q of [{}, { q: 'rtx5060' }, { q: 'delonghi' }, { q: 'esspresso' }, { q: 'كرت شاشة' }, { q: 'iphone 17' }, { q: 'zzzz' }, { cat: ['gpu'], brand: ['ASUS'] }, { cat: ['gpu'], specs: { gpu: ['RTX 5060'] }, sort: 'low' }, { shop: ['b.jo'] }, { specs: { condition: ['Used'] } }, { group: 'nope' }]) {
    const a = full.search(q), b = await engine.call('search', q), by = l => Object.fromEntries(l);
    assert.equal(b.total, a.total, JSON.stringify(q)); assert.deepEqual(b.items.map(i => i.id).sort(), a.items.map(i => i.id).sort());
    assert.deepEqual(by(b.facets.brand), by(a.facets.brand)); assert.deepEqual(by(b.facets.shop), by(a.facets.shop)); assert.deepEqual(b.facets.specs, a.facets.specs);
  }
  assert.equal((await engine.call('product', 'p3')).offers.length, 1); assert.deepEqual((await engine.call('many', ['p4', 'gone', 'p1'])).map(p => p.id), ['p4', 'p1']);
  assert.equal((await engine.call('alike', 'p1'))[0].id, 'p6'); await assert.rejects(engine.call('product', 'gone'), { status: 404 });
});
test('an open page moves to the new prices when the old files are removed', async () => {
  const { files, engine } = engineFor(structuredClone(catalog)); await engine.call('search', {});
  const next = structuredClone(catalog); next.built += 864e5; next.products[0].p = 399; files.clear(); for (const [k, v] of siteFiles(next)) files.set(k, v);
  assert.equal((await engine.call('product', 'p1')).price, 399);
});
test('the nightly refresh publishes at 12 AM in Jordan', () => {
  const at = (d, h, m = 0) => Date.UTC(2026, 11, d, h - 3, m);
  assert.equal(nextMidnight(at(13, 22)), at(14, 0)); assert.equal(waitFor(at(13, 23, 20)), 40 * 6e4); assert.equal(waitFor(at(14, 6)), 0, 'a late run publishes at once');
  assert.equal(isDue(at(12, 23, 20), at(13, 22)), true); assert.equal(isDue(at(13, 23, 20), at(13, 23, 59)), false); assert.equal(looksRight(70, 100), false); assert.equal(looksRight(95, 100), true);
});

test('only main is published, and the test address has no ads', () => {
  assert.equal(branchProblem('main'), '');
  for (const b of ['test', '', undefined]) assert.match(branchProblem(b), /only published from "main"/);
  const ads = fs.readFileSync(new URL('../public/ads.js', import.meta.url), 'utf8');
  assert.match(adsOff(ads), /^  on: false,/m);
  assert.doesNotMatch(adsOff(ads), /^\s*on: true/m);
  assert.throws(() => adsOff('export const ADS = {};'));
});
