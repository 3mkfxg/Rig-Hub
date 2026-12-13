import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const UA = 'Mozilla/5.0 (compatible; RigHubBot/1.0; price comparison)';
export const sleep = ms => new Promise(r => setTimeout(r, ms));

const ruleRe = v => {
  const end = v.endsWith('$'); if (end) v = v.slice(0, -1);
  const body = v.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*+/g, '.*');
  return new RegExp('^' + (v.startsWith('/') ? '' : '.*') + body + (end ? '$' : ''));
};

/** Parse the robots.txt rules that apply to us. */
export function parseRobots(txt, origin) {
  const groups = [], sitemaps = []; let cur = null, inAgents = false;
  for (const raw of txt.split(/\r?\n/)) {
    const m = raw.replace(/#.*/, '').match(/^\s*([\w-]+)\s*:\s*(.*?)\s*$/);
    if (!m) continue;
    const key = m[1].toLowerCase(), val = m[2];
    if (key === 'sitemap') { try { sitemaps.push(new URL(val, origin).href); } catch { /* bad line */ } continue; }
    if (key === 'user-agent') {
      if (!inAgents) { cur = { agents: [], rules: [], delay: 0 }; groups.push(cur); }
      cur.agents.push(val.toLowerCase()); inAgents = true; continue;
    }
    inAgents = false;
    if (!cur) continue;
    if ((key === 'disallow' || key === 'allow') && val) cur.rules.push({ allow: key === 'allow', len: val.length, re: ruleRe(val) });
    if (key === 'crawl-delay') cur.delay = parseFloat(val) || 0;
  }
  const mine = groups.filter(g => g.agents.some(a => a && a !== '*' && 'righubbot'.includes(a)));
  const use = mine.length ? mine : groups.filter(g => g.agents.includes('*'));
  const rules = use.flatMap(g => g.rules);
  return {
    sitemaps, delay: Math.max(0, ...use.map(g => g.delay)),
    allowed(url) {
      const u = new URL(url), p = u.pathname + u.search;
      let best = null;
      for (const r of rules) if (r.re.test(p) && (!best || r.len > best.len || (r.len === best.len && r.allow))) best = r;
      return !best || best.allow;
    },
  };
}

// All Shopify shops share one rate limit per visitor, so space those feeds out across shops.
let shopifyNext = 0;
const SHARED = /\/(products|meta)\.json/;

/** A polite HTTP client for one shop: obeys robots.txt, spaces requests, backs off, gives up when refused. */
export class Client {
  constructor(site) { this.site = site; this.bad = 0; this.next = 0; this.requests = 0; this.robots = parseRobots(''); }
  async init() {
    const r = await this.raw(this.site.origin + '/robots.txt');
    if (r.status === 200 && !/<html/i.test(r.text)) this.robots = parseRobots(r.text, this.site.origin);
    this.gap = this.robots.delay * 1000;
    this.concurrency = this.site.concurrency || (this.gap ? 1 : this.site.browser ? 2 : 4);
    return this;
  }
  get dead() { return this.bad >= 12; }
  async raw(url, ms = 45000) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': UA, accept: '*/*', 'accept-language': 'en,ar;q=0.5' }, signal: AbortSignal.timeout(ms) });
      return { status: r.status, text: await r.text(), headers: r.headers, url: r.url };
    } catch (e) { return { status: 0, text: '', headers: new Headers(), url, error: e.cause?.code || e.name }; }
  }
  async get(url) {
    if (!this.robots.allowed(url)) return { status: -1, text: '', headers: new Headers(), url, error: 'disallowed by robots.txt' };
    for (let n = 0; ; n++) {
      if (this.gap) { const at = Math.max(Date.now(), this.next); this.next = at + this.gap; await sleep(at - Date.now()); }
      const shared = SHARED.test(url);
      if (shared) { const at = Math.max(Date.now(), shopifyNext); shopifyNext = at + 700; await sleep(at - Date.now()); }
      this.requests++;
      const r = this.site.browser ? await render(url) : await this.raw(url);
      if (r.status === 200 || r.status === 404 || r.status === 410) { this.bad = 0; return r; }
      if (r.status === 403 || r.status === 401 || n >= (shared ? 5 : 2) || this.dead) { this.bad++; return r; }
      await sleep(Math.min(Number(r.headers.get('retry-after')) * 1000 || 2500 * 3 ** n, 60000));
    }
  }
}

const exe = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find(p => fs.existsSync(p));
const profileDir = i => path.join(os.tmpdir(), `righub-browser-${process.pid}-${i}`);
const free = []; let made = 0;

/** Load a JavaScript-only page in a throwaway headless browser profile and return the finished HTML. */
async function render(url) {
  const fail = error => ({ status: 0, text: '', headers: new Headers(), url, error });
  if (!exe) return fail('no Edge or Chrome installed');
  const profile = free.pop() || profileDir(made++);
  const text = await new Promise(done => {
    let out = '';
    const p = spawn(exe, ['--headless=new', '--disable-gpu', '--mute-audio', '--blink-settings=imagesEnabled=false', `--user-data-dir=${profile}`, '--virtual-time-budget=12000', '--dump-dom', url], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
    const t = setTimeout(() => p.kill(), 60000);
    p.stdout.setEncoding('utf8').on('data', d => { out += d; });
    p.on('error', () => { clearTimeout(t); done(''); });
    p.on('close', () => { clearTimeout(t); done(out); });
  });
  free.push(profile);
  return text.length > 500 ? { status: 200, text, headers: new Headers(), url } : fail('render failed');
}
export function cleanupBrowsers() {
  for (let i = 0; i < made; i++) { try { fs.rmSync(profileDir(i), { recursive: true, force: true }); } catch { /* still locked */ } }
}
