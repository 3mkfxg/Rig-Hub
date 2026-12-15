// Finds items that are much cheaper than similar ones, such as a 32GB DDR5 stick at 115 JOD when the others cost about 480.
// "Similar" means the same key specs, not the same product. A shop's own "was" price is never used, because anyone can write one.

// What has to be equal before two items are compared. A spec ending in ? may be missing, but then it has to be missing on both.
const ALIKE = {
  ram: ['capacity', 'memory', 'form', 'ecc?'], ssd: ['capacity', 'interface', 'pcie?'], hdd: ['capacity', 'drive'], gpu: ['gpu', 'vram'], cpu: ['cpu', 'cpuModel'], motherboard: ['chipset', 'memory', 'board'], psu: ['watts', 'rating'], cooling: ['type', 'radiator', 'lcd?'],
  monitor: ['size', 'resolution', 'refresh', 'panel?', 'wide?'], tv: ['size', 'resolution', 'panel?', 'kind'], laptop: ['cpu', 'gen', 'gpu?', 'ram', 'storage', 'kind'], desktop: ['cpu', 'gen', 'gpu', 'ram', 'kind'],
  external: ['type', 'capacity'], 'usb-drive': ['capacity', 'usbv?', 'plug'], 'memory-card': ['kind', 'capacity'], powerbank: ['capacity', 'kind', 'fast'],
};
const PEERS = 5, SHOPS = 3, BELOW = 0.25, SAVES = 5;
const TOO_GOOD = 0.8; // more than 80% off is a monthly instalment, a typing mistake or another item, not an offer

const middle = list => { const s = [...list].sort((a, b) => a - b), n = s.length >> 1; return s.length % 2 ? s[n] : (s[n - 1] + s[n]) / 2; };
// Names that only look like the rest of their group: a fan for a radiator is not a liquid cooler, and a backup case comes without a drive.
const ODD = { cooling: p => p.sp.type !== 'Liquid cooler' || !/cooler|\baio\b/i.test(p.t), external: p => /backuper|enclosure|\bcase\b/i.test(p.t) };
/** Only new items a shop says it has right now. */
const onShelf = p => !ODD[p.c]?.(p) && p.s === 1 && p.p && !p.sp.condition && p.o.some(o => o.s === true && o.p === p.p);

/** Adds `deal: { usual, off, like }` to every item that is at least a quarter cheaper than similar items in stock, and returns them, best first. */
export function markDeals(products) {
  const groups = new Map(), deals = [];
  for (const p of products) {
    delete p.deal; const keys = ALIKE[p.c]; if (!keys || !onShelf(p)) continue;
    const values = keys.map(k => p.sp[k.replace('?', '')]); if (keys.some((k, i) => !k.endsWith('?') && !values[i])) continue;
    const name = p.c + '|' + values.map(v => v || '').join('|'); groups.set(name, [...(groups.get(name) || []), p]);
  }
  for (const list of groups.values()) {
    if (list.length < PEERS || new Set(list.flatMap(p => p.o.map(o => o.h))).size < SHOPS) continue;
    for (const p of list) {
      const others = list.filter(x => x !== p).map(x => x.p), usual = Math.round(middle(others)), off = 1 - p.p / usual;
      if (others.filter(x => x > usual / 2 && x < usual * 2).length * 2 < others.length) continue; // prices all over the place: there is no usual price
      if (off >= BELOW && off <= TOO_GOOD && usual - p.p >= SAVES) { p.deal = { usual, off: Math.round(off * 100), like: list.length - 1 }; deals.push(p); }
    }
  }
  return deals.sort((a, b) => dealScore(b) - dealScore(a));
}
/** Both the percentage and the dinars saved count: 70% off a 6 JOD flash drive is not the best offer in Jordan. */
export const dealScore = p => p.deal ? p.deal.off * Math.log10(10 + p.deal.usual - p.p) : 0;
