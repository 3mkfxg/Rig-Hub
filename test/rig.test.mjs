import test from 'node:test';
import assert from 'node:assert/strict';
import { CPUS, FIT, GPUS, LISTS, PSU_SIZES, QUALITY, SCREENS, UPSCALE, cardName, cheapest, check, partName, powerFor, swaps } from '../public/rig.js';

test('scores follow the order everyone agrees on', () => {
  const up = (all, ...names) => names.reduce((a, b) => { assert.ok(all[a].score < all[b].score, `${a} < ${b}`); return b; });
  up(GPUS, 'GTX 1650 4GB', 'RTX 3050 8GB', 'RTX 3060 12GB', 'RTX 4060 8GB', 'RTX 5060 8GB', 'RTX 5060 Ti 8GB', 'RTX 5070 12GB', 'RTX 5070 Ti 16GB', 'RTX 5080 16GB', 'RTX 4090 24GB', 'RTX 5090 32GB'); up(GPUS, 'RX 580 8GB', 'RX 6600 8GB', 'RX 9060 XT 8GB', 'RX 9070 16GB', 'RX 9070 XT 16GB');
  up(CPUS, 'Ryzen 5 2600', 'Ryzen 5 3600', 'Ryzen 5 5600', 'Ryzen 5 7600X', 'Ryzen 7 7800X3D', 'Ryzen 7 9800X3D'); up(CPUS, 'Core i3 12100', 'Core i5 12400', 'Core i5 14600K', 'Core i7 14700K');
});
test('every pair gives sane numbers', () => {
  for (const c in CPUS) for (const g in GPUS) {
    const p = powerFor(c, g); assert.ok(PSU_SIZES.includes(p.buy) && p.buy > p.load && p.buy >= Math.min(GPUS[g].psu, 1600), `${c} ${g}`);
    for (const screen of ['1080p', '4K']) for (const quality of ['Low', 'Ultra']) { const r = check(c, g, { screen, quality }); assert.ok(r.unused >= 0 && r.unused < 100); for (const x of r.games) assert.ok(x.fps > 0 && x.from <= x.fps && x.fps <= x.to && x.lost >= 0, `${c} ${g} ${x.name}`); }
  }
});
test('the bottleneck is found on the right side', () => {
  assert.equal(check('Ryzen 5 3600', 'RTX 5080 16GB').limit, 'cpu'); assert.equal(check('Ryzen 7 9800X3D', 'RTX 5060 8GB').limit, 'gpu'); assert.equal(check('Ryzen 5 5600', 'RTX 5060 8GB').limit, null);
  assert.ok(check('Ryzen 5 5600', 'RTX 5070 12GB', { screen: '4K' }).ratio < check('Ryzen 5 5600', 'RTX 5070 12GB').ratio, 'a bigger screen leans on the graphics card'); assert.ok(FIT.low < 1 && FIT.high > 1);
});
test('shop items are recognised', () => {
  const cpu = (a, b) => partName('cpu', { cpu: a, cpuModel: b });
  assert.equal(cpu('Core i5', '14600KF'), 'Core i5 14600K'); assert.equal(cpu('Ryzen 5', '7500F'), 'Ryzen 5 7500F'); assert.equal(cpu('Core i7', '7700'), 'Core i7 7700'); assert.equal(cpu('Ryzen 7', '7700'), 'Ryzen 7 7700'); assert.equal(cpu('Ryzen 7', '000'), undefined);
  assert.equal(partName('gpu', { gpu: 'constructor' }), undefined); assert.equal(partName('gpu'), undefined); assert.equal(partName('psu', { gpu: 'RTX 5060' }), undefined);
});
test('the cheapest offer skips used parts, coolers and prices that cannot be right', () => {
  const g = (price, extra = {}) => ({ price, n: price, condition: '', sp: { gpu: 'RTX 5060', vram: '8GB' }, ...extra });
  assert.equal(cheapest('gpu', [g(409), g(420), g(450), g(39), g(300, { condition: 'Used' }), g(119, { sp: { gpu: 'RTX 5060' } })])['RTX 5060 8GB'].price, 409);
  assert.equal(cheapest('gpu', [g(300, { condition: 'Used' })])['RTX 5060 8GB'].used, true);
});
test('swaps: upgrade the slow part or save on the fast one', () => {
  const o = price => ({ price, id: 'x' }), prices = { cpu: { 'Ryzen 5 5600': o(109), 'Ryzen 7 5800X3D': o(295), 'Ryzen 5 7600X': o(169), 'Ryzen 5 3600': o(50) }, gpu: { 'RTX 5060 8GB': o(409), 'RTX 5060 Ti 8GB': o(449), 'RTX 5070 12GB': o(669), 'RTX 5080 16GB': o(1550) } };
  const a = swaps('Ryzen 5 5600', 'RTX 5070 12GB', {}, prices, { cpu: 109, gpu: 669 });
  assert.equal(a.up.name, 'Ryzen 7 5800X3D', 'keeps the motherboard'); assert.equal(a.up.newBoard, false); assert.equal(a.up.change, 186); assert.ok(a.up.gain > 1.06);
  if (a.down) { assert.ok(a.down.change < 0); assert.ok(a.down.gain >= 0.94); }
  const b = swaps('Ryzen 7 5800X3D', 'RTX 5060 8GB', { screen: '1440p' }, prices, { cpu: 295, gpu: 409 }); assert.equal(b.up.part, 'gpu'); assert.equal(b.down.part, 'cpu'); assert.ok(b.down.change < 0 && b.down.gain >= 0.94);
  assert.deepEqual(swaps('Ryzen 5 5600', 'RTX 5060 8GB', {}, prices, { cpu: 109, gpu: 409 }), {});
});
test('the settings a visitor plays on change the frames the right way', () => {
  const fps = (setup, game = 'Marvel Rivals', gpu = 'RTX 5060 Ti 8GB') => check('Ryzen 7 7800X3D', gpu, setup).games.find(g => g.name === game).fps, falls = (l, why) => l.reduce((a, b) => { assert.ok(a > b, `${why}: ${l}`); return b; });
  falls(QUALITY.map(quality => fps({ quality, screen: '4K' })), 'quality'); falls(Object.keys(SCREENS).map(screen => fps({ screen })), 'screen'); falls(Object.keys(UPSCALE).reverse().map(upscale => fps({ upscale, screen: '4K' })), 'upscaling');
  assert.equal(fps({ upscale: 'Quality', screen: '4K' }, 'Valorant'), fps({ screen: '4K' }, 'Valorant'), 'Valorant has no upscaling');
  assert.equal(fps({ upscale: 'Quality', quality: 'Low', screen: '4K' }, 'Fortnite'), fps({ quality: 'Low', screen: '4K' }, 'Fortnite'), 'nor has Performance Mode');
  for (const upscale in UPSCALE) for (const g in GPUS) assert.ok(fps({ upscale }, 'Cyberpunk 2077', g) >= fps({}, 'Cyberpunk 2077', g), 'upscaling never costs frames');
});
test('the lists go by generation, newest first, and hold every part once', () => {
  const gpu = Object.fromEntries(LISTS.gpu), cpu = Object.fromEntries(LISTS.cpu);
  assert.deepEqual(gpu['NVIDIA GeForce RTX 50'], ['RTX 5090 32GB', 'RTX 5080 16GB', 'RTX 5070 Ti 16GB', 'RTX 5070 12GB', 'RTX 5060 Ti 16GB', 'RTX 5060 Ti 8GB', 'RTX 5060 8GB', 'RTX 5050 8GB']);
  assert.deepEqual(gpu['NVIDIA GeForce RTX 40'].slice(0, 7), ['RTX 4090 24GB', 'RTX 4080 Super 16GB', 'RTX 4080 16GB', 'RTX 4070 Ti Super 16GB', 'RTX 4070 Ti 12GB', 'RTX 4070 Super 12GB', 'RTX 4070 12GB']);
  assert.deepEqual(gpu['AMD Radeon RX 9000'], ['RX 9070 XT 16GB', 'RX 9070 16GB', 'RX 9070 GRE 12GB', 'RX 9060 XT 16GB', 'RX 9060 XT 8GB']); assert.deepEqual(gpu['AMD Radeon RX 7000'].slice(0, 3), ['RX 7900 XTX 24GB', 'RX 7900 XT 20GB', 'RX 7900 GRE 16GB']);
  assert.deepEqual(cpu['AMD Ryzen 9'].slice(0, 5), ['Ryzen 9 9950X3D', 'Ryzen 9 9950X', 'Ryzen 9 9900X3D', 'Ryzen 9 9900X', 'Ryzen 9 7950X3D']); assert.deepEqual(cpu['Intel Core i9'].map(n => n.slice(8)), ['14900K', '13900K', '12900K', '10900', '9900K']);
  const titles = LISTS.cpu.map(([t]) => t); assert.ok(titles.indexOf('Intel Core Ultra 5') < titles.indexOf('Intel Core i9'));
  for (const [list, all] of [[LISTS.gpu, GPUS], [LISTS.cpu, CPUS]]) assert.deepEqual(list.flatMap(([, n]) => n).sort(), Object.keys(all).sort());
});
test('cards are told apart by their video memory', () => {
  const sp = (gpu, vram) => partName('gpu', { gpu, vram }); assert.equal(sp('RTX 5060 Ti', '16GB'), 'RTX 5060 Ti 16GB'); assert.equal(sp('RTX 5060 Ti', '8GB'), 'RTX 5060 Ti 8GB'); assert.equal(sp('RTX 5070', '16GB'), undefined, 'a whole PC with 16GB of memory');
  assert.equal(cardName('RTX 5060 Ti'), 'RTX 5060 Ti 8GB', 'older links still open'); assert.equal(cardName('RTX 5060 Ti 16GB'), 'RTX 5060 Ti 16GB'); assert.equal(cardName('nope'), undefined); assert.equal(cardName(null), undefined);
  const o = price => ({ price, id: 'x' }), r = swaps('Ryzen 5 3600', 'RTX 5060 Ti 16GB', {}, { cpu: {}, gpu: { 'RTX 5060 Ti 8GB': o(400) } }, { cpu: 50, gpu: 650 }); assert.equal(r.down, undefined, 'the same card with less memory is not the same');
});
test('sold-out prices are shown as sold out and never suggested', () => {
  const g = (price, stock, condition = '') => ({ price, n: price, stock, condition, sp: { gpu: 'RTX 5070', vram: '12GB' } }), of = rows => cheapest('gpu', rows)['RTX 5070 12GB'];
  assert.deepEqual([of([g(500, 0), g(669, 1)]).price, of([g(500, 0), g(669, 1)]).stock], [669, 1], 'in stock comes first'); assert.deepEqual([of([g(539, 0), g(500, 0)]).price, of([g(539, 0), g(500, 0)]).stock], [500, 0]);
  assert.equal(of([g(669, 1), g(500, 1, 'Used')]).second.price, 500, 'a cheaper used one is named too'); assert.equal(of([g(669, 1), g(500, 0, 'Used')]).second, undefined);
  const r = swaps('Ryzen 7 5800X3D', 'RTX 5060 8GB', { screen: '1440p' }, { cpu: {}, gpu: { 'RTX 5070 12GB': { price: 500, id: 'x', stock: 0 } } }, { cpu: 295, gpu: 409 }); assert.equal(r.up, undefined);
});
