import test from 'node:test';
import assert from 'node:assert/strict';
import { decide, lastTen } from '../scraper/start-online.mjs';

test('the computer starts the online refresh once a night, and catches up later if it was off', () => {
  const at = (d, h, m = 0) => Date.UTC(2026, 11, d, h - 3, m), go = (now, built, runs = []) => decide({ now, built, runs });
  assert.equal(lastTen(at(15, 22)), at(15, 22)); assert.equal(lastTen(at(15, 21, 59)), at(14, 22)); assert.equal(lastTen(at(16, 1)), at(15, 22));
  assert.deepEqual([go(at(15, 22), at(14, 23)).start, go(at(15, 22), at(14, 23)).now], [true, false], 'a normal night waits for 12 AM');
  assert.deepEqual([go(at(15, 22), at(15, 19)).start, go(at(15, 22), at(15, 19)).now], [true, true], 'after a late daytime refresh it is forced');
  assert.deepEqual([go(at(16, 9), at(14, 23)).start, go(at(16, 9), at(14, 23)).now], [true, true], 'the computer was off: at once');
  assert.equal(go(at(16, 9), at(15, 23)).start, false); assert.equal(go(at(15, 21), at(14, 23)).start, false);
  assert.equal(go(at(15, 23), at(14, 23), [{ status: 'in_progress', event: 'schedule', createdAt: new Date(at(15, 22)).toISOString() }]).start, false);
  assert.equal(go(at(15, 23), at(14, 23), [{ status: 'completed', event: 'workflow_dispatch', createdAt: new Date(at(15, 22)).toISOString() }]).start, false, 'a failed run is not repeated at once');
});
