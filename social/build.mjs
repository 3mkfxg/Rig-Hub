// Builds the Instagram graphics for the latest Rig Hub updates.
// Run:  node social/build.mjs   then render each .html with headless Chrome.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { qr } from '../public/qr.js';

const QR_LINK = 'https://www.instagram.com/rig_hub_3mk_f_x_g/';

const here = dirname(fileURLToPath(import.meta.url));

const css = (w, h) => `
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${w}px;height:${h}px}
body{
  font-family:"Segoe UI Variable Display","Segoe UI",system-ui,sans-serif;
  background:#17100c;color:#f5ebdf;overflow:hidden;position:relative;
}
.bg{position:absolute;inset:0;
  background:
    radial-gradient(90% 60% at 50% -10%, #4a2d1b 0%, rgba(74,45,27,0) 60%),
    radial-gradient(70% 50% at 110% 100%, #3a2415 0%, rgba(58,36,21,0) 60%),
    linear-gradient(180deg,#1d140e 0%,#17100c 55%,#120c08 100%);
}
.traces{position:absolute;inset:0;opacity:.3}
.grain{position:absolute;inset:0;opacity:.05;
  background-image:radial-gradient(#fdf6ec 1px, transparent 1px);background-size:5px 5px}
.frame{position:absolute;inset:${Math.round(w*0.037)}px;border:2px solid rgba(227,166,108,.22);border-radius:${Math.round(w*0.03)}px}
.wrap{position:absolute;inset:0;display:flex;flex-direction:column;
  padding:${Math.round(w*0.072)}px ${Math.round(w*0.08)}px}
.brand{display:flex;align-items:center;gap:${Math.round(w*0.028)}px}
.brand img{width:${Math.round(w*0.105)}px;height:${Math.round(w*0.105)}px;
  filter:drop-shadow(0 6px 18px rgba(0,0,0,.5))}
.brand b{font-size:${Math.round(w*0.042)}px;letter-spacing:.02em;font-weight:700}
.brand span{display:block;font-size:${Math.round(w*0.0205)}px;letter-spacing:.26em;
  text-transform:uppercase;color:#e3a66c;font-weight:600;margin-top:2px}
.kicker{display:inline-flex;align-items:center;gap:.6em;align-self:flex-start;
  margin-top:${Math.round(w*0.04)}px;padding:${Math.round(w*0.014)}px ${Math.round(w*0.03)}px;
  border:1.5px solid rgba(227,166,108,.5);border-radius:999px;
  background:rgba(169,92,36,.16);
  font-size:${Math.round(w*0.0225)}px;letter-spacing:.22em;text-transform:uppercase;
  color:#e3a66c;font-weight:700}
.kicker i{width:.5em;height:.5em;border-radius:50%;background:#e3a66c;display:block}
h1{font-size:${Math.round(w*0.075)}px;line-height:1.02;letter-spacing:-.025em;
  font-weight:800;margin-top:${Math.round(w*0.03)}px}
h1 em{font-style:normal;color:#e3a66c}
.sub{font-size:${Math.round(w*0.029)}px;line-height:1.45;color:#cbb49e;
  margin-top:${Math.round(w*0.03)}px;max-width:${Math.round(w*0.8)}px}
.rule{height:3px;width:${Math.round(w*0.17)}px;margin-top:${Math.round(w*0.045)}px;
  background:linear-gradient(90deg,#e3a66c,rgba(227,166,108,0));border-radius:2px}
.list{margin-top:${Math.round(w*0.042)}px;display:flex;flex-direction:column;
  gap:${Math.round(w*0.021)}px}
.item{display:flex;gap:${Math.round(w*0.028)}px;align-items:flex-start;
  background:rgba(37,27,21,.72);border:1.5px solid rgba(227,166,108,.16);
  border-radius:${Math.round(w*0.026)}px;padding:${Math.round(w*0.023)}px ${Math.round(w*0.028)}px}
.item .ic{flex:none;width:${Math.round(w*0.062)}px;height:${Math.round(w*0.062)}px;
  border-radius:${Math.round(w*0.018)}px;background:rgba(169,92,36,.28);
  border:1.5px solid rgba(227,166,108,.4);display:flex;align-items:center;justify-content:center}
.item .ic svg{width:58%;height:58%;stroke:#e3a66c;fill:none;stroke-width:2.1;
  stroke-linecap:round;stroke-linejoin:round}
.item h3{font-size:${Math.round(w*0.0305)}px;font-weight:700;letter-spacing:-.01em}
.item p{font-size:${Math.round(w*0.023)}px;line-height:1.4;color:#b9a28d;margin-top:3px}
.foot{margin-top:auto;display:flex;align-items:center;justify-content:space-between;
  padding-top:${Math.round(w*0.04)}px;font-size:${Math.round(w*0.0245)}px;color:#9c8571;
  letter-spacing:.04em}
.foot b{color:#e3a66c;font-weight:600}
.big-qr{display:flex;justify-content:center;margin:${Math.round(w*0.04)}px 0}
.cta{align-self:flex-start;margin-top:${Math.round(w*0.045)}px;
  padding:${Math.round(w*0.026)}px ${Math.round(w*0.055)}px;border-radius:999px;
  background:linear-gradient(180deg,#c06e2c,#a95c24);color:#fff8ef;font-weight:700;
  font-size:${Math.round(w*0.03)}px;letter-spacing:.01em;
  box-shadow:0 14px 34px rgba(169,92,36,.42)}
`;

const traces = (w, h) => `<svg class="traces" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
  <g stroke="#e3a66c" fill="none" stroke-width="2" opacity=".5">
    <path d="M-20 ${h * 0.18} H${w * 0.22} l80 -80 H${w * 0.62} l60 60 H${w + 20}"/>
    <path d="M-20 ${h * 0.46} H${w * 0.14} l70 70 H${w * 0.48} l90 -90 H${w + 20}"/>
    <path d="M-20 ${h * 0.78} H${w * 0.34} l70 -70 H${w * 0.76} l60 60 H${w + 20}"/>
    <path d="M${w * 0.2} -20 V${h * 0.1} l60 60 V${h * 0.4}"/>
    <path d="M${w * 0.78} ${h + 20} V${h * 0.72} l-70 -70 V${h * 0.4}"/>
  </g>
  <g fill="#e3a66c" opacity=".55">
    ${[[0.22, 0.18], [0.62, 0.1], [0.14, 0.46], [0.48, 0.52], [0.34, 0.78], [0.76, 0.71]]
      .map(([x, y]) => `<circle cx="${w * x}" cy="${h * y}" r="6"/>`).join('')}
  </g>
</svg>`;

const ico = {
  tag: '<svg viewBox="0 0 24 24"><path d="M3 12V5a2 2 0 0 1 2-2h7l9 9-9 9-9-9Z"/><circle cx="8" cy="8" r="1.4"/></svg>',
  filter: '<svg viewBox="0 0 24 24"><path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z"/></svg>',
  stock: '<svg viewBox="0 0 24 24"><path d="M4 7l8-4 8 4v10l-8 4-8-4V7Z"/><path d="M4 7l8 4 8-4M12 11v10"/></svg>',
  globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14 0 18M12 3c-3 3.5-3 14 0 18"/></svg>',
  sort: '<svg viewBox="0 0 24 24"><path d="M4 7h14M4 12h10M4 17h6M18 11v8m0 0 3-3m-3 3-3-3"/></svg>',
  qr: '<svg viewBox="0 0 24 24"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z"/><path d="M14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z" stroke-width="1.6"/></svg>',
  cart: '<svg viewBox="0 0 24 24"><path d="M3 4h2l2.4 11.2A2 2 0 0 0 9.4 17h7.6a2 2 0 0 0 2-1.6L20.5 8H6"/><circle cx="10" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/></svg>',
  bell: '<svg viewBox="0 0 24 24"><path d="M6 9a6 6 0 0 1 12 0c0 4 1.5 5.5 2 6H4c.5-.5 2-2 2-6Z"/><path d="M10 19a2 2 0 0 0 4 0"/></svg>',
};

// A real, scannable QR code for QR_LINK, drawn in the Rig Hub palette.
function qrMark(size) {
  const rows = qr(QR_LINK);
  const n = rows.length, quiet = 2, total = n + quiet * 2, c = size / total;
  const cells = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (rows[y][x]) cells.push([x + quiet, y + quiet]);
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <rect width="${size}" height="${size}" rx="${size * 0.06}" fill="#fdf6ec"/>
    <g fill="#2b1a11">${cells.map(([x, y]) =>
      `<rect x="${(x * c).toFixed(2)}" y="${(y * c).toFixed(2)}" width="${(c + 0.4).toFixed(2)}" height="${(c + 0.4).toFixed(2)}"/>`).join('')}</g>
  </svg>`;
}

const head = (w, ar) => `<div class="brand"><img src="logo.png" alt=""><div><b>Rig Hub</b><span>${
  ar ? 'قطع الكمبيوتر بأفضل سعر' : 'PC parts, best price'}</span></div></div>`;
const foot = (ar) => `<div class="foot"><span>@rig_hub_3mk_f_x_g</span><b>Rig Hub · 🤎</b></div>`;

const page = (w, h, body, ar) => `<!DOCTYPE html><html${ar ? ' lang="ar" dir="rtl"' : ''}><head><meta charset="utf-8">
<title>Rig Hub social</title><style>${css(w, h)}
${h > 1800 ? '.wrap{padding-top:270px;padding-bottom:300px}' : ''}
${ar ? `body{font-family:"Segoe UI","Dubai","Tahoma",sans-serif}
.brand b,.brand span{letter-spacing:0}
.brand span{letter-spacing:.06em}
h1{font-size:${Math.round(w * 0.066)}px;line-height:1.22;letter-spacing:0}
.sub{font-size:${Math.round(w * 0.027)}px;line-height:1.5}
.kicker{letter-spacing:.06em}
.item h3{letter-spacing:0}
.rule{background:linear-gradient(270deg,#e3a66c,rgba(227,166,108,0))}
.foot{direction:ltr;flex-direction:row-reverse}` : ''}</style></head><body>
<div class="bg"></div>${traces(w, h)}<div class="grain"></div><div class="frame"></div>
<div class="wrap">${body}</div></body></html>`;

const item = (icon, title, text) =>
  `<div class="item"><div class="ic">${icon}</div><div><h3>${title}</h3><p>${text}</p></div></div>`;

const pages = {
  // POST 1 — Update 1 round-up (4:5)
  'post-1-whats-new.html': page(1080, 1350, `
    ${head(1080, false)}
    <div class="kicker"><i></i>Update 1</div>
    <h1>What&rsquo;s new<br>on <em>Rig Hub</em></h1>
    <div class="rule"></div>
    <div class="list">
      ${item(ico.tag, 'Best offers right now', 'In-stock parts priced well below similar ones.')}
      ${item(ico.filter, 'Many more filters', 'Board size, RAM and M.2 slots, cores, battery, colour.')}
      ${item(ico.stock, 'In stock first', 'You only see what you can actually buy.')}
      ${item(ico.globe, 'Arabic and English', 'One button switches the whole site, and it remembers.')}
    </div>
    ${foot(false)}`),

  // POST 2 — QR cart sharing (4:5)
  'post-2-share-cart.html': page(1080, 1350, `
    ${head(1080, false)}
    <div class="kicker"><i></i>Update 2</div>
    <h1>Share your build<br>with a <em>QR code</em></h1>
    <div class="sub">Open your cart, press “Share with a QR code”. Whoever scans it sees your full parts list on Rig Hub.</div>
    <div class="big-qr">${qrMark(380)}</div>
    <div class="list">
      ${item(ico.cart, 'Add a shared list in one tap', 'One button drops a shared list into your cart.')}
    </div>
    ${foot(false)}`),

  // STORY 1 — QR sharing (9:16)
  'story-1-share-cart.html': page(1080, 1920, `
    ${head(1080, false)}
    <div class="kicker"><i></i>New on Rig Hub</div>
    <h1>Scan it.<br><em>Build it.</em></h1>
    <div class="sub">Share your whole cart with a QR code — your friend scans and sees every part, with prices, on Rig Hub.</div>
    <div class="big-qr">${qrMark(360)}</div>
    <div class="list">
      ${item(ico.qr, 'Share with a QR code', 'Straight from your cart, no account needed.')}
      ${item(ico.cart, 'Add a shared list', 'One button adds it all to your cart.')}
    </div>
    ${foot(false)}`),

  // STORY 2 — Update round-up (9:16)
  'story-2-whats-new.html': page(1080, 1920, `
    ${head(1080, false)}
    <div class="kicker"><i></i>Updates 1 &amp; 2</div>
    <h1>Faster deals.<br><em>Fewer dead ends.</em></h1>
    <div class="rule"></div>
    <div class="list">
      ${item(ico.tag, 'Best offers right now', 'In-stock parts priced far below similar ones, on the home page.')}
      ${item(ico.filter, 'Many more filters', 'Board size, RAM and M.2 slots, cores, screen, battery, colour.')}
      ${item(ico.sort, 'Sort by best offer', 'Any list, one click.')}
      ${item(ico.globe, 'Arabic and English', 'Switch the whole site at the top.')}
      ${item(ico.bell, 'New Updates tab', 'Every change, beside your cart.')}
    </div>
    ${foot(false)}`),

  // ===== Arabic =====
  'ar-post-1-whats-new.html': page(1080, 1350, `
    ${head(1080, true)}
    <div class="kicker"><i></i>التحديث 1</div>
    <h1>الجديد في <em>Rig Hub</em></h1>
    <div class="rule"></div>
    <div class="list">
      ${item(ico.tag, 'أفضل العروض الآن', 'منتجات متوفرة بسعر أقل بكثير من المشابهة لها.')}
      ${item(ico.filter, 'فلاتر أكثر بكثير', 'حجم اللوحة، منافذ الرام و<span dir="ltr">M.2</span>، الأنوية، البطارية، اللون.')}
      ${item(ico.stock, 'المتوفر أولاً', 'ترى فقط ما يمكنك شراؤه فعلاً.')}
      ${item(ico.globe, 'العربية والإنجليزية', 'زر واحد يحوّل الموقع كله، والموقع يتذكر اختيارك.')}
    </div>
    ${foot(true)}`, true),

  'ar-post-2-share-cart.html': page(1080, 1350, `
    ${head(1080, true)}
    <div class="kicker"><i></i>التحديث 2</div>
    <h1>شارك تجميعتك<br>برمز <em>QR</em></h1>
    <div class="sub">افتح سلتك واضغط «شارك برمز <span dir="ltr">QR</span>». كل من يمسح الرمز يرى قائمتك كاملة على <span dir="ltr">Rig Hub</span>.</div>
    <div class="big-qr">${qrMark(380)}</div>
    <div class="list">
      ${item(ico.cart, 'أضف قائمة مشتركة بضغطة', 'زر واحد يضيف كل ما فيها إلى سلتك.')}
    </div>
    ${foot(true)}`, true),

  'ar-story-1-share-cart.html': page(1080, 1920, `
    ${head(1080, true)}
    <div class="kicker"><i></i>جديد في <span dir="ltr">Rig Hub</span></div>
    <h1>امسح الرمز.<br><em>وابدأ التجميع.</em></h1>
    <div class="sub">شارك سلتك كاملة برمز <span dir="ltr">QR</span> — يمسحه صديقك فيرى كل قطعة بسعرها على <span dir="ltr">Rig Hub</span>.</div>
    <div class="big-qr">${qrMark(360)}</div>
    <div class="list">
      ${item(ico.qr, 'شارك برمز <span dir="ltr">QR</span>', 'مباشرة من سلتك، وبدون حساب.')}
      ${item(ico.cart, 'أضف قائمة مشتركة', 'زر واحد يضيفها كلها إلى سلتك.')}
    </div>
    ${foot(true)}`, true),

  'ar-story-2-whats-new.html': page(1080, 1920, `
    ${head(1080, true)}
    <div class="kicker"><i></i>التحديثان 1 و 2</div>
    <h1>عروض أسرع.<br><em>ووقت أقل في البحث.</em></h1>
    <div class="rule"></div>
    <div class="list">
      ${item(ico.tag, 'أفضل العروض الآن', 'منتجات متوفرة بسعر أقل بكثير، في الصفحة الرئيسية.')}
      ${item(ico.filter, 'فلاتر أكثر بكثير', 'حجم اللوحة، منافذ الرام و<span dir="ltr">M.2</span>، الأنوية، الشاشة، البطارية.')}
      ${item(ico.sort, 'ترتيب حسب أفضل عرض', 'أي قائمة، بضغطة واحدة.')}
      ${item(ico.globe, 'العربية والإنجليزية', 'بدّل الموقع كله من الأعلى.')}
      ${item(ico.bell, 'صفحة التحديثات', 'كل جديد، بجانب سلتك.')}
    </div>
    ${foot(true)}`, true),
};


for (const [name, html] of Object.entries(pages)) {
  writeFileSync(join(here, name), html);
  console.log('wrote', name);
}
