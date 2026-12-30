// Live render progress for all the videos at http://localhost:4599.  node progress.mjs FRAMES_FOLDER
// The frames of each video are in FRAMES_FOLDER/BUILD, the finished videos in ../output.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), dir = process.argv[2], PORT = 4599, builds = JSON.parse(fs.readFileSync(path.join(here, 'builds.json'), 'utf8'));
const list = Object.entries(builds).filter(([k]) => k !== 'espresso').map(([id, b]) => ({ id, name: b.nick, total: b.parts.reduce((a, p) => a + (p.key === 'gpu' ? 72 : 36), 108) + 324 })), seen = {};
function frames(id) { // file times never change once a frame is there, so each is read once
  const s = seen[id] ??= new Map(); let l = []; try { l = fs.readdirSync(path.join(dir, id)); } catch {}
  for (const x of l) if (/^\d{4}\.png$/.test(x) && !s.has(x)) { try { const q = fs.statSync(path.join(dir, id, x)); if (q.size) s.set(x, q.mtimeMs); } catch {} }
  const now = new Set(l); for (const x of s.keys()) if (!now.has(x)) s.delete(x); return s;
}
function state() {
  const now = Date.now(), times = []; let newest = null;
  const rows = list.map(b => { const f = frames(b.id); let recent = 0; for (const [x, t] of f) { times.push(t); if (now - t < 120000) recent++; if (now - t > 2500 && (!newest || t > newest.t)) newest = { t, src: `${b.id}/${x}`, name: b.name }; } return { name: b.name, done: Math.min(f.size, b.total), total: b.total, active: recent > 0 && f.size < b.total, ready: fs.existsSync(path.join(here, '../output', b.name + '.mp4')) }; });
  const done = rows.reduce((a, r) => a + r.done, 0), total = rows.reduce((a, r) => a + r.total, 0), perMin = times.filter(t => now - t < 180000).length / 3;
  return { rows, done, total, perMin, left: total - done ? perMin ? (total - done) / perMin : null : 0, newest, bars: Array.from({ length: 40 }, (_, i) => times.filter(t => Math.floor((now - t) / 30000) === 39 - i).length * 2) };
}
const page = `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Render progress</title><style>
*{box-sizing:border-box}body{margin:0 auto;min-height:100vh;background:#17100c;color:#f5ebdf;font:17px/1.45 "Segoe UI",system-ui,sans-serif;padding:28px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:32px;align-content:start;max-width:1060px}html{background:#17100c}
h1{font-size:26px;margin:0}#pct{font-size:76px;font-weight:750;line-height:1.05;margin-top:10px;font-variant-numeric:tabular-nums}.t{height:16px;border-radius:8px;background:#33241a;overflow:hidden}.t i{display:block;height:100%;background:#e3a66c;transition:width .8s}main>.t{margin:10px 0 8px}
dl{display:grid;grid-template-columns:auto 1fr;gap:6px 20px;margin:18px 0;font-variant-numeric:tabular-nums}dt,small{color:#c3ac98}dd{margin:0;font-weight:650}
ul{list-style:none;margin:22px 0;padding:0;display:grid;gap:9px}li{display:grid;grid-template-columns:112px minmax(40px,1fr) 150px;gap:14px;align-items:center;font-variant-numeric:tabular-nums}li .t{height:10px}li b{font-weight:650}li span{color:#c3ac98;font-size:15px}li.on span{color:#f0b277}li.ok .t i{background:#7fb069}li.ok span{color:#a5cf92}
#bars{display:flex;align-items:flex-end;gap:3px;height:64px}#bars i{flex:1;background:#a95c24;border-radius:2px 2px 0 0;min-height:2px}
img{height:min(78vh,620px);aspect-ratio:9/16;border-radius:10px;background:#251b15;display:block}figure{margin:0}figcaption{color:#c3ac98;font-size:14px;margin-top:6px}@media(max-width:720px){body{grid-template-columns:minmax(0,1fr);padding:18px}img{height:auto;width:100%}li{grid-template-columns:96px minmax(30px,1fr) 118px;gap:10px}}</style>
<main><h1>9 PC videos</h1><div id="pct">0%</div><div class="t"><i id="fill"></i></div><dl><dt>Frames</dt><dd id="n"></dd><dt>Speed</dt><dd id="s"></dd><dt>Time left</dt><dd id="l"></dd></dl><ul id="rows"></ul><div id="bars"></div><small>Speed over the last 20 minutes</small></main><figure><img id="im" alt="" hidden><figcaption id="cap">The newest frame shows here</figcaption></figure>
<script>const $=i=>document.getElementById(i);let last;const time=m=>m<1?'Less than a minute':m<60?'About '+Math.ceil(m)+' minutes':'About '+Math.floor(m/60)+' h '+Math.round(m%60)+' min';
async function go(){try{const d=await(await fetch('/state')).json(),p=d.done/d.total*100,ready=d.rows.filter(r=>r.ready).length;$('pct').textContent=Math.floor(p)+'%';$('fill').style.width=p+'%';$('n').textContent=d.done.toLocaleString('en-US')+' of '+d.total.toLocaleString('en-US');
$('s').textContent=d.done>=d.total?'Finished':d.perMin?Math.round(d.perMin)+' frames a minute':d.done?'No new frame in the last 3 minutes':'Not started. The PCs and drinks are still being modelled.';$('l').textContent=d.left===0?(ready===d.rows.length?'All 9 videos are ready.':'Rendering is finished. Titles and sound are added next.'):d.left===null?'Shows once rendering starts':time(d.left);
$('rows').innerHTML=d.rows.map(r=>{const q=Math.floor(r.done/r.total*100);return '<li class="'+(r.ready?'ok':r.active?'on':'')+'"><b>'+r.name+'</b><div class="t"><i style="width:'+q+'%"></i></div><span>'+(r.ready?'Video ready':r.done>=r.total?'Rendered':r.active?q+'%, rendering':r.done?q+'%':'Waiting')+'</span></li>'}).join('');
const m=Math.max(1,...d.bars);$('bars').innerHTML=d.bars.map(b=>'<i style="height:'+b/m*100+'%"></i>').join('');if(d.newest&&d.newest.src!==last){last=d.newest.src;$("im").hidden=false;$('im').src='/frame/'+last;$('cap').textContent='Newest frame: '+d.newest.name+', before titles'}}catch{$('l').textContent='The progress page was stopped.'}}go();setInterval(go,3000)</script></html>`;
http.createServer((q, r) => {
  const m = q.url.match(/^\/frame\/([a-z]+\/\d{4}\.png)$/);
  try { if (m) { const b = fs.readFileSync(path.join(dir, m[1])); r.setHeader('content-type', 'image/png'); return r.end(b); } if (q.url === '/state') { r.setHeader('content-type', 'application/json'); return r.end(JSON.stringify(state())); } r.setHeader('content-type', 'text/html'); r.end(page); } catch { r.statusCode = 404; r.end(); }
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}`));
