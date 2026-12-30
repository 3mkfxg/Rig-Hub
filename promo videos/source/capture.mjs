// Drives headless Chrome: turns a page into one transparent PNG, or into a numbered PNG per frame through window.seek(frame).
//   node capture.mjs page.html out.png WxH            one picture
//   node capture.mjs page.html outDir WxH first last  one picture per frame
import { spawn } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const [page, out, size, first, last] = process.argv.slice(2), [w, h] = size.split('x').map(Number);
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe', dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cap-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--allow-file-access-from-files', '--hide-scrollbars', '--force-color-profile=srgb', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const url = await new Promise((ok, no) => { let s = ''; chrome.stderr.on('data', d => { s += d; const m = s.match(/ws:\/\/\S+/); if (m) ok(m[0]); }); setTimeout(() => no(new Error('Chrome did not start')), 20000); });
const ws = new WebSocket(url); await new Promise(r => ws.onopen = r);
let id = 0, sid; const wait = new Map();
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const p = wait.get(d.id); wait.delete(d.id); d.error ? p[1](new Error(d.error.message)) : p[0](d.result); } };
const send = (method, params = {}) => new Promise((ok, no) => { wait.set(++id, [ok, no]); ws.send(JSON.stringify({ id, method, params, sessionId: sid })); });
const { targetId } = await send('Target.createTarget', { url: 'about:blank' }); sid = (await send('Target.attachToTarget', { targetId, flatten: true })).sessionId;
await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
const js = async x => { const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
const [file, query] = page.split('?');
await send('Page.navigate', { url: pathToFileURL(path.resolve(file)).href + (query ? `?${query}` : '') });
await new Promise(r => setTimeout(r, 1500)); await js('document.fonts.ready.then(() => window.ready).then(() => 1)');
const shot = async to => fs.writeFileSync(to, Buffer.from((await send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true })).data, 'base64'));
if (first === undefined) await shot(out);
else { fs.mkdirSync(out, { recursive: true }); for (let f = +first; f <= +last; f++) { await js(`window.seek(${f})`); await shot(path.join(out, `${String(f).padStart(4, '0')}.png`)); } }
await send('Browser.close').catch(() => {}); ws.close(); setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} process.exit(0); }, 600);
