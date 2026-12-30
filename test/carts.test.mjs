import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CARTS } from '../carts/list.js';
import { SHARED, cartProblems } from '../scraper/carts.mjs';

test('the ready carts can be published', () => assert.deepEqual(cartProblems(CARTS), []));
test('a cart with a bad link or no name is refused', () => {
  const at = 'https://righub.pages.dev/list#i=';
  assert.deepEqual(cartProblems([{ name: 'A', link: at + 'abc.def-2' }]), []);
  assert.equal(cartProblems([]).length, 1);
  assert.equal(cartProblems([{ link: at + 'abc' }]).length, 1);
  for (const link of [undefined, 'https://evil.example/list#i=abc', at, at + 'abc.d!f', at + 'abc.abc']) assert.equal(cartProblems([{ name: 'A', link }]).length, 1, String(link));
});
test('every file the ready carts page loads is there', () => {
  const have = new Set([...SHARED, ...fs.readdirSync(new URL('../carts', import.meta.url))]), read = f => fs.readFileSync(new URL(SHARED.includes(f) ? `../public/${f}` : `../carts/${f}`, import.meta.url), 'utf8');
  for (const f of have) if (/\.(js|html)$/.test(f)) for (const [, name] of read(f).matchAll(/(?:from |import\()'\.\/([\w-]+\.js)'|(?:src|href)="\/([\w-]+\.\w+)"/g)) if (name) assert.ok(have.has(name), `${f} needs ${name}`);
});
