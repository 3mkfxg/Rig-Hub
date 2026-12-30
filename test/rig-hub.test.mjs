import test from 'node:test';
import assert from 'node:assert/strict';
import { CHOICE_NAMES, FEATURES, FEATURE_KEYS, says } from '../scraper/features.mjs';
import { GROUPS, SPEC_NAMES, classify, specsOf, brandOf, sanePrice } from '../scraper/classify.mjs';
import { SPEC_MUST_AGREE, otherWifi } from '../scraper/catalog.mjs';
import { FIRST_NAMES, MORE_NAMES, shareBoards } from '../scraper/more-specs.mjs';
import { markDeals } from '../lib/deals.mjs';
import { num, textPrice, extractProduct, fullText, joinText, lines } from '../scraper/extract.mjs';
import { parseRobots } from '../scraper/http.mjs';
import { oneLanguage } from '../scraper/scrape.mjs';
import { Index } from '../lib/search.mjs';
import { NOTE, cartTotal, toText, toXlsx } from '../public/cart.js';
import { addList, readList, shareLink, timeLeft } from '../public/share.js';
import { qr } from '../public/qr.js';
import * as ar from '../public/ar.js';
import { NEWS, THANKS, UPDATES } from '../public/news.js';
import { siteFiles } from '../scraper/site.mjs';
import { Engine } from '../public/engine.js';
import { isDue, looksRight, nextMidnight, waitFor } from '../scraper/nightly.mjs';
import fs from 'node:fs';
import { TEST_BANNERS, adsOff, adsOn, branchProblem, withKey, withTestAds } from '../scraper/publish.mjs';
import { ADS } from '../public/ads.js';

test('chairs, desks and electronics land in the right category, and unsafe items are left out', () => {
  const check = (host, list) => { for (const [title, cats, want, price = 20] of list) assert.equal(classify({ title, cats, price }, host), want, title); };
  check('carezmajo.com', [['TESLA BLACK MANAGER CHAIR', 'Office Chair > Office Chair & Desk', 'chair'], ['DESK OFFICE A22', 'Desk Office > Office Chair & Desk > Table & Desk', 'chair'], ['BANQUET HALL CHAIR', 'Office Chair & Desk', null], ['AirPods 3 Master Copy', 'BT Speaker & Headphones', null]]);
  check('waslleh.com', [['Raspberry Pi 5 8GB KIT', 'Raspberry Pi Boards', 'maker-board'], ['ACS712 Current Sensor Module 20A', 'Current Sensors', 'maker-sensor'], ['Pololu 30:1 Micro Metal Gearmotor', 'Geared Motors', 'maker-motor'], ['1000uF / 50V Capacitor', 'Capacitors', 'maker-part'], ['Arduino Nano ATMEGA328PB CH340 (Copy)', 'Arduino Compatible Boards', null], ['Arduino Nano ( copy )', 'Arduino Compatible Boards', null], ["Pro'skit Precision Knife PD-394A", 'knife', null]]);
  check('abelaelectronic.com', [['Qabela V2 quadcopter drone frame', 'Robotics', null], ['High Voltage Transformer DC 3v-6v to 400kV Boost', 'Modules', null], ['SIM800L SMALLEST GSM MODULE', 'Wireless', null], ['ESP32 development board', 'Boards', 'maker-board']]);
  check('jocam3d.com', [['Bambu Lab ABS-GF Filament 1kg', 'Filaments', 'filament'], ['Bambu Lab P1s Combo', '3D Printers', 'print3d'], ['Hotend Cooling Fan FAF007', 'Spare Parts', 'print3d-part'], ['Resin X Cast Jewelry Cast', 'Resins', 'resin'], ['Water Washable 10K Plus 3D Printer Resin', '', 'resin'], ['ANYCUBIC 2K LCD For Photon Mono Resin 3D Printer', '', 'print3d-part'], ['Swirl ring, Duramax 220857', 'Spare Parts', null]]);
  assert.equal(brandOf({ title: 'Bambu Lab PLA Galaxy Filament 1kg' }, 'print3d', 'jocam3d.com'), 'Bambu Lab'); assert.equal(brandOf({ title: 'Arduino Uno R3 compatible' }, 'maker-board', 'waslleh.com'), null);
  check('shop.jo', [['AnkerMake M5 3D Printer', '', 'print3d', 1099], ['Raspberry Pi 5 Starter Kit', '', 'maker-board'], ['HP LaserJet Pro Printer', '', 'printer']]);
});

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
  assert.deepEqual(laptop, { cpu: 'Core i7', cpuModel: '14650HX', gpu: 'RTX 5060', ram: '16GB', storage: '1TB', size: '16"', refresh: '165Hz', gen: 'Intel 14th Gen', ramType: 'DDR5', kind: 'Gaming', gmem: '8GB', hasWifi: 'Wi-Fi', hasBluetooth: 'Bluetooth' });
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
  for (const q of [{}, { q: 'rtx5060' }, { q: 'delonghi' }, { q: 'esspresso' }, { q: 'كرت شاشة' }, { q: 'iphone 17' }, { q: 'zzzz' }, { cat: ['gpu'], brand: ['ASUS'] }, { cat: ['gpu'], specs: { gpu: ['RTX 5060'] }, sort: 'low' }, { shop: ['b.jo'] }, { specs: { condition: ['Used'] } }, { group: 'nope' }, { stock: true }, { stock: true, cat: ['gpu'] }, { deal: true, sort: 'deal' }]) {
    const a = full.search(q), b = await engine.call('search', q), by = l => Object.fromEntries(l);
    assert.equal(b.total, a.total, JSON.stringify(q)); assert.deepEqual(b.items.map(i => i.id).sort(), a.items.map(i => i.id).sort());
    assert.deepEqual(by(b.facets.brand), by(a.facets.brand)); assert.deepEqual(by(b.facets.shop), by(a.facets.shop)); assert.deepEqual(b.facets.specs, a.facets.specs); assert.equal(b.facets.hidden, a.facets.hidden); assert.equal(b.facets.deal, a.facets.deal);
  }
  assert.equal((await engine.call('product', 'p3')).offers.length, 1); assert.deepEqual((await engine.call('many', ['p4', 'gone', 'constructor', 'p1'])).map(p => p.id), ['p4', 'p1']);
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

test('every ad has a page that may run its code', () => {
  const read = name => fs.readFileSync(new URL(`../public/${name}`, import.meta.url), 'utf8'), headers = read('_headers').replaceAll('\r', '');
  for (const { page } of Object.values(ADS).filter(a => a.page)) {
    assert.match(read(page.slice(1) + '.html'), /<script [^>]*src="https:/, page);
    assert.ok(headers.includes(`\n${page}\n  ! Content-Security-Policy\n`), page);
  }
});

test('electronics, 3D printing and desks have their own filters', () => {
  const has = (cat, title, want, desc = '') => { const sp = specsOf({ title, desc }, cat); for (const k in want) assert.equal(sp[k] ?? null, want[k], `${title}: ${k}`); };
  has('chair', 'FEEX Electric Height-Adjustable 140CM X101 Gaming Desk - Black', { kind: 'Desk', rise: 'Sit/stand (height adjustable)', desk: 'Gaming desk' });
  has('chair', 'DESK OFFICE A20', { rise: 'Fixed height', desk: 'Office desk' }, 'DESK OFFICE A20 ارتفاع 75CM'); has('chair', 'Marvo DE-07 Gaming Table', { rise: null });
  has('chair', 'Gaming Chair', { kind: 'Chair', rise: null, lumbar: 'With lower back support' }, 'Height adjustable armrests and lumbar pillow');
  has('maker-board', 'Raspberry Pi 5 8GB RAM', { kind: 'Board', family: 'Raspberry Pi 5', onram: '8GB' }); has('maker-board', 'Raspberry Pi 5″ Touch Display 2, Portrait', { kind: 'Screen', family: 'Raspberry Pi (other)' });
  has('maker-motor', 'Pololu 30:1 Micro Metal Gearmotor MP 6V with 12 CPR Encoder – 720 RPM', { kind: 'Gear motor', volts: '6V', spin: '300 to 999 RPM', coder: 'With encoder' });
  has('maker-part', '220 Ohm Resistor 2W', { kind: 'Resistor' }); has('filament', 'Bambu Lab PETG Filament 1kg Black', { material: 'PETG', roll: '1 kg', finish: 'Black' }); has('print3d-part', 'Elegoo Neptune 4 pro 0.4 mm nozzle', { kind: 'Nozzle or hotend', maker: 'Elegoo' });
});
test('filter choices go from small to big', async () => {
  const { naturalSort } = await import('../public/words.js'), sorted = (...l) => assert.deepEqual([...l].reverse().sort(naturalSort), l);
  sorted('Under 100 RPM', '100 to 299 RPM', '300 to 999 RPM', '1000 RPM and up'); sorted('Up to 60W', 'Up to 150W', 'Over 150W'); sorted('512GB', '1TB', '2TB'); sorted('500 g', '1 kg');
});
test('the test address uses its own ad units in every spot', () => {
  const read = name => fs.readFileSync(new URL(`../public/${name}`, import.meta.url), 'utf8'), on = adsOn(read('ads.js'));
  assert.match(on, /^  on: true,/m);
  for (const spot of Object.keys(ADS).filter(k => ADS[k].w)) {
    const page = 'ad-' + spot, key = TEST_BANNERS[page], real = read(page + '.html'); assert.ok(key, page);
    assert.ok(on.includes(`  ${spot}: { page: '/${page}'`), page);
    assert.ok(!real.includes(key), page); assert.deepEqual([...new Set(withKey(real, key).match(/\b[0-9a-f]{32}\b/g))], [key]);
  }
  assert.throws(() => withKey('<p>no key</p>', 'x')); assert.throws(() => adsOn(read('ads.js'), ['ad-nowhere']));
});
test('the test ads go into the test copy only', () => {
  const read = name => fs.readFileSync(new URL(`../public/${name}`, import.meta.url), 'utf8');
  const real = { html: read('index.html'), headers: read('_headers'), app: read('app.js') }, copy = withTestAds(real, ['https://ads.example/1', 'https://ads.example/2']);
  assert.doesNotMatch(real.html, /ads\.example/); assert.match(real.headers, /script-src 'self';/);
  assert.equal(copy.html.match(/<script data-cfasync="false" src="https:/g).length, 2);
  assert.match(copy.headers, /script-src 'self' 'unsafe-inline'/); assert.doesNotMatch(copy.headers, /script-src 'self';/);
  assert.notEqual(copy.app, real.app);
  assert.deepEqual(withTestAds(real, []), real);
  assert.throws(() => withTestAds({ ...real, html: '' }, ['https://ads.example/1']));
});

test('the extra filters read what shops write', () => {
  const read = (cat, title, desc = '') => specsOf({ title, desc }, cat), has = (got, want) => { for (const k in want) assert.equal(got[k], want[k], k + ' of ' + JSON.stringify(got)); };
  has(read('motherboard', 'GIGABYTE B760 DS3H AX LGA1700 ATX Motherboard', 'It has 4 DDR5 DIMM slots supporting up to 256GB. Storage include 2 M.2 slots, 2.5GbE LAN and USB 10Gbps'), { board: 'ATX', ramSlots: '4 slots', m2: '2 slots', maxRam: '256GB', lan: '2.5 Gb' });
  has(read('motherboard', 'GIGABYTE A620I AX AM5/DDR5/PCIe 4.0/1xM.2 - Mini-ITX'), { board: 'Mini-ITX', m2: '1 slot' }); has(read('motherboard', 'Asus H81M-K Motherboard', 'Memory Slots: 2'), { board: 'Micro-ATX', ramSlots: '2 slots' });
  has(read('motherboard', 'ASUS Z790', 'PCIe 5.0 M.2 and Gen 4 M.2'), { m2: undefined }); has(read('motherboard', 'ASUS Z790', ('1 x M.2 connector (PCIe) 1 x M.2 connector ' + 'x'.repeat(400)).slice(0, 400)), { m2: undefined }); // cut off: there may be more
  has(read('cpu', 'Intel Core i5-13400F 10 Cores Tray'), { gen: 'Intel 13th Gen', igpu: 'No, needs a graphics card', cores: '10 cores' }); has(read('cpu', 'AMD Ryzen 7 7800X3D'), { gen: 'Ryzen 7000', igpu: 'Yes' });
  has(read('ram', 'Corsair Vengeance RGB 32GB (2x16GB) DDR5 6000MHz CL36 White'), { sticks: '2 sticks', latency: 'CL36', finish: 'White' }); has(read('psu', 'Corsair RM850 850W 80+ Gold ATX 3.1 Black'), { atx: 'ATX 3.1', finish: 'Black' });
  has(read('headset', 'Redragon Gaming Headphones'), { works: undefined }); has(read('keyboard', 'Redragon Mechanical Keyboard Red Switch White'), { switches: 'Red (smooth, quiet)', finish: 'White' });
});
test('extra filters have a name and never change which items match', () => {
  for (const k of Object.keys({ ...FIRST_NAMES, ...MORE_NAMES })) { assert.ok(SPEC_NAMES[k]); assert.ok(!SPEC_MUST_AGREE.includes(k), k); }
});
test('a board described by one shop helps the same board elsewhere, unless shops disagree', () => {
  const board = (t, sp) => ({ t, c: 'motherboard', b: 'MSI', sp: { memory: 'DDR5', ...sp } }), l = [board('MSI PRO B760M-E DDR5', { m2: '1 slot', ramSlots: '2 slots' }), board('MSI B760M-E PRO DDR5 Motherboard', { ramSlots: '4 slots' }), board('MSI PRO B760M-P', {})];
  shareBoards(l); assert.equal(l[1].sp.m2, '1 slot'); assert.equal(l[1].sp.ramSlots, '4 slots'); assert.equal(l[2].sp.m2, undefined);
});
test('best offers are far below similar items in stock', () => {
  const ram = (id, p, extra = {}) => ({ id, t: 'RAM', c: 'ram', p, s: 1, sp: { capacity: '32GB', memory: 'DDR5', form: 'Desktop' }, o: [{ h: id + '.jo', p, s: true }], ...extra }), shelf = [ram('a', 400), ram('b', 450), ram('c', 480), ram('d', 500), ram('e', 520)];
  const found = l => markDeals(l).map(p => p.id);
  assert.deepEqual(found([...shelf, ram('x', 115)]), ['x']); assert.deepEqual(found([...shelf, ram('x', 39)]), [], 'an instalment price'); assert.deepEqual(found([...shelf, ram('x', 115, { s: 0 })]), [], 'out of stock');
  assert.deepEqual(found([...shelf, ram('x', 115, { sp: { capacity: '16GB', memory: 'DDR5', form: 'Desktop' } })]), [], 'another size'); assert.deepEqual(found([shelf[0], ram('x', 115)]), [], 'too few to compare');
});

test('descriptions are kept whole, with their line breaks', () => {
  assert.equal(lines('<p>One &amp; two</p><ul><li>First</li><li>• Second</li></ul><table><tr><td>Size</td><td>65"</td></tr></table>'), 'One & two\n• First\n• Second\nSize: 65"');
  assert.equal(lines('Plain\ntext'), 'Plain\ntext'); assert.equal(lines('<p>wrapped\n source</p>'), 'wrapped source'); assert.equal(lines(null), ''); assert.equal(lines('<p>html,<br>body *</p><p>color: red !important; }</p><p>Real text</p>'), 'Real text');
  const long = 'A very good screen for games. '.repeat(200).trim();
  assert.equal(lines(`<p>${long}</p>`), long);
  assert.equal(fullText(`<div id="tab-description"><h2>Description</h2><div><p>${long}</p></div></div><div>Related items</div>`, long.slice(0, 160) + '...'), long);
  assert.equal(fullText('<div>No description here</div>', 'Short text'), 'Short text');
  assert.equal(joinText('Comes with a cable', long), 'Comes with a cable\n\n' + long); assert.equal(joinText(long.slice(0, 80), long), long);
});
test('the goal timer counts down to 1/1/2031 in Jordan', () => {
  const at = s => timeLeft(Date.parse(s + '+03:00'));
  assert.deepEqual(at('2026-12-18T19:30:15'), [4, 0, 1, 6, 4, 29, 45]); assert.deepEqual(at('2027-01-01T00:00:00'), [4, 0, 0, 0, 0, 0, 0]);
  assert.deepEqual(at('2028-02-29T12:00:00'), [2, 10, 0, 0, 12, 0, 0]); assert.deepEqual(at('2030-12-31T23:59:59'), [0, 0, 0, 0, 0, 0, 1]);
  assert.deepEqual(at('2031-01-01T00:00:00'), [0, 0, 0, 0, 0, 0, 0]); assert.deepEqual(at('2035-05-05T00:00:00'), [0, 0, 0, 0, 0, 0, 0]);
});
test('a shared cart link gives back the same list', () => {
  const cart = [{ id: '7kAkqyFxx', n: 1 }, { id: 'uI6BupPe0', n: 12 }], url = shareLink('https://x.dev', cart), hash = u => new URL(u).hash;
  assert.equal(url, 'https://x.dev/list#i=7kAkqyFxx.uI6BupPe0-12'); assert.deepEqual(readList(hash(url)), cart);
  assert.deepEqual(readList('#i=a-0.a-100.<b>.good.good-3..b-2'), [{ id: 'good', n: 1 }, { id: 'b', n: 2 }]); assert.deepEqual(readList('#main'), []); assert.deepEqual(readList(''), []);
  const many = Array.from({ length: 80 }, (_, i) => ({ id: 'item' + i, n: 1 })); assert.equal(readList(hash(shareLink('https://x.dev', many))).length, 60);
  assert.deepEqual(addList([{ id: 'good', n: 5 }], [{ id: 'good', n: 1 }, { id: 'b', n: 2 }]), { cart: [{ id: 'good', n: 5 }, { id: 'b', n: 2 }], left: 0 });
  const full = addList(many.slice(0, 59), [{ id: 'x', n: 1 }, { id: 'y', n: 1 }]); assert.equal(full.cart.length, 60); assert.equal(full.left, 1);
});
test('the QR code has the right size and holds a full cart', () => {
  assert.equal(qr('HELLO').length, 21);
  const full = qr(shareLink('https://righub.pages.dev', Array.from({ length: 60 }, () => ({ id: '7kAkqyFxx', n: 99 })))); assert.equal(full.length, 97); assert.ok(full.every(r => r.length === 97));
  assert.throws(() => qr('x'.repeat(2000)), /Too long/);
});
test('every sentence of the site has an Arabic version', () => {
  const file = f => fs.readFileSync(new URL(`../public/${f}`, import.meta.url), 'utf8'), missing = [], need = s => { if (!Object.hasOwn(ar.WORDS, s)) missing.push(s); };
  for (const f of ['app.js', 'cart.js']) for (const [, s] of file(f).matchAll(/\btr\('((?:[^'\\]|\\.)*)'/g)) need(s.replace(/\\'/g, "'"));
  const html = file('index.html').replaceAll('&copy;', '©');
  for (const [, s] of html.matchAll(/<[a-z][^>]*\sdata-t(?=[\s>])[^>]*>([^<]+)</g)) need(s);
  for (const tag of html.match(/<[^>]+data-t-(?:label|placeholder)[^>]*>/g)) need(tag.match(tag.includes('data-t-label') ? /aria-label="([^"]+)"/ : /\splaceholder="([^"]+)"/)[1]);
  for (const [, s] of file('app.js').match(/const SORTS = \{(.+)\}/)[1].matchAll(/: '([^']+)'/g)) need(s);
  for (const g of GROUPS) { need(g.name); for (const [, name] of g.cats) need(name); }
  for (const s of [...Object.values(SPEC_NAMES), ...THANKS, NOTE]) need(s);
  assert.deepEqual(missing, []);
  for (const [en, words] of Object.entries(ar.WORDS)) assert.deepEqual((words.match(/\{\w+\}/g) || []).sort(), (en.replace('{one} JOD each, {all}', '{one} {all}').match(/\{\w+\}/g) || []).sort(), en);
});
test('Arabic counts and filter choices read correctly', () => {
  assert.deepEqual([1, 2, 5, 40, 100, 103].map(n => ar.noun(n, 'shop')), ['متجر واحد', 'متجرين', '5 متاجر', '40 متجراً', '100 متجر', '103 متاجر']);
  assert.equal(ar.value('hasBluetooth', 'Bluetooth'), 'بلوتوث'); assert.equal(ar.value('days', 'Up to 7 days'), 'حتى 7 أيام'); assert.equal(ar.value('ramSlots', '4 slots'), '4 منافذ'); assert.equal(ar.value('fast', 'Up to 35W'), 'حتى 35W'); assert.equal(ar.value('roast', 'Light'), 'فاتح'); assert.equal(ar.value('gpu', 'RTX 5060 Ti'), 'RTX 5060 Ti');
});
test('messages are listed from old to new, in both languages', () => {
  assert.deepEqual(UPDATES.map(u => u.date), UPDATES.map(u => u.date).sort()); assert.equal(new Set(UPDATES.map(u => u.id)).size, UPDATES.length); assert.equal(NEWS, UPDATES.at(-1), 'the newest one pops up');
  for (const u of UPDATES) for (const l of ['en', 'ar']) { assert.ok(u[l].title); assert.equal(u[l].text.length, u.en.text.length); assert.equal(u[l].changes?.length, u.en.changes?.length); }
});

test('motherboards can be filtered by Wi-Fi and Bluetooth', () => {
  const read = (title, desc = '') => { const { wlan, hasWifi, hasBluetooth } = specsOf({ title, desc }, 'motherboard'); return [wlan, !!hasWifi, !!hasBluetooth]; };
  assert.deepEqual(read('MSI PRO B760M-A WIFI DDR5'), ['Wi-Fi', true, true], 'the Wi-Fi chip of a board has Bluetooth too');
  assert.deepEqual(read('ASUS TUF X870-PLUS', 'Network: 2.5Gb Ethernet, Wi\u2011Fi 7, Bluetooth 5.4'), ['Wi-Fi 7', true, true]); assert.deepEqual(read('MSI B550M-A', 'A simple board, eschewing Thunderbolt, USB-C, or WiFi'), ['No Wi-Fi', false, false]);
  assert.deepEqual(read('ASRock B760M Pro RS', 'M.2 Key E slot for an optional Wi-Fi/Bluetooth module'), [undefined, false, false], 'only a slot'); assert.deepEqual(read('GIGABYTE B760 DS3H', 'No Wi-Fi'), ['No Wi-Fi', false, false]);
});
test('a board with Wi-Fi is not joined with the same board without it', () => {
  const b = (title, desc) => ({ title, sp: specsOf({ title, desc }, 'motherboard') }), plain = b('ASUS PRIME B760-PLUS DDR5'), wifi = b('ASUS PRIME B760-PLUS WIFI DDR5'), said = b('ASUS PRIME B760-PLUS', 'Wi-Fi 6 and Bluetooth');
  assert.equal(otherWifi(plain, wifi), true); assert.equal(otherWifi(wifi, plain), true); assert.equal(otherWifi(wifi, said), false); assert.equal(otherWifi(plain, said), false); assert.equal(otherWifi(plain, plain), false);
  assert.equal(b('ASUS PRIME B850M-K', 'Networking: WiFi 7 (optional), 2.5Gb LAN. WiFi 7 and 2.5Gb LAN are fast').sp.hasWifi, undefined);
});
test('a feature counts only when the item has it', () => {
  assert.ok(says('With Bluetooth 5.3', /bluetooth/)); for (const t of ['No Bluetooth', 'Bluetooth: No', 'without Bluetooth', 'Bluetooth (optional)', 'بدون bluetooth']) assert.ok(!says(t, /bluetooth/i), t);
  assert.ok(says('No LAN, with Bluetooth', /bluetooth/i)); const all = new Set(GROUPS.flatMap(g => g.cats.map(([c]) => c)));
  for (const [k, [name, , cats]] of Object.entries(FEATURES)) { assert.equal(SPEC_NAMES[k], name); for (const c of cats.split(' ')) assert.ok(all.has(c), k + ' ' + c); }
  for (const k of [...FEATURE_KEYS, ...Object.keys(CHOICE_NAMES)]) { assert.ok(SPEC_NAMES[k], k); assert.ok(!SPEC_MUST_AGREE.includes(k), k); }
});
test('features work as filters, also when a list has several categories', async () => {
  const wifi = { hasWifi: 'Wi-Fi', hasBluetooth: 'Bluetooth' }, c = { built: 1, stats: {}, shops: [{ host: 'a.jo', name: 'A' }, { host: 'b.jo', name: 'B' }], products: [
    product('m1', 'MSI B760 WIFI Motherboard', 'motherboard', 150, { sp: { socket: 'AM5', wlan: 'Wi-Fi', finish: 'White', ...wifi } }), product('m2', 'MSI B760 Motherboard', 'motherboard', 120, { sp: { socket: 'AM5', wlan: 'No Wi-Fi' } }), product('m3', 'ASUS X870 Motherboard', 'motherboard', 300, { sp: { socket: 'AM5', wlan: 'Wi-Fi 7', ...wifi, hasHdmi: 'HDMI' } }),
    product('k1', 'White Keyboard for any motherboard', 'keyboard', 20, { sp: { finish: 'White', hasBluetooth: 'Bluetooth', pbt: 'PBT keycaps' } })] };
  c.products[1].o[0].w = 160; // 25% off
  const { engine } = engineFor(structuredClone(c)), full = new Index(structuredClone(c)), keys = r => r.facets.specs.map(f => f.key), run = async q => { const a = full.search(q), b = await engine.call('search', q); assert.deepEqual(b.facets.specs, a.facets.specs, JSON.stringify(q)); assert.deepEqual(b.items.map(i => i.id).sort(), a.items.map(i => i.id).sort()); return b; };
  const boards = await run({ cat: ['motherboard'] }); assert.ok(keys(boards).includes('hasWifi'), 'a filter with one choice is shown'); assert.ok(!keys(boards).includes('socket'), 'every board has it');
  assert.deepEqual((await run({ cat: ['motherboard'], specs: { hasWifi: ['Wi-Fi'], hasBluetooth: ['Bluetooth'] } })).items.map(i => i.id).sort(), ['m1', 'm3']);
  assert.ok(keys(await run({ cat: ['motherboard'], specs: { hasWifi: ['Wi-Fi'] } })).includes('hasBluetooth'), 'Bluetooth stays when every board with Wi-Fi has it');
  assert.ok(keys(await run({})).includes('hasHdmi'), 'the list is mostly motherboards'); assert.ok(!keys(await run({})).includes('pbt')); assert.ok(keys(await run({ q: 'motherboard' })).includes('wlan'));
  assert.deepEqual((await run({ specs: { finish: ['White'] } })).items.map(i => i.id).sort(), ['k1', 'm1']); assert.deepEqual((await run({ specs: { discount: ['25 to 49% off'] } })).items.map(i => i.id), ['m2']);
  assert.deepEqual((await run({ q: 'motherboard wifi bluetooth' })).items.map(i => i.id).sort(), ['m1', 'm3'], 'typed in the search box'); assert.equal((await engine.call('product', 'm3')).specs.hasHdmi, 'HDMI');
});
