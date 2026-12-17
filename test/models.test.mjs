import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { colorOf, load, modelFor } from '../public/models.js';

const item = (cat, title, specs = {}) => modelFor({ cat, title, specs }), shape = (...a) => item(...a)?.shape;

test('items get the shape of what they are, and cables get none', () => {
  assert.equal(shape('cable', 'Anker USB-C Cable 1.8m'), undefined);
  assert.equal(shape('hub', 'UGREEN Lightning to 3.5mm Adapter Cable'), undefined);
  assert.equal(shape('net-cable', 'D-Link Cat6 Patch Cord 3M', { kind: 'Network cable' }), undefined);
  assert.equal(shape('giftcard', 'PlayStation Gift Card 10 USD'), undefined);
  assert.equal(shape('powerbank', 'Anker Nano Power Bank, Built-In USB-C Cable'), 'powerbank');
  assert.equal(shape('headset', 'Wired gaming headset'), 'headphones');
  assert.equal(shape('phone-case', 'GameMax T20 mATX Gaming Case - Tempered Glass'), 'tower'); // filed in the wrong category by the shop
  assert.equal(shape('mouse', 'HP Laptop 15-fd0380ne Intel Core 5 120U, free backpack and mouse'), 'laptop');
  assert.equal(item('external', 'Kingston XS2000 2TB Portable SSD').file, 'models/kingston-xs2000');
});

test('the colour comes from the specs, then from the title, but not from ratings or brand names', () => {
  assert.equal(colorOf({ title: 'Case Black', specs: { finish: 'White' } }), 'White');
  assert.equal(colorOf({ title: 'Corsair RM850 80+ Gold White', specs: {} }), 'White');
  assert.equal(colorOf({ title: 'Green Lion speaker', specs: {} }), undefined);
});

test('every shape the site can ask for exists and draws', async () => {
  const text = fs.readFileSync(new URL('../public/models.js', import.meta.url), 'utf8'), files = { c: 'computers', m: 'mobile', o: 'office', h: 'home' };
  const wanted = new Set([...text.matchAll(/'([cmoh])\/(\w+)'/g)].map(m => `${files[m[1]]} ${m[2]}`)); assert.ok(wanted.size > 130);
  for (const w of wanted) {
    const [file, name] = w.split(' ');
    for (const options of [{}, { color: 'White', light: true }]) {
      const k = (await load({ file: 'shapes/' + file, shape: name, options }).catch(e => assert.fail(`${w}: ${e.message}`))), m = k.build();
      assert.ok(m.i.length > 300 && m.i.length < 600000, `${w} has ${m.i.length / 3} triangles`); assert.ok(m.v.every(Number.isFinite), `${w} has a broken point`);
    }
  }
});
