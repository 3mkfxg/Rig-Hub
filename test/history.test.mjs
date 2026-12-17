import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { put } from '../scraper/scrape.mjs';
import { buildCatalog } from '../scraper/catalog.mjs';
import { siteFiles } from '../scraper/site.mjs';
import { Index } from '../lib/search.mjs';
import { Engine } from '../public/engine.js';

const U = 'https://a.jo/p/1', DAY = 864e5, START = Date.UTC(2026, 0, 1);
/** Reads one item once a day at the given prices (null = the page had no price) and returns it. */
function reads(t, prices, item) {
  const state = { items: item ? { [U]: item } : {} };
  t.mock.timers.enable({ apis: ['Date'], now: START });
  for (const price of prices) { put(state, U, { title: 'x', price }); t.mock.timers.tick(DAY); }
  t.mock.timers.reset();
  return state.items[U];
}
const day = n => START + n * DAY;

test('history starts at the first change and keeps every later one', t => {
  const same = reads(t, [100, 100]);
  assert.equal(same.hist, undefined); assert.equal(same.first, day(0));
  const x = reads(t, [100, 100, 90, 90, 95]);
  assert.deepEqual(x.hist, [[day(0), 100], [day(2), 90], [day(4), 95]]);
  assert.deepEqual([x.first, x.prev, x.changed], [day(0), 90, day(4)]);
});

test('a read without a price loses nothing', t => {
  assert.deepEqual(reads(t, [100, 90, null, 90]).hist, [[day(0), 100], [day(1), 90]]);
  assert.deepEqual(reads(t, [100, 90, null]).hist, [[day(0), 100], [day(1), 90]]);
  assert.deepEqual(reads(t, [100, 90, null, 80]).hist, [[day(0), 100], [day(1), 90], [day(3), 80]]);
  assert.deepEqual(reads(t, [100, null, null, 80]).hist, [[day(0), 100], [day(3), 80]]);
  const back = reads(t, [100, null, 100]); assert.equal(back.hist, undefined); assert.equal(back.last, undefined);
  assert.equal(reads(t, [null, 100]).hist, undefined);
});

test('a change from before the history existed is kept', t => {
  const old = { title: 'x', price: 90, prev: 100, first: day(-9), changed: day(-5), t: day(-1) }, seed = [[day(-9), 100], [day(-5), 90]];
  assert.deepEqual(reads(t, [90], old).hist, seed);
  assert.deepEqual(reads(t, [null], old).hist, seed);
  assert.deepEqual(reads(t, [80], old).hist, [...seed, [day(0), 80]]);
});

test('only the last 60 entries are kept', t => {
  const { hist } = reads(t, Array.from({ length: 80 }, (_, n) => 100 + n));
  assert.equal(hist.length, 60); assert.deepEqual(hist[0], [day(20), 120]); assert.deepEqual(hist.at(-1), [day(79), 179]);
});

/** Builds a catalog in a temp folder from { host: { url: item } }. */
function build(shops) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'righub-')), raw = path.join(dir, 'raw'), out = path.join(dir, 'catalog.json');
  try {
    fs.mkdirSync(raw); fs.writeFileSync(path.join(dir, 'urls.txt'), Object.keys(shops).map(h => `https://${h}/`).join('\n'));
    for (const [host, items] of Object.entries(shops)) fs.writeFileSync(path.join(raw, host + '.json'), JSON.stringify({ host, status: 'ok', items }));
    buildCatalog({ urls: path.join(dir, 'urls.txt'), raw, out });
    return JSON.parse(fs.readFileSync(out, 'utf8'));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
const MOUSE = 'Logitech M171 Wireless Mouse', NOW = Date.now(), ago = n => NOW - n * DAY;
const offer = (host, item) => build({ [host]: { [`https://${host}/p/1`]: { title: MOUSE, currency: 'JOD', stock: true, t: NOW, first: ago(20), ...item } } }).products[0].o[0];

test('offers carry their first-seen time and history in JOD', () => {
  const plain = offer('shop.example', { price: 10 });
  assert.equal(plain.f, ago(20)); assert.ok(!('ph' in plain));
  const usd = offer('shop.example', { price: 20, currency: 'USD', prev: 30, changed: ago(2), hist: [[ago(20), 25], [ago(9), 30], [ago(2), 20]] });
  assert.deepEqual([usd.p, usd.v, usd.vc], [14.18, 21.27, ago(2)]);
  assert.deepEqual(usd.ph, [[ago(20), 17.725], [ago(9), 21.27], [ago(2), 14.18]]);
});

test('unusable prices and repeats are left out of the history', () => {
  assert.deepEqual(offer('shop.example', { price: 12, hist: [[ago(20), 10], [ago(9), 999999], [ago(8), 10], [ago(7), 0.001], [ago(2), 12]] }).ph, [[ago(20), 10], [ago(2), 12]]);
  assert.deepEqual(offer('shop.example', { hist: [[ago(20), 10], [ago(2), 12]] }).ph, [[ago(20), 10], [ago(2), 12]]);
});

test('the 5 JOD that action.jo shows on sold-out items never appears', () => {
  const hist = [[ago(20), 10], [ago(9), 5]];
  const out = offer('action.jo', { price: 5, stock: false, hist }); assert.equal(out.p, undefined); assert.deepEqual(out.ph, [[ago(20), 10]]);
  assert.deepEqual(offer('action.jo', { price: 10, hist: [...hist, [ago(2), 10]] }).ph, [[ago(20), 10]]);
  assert.ok(!('ph' in offer('action.jo', { price: 5, stock: false, hist: [[ago(9), 5]] })));
  assert.deepEqual(offer('action.jo', { price: 5, hist }).ph, hist); // in stock: really 5 JOD
  assert.deepEqual(offer('shop.example', { price: 5, hist }).ph, hist);
});

test('the history reaches the published files and the site still reads them', async () => {
  const item = { title: MOUSE, currency: 'JOD', stock: true, price: 12, t: NOW, first: ago(20), hist: [[ago(20), 10], [ago(2), 12]] };
  const catalog = build({ 'shop.example': { 'https://shop.example/p/1': item }, 'other.example': { 'https://other.example/p/1': { ...item, first: ago(4), hist: undefined } } }), files = siteFiles(catalog);
  const { offers } = JSON.parse(JSON.stringify(files.get(`data/${catalog.built.toString(36)}/d/0.json`)))[0];
  assert.deepEqual(offers, catalog.products[0].o); assert.equal(offers.length, 2);
  assert.deepEqual(offers.find(o => o.h === 'shop.example').ph, item.hist); assert.deepEqual(offers.map(o => o.f).sort(), [ago(20), ago(4)]);
  const strip = c => ({ ...c, products: c.products.map(p => ({ ...p, o: p.o.map(({ f, ph, ...o }) => o) })) }), old = siteFiles(strip(catalog));
  for (const [name, v] of files) if (!/\/d\/\d+\.json$/.test(name)) assert.deepEqual(v, old.get(name), name); // nothing else changes
  assert.deepEqual(new Index(catalog).product(catalog.products[0].id).offers, catalog.products[0].o);
  const engine = new Engine(async n => JSON.parse(JSON.stringify(files.get('data/' + n))));
  assert.deepEqual((await engine.call('product', catalog.products[0].id)).offers, catalog.products[0].o);
});
