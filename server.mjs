// Rig Hub web server. Run: npm start   Settings (environment variables):
//   PORT (4321)  HOST (127.0.0.1 = only this computer, 0.0.0.0 = the whole network)  AUTO_UPDATE (1 = refresh prices by itself, 0 = off)
import http from 'node:http';
import os from 'node:os';
import dgram from 'node:dgram';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { buildSite } from './scraper/site.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url)), PUBLIC = path.join(ROOT, 'public'), DIST = path.join(ROOT, 'dist'), CATALOG = path.join(ROOT, 'data', 'catalog.json'), STATE = path.join(ROOT, 'data', 'updates.json');
const PORT = Number(process.env.PORT) || 4321, HOST = process.env.HOST || '127.0.0.1', HOUR = 36e5;

// ---------------------------------------------------------------- automatic updates
// Once a day. Reading starts at 10 PM in Jordan (UTC+3) so new prices are ready around midnight; if the computer was off, it starts when Rig Hub opens.
const lastStart = now => Math.floor((now + 3 * HOUR - 22 * HOUR) / (24 * HOUR)) * 24 * HOUR + 19 * HOUR;
const readState = () => { try { return JSON.parse(fs.readFileSync(STATE, 'utf8')); } catch { return {}; } };
let updating = false;
function update() {
  updating = true; console.log('Updating prices...');
  const child = spawn(process.execPath, ['--max-old-space-size=6000', path.join(ROOT, 'scraper', 'scrape.mjs'), '--minutes', '85'], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'], windowsHide: true });
  process.once('exit', () => child.kill());
  child.on('error', () => { updating = false; });
  child.on('exit', code => {
    updating = false; if (code !== 0) fs.writeFileSync(STATE, JSON.stringify({ ...readState(), retry: Date.now() + HOUR })); // scrape.mjs writes the time itself when it succeeds
    console.log(code === 0 ? 'Prices updated.' : 'Update failed, trying again in an hour.');
  });
}
function tick() {
  const s = readState(), now = Date.now();
  if (!updating && now >= (s.retry || 0) && (s.full || 0) < lastStart(now)) update();
}

// ---------------------------------------------------------------- requests
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8' };
// The same headers the online site sends, read from public/_headers.
const CSP = fs.readFileSync(path.join(PUBLIC, '_headers'), 'utf8').match(/Content-Security-Policy: (.+)/)[1];
const HEADERS = { 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'x-frame-options': 'SAMEORIGIN', 'permissions-policy': 'geolocation=(), camera=(), microphone=()', 'cross-origin-opener-policy': 'same-origin' }; // no HSTS: this server is plain http on your own computer
function send(req, res, status, type, body, cache = 'no-cache') {
  const gz = /gzip/.test(req.headers['accept-encoding'] || '') && body.length > 900 && !/png|icon/.test(type);
  res.writeHead(status, { ...HEADERS, ...(/^\/ad-[a-z]+$/.test(req.url) ? {} : { 'content-security-policy': CSP }), 'content-type': type, 'cache-control': cache, vary: 'accept-encoding', ...(gz ? { 'content-encoding': 'gzip' } : {}) });
  res.end(req.method === 'HEAD' ? undefined : gz ? zlib.gzipSync(body, { level: 5 }) : body);
}

const server = http.createServer((req, res) => {
  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(req, res, 405, 'text/plain', 'Method not allowed');
    const url = new URL(req.url, 'http://x');
    const name = /^\/ad-[a-z]+$/.test(url.pathname) ? url.pathname + '.html' : decodeURIComponent(url.pathname), base = name.startsWith('/data/') ? DIST : PUBLIC, file = path.normalize(path.join(base, name));
    if (file.startsWith(base + path.sep) && path.extname(file) && fs.existsSync(file)) return send(req, res, 200, TYPES[path.extname(file)] || 'application/octet-stream', fs.readFileSync(file), base === DIST && name !== '/data/meta.json' ? 'public, max-age=31536000, immutable' : 'no-cache');
    if (path.extname(name)) return send(req, res, 404, 'text/plain', 'Not found');
    send(req, res, 200, TYPES['.html'], fs.readFileSync(path.join(PUBLIC, 'index.html')));
  } catch (e) {
    const bad = e instanceof URIError; if (!bad) console.error(req.url, e);
    send(req, res, bad ? 400 : 500, 'application/json', bad ? '{"error":"Bad request"}' : '{"error":"Something went wrong"}');
  }
});

/** This computer's address on the network. Connecting a UDP socket sends nothing, it only asks the system which address it would use, which skips VPN and virtual machine adapters. */
const lanAddress = () => new Promise(done => {
  const other = () => Object.values(os.networkInterfaces()).flat().find(a => a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.'))?.address;
  const s = dgram.createSocket('udp4'), end = a => { try { s.close(); } catch { /* already closed */ } done(a || other()); };
  s.on('error', () => end()); s.connect(53, '192.0.2.1', () => end(s.address().address));
});

server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} is already in use. Rig Hub may already be running at http://localhost:${PORT}` : e.message); process.exit(1); });
server.listen(PORT, HOST, async () => {
  console.log(`Rig Hub is running at http://localhost:${PORT}`);
  if (HOST === '0.0.0.0') { const ip = await lanAddress(); console.log(ip ? `\n  On phones and other computers on the same network, open:\n\n      http://${ip}:${PORT}\n` : 'This computer is not connected to a network right now.'); }
  if (!fs.existsSync(path.join(DIST, 'data', 'meta.json')) && fs.existsSync(CATALOG)) { console.log('Preparing the site data...'); buildSite(); }
  if (process.env.AUTO_UPDATE !== '0') { setTimeout(tick, 5000); setInterval(tick, 5 * 60e3); }
});
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(0));
