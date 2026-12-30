// Starts the online price refresh on GitHub, because GitHub's own timer is often half a day late.
// Windows runs this every half hour while the computer is on (task "Rig Hub online refresh"). It does nothing when the night's prices are already there.
//   --dry-run  only says what it would do
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), HOUR = 36e5, DAY = 24 * HOUR, META = 'https://3mkfxg.github.io/Rig-Hub/data/meta.json';
/** The last 10 PM in Jordan (UTC+3 all year), when a new night's refresh may start. */
export const lastTen = now => Math.floor((now + 5 * HOUR) / DAY) * DAY - 5 * HOUR;

/** What to do now. `built` is when the online prices were made, `runs` are the latest refreshes on GitHub: { status, event, createdAt }. */
export function decide({ now, built, runs }) {
  if (built >= lastTen(now)) return { start: false, why: 'The online prices are already from tonight.' };
  if (runs.some(r => r.status !== 'completed')) return { start: false, why: 'GitHub is already working on it.' };
  if (runs.some(r => r.event === 'workflow_dispatch' && now - Date.parse(r.createdAt) < 3 * HOUR)) return { start: false, why: 'It was started less than 3 hours ago.' };
  // In the evening GitHub waits for 12 AM, like the timer on the website. Its own check skips prices younger than 12 hours, so those have to be forced.
  const evening = now - lastTen(now) < 1.5 * HOUR, wait = evening && now - built > 12.5 * HOUR;
  return { start: true, now: !wait, why: wait ? 'Started. The new prices go online at 12 AM.' : 'Started. The new prices go online as soon as they are ready.' };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const log = s => { const f = path.join(ROOT, 'data', 'online-refresh.log'), line = `${new Date().toLocaleString('en-GB', { timeZone: 'Asia/Amman' })}  ${s}`; console.log(line); let old = []; try { old = fs.readFileSync(f, 'utf8').split('\n').filter(Boolean); } catch { /* first time */ } fs.writeFileSync(f, [...old, line].slice(-300).join('\n') + '\n'); };
  const gh = (...a) => { const r = spawnSync('gh', a, { cwd: ROOT, encoding: 'utf8', windowsHide: true, timeout: 60000 }); if (r.status !== 0) throw new Error((r.stderr || r.error?.message || 'gh did not answer').trim().slice(0, 300)); return r.stdout; };
  try {
    const r = await fetch(`${META}?t=${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(30000) }), { built } = await r.json(); if (!(built > 0)) throw new Error('Could not read the online prices.');
    const runs = JSON.parse(gh('run', 'list', '--workflow', 'refresh.yml', '--limit', '10', '--json', 'status,event,createdAt')), d = decide({ now: Date.now(), built, runs });
    if (d.start && !process.argv.includes('--dry-run')) gh('workflow', 'run', 'refresh.yml', '--ref', 'main', '-f', `now=${d.now}`);
    log(process.argv.includes('--dry-run') ? `Only checking: ${JSON.stringify(d)}` : d.why);
  } catch (e) { log(`Did not work, trying again in half an hour: ${e.message}`); process.exitCode = 1; }
}
