// Small steps for the nightly refresh (.github/workflows/refresh.yml).
//   due [true]   prints due=yes or due=no     verify   stops the publish if too many products vanished     wait [true]   sleeps until 12 AM in Jordan
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HOUR = 36e5, DAY = 24 * HOUR;
/** 12 AM in Jordan (UTC+3 all year) that comes next after `now`. */
export const nextMidnight = now => (Math.floor((now + 3 * HOUR) / DAY) + 1) * DAY - 3 * HOUR;
/** Today's refresh is done when the last one finished in the past 12 hours. */
export const isDue = (last, now, forced = false) => forced || now - (last || 0) > 12 * HOUR;
/** Wait only when midnight is near. A run that started late publishes at once. */
export const waitFor = (now, forced = false) => { const left = nextMidnight(now) - now; return forced || left > 3 * HOUR ? 0 : left; };
export const looksRight = (count, before) => count > 0 && (!before || count >= before * 0.8);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const data = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data'), read = f => { try { return JSON.parse(fs.readFileSync(path.join(data, f), 'utf8')); } catch { return {}; } };
  const [, , step, forced] = process.argv, force = forced === 'true';
  if (step === 'due') console.log(`due=${isDue(read('updates.json').full, Date.now(), force) ? 'yes' : 'no'}`);
  if (step === 'wait') { const ms = waitFor(Date.now(), force); console.log(`Publishing in ${Math.round(ms / 6e4)} minutes.`); setTimeout(() => {}, ms); }
  if (step === 'verify') {
    const meta = JSON.parse(fs.readFileSync(path.join(data, '..', 'dist', 'data', 'meta.json'), 'utf8')), before = read('last.json').products, now = meta.stats.products;
    console.log(`${now} products, ${before ?? 'none'} last time.`);
    if (!looksRight(now, before)) { console.error('Too many products are missing, so the old prices stay online.'); process.exit(1); }
    fs.writeFileSync(path.join(data, 'last.json'), JSON.stringify({ products: now }));
  }
}
