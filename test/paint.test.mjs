import test from 'node:test';
import assert from 'node:assert/strict';
import { paintOf } from '../scraper/paint.mjs';
import { load, modelFor } from '../public/models.js';

test('a model takes the colour in its picture', () => {
  assert.equal(paintOf({ title: 'iPhone 18 Pro' }, 'phone', '5a213770|5a213780'), '5a2137');
  assert.equal(paintOf({ title: 'Some phone' }, 'phone', '10101060d08a4a30|10101060d08a4a30'), 'd08a4a', 'the black around the screen is not the colour');
  assert.equal(paintOf({ title: 'Gaming monitor 27"' }, 'monitor', '3344cc80|1e1c3a5030303030'), '3a3a3a', 'the picture on the screen is not the colour');
  assert.equal(paintOf({ title: 'Phone case, White' }, 'phonecase', '20202060f0f0f030|'), 'f0f0f0', 'the colour the shop names wins when the picture has it');
  assert.equal(paintOf({ title: 'RGB gaming keyboard' }, 'keyboard', '40aa4050262626 40'.replace(' ', '') + '|'), '3a3a3a', 'coloured lights are not the colour');
  assert.equal(paintOf({ title: 'Mouse' }, 'mouse', ''), undefined);
});

test('the picture colour reaches the mesh, and the named colours stay as they were', async () => {
  const red = v => { for (let i = 0; i < v.length; i += 14) if (v[i + 6] > 0.5 && v[i + 7] < 0.05) return true; return false; };
  const item = { title: 'UPS 1000VA', cat: 'ups', specs: {} };
  assert.ok(red((await load(modelFor({ ...item, paint: 'd00808' }))).build().v)); assert.ok(!red((await load(modelFor(item))).build().v));
  assert.ok(!red((await load(modelFor({ title: 'Mouse Red', cat: 'mouse', specs: {}, paint: '2f5f9e' }))).build().v));
});

test('the Odyssey G9 is an ultrawide curved monitor', async () => {
  const { factsOf } = await import('../public/facts.js'), o = factsOf({ title: 'Samsung 49" Odyssey G9 Gaming Monitor', specs: { size: '49"', kind: 'Gaming' } }, 'monitor').options;
  assert.equal(o.wide, true); assert.equal(o.curve, 1000); assert.equal(o.shell, 'White');
});
