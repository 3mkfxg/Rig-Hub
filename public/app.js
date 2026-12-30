import { ADS } from './ads.js';
import { Engine, bucket } from './engine.js';
import { count, lang, plural, setLang, tr, value } from './lang.js';
import { INSTAGRAM, NEWS, THANKS, UPDATES } from './news.js';
import { cartTotal, counts, fileName, lineTotal, toText, toXlsx } from './cart.js';
import { LIST_MAX, addList, readList, shareLink, timeLeft } from './share.js';
import { qr } from './qr.js';
import { CPUS, GPUS, LISTS, PSU_SIZES, QUALITY, SCREENS, SETUP, UPSCALE, cardName, check, cheapest, intelGen, partName, powerFor, swaps } from './rig.js';
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const link = u => /^https?:\/\//i.test(u || '') ? esc(u) : '#';
const jod = n => n == null ? '' : Number(n).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const ago = t => { const m = Math.max(0, (Date.now() - t) / 6e4); return m < 2 ? tr('just now') : tr('{time} ago', { time: m < 60 ? plural(Math.round(m), 'minute') : m < 2880 ? plural(Math.round(m / 60), 'hour') : plural(Math.round(m / 1440), 'day') }); };
const cash = n => `${jod(n)} ${tr('JOD')}`, titled = name => { document.title = name ? `${name} - Rig Hub` : 'Rig Hub'; };
const main = $('#main'), store = { get: k => { try { return JSON.parse(localStorage.getItem('righub.' + k)) || []; } catch { return []; } }, set: (k, v) => { try { localStorage.setItem('righub.' + k, JSON.stringify(v)); } catch { /* private mode */ } } };
let meta, cart = store.get('cart').filter(c => c && c.id && c.n > 0), compare = store.get('compare'), seq = 0;
// The old saved list moves into the cart once.
function inCart(id) { return cart.find(c => c.id === id); }
if (store.get('saved').length) { for (const id of store.get('saved')) if (!inCart(id)) cart.push({ id, n: 1 }); cart = cart.slice(0, 60); store.set('cart', cart); store.set('saved', []); }
// Prices live in small files next to the site. A missing file comes back as the home page, so check that it really is data.
// The test address (npm run preview-site) shows the data it was uploaded with, so changes to the data can be tried there too.
// Online, the nightly refresh publishes them on GitHub. The copy stored with the site is used when its prices are newer (new shops were just added) or GitHub cannot be reached.
const LOCAL = /^(localhost|127\.|10\.|192\.168\.|172\.|test\.righub\.)/.test(location.hostname), NIGHTLY = 'https://3mkfxg.github.io/Rig-Hub/data/';
let base = LOCAL ? '/data/' : NIGHTLY;
const engine = new Engine(async name => {
  if (name !== 'meta.json') return readData(name);
  const n = await newest(); base = n.at; return n.meta;
});
/** The newest prices and where they are. `checked` is when the shops were read: rebuilding old prices does not make them newer. */
async function newest() {
  if (LOCAL) return { at: '/data/', meta: await readData('meta.json', '/data/') };
  const [online, own] = (await Promise.allSettled([readData('meta.json', NIGHTLY), readData('meta.json', '/data/')])).map(r => r.value);
  if (!online && (!own || (meta && base === NIGHTLY))) throw new Error('Missing data file'); // never go back to older prices in the middle of a visit
  return !online || own?.checked > (online.checked || 0) ? { at: '/data/', meta: own } : { at: NIGHTLY, meta: online };
}
async function readData(name, at = base) {
  const good = r => r.ok && /json/.test(r.headers.get('content-type') || '');
  let r = await fetch(at + name, name === 'meta.json' ? { cache: 'no-cache' } : {});
  if (!good(r)) r = await fetch(at + name, { cache: 'reload' }); // do not trust a wrong copy the browser may have kept
  if (!good(r)) throw Object.assign(new Error('Missing data file'), { status: 410 });
  return r.json();
}
const api = (name, ...args) => engine.call(name, ...args);
const list = v => v ? v.split('~').filter(Boolean).slice(0, 60) : [], amount = v => { const n = parseFloat(v); return Number.isFinite(n) && n >= 0 ? n : undefined; };
function searchParams(p) {
  const specs = {}; for (const [k, v] of p) if (k.startsWith('s.') && Object.hasOwn(meta.specs, k.slice(2))) specs[k.slice(2)] = list(v);
  return { q: (p.get('q') || '').slice(0, 120), cat: list(p.get('cat')), group: p.get('group') || undefined, brand: list(p.get('brand')), shop: list(p.get('shop')), min: amount(p.get('min')), max: amount(p.get('max')), stock: p.get('stock') !== '0', deal: p.get('deal') === '1', multi: p.get('multi') === '1', sale: p.get('sale') === '1', sort: p.get('sort') || 'best', page: Math.max(1, Math.min(5000, parseInt(p.get('page')) || 1)), specs };
}
const say = t => { $('#live').textContent = t; };
const catName = id => tr(meta.groups.flatMap(g => g.cats).find(c => c.id === id)?.name || id), groupOf = id => meta.groups.find(g => g.cats.some(c => c.id === id));
const shopName = h => meta.shops[h] || h;

// ---------------------------------------------------------------- pieces
const PH = '<span class="ph"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><rect x="11" y="11" width="26" height="26" rx="3"/><path d="M18 11V5M24 11V5M30 11V5M18 43v-6M24 43v-6M30 43v-6M11 18H5M11 24H5M11 30H5M43 18h-6M43 24h-6M43 30h-6"/></svg></span>';
const pic = (p, lazy = true) => `<div class="pic">${p.image && link(p.image) !== '#' ? `<img src="${link(p.image)}" alt="" referrerpolicy="no-referrer"${lazy ? ' loading="lazy"' : ''} decoding="async">` : PH}</div>`;
document.addEventListener('error', e => { if (e.target.tagName === 'IMG') { const d = document.createElement('div'); d.innerHTML = PH; e.target.replaceWith(d.firstChild); } }, true);
const stockText = s => s === 1 ? '' : s === 0 ? `<span class="out">${tr('Out of stock')}</span>` : tr('Stock not stated');
const price = (p, cls = 'price') => p == null ? `<span class="meta">${tr('Price on request')}</span>` : `<span class="${cls}">${jod(p)} <small>${tr('JOD')}</small></span>`;
const toggles = p => `<button class="btn" data-cmp="${p.id}" aria-pressed="${compare.includes(p.id)}">${tr('Compare')}</button><button class="btn" data-cart="${p.id}" aria-pressed="${!!inCart(p.id)}">${inCart(p.id) ? tr('In cart') : tr('Add to cart')}</button>`;
function card(p) {
  const was = p.before || p.was, deal = p.deal && p.stock === 1, gap = deal ? 0 : p.shops > 1 && p.max > p.price && p.stock !== 0 ? p.max - p.price : 0;
  return `<article class="card">${pic(p)}<div class="in"><h3 dir="auto"><a href="/p/${p.id}">${esc(p.title)}</a></h3>
    <div class="cost">${price(p.price)} ${was > p.price ? `<s>${jod(was)}</s>` : ''}</div>
    <p class="meta">${p.shops > 1 ? `${tr('{shops}', { shops: plural(p.shops, 'shop') })}${gap >= 1 ? `${tr(', ')}<b>${tr('save up to {price}', { price: cash(Math.round(gap)) })}</b>` : ''}` : esc(shopName(p.shop))}${deal ? `<br><b>${tr('{off}% below the usual {price}', { off: p.deal.off, price: cash(p.deal.usual) })}</b>` : ''}${p.stock === 1 ? '' : `<br>${stockText(p.stock)}`}</p>
    <div class="acts">${toggles(p)}</div></div></article>`;
}
const cats = () => `<div class="wrap cats">${meta.groups.filter(g => g.cats.length).map(g => `<section><h3><a href="/g/${g.id}">${tr(g.name)}</a></h3><ul>${g.cats.map(c => `<li><a href="/c/${c.id}">${tr(c.name)}<span>${count(c.now ?? c.n)}</span></a></li>`).join('')}</ul></section>`).join('')}</div>`;

const ART = (() => { // a circuit board whose traces end in a coffee cup
  const t = (d, w = 4) => `<path d="${d}" stroke-width="${w}"/>`, via = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="#3e2619" stroke="#cf8a4a" stroke-width="4"/>`;
  return `<svg viewBox="0 0 620 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g fill="none" stroke="#7a5238" stroke-linejoin="round">${['M0 60H120L170 110H230', 'M0 92H105L160 147H230', 'M0 340H140L190 290H230', 'M20 400V372L62 330', 'M620 80H560L520 120H470', 'M620 330H580L540 290H470', 'M620 362H566L500 296H470', 'M330 0V40', 'M370 0V40', 'M290 0V40'].map(d => t(d)).join('')}</g>
    <g fill="none" stroke="#cf8a4a" stroke-linejoin="round">${['M0 205H110L135 230H230', 'M60 260H230', 'M620 190H470', 'M350 400V352'].map(d => t(d, 5)).join('')}</g>
    ${via(60, 260)}${via(62, 330)}${via(120, 60)}${via(560, 80)}${via(566, 362)}
    <rect x="230" y="76" width="240" height="246" rx="14" fill="#21130c"/><rect x="230" y="76" width="240" height="246" rx="14" fill="none" stroke="#7a5238" stroke-width="3"/>
    <g fill="#dcb48a">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${252 + i * 26}" y="64" width="12" height="14"/><rect x="${252 + i * 26}" y="320" width="12" height="14"/><rect x="218" y="${98 + i * 27}" width="14" height="12"/><rect x="468" y="${98 + i * 27}" width="14" height="12"/>`).join('')}</g>
    <g class="steam" fill="none" stroke="#e0c8ae" stroke-width="7" stroke-linecap="round"><path d="M312 168c-12-14 12-24 0-42"/><path d="M345 168c-12-14 12-28 0-50"/><path d="M378 168c-12-14 12-24 0-42"/></g>
    <path d="M407 204h14a25 25 0 0 1 0 50h-18" fill="none" stroke="#efe3d3" stroke-width="12"/>
    <path d="M280 186h130v42a56 56 0 0 1-56 56h-18a56 56 0 0 1-56-56z" fill="#fdf6ec"/><path d="M372 186h38v42a56 56 0 0 1-56 56h-12c22-12 30-40 30-98z" fill="#e2d0ba"/>
    <ellipse cx="345" cy="187" rx="65" ry="13" fill="#f2e6d6"/><ellipse cx="345" cy="188" rx="55" ry="9" fill="#6b3a1c"/><ellipse cx="338" cy="187" rx="34" ry="4.500" fill="#cf8a4a"/>
    <rect x="268" y="292" width="154" height="9" rx="4.500" fill="#f2e6d6"/></svg>`;
})();

// the two banner lines take turns, 5 seconds each (timing lives in style.css)
const CUP = `<svg class="cup" viewBox="0 0 160 170" aria-hidden="true">
    <g class="steam" fill="none" stroke="#e0c8ae" stroke-width="6" stroke-linecap="round"><path d="M44 52c-11-13 11-22 0-38"/><path d="M72 52c-11-13 11-26 0-46"/><path d="M100 52c-11-13 11-22 0-38"/></g>
    <ellipse class="shade" cx="74" cy="160" rx="66" ry="6" fill="#21130c"/>
    <g class="mug"><path d="M127 88h9a21 21 0 0 1 0 42h-15" fill="none" stroke="#efe3d3" stroke-width="10"/>
    <path d="M14 74h118v34a46 46 0 0 1-46 46H60a46 46 0 0 1-46-46z" fill="#fdf6ec"/><path d="M98 74h34v34a46 46 0 0 1-46 46H74c18-10 24-36 24-80z" fill="#e2d0ba"/>
    <ellipse cx="73" cy="74" rx="59" ry="12" fill="#f2e6d6"/><ellipse cx="73" cy="75" rx="50" ry="8" fill="#6b3a1c"/><ellipse cx="67" cy="74" rx="30" ry="4" fill="#cf8a4a"/></g></svg>`;
const SAY = () => `<div class="rot"><h1>${tr('We help you find what you need, not what you want.')}</h1><div class="two"><p class="big">${tr('There is no tech without a cup of coffee.')}</p>${CUP}</div></div>`;
const PAUSE = () => `<button class="hold" type="button" aria-pressed="false" aria-label="${tr('Pause the changing text')}" title="${tr('Pause')}"><svg viewBox="0 0 16 16" aria-hidden="true"><path class="i-pause" d="M4 3h3v10H4zM9 3h3v10H9z"/><path class="i-play" d="M5 3l8 5-8 5z"/></svg></button>`;
addEventListener('click', e => {
  const b = e.target.closest?.('.hold'); if (!b) return;
  const on = b.closest('.hero').classList.toggle('held'); b.setAttribute('aria-pressed', on); b.title = on ? tr('Play') : tr('Pause');
});

// ---------------------------------------------------------------- ads
/** One labelled banner in a limited frame: it may open the advertiser's page after a click, but may not move the visitor away from Rig Hub.
 * The ad script needs browser storage (allow-same-origin). The space is reserved, so nothing jumps. */
function adSlot(kind) {
  const test = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), size = ADS[kind || (innerWidth < 520 ? 'narrow' : innerWidth < 1130 ? 'medium' : 'wide')]; if (!test && !(ADS.on && size.page)) return '';
  const inside = ADS.on && !test ? `<iframe title="${tr('Advertisement')}" src="${size.page}" width="${size.w}" height="${size.h}" loading="lazy" scrolling="no" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"></iframe>` : `<div class="adtest" style="width:${size.w}px;height:${size.h}px">Ad space ${size.w} x ${size.h}. Only you see this.</div>`;
  return `<aside class="ad" aria-label="${tr('Advertisement')}"><span>${tr('Ad')}</span>${inside}</aside>`;
}
/** When an ad blocker stops a banner, its space closes up and the heart breaks. On the home page a speech bubble then comes out of the heart.
 * Blocked means: the frame was hidden, its page could not load, or the ad script failed (ad-*.html sets adBlocked). */
/** Hearts are drawn, not emoji, so they are the same brown on every device. */
const brown = s => s.replaceAll('🤎', '<svg class="mini" viewBox="0 0 24 24" aria-hidden="true"><use href="#hp"/></svg>');
const PLEA = () => `<strong>${tr('Rig Hub is free for everyone.')}</strong> ${tr('3MK F X G made it and keeps it free. As a thank-you, please turn off your ad blocker for {site}, so Rig Hub can stay free. 🤎', { site: location.hostname })}`;
/** The speech bubble of the broken heart. It opens by itself once every time the site is loaded, on the home page, for 5 seconds. A click on the broken heart opens it until the next click. */
let bubbled = false, bubbleTimer, blocked = false;
function hideBubble() { clearTimeout(bubbleTimer); $('#bubble').hidden = true; }
function showBubble(ms) {
  const b = $('#bubble'); clearTimeout(bubbleTimer);
  b.innerHTML = brown(`<p>${PLEA()}</p>`); b.setAttribute('aria-label', tr('A note from Rig Hub')); b.hidden = false; placeBubble();
  if (ms) bubbleTimer = setTimeout(hideBubble, ms);
}
/** Puts the bubble under the heart, with its tip on the heart. */
function placeBubble() {
  const b = $('#bubble'); if (b.hidden) return;
  const h = $('#heart').getBoundingClientRect(), top = $('#top').getBoundingClientRect(), mid = h.left + h.width / 2;
  const left = Math.max(12, Math.min(mid - b.offsetWidth / 3, document.documentElement.clientWidth - b.offsetWidth - 12));
  b.style.left = left + 'px'; b.style.top = h.bottom - top.top + 10 + 'px'; b.style.setProperty('--tip', mid - left + 'px');
}
function greetBubble() {
  if (bubbled || location.pathname !== '/' || !ADS.askToAllow) return;
  const open = $('dialog[open]'); if (open) return open.addEventListener('close', greetBubble, { once: true }); // a pop-up covers the heart, so wait for it
  bubbled = true; showBubble(5000);
}
addEventListener('click', e => { if (!e.target.closest?.('#bubble, #heart')) hideBubble(); });
addEventListener('keydown', e => { if (e.key === 'Escape') hideBubble(); });
addEventListener('resize', placeBubble);
function adBlocked(f) {
  if (!f.offsetHeight) return true;
  try { const d = f.contentDocument; return !d || !d.querySelector('script[src^="https://"]') || !!f.contentWindow.adBlocked; } catch { return true; }
}
/** The heart beside the name: whole when ads show, broken when a blocker stops them. Remembered, so it shows at once on the next visit. */
function heart(state) {
  const h = $('#heart'); if (!h || !state || !ADS.askToAllow) return;
  h.hidden = false; h.classList.toggle('broken', state === 'broken');
  h.title = state === 'broken' ? tr('An ad blocker is on. Allow ads to mend the heart.') : tr('Thank you for allowing ads!');
  h.setAttribute('aria-label', h.title);
  try { localStorage.setItem('adHeart', state); } catch {}
}
try { heart(localStorage.getItem('adHeart')); } catch {}
/** Clicking the whole heart opens one of these thank-yous at random in the middle of the screen. Clicking the broken one opens its speech bubble. */
let lastThanks = -1;
$('#heart').addEventListener('click', () => {
  if ($('#heart').classList.contains('broken')) return $('#bubble').hidden ? showBubble() : hideBubble();
  const d = $('#love');
  let i; do i = Math.floor(Math.random() * THANKS.length); while (i === lastThanks); lastThanks = i;
  $('#love-text').innerHTML = brown(tr(THANKS[i]));
  d.showModal();
});
/** What a message says, in the language of the site. */
const message = u => { const n = u[lang()], put = p => u.link ? p.replace('{}', () => `<a class="btn go" href="${u.link.href}" data-close-love>${u.link[lang()]}</a>`) : p; return `${n.text.map(p => `<p>${put(p)}</p>`).join('')}${n.changes ? `<ul>${n.changes.map(([name, what]) => `<li><strong>${name}</strong>${what}</li>`).join('')}</ul>` : ''}${n.bye ? `<p>${n.bye}</p>` : ''}`; };
/** A button that switches the language. It is written in the language it switches to. */
const langButton = cls => { const to = lang() === 'en' ? 'ar' : 'en'; return `<button class="${cls}" type="button" data-lang="${to}" lang="${to}">${to === 'ar' ? 'العربية' : 'English'}</button>`; };
function fillNews() {
  $('#news').innerHTML = brown(`${langButton('btn lang')}<h2 id="news-title" tabindex="-1" autofocus>${NEWS[lang()].title}</h2>${message(NEWS)}<button class="btn go" type="button" data-close-love>${tr('Got it')}</button>`);
}
/** The message from the dev, once per visitor. If the browser cannot remember that it was seen, it stays away instead of coming back every time. */
function news() {
  if (!NEWS || (NEWS.needs && !meta.specs[NEWS.needs] && !groupOf(NEWS.needs))) return;
  try {
    const seen = localStorage.getItem('righub.news'); if (seen === NEWS.id) return; localStorage.setItem('righub.news', NEWS.id);
  } catch { return; }
  fillNews();
  $('#news').showModal();
}
for (const id of ['#news', '#love', '#share']) $(id).addEventListener('click', e => { // Close, or a click on the dimmed backdrop outside the box
  const d = e.currentTarget, r = d.getBoundingClientRect();
  const outside = e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
  if (outside || e.target.matches('[data-close-love]')) d.close();
});
document.addEventListener('load', e => {
  const f = e.target; if (!f.matches?.('.ad iframe')) return;
  setTimeout(() => {
    const slot = f.closest('.ad'); if (!slot?.isConnected) return;
    if (!adBlocked(f)) return heart(blocked ? 'broken' : 'whole');
    blocked = true; slot.remove(); heart('broken'); greetBubble();
  }, 3000);
}, true);
async function fillAlike() {
  const el = $('#alike'); if (!el) return;
  const items = await api('alike', el.dataset.id).catch(() => []); if (!items.length || !el.isConnected) return;
  el.innerHTML = `<header><h2>${tr('Similar items')}</h2></header><div class="row">${items.map(card).join('')}</div>`; el.hidden = false;
}

// ---------------------------------------------------------------- pages
async function home() {
  titled();
  const h = await api('home'), sec = (title, note, items, more) => items.length ? `<section class="sec wrap"><header><div><h2>${title}</h2><p>${note}</p></div>${more || ''}</header><div class="row">${items.map(card).join('')}</div></section>` : '';
  return `<section class="hero"><div class="wrap"><div class="say">${SAY()}
      <p>${tr('One search across {shops} shops in Jordan. {items} tech and coffee items, with the prices side by side.', { shops: meta.stats.shops, items: count(meta.stats.products) })}</p>
      <div class="picks">${[['laptop', tr('Laptops')], ['gpu', tr('Graphics cards')], ['phone', tr('Smartphones')], ['espresso', tr('Espresso machines')], ['beans', tr('Coffee beans')]].filter(([c]) => groupOf(c)).map(([c, n]) => `<a href="/c/${c}">${n}</a>`).join('')}</div></div><div class="art">${ART}</div>${PAUSE()}</div></section>
    <div class="wrap">${adSlot()}</div>
    ${sec(tr('Best offers right now'), tr('In stock, and much cheaper than similar items usually cost in Jordan. Confirm a very low price with the shop before you go.'), h.deals || [], `<a href="/search?deal=1&sort=deal">${tr('See all best offers')}</a>`)}
    ${sec(tr('Same item, very different price'), tr('In stock at three or more shops. The gap is what you save by choosing the cheapest.'), h.gaps, `<a href="/search?multi=1&sort=gap">${tr('See all price gaps')}</a>`)}
    <div class="wrap">${adSlot('box')}</div>
    ${sec(tr('Coffee corner'), tr('Machines, grinders, beans and brewing gear.'), h.coffee, `<a href="/g/coffee-machines">${tr('All coffee machines')}</a>`)}
    <div class="wrap">${adSlot()}</div>
    ${sec(tr('Prices that just dropped'), tr('Cheaper than the last time Rig Hub checked.'), h.drops)}
    <section class="sec"><div class="wrap head"><h2>${tr('All categories')}</h2></div>${cats()}</section>`;
}

const SORTS = { best: 'Best match', low: 'Price: low to high', high: 'Price: high to low', shops: 'Most shops', deal: 'Best offers', gap: 'Biggest price gap', sale: 'Biggest discount', new: 'Newest' };
const openGroups = new Map();
async function results(path, params) {
  const [, kind, id] = path.split('/'), api1 = new URLSearchParams(params);
  if (kind === 'c') { if (!groupOf(id)) return missing(); api1.set('cat', id); } if (kind === 'g') { if (!meta.groups.some(g => g.id === id)) return missing(); api1.set('group', id); }
  const r = await api('search', searchParams(api1)), f = r.facets, q = params.get('q') || '', sel = k => (params.get(k) || '').split('~').filter(Boolean);
  const title = kind === 'c' ? catName(id) : kind === 'g' ? tr(meta.groups.find(g => g.id === id).name) : q ? tr('Results for "{q}"', { q }) : tr('All items');
  titled(title);
  const box = (key, name, values, label = x => x, open = false, find = false, single = false) => {
    const on = sel(key), list = [...on.filter(v => !values.some(([x]) => x === v)).map(v => [v, 0]), ...values]; if (list.length < (single ? 1 : 2) && !on.length) return '';
    return `<details data-f="${esc(key)}" ${openGroups.get(key) ?? (open || on.length) ? 'open' : ''}><summary>${name}</summary>${find && list.length > 9 ? `<input class="find" type="search" aria-label="${tr('Find {name}', { name: name.toLowerCase() })}" placeholder="${tr('Find {name}', { name: name.toLowerCase() })}">` : ''}<div class="opts">${list.map(([v, n]) => `<label class="opt"><input type="checkbox" data-k="${esc(key)}" value="${esc(v)}" ${on.includes(v) ? 'checked' : ''}><span dir="auto">${esc(label(v))}</span><i>${count(n)}</i></label>`).join('')}</div></details>`;
  };
  const inStock = params.get('stock') !== '0'; // on unless the visitor turns it off
  const flag = (k, name, n) => n || params.get(k) || k === 'stock' ? `<label class="opt"><input type="checkbox" data-flag="${k}" ${(k === 'stock' ? inStock : params.get(k) === '1') ? 'checked' : ''}><span>${name}</span><i>${count(n)}</i></label>` : '';
  const lo = params.get('min'), hi = params.get('max'), top = Math.max(1, ...(f.price?.bins || [])), small = new Set(meta.features), specs = f.specs.filter(s => !small.has(s.key)).map((s, i) => box('s.' + s.key, tr(s.name), s.values, x => value(s.key, x), i < 6, false, true)).filter(Boolean);
  // Everything an item has or does not have (Wi-Fi, Bluetooth, touch screen...) is in one box. Ticking two shows the items that have both.
  const yes = f.specs.filter(s => small.has(s.key)).flatMap(s => { const on = sel('s.' + s.key); return [...on.filter(v => !s.values.some(([x]) => x === v)).map(v => [s.key, v, 0, true]), ...s.values.map(([v, n]) => [s.key, v, n, on.includes(v)])]; }).sort((a, b) => b[2] - a[2]);
  const features = yes.length ? `<details data-f="features" ${openGroups.get('features') ?? true ? 'open' : ''}><summary>${tr('Features')}</summary>${yes.length > 9 ? `<input class="find" type="search" aria-label="${tr('Find a feature')}" placeholder="${tr('Find a feature')}">` : ''}<div class="opts">${yes.map(([k, v, n, on]) => `<label class="opt"><input type="checkbox" data-k="s.${esc(k)}" value="${esc(v)}" ${on ? 'checked' : ''}><span dir="auto">${esc(value(k, v))}</span><i>${count(n)}</i></label>`).join('')}</div></details>` : '';
  const chips = [];
  for (const [k, v] of params) { if (['q', 'sort', 'page'].includes(k)) continue; if (k === 'stock') { if (!inStock) chips.push([k, '', tr('Out of stock shown too')]); } else if (['multi', 'sale', 'deal'].includes(k)) chips.push([k, '', { multi: tr('Sold by 2+ shops'), sale: tr('On sale'), deal: tr('Best offers') }[k]]); else if (k === 'min') chips.push([k, '', tr('From {price}', { price: `${v} ${tr('JOD')}` })]); else if (k === 'max') chips.push([k, '', tr('Up to {price}', { price: `${v} ${tr('JOD')}` })]); else for (const x of sel(k)) chips.push([k, x, k === 'shop' ? shopName(x) : k === 'cat' ? catName(x) : k.startsWith('s.') ? value(k.slice(2), x) : x]); }
  const g = kind === 'c' && groupOf(id), more = `${f.hidden === 1 ? tr('1 more item is out of stock, or the shop does not say.') : tr('{n} more items are out of stock, or the shop does not say.', { n: count(f.hidden) })} <a href="${esc(at(path, params, { stock: 0, page: null }))}">${f.hidden === 1 ? tr('Show it too') : tr('Show them too')}</a>`;
  return `<div class="wrap results"><aside id="filters" aria-label="${tr('Filters')}"><div class="fclose">${tr('Filters')} <button class="btn go" data-close type="button">${tr('Show {n}', { n: count(r.total) })}</button></div>
      <div style="padding-bottom:10px">${flag('stock', tr('In stock'), f.stock)}${flag('deal', tr('Best offers'), f.deal)}${flag('multi', tr('Sold by 2 or more shops'), f.multi)}${flag('sale', tr('On sale'), f.sale)}</div>
      ${f.price || lo || hi ? `<details data-f="price" ${openGroups.get('price') ?? true ? 'open' : ''}><summary>${tr('Price')}</summary>${f.price?.bins.length ? `<div class="bins" aria-hidden="true">${f.price.bins.map(n => `<i class="${n ? 'on' : ''}" style="height:${Math.max(4, Math.sqrt(n / top) * 100)}%"></i>`).join('')}</div>` : ''}
        <form class="pricef" id="pricef"><label>${tr('From')}<input name="min" inputmode="decimal" value="${esc(lo)}" placeholder="${f.price?.min ?? 0}"></label><label>${tr('To')}<input name="max" inputmode="decimal" value="${esc(hi)}" placeholder="${f.price?.max ?? ''}"></label><button class="btn">${tr('Apply')}</button></form></details>` : ''}
      ${kind === 'c' ? '' : box('cat', tr('Category'), f.cat, catName, true, true)}${specs.slice(0, 2).join('')}${features}${specs.slice(2, 6).join('')}${box('brand', tr('Brand'), f.brand, x => x, true, true)}${specs.slice(6).join('')}${box('shop', tr('Shop'), f.shop, shopName, false, true)}</aside>
    <section><div class="crumbs"><a href="/">${tr('Home')}</a>${g ? `<a href="/g/${g.id}">${tr(g.name)}</a>` : ''}</div>
      <div class="head"><div><h1 dir="auto">${esc(title)}</h1><p>${plural(r.total, 'item')}${q && kind !== 'search' ? ` ${tr('matching "{q}"', { q: esc(q) })}` : ''}</p></div>
      <div class="tools"><button class="btn" id="openf" type="button">${tr('Filters')}${chips.length ? ` (${chips.length})` : ''}</button><label class="sr" for="sort">${tr('Sort by')}</label><select id="sort">${Object.entries(SORTS).map(([k, n]) => `<option value="${k}" ${(params.get('sort') || 'best') === k ? 'selected' : ''}>${tr(n)}</option>`).join('')}</select></div></div>
      ${r.corrected ? `<p class="note">${tr('No exact match, so this shows results for {words}.', { words: `<strong>${esc(r.corrected)}</strong>` })}</p>` : ''}
      <div class="chips">${chips.map(([k, v, n]) => `<button data-rm="${esc(k)}" data-v="${esc(v)}" aria-label="${tr('Remove filter {name}', { name: esc(n) })}"><bdi>${esc(n)}</bdi></button>`).join('')}${chips.length > 1 ? `<button class="clear" data-clear>${tr('Clear all')}</button>` : ''}</div>
      ${r.items.length && r.page === r.pages && f.hidden ? `<p class="note">${more}</p>` : ''}
      ${r.items.length ? `<div class="grid">${r.items.map((p, i) => (i && i % 12 === 0 ? adSlot(i % 24 ? '' : 'box') : '') + card(p)).join('')}</div>` : `<div class="empty"><h2>${f.hidden ? tr('Nothing in stock right now') : tr('Nothing matches')}</h2><p>${f.hidden ? more : chips.length ? tr('Remove a filter or two to see more items.') : tr('Try fewer words, a brand name, or the model number.')}</p>${chips.length ? `<button class="btn go" data-clear>${tr('Clear all filters')}</button>` : `<a class="btn go" href="/">${tr('Browse categories')}</a>`}</div>`}
      ${r.pages > 1 ? `<div class="pager">${r.page > 1 ? `<a class="btn" href="${at(path, params, { page: r.page > 2 ? r.page - 1 : null })}">${tr('Previous')}</a>` : ''}<span>${tr('Page {a} of {b}', { a: count(r.page), b: count(r.pages) })}</span>${r.page < r.pages ? `<a class="btn" href="${at(path, params, { page: r.page + 1 })}">${tr('Next')}</a>` : ''}</div>` : ''}</section>${r.items.length > 8 && innerWidth >= 1370 ? `<div class="rail">${adSlot('tall')}</div>` : ''}</div>`;
}
const at = (path, params, change) => { const p = new URLSearchParams(params); for (const [k, v] of Object.entries(change)) v == null || v === '' ? p.delete(k) : p.set(k, v); const s = p.toString(); return path + (s ? '?' + s : ''); };

async function product(id) {
  const p = await api('product', id); titled(p.title);
  const live = p.offers.filter(o => o.p && o.s !== false), best = live[0] || p.offers.find(o => o.p) || p.offers[0], most = Math.max(...p.offers.map(o => o.p || 0)), g = groupOf(p.cat), small = new Set(meta.features), specs = Object.entries(p.specs).filter(([k]) => !small.has(k)), has = Object.entries(p.specs).filter(([k]) => small.has(k)).map(([k, v]) => value(k, v)), dear = Math.max(...live.map(o => o.p), 0);
  return `<div class="wrap"><div class="prod"><div class="pics">${pic(p, false)}<div class="two">${toggles(p)}</div>${partName(p.cat, p.specs) ? `<a class="btn rig-link" href="${at('/rig', '', { [p.cat]: partName(p.cat, p.specs) })}">${tr('Check it with Rig AI')}</a>` : ''}</div>
    <div class="more">${specs.length || has.length ? `<h2>${tr('Key specs')}</h2><dl class="specs">${specs.map(([k, v]) => `<div><dt>${esc(tr(meta.specs[k] || k))}</dt><dd><bdi>${esc(value(k, v))}</bdi></dd></div>`).join('')}</dl>${has.length ? `<h2 class="hasname">${tr('Features')}</h2><ul class="has">${has.map(v => `<li><bdi>${esc(v)}</bdi></li>`).join('')}</ul>` : ''}` : ''}
      ${adSlot('box')}</div>
    <div class="info"><div class="crumbs"><a href="/">${tr('Home')}</a><a href="/g/${g.id}">${tr(g.name)}</a><a href="/c/${p.cat}">${catName(p.cat)}</a></div><h1 dir="auto">${esc(p.title)}</h1>
      ${p.brand ? `<p class="meta" style="margin-top:8px">${tr('Brand')}: <a href="${at('/c/' + p.cat, '', { brand: p.brand })}">${esc(p.brand)}</a></p>` : ''}
      <div class="best"><div>${best.p ? `${price(best.p)}<p>${live.length ? tr('Best price at {shop}', { shop: `<b>${esc(shopName(best.h))}</b>` }) : tr('Last price, out of stock at {shop}', { shop: `<b>${esc(shopName(best.h))}</b>` })}${live.length > 1 && dear > best.p ? `. ${tr('{price} less than the highest.', { price: cash(Math.round((dear - best.p) * 100) / 100) })}` : ''}</p>` : `<b>${tr('Price on request')}</b><p>${tr('Ask {shop} for a price.', { shop: esc(shopName(best.h)) })}</p>`}</div><a class="btn go" href="${link(best.u)}" target="_blank" rel="noopener noreferrer">${tr('Go to {shop}', { shop: esc(shopName(best.h)) })}</a></div>
      <h2>${p.offers.length > 1 ? tr('Compare {shops}', { shops: plural(p.offers.length, 'shop') }) : tr('Found at 1 shop')}</h2>
      <table class="offers"><thead><tr><th>${tr('Shop')}</th><th>${tr('Price')}</th><th>${tr('Stock')}</th><th><span class="sr">${tr('Link')}</span></th></tr></thead><tbody>${p.offers.map(o => `<tr class="${o.s === false ? 'no' : ''}"><td><strong>${esc(shopName(o.h))}</strong>${o.t ? `<span class="same" dir="auto">${esc(o.t)}</span>` : ''}<span class="meta">${tr('Checked {when}', { when: ago(o.at) })}</span></td>
        <td class="num">${o.p ? `${cash(o.p)}${o.w ? ` <s class="was">${jod(o.w)}</s>` : ''}${p.offers.length > 1 ? `<div class="lane" aria-hidden="true"><i style="width:${Math.max(4, o.p / most * 100)}%"></i></div>` : ''}` : tr('On request')}</td>
        <td>${o.s === true ? `<span class="in-stock">${tr('In stock')}</span>` : o.s === false ? `<span class="out">${tr('Out of stock')}</span>` : `<span class="meta">${tr('Not stated')}</span>`}</td><td><a class="btn" href="${link(o.u)}" target="_blank" rel="noopener noreferrer" aria-label="${tr('View at {shop}', { shop: esc(shopName(o.h)) })}">${tr('View')}</a></td></tr>`).join('')}</tbody></table>
      ${p.offers.length > 1 ? `<p class="meta" style="margin-top:10px">${tr('Items are matched by name, model number and specs. Check that the version is the one you need.')}</p>` : ''}
      ${p.desc ? `<h2 class="desc-h">${tr('Description')}</h2><p class="desc" dir="auto">${esc(p.desc)}</p>` : ''}</div></div>
    ${adSlot()}${adSlot('native')}<section class="sec" id="alike" data-id="${esc(id)}" style="padding-inline:0" hidden></section></div>`;
}

const CART_MAX = LIST_MAX; let cartItems = [];
const linesOf = (items, qty) => items.map(p => ({ id: p.id, image: p.image, title: p.title, category: catName(p.cat), brand: p.brand || '', shop: shopName(p.shop), qty: qty(p.id), price: p.price ?? null, stock: p.stock, url: p.url }));
const cartLines = () => linesOf(cartItems, id => inCart(id)?.n || 1);
const what = l => `<div class="what"><a href="/p/${l.id}" dir="auto"><strong>${esc(l.title)}</strong></a><span class="meta">${tr('{price} at {shop}', { price: l.price == null ? tr('Price on request') : cash(l.price), shop: `<a href="${link(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.shop)}</a>` })}${l.stock === 1 ? '' : ' &middot; ' + stockText(l.stock)}</span></div>`;
const sum = l => `<div class="sum">${counts(l) ? price(lineTotal(l)) : `<span class="meta">${tr('Not in total')}</span>`}</div>`;
function totals(lines, note = '') {
  const off = lines.filter(l => !counts(l)).length, shops = new Set(lines.filter(counts).map(l => l.shop)).size;
  return `<h2>${tr('Total')}</h2>${price(cartTotal(lines), 'price big-sum')}${note}<p class="meta">${shops ? `${tr('From {shops}.', { shops: plural(shops, 'shop') })} ` : ''}${tr('Delivery is not included.')}${off ? ` ${off === 1 ? tr('1 item without a price or stock is not counted.') : tr('{n} items without a price or stock are not counted.', { n: off })}` : ''}</p>`;
}
async function cartPage() {
  titled(tr('Cart')); cartItems = cart.length ? await api('many', cart.map(c => c.id)) : [];
  return `<div class="wrap page" id="cart">${cartHtml()}</div>${await rigInCart()}${cartItems.length ? adSlot('short') : ''}`; // outside #cart, so changing a quantity does not reload the ad
}
function cartHtml() {
  cartItems = cartItems.filter(p => inCart(p.id));
  const lines = cartLines(), gone = cart.length - lines.length;
  const note = gone ? `<p class="meta">${gone === 1 ? tr('1 item in your cart is no longer sold by any shop.') : tr('{n} items in your cart are no longer sold by any shop.', { n: gone })} <button class="plain" data-prune type="button">${gone === 1 ? tr('Remove it') : tr('Remove them')}</button></p>` : '';
  if (!lines.length) return `<h1>${tr('Shopping cart')}</h1>${note}<div class="empty"><h2>${tr('Your cart is empty')}</h2><p>${tr('Press Add to cart on any item. You can then download your list as an Excel or text file.')}</p><a class="btn go" href="/">${tr('Find something')}</a></div>`;
  return `<h1>${tr('Shopping cart')}</h1><p>${tr('Each item uses its best price today. Kept in this browser.')}</p>${note}<div class="cart"><ul>${lines.map(l => `<li>${pic(l)}${what(l)}
      <div class="qty" role="group" aria-label="${tr('Quantity')}"><button type="button" data-less="${l.id}" aria-label="${tr('One less')}" ${l.qty < 2 ? 'disabled' : ''}>&minus;</button><span>${l.qty}</span><button type="button" data-more="${l.id}" aria-label="${tr('One more')}" ${l.qty > 98 ? 'disabled' : ''}>+</button></div>
      ${sum(l)}<button class="plain" type="button" data-cart="${l.id}" data-drop aria-label="${tr('Remove {item}', { item: esc(l.title) })}">${tr('Remove')}</button></li>`).join('')}</ul>
    <aside aria-label="${tr('Cart total')}">${totals(lines)}
      <button class="btn" type="button" data-share>${tr('Share with a QR code')}</button><button class="btn go" type="button" data-file="xlsx">${tr('Download Excel (.xlsx)')}</button><button class="btn" type="button" data-file="txt">${tr('Download text (.txt)')}</button><button class="plain" type="button" data-empty>${tr('Empty cart')}</button></aside></div>`;
}
function setCart(next) { cart = next; store.set('cart', cart); sync(); const el = $('#cart'); if (el) { el.innerHTML = cartHtml(); rigFollowsCart(); } }

// ---------------------------------------------------------------- sharing a cart with a QR code, and the page it opens
const sharedList = () => readList(location.hash);
/** The dev's own list carries a note. It is known by a number made from its link, so any change to the list drops the note. */
const GOAL_LIST = 950052345;
const goalNote = top => `<div class="goal${top ? ' top' : ''}"><p>${tr('This is the goal for the next 4 years')}</p><div class="left" role="timer">${['Years', 'Months', 'Weeks', 'Days', 'Hours', 'Min', 'Sec'].map(w => `<span><b></b> ${tr(w)}</span>`).join('<i aria-hidden="true">:</i>')}</div></div>`;
function goalClock() {
  const left = timeLeft(Date.now());
  for (const el of document.querySelectorAll('.goal .left')) el.querySelectorAll('b').forEach((b, i) => { b.textContent = i > 3 ? String(left[i]).padStart(2, '0') : left[i]; });
}
async function listPage() {
  const shared = sharedList();
  titled(tr('Shared list')); const items = shared.length ? await api('many', shared.map(c => c.id)) : [], gone = shared.length - items.length;
  const note = gone ? `<p class="meta">${gone === 1 ? tr('1 item in this list is no longer sold by any shop.') : tr('{n} items in this list are no longer sold by any shop.', { n: gone })}</p>` : '';
  if (!items.length) return `<div class="wrap page"><h1>${tr('Shared list')}</h1>${note}<div class="empty"><h2>${tr('There is nothing in this list')}</h2>${gone ? '' : `<p>${tr('The link may be incomplete. Ask for it again, or scan the QR code once more.')}</p>`}<a class="btn go" href="/">${tr('Find something')}</a></div></div>`;
  const lines = linesOf(items, id => shared.find(c => c.id === id).n), goal = bucket(shareLink('', shared), 2 ** 32) === GOAL_LIST;
  return `<div class="wrap page"><h1>${tr('Shared list')}</h1><p>${tr('Someone shared this list with you. Each item uses its best price today.')}</p>${note}${goal ? goalNote(true) : ''}<div class="cart"><ul>${lines.map(l => `<li>${pic(l)}${what(l)}
      <span class="times"><span class="sr">${tr('Quantity')}</span> <bdi dir="ltr">&times;${l.qty}</bdi></span>${sum(l)}<button class="btn" type="button" data-cart="${l.id}" data-n="${l.qty}" aria-pressed="${!!inCart(l.id)}">${inCart(l.id) ? tr('In cart') : tr('Add to cart')}</button></li>`).join('')}</ul>
    <aside aria-label="${tr('Cart total')}">${totals(lines, goal ? goalNote() : '')}<button class="btn go" type="button" data-take="${items.map(i => i.id).join(' ')}">${tr('Add all to my cart')}</button><p class="meta" id="took" role="status" hidden></p></aside></div></div>`;
}
function take(ids) {
  const r = addList(cart, sharedList().filter(c => ids.includes(c.id))); setCart(r.cart); if (!r.left) return go('/cart');
  const p = $('#took'); p.hidden = false; p.textContent = tr('Your cart is full. It holds {n} items, and {left} of these did not fit.', { n: CART_MAX, left: r.left }); say(p.textContent);
}
/** The code as a picture: whole pixels, with the white border that scanners need. */
function drawCode(text) {
  const grid = qr(text), n = grid.length + 8, dot = Math.max(4, Math.ceil(900 / n)), c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = c.height = n * dot; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.width); x.fillStyle = '#000';
  grid.forEach((row, j) => row.forEach((on, i) => { if (on) x.fillRect((i + 4) * dot, (j + 4) * dot, dot, dot); }));
  c.setAttribute('role', 'img'); c.setAttribute('aria-label', tr('QR code of your cart')); return c;
}
let shareUrl = '', sharePic = null;
function openShare() {
  const d = $('#share'), lines = cartLines(); shareUrl = shareLink(location.origin, lines.map(l => ({ id: l.id, n: l.qty }))); sharePic = null;
  const code = drawCode(shareUrl);
  d.innerHTML = `<h2 id="share-title" tabindex="-1" autofocus>${tr('Share your cart')}</h2><div class="code"></div><p>${tr('Scan this with a phone camera to open your list on Rig Hub. It shows your cart as it is now, so make a new code if you change it.')}</p>
    <div class="two"><button class="btn go" type="button" data-send hidden>${tr('Send')}</button><button class="btn" type="button" data-savecode>${tr('Save picture')}</button><button class="btn" type="button" data-copy>${tr('Copy link')}</button></div><p class="meta" id="shared-note" role="status"></p><button class="plain" type="button" data-close-love>${tr('Close')}</button>`;
  $('.code', d).append(code); d.showModal();
  code.toBlob(b => { if (!b) return; sharePic = new File([b], 'rig-hub-cart.png', { type: 'image/png' }); $('[data-send]', d).hidden = !navigator.canShare?.({ files: [sharePic] }); });
}
async function shareBy(how) {
  const note = t => { $('#shared-note').textContent = t; };
  if (how === 'copy') { try { await navigator.clipboard.writeText(shareUrl); note(tr('Link copied.')); } catch { note(shareUrl); } } // no clipboard on plain http: show the link so it can be copied by hand
  else if (!sharePic) return;
  else if (how === 'send') { try { await navigator.share({ files: [sharePic], title: 'Rig Hub', text: shareUrl }); } catch { /* closed without sending */ } }
  else { saveFile(sharePic, sharePic.name); note(tr('Picture saved.')); }
}
function saveFile(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); }
function download(kind) {
  const lines = cartLines(), xlsx = kind === 'xlsx';
  saveFile(new Blob([(xlsx ? toXlsx : toText)(lines, new Date(), tr, lang() === 'ar')], { type: xlsx ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 'text/plain;charset=utf-8' }), fileName(kind)); say(tr('Your list was downloaded.'));
}
async function comparePage() {
  titled(tr('Compare')); const items = compare.length ? await api('many', compare) : [];
  if (!items.length) return `<div class="wrap page"><h1>${tr('Compare')}</h1><p>${tr('Put up to four items side by side.')}</p><div class="empty"><h2>${tr('Nothing to compare yet')}</h2><p>${tr('Press Compare on two or more items.')}</p><a class="btn go" href="/">${tr('Find something')}</a></div></div>`;
  const keys = Object.keys(meta.specs).filter(k => items.some(i => i.specs[k])), low = Math.min(...items.map(i => i.price ?? Infinity));
  const row = (name, f) => { const v = items.map(f); return `<tr class="${new Set(v).size > 1 ? 'diff' : ''}"><th scope="row">${name}</th>${v.map(x => `<td>${x}</td>`).join('')}</tr>`; };
  return `<div class="wrap page"><h1>${tr('Compare')}</h1><p>${tr('Shaded rows are where these items differ.')}</p><div class="scroll"><table class="cmp"><tbody><tr><th scope="row"><span class="sr">${tr('Item')}</span></th>${items.map(i => `<td>${pic(i)}<a href="/p/${i.id}" dir="auto"><strong>${esc(i.title)}</strong></a><br><button class="btn" style="margin-top:10px" data-cmp="${i.id}" aria-pressed="true">${tr('Remove')}</button></td>`).join('')}</tr>
    ${row(tr('Best price'), i => i.price ? `<strong class="${i.price === low ? 'low' : ''}">${cash(i.price)}</strong>` : tr('On request'))}${row(tr('Cheapest at'), i => `<a href="${link(i.url)}" target="_blank" rel="noopener noreferrer">${esc(shopName(i.shop))}</a>`)}${row(tr('Shops'), i => i.shops)}${row(tr('Stock'), i => i.stock === 1 ? tr('In stock') : i.stock === 0 ? tr('Out of stock') : tr('Not stated'))}${row(tr('Brand'), i => esc(i.brand || tr('Not stated')))}${keys.map(k => row(esc(tr(meta.specs[k])), i => i.specs[k] ? `<bdi>${esc(i.specs[k] === meta.specs[k] ? tr('Yes') : value(k, i.specs[k]))}</bdi>` : tr('Not stated'))).join('')}</tbody></table></div></div>`;
}
function privacyPage() {
  titled(tr('Privacy'));
  return `<div class="wrap page text"><h1>${tr('Privacy')}</h1><p>${tr('Rig Hub has no accounts and does not ask for your name, email or phone number.')}</p>
    <h2>${tr('Kept in your browser')}</h2><p>${tr('Your cart, your compare list, your language and which messages you have seen or made small are saved only on your own device. Clearing your browser data removes them.')}</p>
    <h2>${tr('Sharing your cart')}</h2><p>${tr('Your cart leaves your device only if you share it. The QR code and the link hold the items and quantities themselves, so anyone who has either one can see that list. Rig Hub does not keep a copy.')}</p>
    <h2>${tr('Searches')}</h2><p>${tr('Searching happens inside your browser. What you type is not sent to Rig Hub.')}</p>
    <h2>${tr('Other companies')}</h2><p>${tr('The company that hosts this site sees basic visit details, such as your IP address, to deliver pages and stop abuse. Product pictures load from the shops\' own websites and fonts load from Google, so they also see your IP address.')}</p>
    ${ADS.on ? `<h2>${tr('Ads')}</h2><p>${tr('Ads help keep Rig Hub free. They are labelled "Ad" and come from an ad company that can see your IP address and browser type and may use cookies or similar technology to choose and count ads. Ads have no effect on prices or on the order of results.')}</p>` : `<h2>${tr('Ads')}</h2><p>${tr('Rig Hub does not show ads right now. This page will say so before that changes.')}</p>`}
    <div class="warn"><h2>${tr('Links to shops')}</h2><p>${tr('When you open a shop\'s website, that shop\'s own privacy rules apply. Rig Hub has no control over shop websites and cannot help with anything that happens there, such as orders, payments, delivery, returns or your personal data. On a shop\'s website, you are under that shop\'s rules.')}</p></div></div>`;
}
function termsPage() {
  titled(tr('Terms'));
  return `<div class="wrap page text"><h1>${tr('Terms')}</h1><p>${tr('© 2026 Rig Hub. All rights reserved.')}</p>
    <h2>${tr('How prices are collected')}</h2><p>${tr('Once a day, a program reads the public product pages of shops in Jordan. It does not log in, it follows each shop\'s robots.txt rules, it reads a few pages at a time, and it stops when a shop refuses. Rig Hub does not read shops whose terms of use forbid automated collection. A shop that does not want to be listed can ask to be removed.')}</p>
    <h2>${tr('What belongs to Rig Hub')}</h2><p>${tr('The Rig Hub name, logo, design, text and code. Please do not copy, republish or sell them, or make a copy of this website, without written permission.')}</p>
    <h2>${tr('Collecting data')}</h2><p>${tr('Please do not use bots or scripts to copy Rig Hub\'s product matching or price comparisons in bulk. Search engines are welcome to list these pages.')}</p>
    <h2>${tr('What belongs to others')}</h2><p>${tr('Product names, pictures, descriptions and trademarks belong to the shops and brands. Rig Hub shows them to help you find and compare items, and links to the shop that sells each one.')}</p>
    <h2>${tr('Prices')}</h2><p>${tr('Prices and stock come from the shops\' websites and may be wrong or out of date. Check the shop\'s page before you buy. Rig Hub does not sell anything and is not part of any purchase.')}</p>
    <h2>${tr('What you may do')}</h2><p>${tr('Use Rig Hub for your own shopping, share links to it, and download your own cart list.')}</p></div>`;
}
/** Every message from the dev, the oldest at the top. Only the newest starts open. A click on a title opens or closes a message, and the browser remembers that. */
function updatesPage() {
  titled(tr('Updates')); const chosen = store.get('messages');
  return brown(`<div class="wrap page text ups"><h1>${tr('Updates')}</h1><p>${tr('Click the title of a message to make it small or to open it again.')}</p>
    ${UPDATES.map((u, i, all) => `<details class="up" data-up="${u.id}" ${chosen[u.id] ?? i === all.length - 1 ? 'open' : ''}><summary><h2>${u[lang()].title}</h2></summary>
      <div class="note-in"><time datetime="${u.date}">${u.date.split('-').reverse().join('/')}</time>${message(u)}<a class="btn go" href="${INSTAGRAM}" target="_blank" rel="noopener noreferrer">${tr('Reply on Instagram')}</a></div></details>`).join('')}</div>`);
}
const missing = () => { titled(tr('Not found')); return `<div class="wrap page" data-lost><div class="empty"><h2>${tr('This page is not here')}</h2><p>${tr('The item may have been removed by the shop. Search for it again to see what is available now.')}</p><a class="btn go" href="/">${tr('Go to the home page')}</a></div></div>`; };

// ---------------------------------------------------------------- Rig AI: which parts fit together, and the frames to expect (the sums are in rig.js)
const RIG_CATS = ['motherboard', 'ram', 'ssd', 'hdd', 'psu', 'case', 'cooling'];
let rig = { cpu: '', gpu: '', ...SETUP }, rigPrices = null, rigCart = [];
async function loadRig(params) {
  const [cpu, gpu, items] = await Promise.all([api('priced', 'cpu'), api('priced', 'gpu'), cart.length ? api('many', cart.map(c => c.id)) : []]);
  rigPrices = { cpu: cheapest('cpu', cpu), gpu: cheapest('gpu', gpu) }; rigCart = items;
  for (const part of ['cpu', 'gpu']) { // the cheapest offers get their name and link
    const offers = Object.values(rigPrices[part]).flatMap(o => o.second ? [o, o.second] : [o]), cards = await engine.cards(offers.map(o => o.n)); offers.forEach((o, i) => { o.card = cards[i]; o.id = cards[i].id; });
  }
  const pick = (part, all) => { const v = part === 'gpu' ? cardName(params.get(part)) : params.get(part); return Object.hasOwn(all, v || '') ? v : rigFromCart(part); };
  rig = { cpu: pick('cpu', CPUS), gpu: pick('gpu', GPUS), ...Object.fromEntries(Object.entries(RIG_CHOICES).map(([k, all]) => [k, all.includes(params.get(k)) ? params.get(k) : rig[k]])) }; // the settings stay as chosen during a visit
}
const rigFromCart = part => rigCart.filter(p => p.cat === part && inCart(p.id)).map(p => partName(part, p.specs)).find(Boolean) || '';
async function rigPage(params) {
  titled('Rig AI'); await loadRig(params);
  return `<div class="wrap page rig" id="rig">${rigHtml()}</div>`; // outside the ads, so another choice does not reload them
}
/** The same check under the cart, once there is a processor or a graphics card in it. */
async function rigInCart() {
  if (!cartItems.some(p => partName(p.cat, p.specs))) return '';
  try { await loadRig(new URLSearchParams()); } catch { return ''; } // the cart must open even when Rig AI cannot
  return `<section class="wrap page rig" id="rig" data-in-cart>${rigHtml(true)}</section>`;
}
/** The cart changed on the cart page: check what is in it now. */
function rigFollowsCart() {
  const el = $('#rig[data-in-cart]'); if (!el) return;
  rig = { ...rig, cpu: rigFromCart('cpu'), gpu: rigFromCart('gpu') }; el.hidden = !rig.cpu && !rig.gpu; el.innerHTML = rigHtml(true);
}
/** Put a suggested part in the cart in place of the one that is there. */
function swapPart(part, id) {
  const old = rigCart.filter(p => p.cat === part && partName(part, p.specs) === rig[part]).map(p => p.id);
  setCart([...cart.filter(c => !old.includes(c.id) && c.id !== id), { id, n: 1 }]); say(tr('Swapped in your cart.')); render({ keep: true });
}
/** What the visitor pays for a part: the one in the cart, else the cheapest one in the data. */
function rigPart(part) {
  const name = rig[part], mine = rigCart.find(p => p.cat === part && inCart(p.id) && partName(part, p.specs) === name && p.price && p.stock !== 0), offer = rigPrices[part][name];
  return mine ? { name, price: mine.price, card: mine, stock: mine.stock, mine: true, offer } : offer ? { name, price: offer.price, card: offer.card, used: offer.used, stock: offer.stock, offer } : { name, price: null };
}
function rigSelect(part, label) {
  const option = n => { const o = rigPrices[part][n], gen = intelGen(n); return `<option value="${n}" ${rig[part] === n ? 'selected' : ''}>${n}${gen ? ` (${tr('Gen {n}', { n: gen })})` : ''}${o ? ` - ${cash(o.price)}${o.used ? ` (${tr('used')})` : ''}${o.stock === 0 ? ` (${tr('sold out')})` : ''}` : ` - ${tr('not in our shops')}`}</option>`; };
  return `<label>${label}<select data-rig="${part}"><option value="">${tr('Choose one')}</option>${LISTS[part].map(([title, names]) => `<optgroup label="${title}">${names.map(option).join('')}</optgroup>`).join('')}</select></label>`;
}
const RIG_CHOICES = { screen: Object.keys(SCREENS), quality: QUALITY, upscale: Object.keys(UPSCALE) };
/** A choice as the visitor reads it. */
const rigWord = v => ({ Low: tr('Low'), Medium: tr('Medium'), High: tr('High'), Ultra: tr('Ultra'), Off: tr('Off'), Quality: tr('Quality mode'), Balanced: tr('Balanced mode'), Performance: tr('Performance mode') })[v] || `<bdi dir="ltr">${v}</bdi>`;
const rigChoice = (key, label) => `<label>${label}<select data-rig="${key}">${RIG_CHOICES[key].map(v => `<option value="${v}" ${rig[key] === v ? 'selected' : ''}>${rigWord(v).replace(/<[^>]+>/g, '')}</option>`).join('')}</select></label>`;
const percent = n => `<bdi dir="ltr">${n > 0 ? '+' : ''}${n}%</bdi>`;
/** One way to change the rig. `extra` is what the other parts cost. */
function rigOption(o, title, why, total) {
  const gain = Math.round((o.gain - 1) * 100), next = total == null || o.change == null ? null : total + o.change, now = check(rig.cpu, rig.gpu, rig).games;
  return `<article><h3>${title}</h3><p class="swap"><bdi>${rig[o.part]}</bdi> <span aria-hidden="true">${lang() === 'ar' ? '&larr;' : '&rarr;'}</span><span class="sr">${tr('to')}</span> <a href="/p/${o.id}"><bdi>${o.name}</bdi></a></p><p>${why}</p>
    <dl><div><dt>${tr('Frames')}</dt><dd>${Math.abs(gain) < 7 ? tr('About the same') : tr('About {percent}', { percent: percent(gain) })}</dd></div>
      ${o.result.games.slice(0, 3).map((g, i) => `<div><dt><bdi>${g.name}</bdi></dt><dd><bdi dir="ltr">~${now[i].fps} &rarr; ~${g.fps} FPS</bdi></dd></div>`).join('')}
      <div><dt>${tr('Estimated total')}</dt><dd>${next == null ? tr('{price} for this part', { price: cash(o.price) }) : `${cash(next)} <span class="meta">(<bdi dir="ltr">${o.change > 0 ? '+' : ''}${jod(Math.round(o.change * 100) / 100)}</bdi>)</span>`}</dd></div></dl>
    ${o.newBoard ? `<p class="out">${tr('This processor needs a new {socket} motherboard, and maybe new memory. They are not in the total.', { socket: CPUS[o.name].socket })}</p>` : ''}
    ${o.lessMemory ? `<p class="out">${tr('It has less video memory: {a}GB instead of {b}GB.', { a: GPUS[o.name].vram, b: GPUS[rig.gpu].vram })}</p>` : ''}
    <p class="meta">${o.result.limit ? tr('There is still a bottleneck after this, but a smaller one.') : tr('This is about the least bottleneck you can get.')}</p>
    <div class="two"><button class="btn go" type="button" data-try="${o.part}" data-name="${o.name}">${tr('Try this rig')}</button>${rigFromCart(o.part) === rig[o.part] ? `<button class="btn" type="button" data-swap="${o.part}" data-id="${o.id}">${tr('Swap it in my cart')}</button>` : `<button class="btn" type="button" data-cart="${o.id}" aria-pressed="${!!inCart(o.id)}">${inCart(o.id) ? tr('In cart') : tr('Add to cart')}</button>`}</div></article>`;
}
/** Does the rest of the cart fit the chosen processor and power needs? */
function rigFits(cpu, watts) {
  const inside = cat => rigCart.filter(p => p.cat === cat && inCart(p.id)), out = [], bad = t => out.push(`<li class="out">${t}</li>`), good = t => out.push(`<li class="in-stock">${t}</li>`);
  for (const b of inside('motherboard')) if (b.specs.socket) b.specs.socket === cpu.socket ? good(tr('The motherboard in your cart fits this processor ({socket}).', { socket: cpu.socket })) : bad(tr('The motherboard in your cart is {board}, but this processor needs {socket}.', { board: esc(b.specs.socket), socket: cpu.socket }));
  const kinds = [...new Set(inside('motherboard').map(b => b.specs.memory).filter(Boolean))], needs = kinds.length === 1 ? kinds : cpu.ram;
  for (const m of inside('ram')) if (m.specs.memory) needs.includes(m.specs.memory) ? good(tr('The memory in your cart is the right type ({type}).', { type: esc(m.specs.memory) })) : bad(tr('The memory in your cart is {type}, but this rig needs {needs}.', { type: esc(m.specs.memory), needs: esc(needs.join(' / ')) }));
  for (const p of inside('psu')) { const w = parseInt(p.specs.watts); if (w) w >= watts ? good(tr('The {w}W power supply in your cart is enough.', { w })) : bad(tr('The {w}W power supply in your cart is too small. Take {need}W or more.', { w, need: watts })); }
  return out.length ? `<ul class="fits">${out.join('')}</ul>` : '';
}
function rigHtml(inside = !!$('#rig[data-in-cart]')) {
  const head = `<${inside ? 'h2 class="rig-title"' : 'h1'}>Rig AI</${inside ? 'h2' : 'h1'}><p>${tr('Choose your parts and the settings you play on. Rig AI estimates your frames, finds the bottleneck, and tells you which power supply to get.')}</p>
    <div class="ask">${rigSelect('cpu', tr('Processor'))}${rigSelect('gpu', tr('Graphics card'))}</div><div class="ask play">${rigChoice('screen', tr('Screen'))}${rigChoice('quality', tr('Graphics settings'))}${rigChoice('upscale', tr('DLSS or FSR'))}</div>`;
  if (!rig.cpu || !rig.gpu) return `${head}<div class="empty"><h2>${tr('Pick both parts to start')}</h2><p>${tr('Parts in your cart are chosen for you. The price beside each part is the cheapest one in our shops. If every shop is sold out, you see the last price with "sold out".')}</p></div>`;
  const r = check(rig.cpu, rig.gpu, rig), cpu = rigPart('cpu'), gpu = rigPart('gpu'), watts = powerFor(rig.cpu, rig.gpu), screen = rigWord(rig.screen);
  const rest = rigCart.filter(p => RIG_CATS.includes(p.cat) && inCart(p.id) && p.price && p.stock !== 0), extra = rest.reduce((s, p) => s + p.price * inCart(p.id).n, 0);
  const total = cpu.price == null || gpu.price == null ? null : cpu.price + gpu.price + extra, { up, down } = swaps(rig.cpu, rig.gpu, rig, rigPrices, { cpu: cpu.price, gpu: gpu.price });
  const verdict = r.limit === 'cpu' ? [tr('Bottleneck: the processor'), tr('At {screen}, about {n}% of what the graphics card can do goes unused, because the processor cannot keep up.', { screen, n: r.unused })]
    : r.limit === 'gpu' ? [tr('Bottleneck: the graphics card'), tr('At {screen}, about {n}% of what the processor can do goes unused in games, because the graphics card is at its limit.', { screen, n: r.unused })]
    : [tr('These two fit well together'), tr('This is about the least bottleneck you can get at {screen}. Every PC has a small one, and it changes from game to game.', { screen })];
  const offerAt = (o, text) => `<br><a class="meta" href="/p/${o.card.id}">${tr(text, { price: cash(o.price), shop: esc(shopName(o.card.shop)) })}</a>`;
  const cheap = ({ offer: o, mine, price, card }) => !o ? '' : `${o.stock === 0 ? (mine ? '' : `<br><span class="out">${tr('Sold out. This was the cheapest price, at {shop}.', { shop: esc(shopName(o.card.shop)) })}</span>`) : mine ? (o.card.id !== card.id && o.price < price ? offerAt(o, 'Cheapest: {price} at {shop}') : '') : `${offerAt(o, 'Cheapest: {price} at {shop}')}${o.stock === 2 ? ` <span class="meta">(${tr('Stock not stated')})</span>` : ''}`}${o.second ? offerAt(o.second, 'Cheapest used: {price} at {shop}') : ''}`;
  const line = p => `<li><span>${p.card ? `<a href="/p/${p.card.id}"><bdi>${p.name}</bdi></a>` : `<bdi>${p.name}</bdi>`}${p.used ? ` <span class="meta">(${tr('used')})</span>` : ''}${cheap(p)}</span><strong>${p.price == null ? tr('not in our shops') : cash(p.price)}</strong></li>`;
  const upWhy = r.limit === 'cpu' ? tr('A faster processor lets your graphics card show more of what it can do.') : tr('A faster graphics card uses more of what your processor can do.');
  const downWhy = r.limit === 'cpu' ? tr('A cheaper graphics card gives you about the same frames with this processor, so you can save the difference.') : tr('A cheaper processor gives you about the same frames with this graphics card, so you can save the difference.');
  return `${head}<div class="cart"><div>
      <section class="verdict${r.limit ? ' held-back' : ''}" role="status"><h2>${verdict[0]}</h2><p>${verdict[1]}</p></section>
      <h2>${tr('Estimated frames per second')}</h2><p class="note settings"><strong>${tr('Settings used:')}</strong> ${tr('Every FPS number here is for {screen}, graphics settings: {quality}, DLSS or FSR: {upscale}, and no frame generation. Change the choices above to match how you play.', { screen, quality: rigWord(rig.quality), upscale: rigWord(rig.upscale) })}${rig.quality === 'Low' ? ` ${tr('In Fortnite, Low means Performance Mode.')}` : ''}</p>
      <table class="fps"><thead><tr><th>${tr('Game')}</th><th>${tr('Estimated FPS')}<br>(${rigWord(rig.quality)})</th><th>${tr('Lost to the bottleneck')}</th></tr></thead><tbody>${r.games.map(g => `<tr><th scope="row"><bdi>${g.name}</bdi>${rig.upscale !== 'Off' && !g.scaled ? `<br><span class="meta">${tr('Counted without DLSS or FSR')}</span>` : ''}</th><td><strong><bdi dir="ltr">~${g.fps}</bdi></strong> <span class="meta"><bdi dir="ltr">${g.from} - ${g.to}</bdi></span></td><td>${g.lost ? (g.by === 'cpu' ? tr('About {n} FPS, held back by the processor', { n: g.lost }) : tr('About {n} FPS, held back by the graphics card', { n: g.lost })) : `<span class="meta">${tr('Very little')}</span>`}</td></tr>`).join('')}</tbody></table>
      ${r.limit ? `<h2>${tr('What you can do')}</h2>${up || down ? `<div class="ways">${up ? rigOption(up, tr('Upgrade'), upWhy, total) : ''}${down ? rigOption(down, tr('Downgrade and save'), downWhy, total) : ''}</div>` : `<p>${tr('No part in stock right now would clearly improve this rig. It works fine as it is.')}</p>`}` : ''}
      <p class="note">${tr('These are estimates, not promises. Rig AI works them out from the makers\' public specs with its own formula, not from tests of your exact PC. Game updates, settings, memory and cooling can change the real numbers a lot.')}</p></div>
    <aside aria-label="${tr('Your rig')}"><h2>${tr('Your rig')}</h2><ul class="lines">${line(cpu)}${line(gpu)}${rest.length ? `<li><span>${tr('Other parts in your cart')}</span><strong>${cash(Math.round(extra * 100) / 100)}</strong></li>` : ''}</ul>
      ${total == null ? '' : `<div>${tr('Estimated total')}<br>${price(Math.round(total * 100) / 100, 'price big-sum')}</div>`}${rest.length ? '' : `<p class="meta">${tr('Add a motherboard, memory and other parts to your cart to count them too.')}</p>`}
      <h2>${tr('Power supply')}</h2><p><strong class="price"><bdi dir="ltr">${watts.buy}W</bdi></strong> ${tr('or more')}</p><p class="meta">${tr('This rig can draw about {w}W at full load. The rest is room for short peaks. Choose one with an 80 Plus Bronze rating or better.', { w: watts.load })}</p>
      ${rigFits(r.cpu, watts.buy)}<a class="btn go" href="/c/psu?s.watts=${PSU_SIZES.filter(w => w >= watts.buy).slice(0, 2).map(w => w + 'W').join('~')}&sort=low">${tr('See {w}W power supplies', { w: watts.buy })}</a></aside></div>`;
}
/** Another choice: only this part of the page changes, and the address keeps the rig so it can be shared. */
function setRig(change, focus) {
  rig = { ...rig, ...change }; if (location.pathname === '/rig') history.replaceState(history.state, '', at('/rig', '', { cpu: rig.cpu, gpu: rig.gpu, ...Object.fromEntries(Object.keys(SETUP).map(k => [k, rig[k] === SETUP[k] ? null : rig[k]])) }));
  $('#rig').innerHTML = rigHtml(); $(focus)?.focus(); say($('.verdict h2')?.textContent || '');
}

// ---------------------------------------------------------------- navigation
async function render({ keep = false } = {}) {
  const me = ++seq, path = location.pathname.replace(/\/+$/, '') || '/', params = new URLSearchParams(location.search), filters = $('#filters'), fs = filters?.scrollTop, opened = filters?.classList.contains('open'), inner = new Map($$('#filters details').map(d => [d.dataset.f, $('.opts', d)?.scrollTop]));
  const focus = document.activeElement?.dataset?.k ? [document.activeElement.dataset.k, document.activeElement.value] : null;
  $('#q').value = params.get('q') || ''; closeMenus(); main.setAttribute('aria-busy', 'true');
  let html;
  try {
    html = path === '/' ? await home() : /^\/(c|g)\/[\w-]+$/.test(path) || path === '/search' ? await results(path, params) : /^\/p\/\w+$/.test(path) ? await product(path.slice(3)) : path === '/cart' || path === '/saved' ? await cartPage() : path === '/list' ? await listPage() : path === '/compare' ? await comparePage() : path === '/rig' ? await rigPage(params) : path === '/updates' ? updatesPage() : path === '/privacy' ? privacyPage() : path === '/terms' ? termsPage() : missing();
  } catch (e) { html = e.status === 404 ? missing() : `<div class="wrap page" data-lost><div class="empty"><h2>${tr('Could not load this page')}</h2><p>${tr('The prices did not load. Check your internet connection, then try again.')}</p><button class="btn go" data-retry>${tr('Try again')}</button></div></div>`; }
  if (me !== seq) return;
  if (!html.includes(' data-lost>')) html = `${path === '/' ? '' : `<div class="wrap">${adSlot()}</div>`}${html}<div class="wrap">${adSlot('box')}${path.startsWith('/p/') ? '' : adSlot('native')}</div>`; // a banner above and below every page. The home page has its first one under the welcome, error pages have no ads
  main.innerHTML = html; main.removeAttribute('aria-busy'); goalClock();
  if (keep) { const f = $('#filters'); if (f) { if (opened) f.classList.add('open'); f.scrollTop = fs; for (const d of $$('details', f)) { const o = $('.opts', d); if (o) o.scrollTop = inner.get(d.dataset.f) || 0; } if (focus) $$('#filters input[data-k]').find(i => i.dataset.k === focus[0] && i.value === focus[1])?.focus({ preventScroll: true }); } say($('.head p')?.textContent || ''); }
  else { scrollTo(0, history.state?.y || 0); if (!first) main.focus({ preventScroll: true }); document.body.style.overflow = ''; }
  first = false; fillAlike();
}
let first = true;
function go(url, opt = {}) { history.replaceState({ ...history.state, y: scrollY }, ''); history.pushState({}, '', url); return render(opt); }
const filter = change => go(at(location.pathname, new URLSearchParams(location.search), { page: null, ...change }), { keep: true });
addEventListener('popstate', () => { $('#share').close(); render(); });

document.addEventListener('click', e => {
  if (e.target.closest('a.skip')) { e.preventDefault(); return main.focus(); } // the address stays, because a shared list is kept in its # part
  const a = e.target.closest('a[href^="/"]');
  if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.button && !a.target) { e.preventDefault(); return go(a.getAttribute('href')); }
  const b = e.target.closest('button'); if (!b) { if (!e.target.closest('#menu, #search')) closeMenus(); return; }
  const d = b.dataset;
  if (d.cart) {
    if (!inCart(d.cart) && cart.length >= CART_MAX) { b.textContent = tr('Cart is full'); return say(tr('The cart holds {n} items. Remove one first.', { n: CART_MAX })); }
    const had = inCart(d.cart); setCart(had ? cart.filter(c => c.id !== d.cart) : [...cart, { id: d.cart, n: Number(d.n) || 1 }]); say(had ? tr('Removed from cart.') : tr('Added to cart.'));
  }
  else if (d.less || d.more) { const id = d.less || d.more, step = d.less ? -1 : 1; setCart(cart.map(c => c.id === id ? { ...c, n: Math.min(99, Math.max(1, c.n + step)) } : c)); const again = $(`[data-${d.less ? 'less' : 'more'}="${id}"]`); (again?.disabled ? $('button:not(:disabled)', again.parentElement) : again)?.focus(); say(`${tr('Quantity')} ${inCart(id).n}`); }
  else if (d.swap) swapPart(d.swap, d.id);
  else if (d.try) { setRig({ [d.try]: d.name }, '#rig .ask select'); $('#rig').scrollIntoView({ block: 'start' }); }
  else if (d.file) download(d.file);
  else if ('share' in d) openShare();
  else if ('send' in d) shareBy('send');
  else if ('savecode' in d) shareBy('save');
  else if ('copy' in d) shareBy('copy');
  else if (d.take) take(d.take.split(' '));
  else if ('prune' in d) setCart(cart.filter(c => cartItems.some(p => p.id === c.id)));
  else if ('empty' in d) { if (confirm(tr('Remove everything from your cart?'))) setCart([]); }
  else if (d.cmp) { if (!compare.includes(d.cmp) && compare.length >= 4) return say(tr('You can compare four items at a time. Remove one first.')), tray(tr('Four at a time. Remove one first.')); compare = compare.includes(d.cmp) ? compare.filter(x => x !== d.cmp) : [...compare, d.cmp]; store.set('compare', compare); sync(); if (location.pathname === '/compare') render(); }
  else if (d.lang) switchTo(d.lang, b.closest('dialog'));
  else if (b.id === 'browse') { const open = $('#menu').hidden; closeMenus(); $('#menu').hidden = !open; b.setAttribute('aria-expanded', open); }
  else if (b.id === 'openf') { $('#filters').classList.add('open'); document.body.style.overflow = 'hidden'; $('[data-close]').focus(); }
  else if ('close' in d) { $('#filters').classList.remove('open'); document.body.style.overflow = ''; $('#openf').focus(); }
  else if ('retry' in d) boot();
  else if ('clear' in d) { const q = new URLSearchParams(location.search), keep = new URLSearchParams(); for (const k of ['q', 'sort']) if (q.get(k)) keep.set(k, q.get(k)); go(at(location.pathname, keep, {}), { keep: true }); }
  else if (d.rm) { const left = (new URLSearchParams(location.search).get(d.rm) || '').split('~').filter(x => d.v && x !== d.v); filter({ [d.rm]: left.join('~') }); }
});
document.addEventListener('change', e => {
  const i = e.target;
  if (i.dataset.rig) setRig({ [i.dataset.rig]: i.value }, `[data-rig="${i.dataset.rig}"]`);
  else if (i.dataset.k) filter({ [i.dataset.k]: $$('#filters input[data-k]').filter(x => x.dataset.k === i.dataset.k && x.checked).map(x => x.value).join('~') });
  else if (i.dataset.flag) filter({ [i.dataset.flag]: i.dataset.flag === 'stock' ? (i.checked ? null : '0') : i.checked ? '1' : null });
  else if (i.id === 'sort') filter({ sort: i.value === 'best' ? null : i.value });
});
document.addEventListener('input', e => { if (e.target.matches('.find')) { const v = e.target.value.toLowerCase(); for (const o of $$('.opt', e.target.parentElement)) o.hidden = !o.textContent.toLowerCase().includes(v); } });
document.addEventListener('toggle', e => { const { f, up } = e.target.dataset || {}, open = e.target.open; if (f) openGroups.set(f, open);
  if (up) { // keep only what differs from the start (newest open, others closed), so a message closes by itself once a newer one is out
    const chosen = { ...store.get('messages') }; delete chosen[up]; if (open !== !e.target.nextElementSibling) chosen[up] = open; store.set('messages', chosen);
  }
}, true);
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'pricef') { const n = k => { const v = parseFloat(e.target.elements[k].value.replace(/,/g, '')); return v >= 0 ? v : null; }; let [lo, hi] = [n('min'), n('max')]; if (lo != null && hi != null && lo > hi) [lo, hi] = [hi, lo]; filter({ min: lo, max: hi }); }
  if (e.target.id === 'search') { const q = $('#q').value.trim(); clearTimeout(timer); suggestSeq++; $('#q').blur(); go(q ? '/search?q=' + encodeURIComponent(q) : '/search'); }
});

// ---------------------------------------------------------------- search suggestions
const box = $('#suggest'), input = $('#q'); let timer, suggestSeq = 0, active = -1;
const closeMenus = () => { box.hidden = true; active = -1; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); $('#menu').hidden = true; $('#browse').setAttribute('aria-expanded', 'false'); };
input.addEventListener('input', () => {
  clearTimeout(timer); const q = input.value.trim(), me = ++suggestSeq; if (q.length < 2) return closeMenus();
  timer = setTimeout(async () => {
    let r; try { r = await api('suggest', q.slice(0, 80)); } catch { return; } if (me !== suggestSeq) return;
    const rows = [...r.cats.map(c => `<a role="option" href="/c/${c.id}?q=${encodeURIComponent(q)}"><span class="t">${tr('"{q}" in {category}', { q: esc(q), category: `<strong>${tr(c.name)}</strong>` })}</span><span class="n">${count(c.n)}</span></a>`),
      ...r.items.map(p => `<a role="option" href="/p/${p.id}">${p.image ? `<img src="${link(p.image)}" alt="" referrerpolicy="no-referrer">` : PH}<span class="t" dir="auto">${esc(p.title)}</span><strong>${p.stock === 0 ? `<span class="out">${tr('Out of stock')}</span>` : p.price ? cash(p.price) : ''}</strong></a>`)];
    closeMenus(); if (!rows.length || document.activeElement !== input) return; box.innerHTML = rows.join(''); $$('a', box).forEach((a, i) => { a.id = 'sg' + i; a.tabIndex = -1; }); box.hidden = false; input.setAttribute('aria-expanded', 'true');
  }, 140);
});
input.addEventListener('keydown', e => {
  const rows = $$('a', box); if (e.key === 'Escape') return closeMenus(); if (box.hidden || !rows.length) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); active = (active + (e.key === 'ArrowDown' ? 1 : active < 0 ? 0 : -1) + rows.length) % rows.length; rows.forEach((r, i) => r.setAttribute('aria-selected', i === active)); input.setAttribute('aria-activedescendant', 'sg' + active); }
  else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); go(rows[active].getAttribute('href')); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeMenus(); if ($('#filters.open')) $('[data-close]').click(); } });

// ---------------------------------------------------------------- cart badge and compare tray
function sync() {
  $('#ncart').textContent = cart.reduce((n, c) => n + c.n, 0) || '';
  for (const b of $$('[data-cart]:not([data-drop])')) { const on = !!inCart(b.dataset.cart); b.setAttribute('aria-pressed', on); b.textContent = on ? tr('In cart') : tr('Add to cart'); }
  for (const b of $$('main [data-cmp]')) b.setAttribute('aria-pressed', compare.includes(b.dataset.cmp));
  tray();
}
let traySeq = 0;
async function tray(note) {
  const el = $('#tray'), show = compare.length && location.pathname !== '/compare', me = ++traySeq; document.body.classList.toggle('hastray', !!show); if (!show) { el.hidden = true; return; }
  const items = await api('many', compare).catch(() => []); if (me !== traySeq) return;
  el.innerHTML = `<div class="wrap"><ul>${items.map(i => `<li><button data-cmp="${i.id}" aria-label="${tr('Remove {item} from compare', { item: esc(i.title) })}"><span dir="auto">${esc(i.title)}</span> &times;</button></li>`).join('')}</ul>${note ? `<span>${note}</span>` : ''}<a class="btn go" href="/compare">${tr('Compare {n}', { n: items.length })}</a></div>`; el.hidden = !items.length;
}

// ---------------------------------------------------------------- countdown to the next price refresh (12 AM in Jordan, which is UTC+3 all year)
const HOUR = 36e5, DAY = 24 * HOUR, midnight = t => Math.floor((t + 3 * HOUR) / DAY) * DAY - 3 * HOUR; // the last 12 AM in Jordan
let checked = 0;
function clock() {
  const now = Date.now(), last = midnight(now), left = Math.ceil((last + DAY - now) / 1000), two = n => String(n).padStart(2, '0');
  $('#left').textContent = `${two(Math.floor(left / 3600))}:${two(Math.floor(left / 60) % 60)}:${two(left % 60)}`;
  // Tonight's prices are collected from 10 PM, so anything older than that is from an earlier night.
  const waiting = meta.built < last - 2 * HOUR, late = waiting && now - last > HOUR;
  $('#refresh').classList.toggle('late', waiting);
  $('#state').textContent = fresh ? '' : late ? tr('The last refresh is late. These prices are from {date}.', { date: new Date(meta.built).toLocaleDateString(lang() === 'ar' ? 'ar-JO-u-nu-latn' : 'en-GB', { timeZone: 'Asia/Amman', day: 'numeric', month: 'long' }) }) : waiting ? tr('New prices are on their way.') : tr('Prices updated {when}.', { when: ago(meta.built) });
  if (waiting && !fresh && !document.hidden && now - checked > (late ? 10 : 1) * 6e4) { checked = now; look(); }
}
let fresh = false;
/** Are new prices out? Never swap the page under someone who is reading: offer a button instead. */
async function look() {
  const m = (await newest().catch(() => null))?.meta;
  if (m && m.version !== meta.version) { fresh = true; $('#show').hidden = false; say(tr('New prices are ready.')); clock(); }
}
$('#show').addEventListener('click', () => location.reload());

// ---------------------------------------------------------------- language
/** The words in index.html. data-t marks text, data-t-label and data-t-placeholder mark attributes. The English is kept aside to switch back. */
function words() {
  const root = document.documentElement; root.lang = lang(); root.dir = lang() === 'ar' ? 'rtl' : 'ltr';
  for (const el of $$('[data-t]')) el.textContent = tr(el.dataset.t ||= el.textContent);
  for (const el of $$('[data-t-label]')) el.setAttribute('aria-label', tr(el.dataset.tLabel ||= el.getAttribute('aria-label')));
  for (const el of $$('[data-t-placeholder]')) el.placeholder = tr(el.dataset.tPlaceholder ||= el.placeholder);
  $('#lang').innerHTML = langButton(''); if (meta) $('#menu').innerHTML = cats();
  hideBubble();
  try { heart(localStorage.getItem('adHeart')); } catch { /* storage is off */ }
  root.classList.remove('wait-ar');
}
/** Change the whole site to English or Arabic and remember it. The page, its filters and the scroll position stay. */
async function switchTo(to, dialog) {
  await setLang(to); words(); if (dialog) fillNews(); $('[data-lang]', dialog || $('#lang')).focus();
  if (meta) { clock(); await render({ keep: true }); sync(); }
}
words();

let ticking;
async function boot() {
  try { meta = await engine.open(); } catch {
    main.innerHTML = `<div class="wrap page"><div class="empty"><h2>${tr('Could not load the prices')}</h2><p>${tr('Check your internet connection, then try again.')}</p><button class="btn go" data-retry>${tr('Try again')}</button></div></div>`; return;
  }
  $('#menu').innerHTML = cats(); $('#refresh').hidden = false; clock(); ticking ??= setInterval(() => { clock(); goalClock(); }, 1000);
  history.scrollRestoration = 'manual'; await render(); sync(); news();
  (window.requestIdleCallback || setTimeout)(() => engine.table().catch(() => {})); // so the first search is instant
}
const push = history.pushState.bind(history); history.pushState = (...a) => { push(...a); queueMicrotask(() => tray()); };
boot();
