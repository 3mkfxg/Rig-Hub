import { ADS } from './ads.js';
import { Engine } from './engine.js';
import { cartTotal, counts, fileName, lineTotal, toText, toXlsx } from './cart.js';
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const link = u => /^https?:\/\//i.test(u || '') ? esc(u) : '#';
const jod = n => n == null ? '' : Number(n).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const count = n => Number(n || 0).toLocaleString('en-US'), plural = (n, w) => `${count(n)} ${w}${n === 1 ? '' : 's'}`;
const ago = t => { const m = Math.max(0, (Date.now() - t) / 6e4); return m < 2 ? 'just now' : m < 60 ? `${Math.round(m)} minutes ago` : m < 2880 ? plural(Math.round(m / 60), 'hour') + ' ago' : plural(Math.round(m / 1440), 'day') + ' ago'; };
const main = $('#main'), store = { get: k => { try { return JSON.parse(localStorage.getItem('righub.' + k)) || []; } catch { return []; } }, set: (k, v) => { try { localStorage.setItem('righub.' + k, JSON.stringify(v)); } catch { /* private mode */ } } };
let meta, cart = store.get('cart').filter(c => c && c.id && c.n > 0), compare = store.get('compare'), seq = 0;
// The old saved list moves into the cart once.
function inCart(id) { return cart.find(c => c.id === id); }
if (store.get('saved').length) { for (const id of store.get('saved')) if (!inCart(id)) cart.push({ id, n: 1 }); cart = cart.slice(0, 60); store.set('cart', cart); store.set('saved', []); }
// Prices live in small files next to the site. A missing file comes back as the home page, so check that it really is data.
// Online, the nightly refresh publishes them on GitHub. If that cannot be reached, the copy stored with the site is used.
const LOCAL = /^(localhost|127\.|10\.|192\.168\.|172\.)/.test(location.hostname), NIGHTLY = 'https://3mkfxg.github.io/Rig-Hub/data/';
let base = LOCAL ? '/data/' : NIGHTLY;
const engine = new Engine(async name => {
  if (name !== 'meta.json' || base === '/data/') return readData(name);
  try { return await readData(name); } catch (e) { if (meta) throw e; base = '/data/'; return readData(name); }
});
async function readData(name) {
  const good = r => r.ok && /json/.test(r.headers.get('content-type') || '');
  let r = await fetch(base + name, name === 'meta.json' ? { cache: 'no-cache' } : {});
  if (!good(r)) r = await fetch(base + name, { cache: 'reload' }); // do not trust a wrong copy the browser may have kept
  if (!good(r)) throw Object.assign(new Error('Missing data file'), { status: 410 });
  return r.json();
}
const api = (name, ...args) => engine.call(name, ...args);
const list = v => v ? v.split('~').filter(Boolean).slice(0, 60) : [], amount = v => { const n = parseFloat(v); return Number.isFinite(n) && n >= 0 ? n : undefined; };
function searchParams(p) {
  const specs = {}; for (const [k, v] of p) if (k.startsWith('s.') && Object.hasOwn(meta.specs, k.slice(2))) specs[k.slice(2)] = list(v);
  return { q: (p.get('q') || '').slice(0, 120), cat: list(p.get('cat')), group: p.get('group') || undefined, brand: list(p.get('brand')), shop: list(p.get('shop')), min: amount(p.get('min')), max: amount(p.get('max')), stock: p.get('stock') === '1', multi: p.get('multi') === '1', sale: p.get('sale') === '1', sort: p.get('sort') || 'best', page: Math.max(1, Math.min(5000, parseInt(p.get('page')) || 1)), specs };
}
const say = t => { $('#live').textContent = t; };
const catName = id => meta.groups.flatMap(g => g.cats).find(c => c.id === id)?.name || id, groupOf = id => meta.groups.find(g => g.cats.some(c => c.id === id));
const shopName = h => meta.shops[h] || h;

// ---------------------------------------------------------------- pieces
const PH = '<span class="ph"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><rect x="11" y="11" width="26" height="26" rx="3"/><path d="M18 11V5M24 11V5M30 11V5M18 43v-6M24 43v-6M30 43v-6M11 18H5M11 24H5M11 30H5M43 18h-6M43 24h-6M43 30h-6"/></svg></span>';
const pic = (p, lazy = true) => `<div class="pic">${p.image && link(p.image) !== '#' ? `<img src="${link(p.image)}" alt="" referrerpolicy="no-referrer"${lazy ? ' loading="lazy"' : ''} decoding="async">` : PH}</div>`;
document.addEventListener('error', e => { if (e.target.tagName === 'IMG') { const d = document.createElement('div'); d.innerHTML = PH; e.target.replaceWith(d.firstChild); } }, true);
const stockText = s => s === 1 ? '' : s === 0 ? '<span class="out">Out of stock</span>' : 'Stock not stated';
const price = (p, cls = 'price') => p == null ? '<span class="meta">Price on request</span>' : `<span class="${cls}">${jod(p)} <small>JOD</small></span>`;
const toggles = p => `<button class="btn" data-cmp="${p.id}" aria-pressed="${compare.includes(p.id)}">Compare</button><button class="btn" data-cart="${p.id}" aria-pressed="${!!inCart(p.id)}">${inCart(p.id) ? 'In cart' : 'Add to cart'}</button>`;
function card(p) {
  const was = p.before || p.was, gap = p.shops > 1 && p.max > p.price && p.stock !== 0 ? p.max - p.price : 0;
  return `<article class="card">${pic(p)}<div class="in"><h3 dir="auto"><a href="/p/${p.id}">${esc(p.title)}</a></h3>
    <div class="cost">${price(p.price)} ${was > p.price ? `<s>${jod(was)}</s>` : ''}</div>
    <p class="meta">${p.shops > 1 ? `${plural(p.shops, 'shop')}${gap >= 1 ? `, <b>save up to ${jod(Math.round(gap))} JOD</b>` : ''}` : esc(shopName(p.shop))}${p.stock === 1 ? '' : `<br>${stockText(p.stock)}`}</p>
    <div class="acts">${toggles(p)}</div></div></article>`;
}
const cats = () => `<div class="wrap cats">${meta.groups.filter(g => g.cats.length).map(g => `<section><h3><a href="/g/${g.id}">${g.name}</a></h3><ul>${g.cats.map(c => `<li><a href="/c/${c.id}">${c.name}<span>${count(c.n)}</span></a></li>`).join('')}</ul></section>`).join('')}</div>`;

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
const SAY = `<div class="rot"><h1>We help you find what you need, not what you want.</h1><div class="two"><p class="big">There is no tech without a cup of coffee.</p>${CUP}</div></div>`;
const PAUSE = '<button class="hold" type="button" aria-pressed="false" aria-label="Pause the changing text" title="Pause"><svg viewBox="0 0 16 16" aria-hidden="true"><path class="i-pause" d="M4 3h3v10H4zM9 3h3v10H9z"/><path class="i-play" d="M5 3l8 5-8 5z"/></svg></button>';
addEventListener('click', e => {
  const b = e.target.closest?.('.hold'); if (!b) return;
  const on = b.closest('.hero').classList.toggle('held'); b.setAttribute('aria-pressed', on); b.title = on ? 'Play' : 'Pause';
});

// ---------------------------------------------------------------- ads
/** One labelled banner in a limited frame: it may open the advertiser's page after a click, but may not move the visitor away from Rig Hub.
 * The ad script needs browser storage (allow-same-origin). The space is reserved, so nothing jumps. */
function adSlot(kind) {
  const test = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), size = ADS[kind || (innerWidth < 520 ? 'narrow' : innerWidth < 1130 ? 'medium' : 'wide')]; if (!test && !(ADS.on && size.page)) return '';
  const inside = ADS.on && !test ? `<iframe title="Advertisement" src="${size.page}" width="${size.w}" height="${size.h}" loading="lazy" scrolling="no" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"></iframe>` : `<div class="adtest" style="width:${size.w}px;height:${size.h}px">Ad space ${size.w} x ${size.h}. Only you see this.</div>`;
  return `<aside class="ad" aria-label="Advertisement"><span>Ad</span>${inside}</aside>`;
}
/** When an ad blocker stops a banner, its space shows a short thank-you note instead (once a page); further blocked spaces close up.
 * Blocked means: the frame was hidden, its page could not load, or the ad script failed (ad-*.html sets adBlocked). */
/** Hearts are drawn, not emoji, so they are the same brown on every device. */
const brown = s => s.replaceAll('🤎', '<svg class="mini" viewBox="0 0 24 24" aria-hidden="true"><use href="#hp"/></svg>');
const AD_NOTE = brown(`<aside class="adnote" aria-label="A note from Rig Hub"><p><strong>Rig Hub is free for everyone.</strong> 3MK F X G made it and keeps it free. As a thank-you, please turn off your ad blocker for ${location.hostname}, so Rig Hub can stay free. 🤎</p></aside>`);
function adBlocked(f) {
  if (!f.offsetHeight) return true;
  try { const d = f.contentDocument; return !d || !d.querySelector('script[src^="https://"]') || !!f.contentWindow.adBlocked; } catch { return true; }
}
/** The heart beside the name: whole when ads show, broken when a blocker stops them. Remembered, so it shows at once on the next visit. */
function heart(state) {
  const h = $('#heart'); if (!h || !state) return;
  h.hidden = false; h.classList.toggle('broken', state === 'broken');
  h.title = state === 'broken' ? 'An ad blocker is on. Allow ads to mend the heart.' : 'Thank you for allowing ads!';
  h.setAttribute('aria-label', h.title);
  try { localStorage.setItem('adHeart', state); } catch {}
}
try { heart(localStorage.getItem('adHeart')); } catch {}
/** Clicking the heart opens a note in the middle of the screen: the request to allow ads, or one of these thank-yous at random. */
const THANKS = [
  'Thank you so much for helping! Every ad you see keeps Rig Hub free for everyone. You\'re awesome. 🤎',
  'You just made 3MK F X G\'s day. Thank you for keeping Rig Hub alive! 🤎',
  'Thanks a lot! People like you are the reason Rig Hub can stay free. 🤎',
  'Thank you! Your support means more than you know. Happy building! 🤎',
  'You\'re a legend. Thanks for allowing ads and helping Rig Hub grow! 🤎',
  'Big thanks from Rig Hub! May your prices be low and your frames be high. 🤎',
  'Thank you for being kind to a small, free website. It really helps a lot! 🤎',
  'Thanks for the support! Hope you find exactly what you\'re looking for today. 🤎',
];
let lastThanks = -1;
$('#heart').addEventListener('click', () => {
  const d = $('#love'), broken = $('#heart').classList.contains('broken');
  let i; do i = Math.floor(Math.random() * THANKS.length); while (i === lastThanks); if (!broken) lastThanks = i;
  $('#love-text').innerHTML = brown(broken
    ? `<strong>Rig Hub is free for everyone.</strong> 3MK F X G made it and keeps it free. As a thank-you, please turn off your ad blocker for ${location.hostname}, so Rig Hub can stay free. 🤎`
    : THANKS[i]);
  d.classList.toggle('broken', broken); d.showModal();
});
$('#love').addEventListener('click', e => { // Close, or a click on the dimmed backdrop outside the box
  const d = e.currentTarget, r = d.getBoundingClientRect();
  const outside = e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
  if (outside || e.target.matches('[data-close-love]')) d.close();
});
document.addEventListener('load', e => {
  const f = e.target; if (!f.matches?.('.ad iframe')) return;
  setTimeout(() => {
    const slot = f.closest('.ad'); if (!slot?.isConnected) return;
    if (!adBlocked(f)) return heart($('.adnote') ? 'broken' : 'whole');
    heart('broken');
    if ($('.adnote')) slot.remove(); else slot.outerHTML = AD_NOTE;
  }, 3000);
}, true);
async function fillAlike() {
  const el = $('#alike'); if (!el) return;
  const items = await api('alike', el.dataset.id).catch(() => []); if (!items.length || !el.isConnected) return;
  el.innerHTML = `<header><h2>Similar items</h2></header><div class="row">${items.map(card).join('')}</div>`; el.hidden = false;
}

// ---------------------------------------------------------------- pages
async function home() {
  document.title = 'Rig Hub';
  const h = await api('home'), sec = (title, note, items, more) => items.length ? `<section class="sec wrap"><header><div><h2>${title}</h2><p>${note}</p></div>${more || ''}</header><div class="row">${items.map(card).join('')}</div></section>` : '';
  return `<section class="hero"><div class="wrap"><div class="say">${SAY}
      <p>One search across ${meta.stats.shops} shops in Jordan. ${count(meta.stats.products)} tech and coffee items, with the prices side by side.</p>
      <div class="picks">${[['laptop', 'Laptops'], ['gpu', 'Graphics cards'], ['phone', 'Smartphones'], ['espresso', 'Espresso machines'], ['beans', 'Coffee beans']].filter(([c]) => groupOf(c)).map(([c, n]) => `<a href="/c/${c}">${n}</a>`).join('')}</div></div><div class="art">${ART}</div>${PAUSE}</div></section>
    ${sec('Same item, very different price', 'In stock at three or more shops. The gap is what you save by choosing the cheapest.', h.gaps, '<a href="/search?multi=1&stock=1&sort=gap">See all price gaps</a>')}
    ${sec('Coffee corner', 'Machines, grinders, beans and brewing gear.', h.coffee, '<a href="/g/coffee-machines">All coffee machines</a>')}
    <div class="wrap">${adSlot()}</div>
    ${sec('Prices that just dropped', 'Cheaper than the last time Rig Hub checked.', h.drops)}
    <section class="sec"><div class="wrap head"><h2>All categories</h2></div>${cats()}</section>`;
}

const SORTS = { best: 'Best match', low: 'Price: low to high', high: 'Price: high to low', shops: 'Most shops', gap: 'Biggest price gap', sale: 'Biggest discount', new: 'Newest' };
const openGroups = new Map();
async function results(path, params) {
  const [, kind, id] = path.split('/'), api1 = new URLSearchParams(params);
  if (kind === 'c') { if (!groupOf(id)) return missing(); api1.set('cat', id); } if (kind === 'g') { if (!meta.groups.some(g => g.id === id)) return missing(); api1.set('group', id); }
  const r = await api('search', searchParams(api1)), f = r.facets, q = params.get('q') || '', sel = k => (params.get(k) || '').split('~').filter(Boolean);
  const title = kind === 'c' ? catName(id) : kind === 'g' ? meta.groups.find(g => g.id === id).name : q ? `Results for "${q}"` : 'All items';
  document.title = `${title} - Rig Hub`;
  const box = (key, name, values, label = x => x, open = false, find = false) => {
    const on = sel(key), list = [...on.filter(v => !values.some(([x]) => x === v)).map(v => [v, 0]), ...values]; if (list.length < 2 && !on.length) return '';
    return `<details data-f="${esc(key)}" ${openGroups.get(key) ?? (open || on.length) ? 'open' : ''}><summary>${name}</summary>${find && list.length > 9 ? `<input class="find" type="search" aria-label="Find ${name.toLowerCase()}" placeholder="Find ${name.toLowerCase()}">` : ''}<div class="opts">${list.map(([v, n]) => `<label class="opt"><input type="checkbox" data-k="${esc(key)}" value="${esc(v)}" ${on.includes(v) ? 'checked' : ''}><span dir="auto">${esc(label(v))}</span><i>${count(n)}</i></label>`).join('')}</div></details>`;
  };
  const flag = (k, name, n) => n || params.get(k) ? `<label class="opt"><input type="checkbox" data-flag="${k}" ${params.get(k) === '1' ? 'checked' : ''}><span>${name}</span><i>${count(n)}</i></label>` : '';
  const lo = params.get('min'), hi = params.get('max'), top = Math.max(1, ...(f.price?.bins || [])), specs = f.specs.map((s, i) => box('s.' + s.key, s.name, s.values, x => x, i < 3));
  const chips = [];
  for (const [k, v] of params) { if (['q', 'sort', 'page'].includes(k)) continue; if (['stock', 'multi', 'sale'].includes(k)) chips.push([k, '', { stock: 'In stock', multi: 'Sold by 2+ shops', sale: 'On sale' }[k]]); else if (k === 'min') chips.push([k, '', `From ${v} JOD`]); else if (k === 'max') chips.push([k, '', `Up to ${v} JOD`]); else for (const x of sel(k)) chips.push([k, x, k === 'shop' ? shopName(x) : k === 'cat' ? catName(x) : x]); }
  const g = kind === 'c' && groupOf(id);
  return `<div class="wrap results"><aside id="filters" aria-label="Filters"><div class="fclose">Filters <button class="btn go" data-close type="button">Show ${count(r.total)}</button></div>
      <div style="padding-bottom:10px">${flag('stock', 'In stock', f.stock)}${flag('multi', 'Sold by 2 or more shops', f.multi)}${flag('sale', 'On sale', f.sale)}</div>
      ${f.price || lo || hi ? `<details data-f="price" ${openGroups.get('price') ?? true ? 'open' : ''}><summary>Price</summary>${f.price?.bins.length ? `<div class="bins" aria-hidden="true">${f.price.bins.map(n => `<i class="${n ? 'on' : ''}" style="height:${Math.max(4, Math.sqrt(n / top) * 100)}%"></i>`).join('')}</div>` : ''}
        <form class="pricef" id="pricef"><label>From<input name="min" inputmode="decimal" value="${esc(lo)}" placeholder="${f.price?.min ?? 0}"></label><label>To<input name="max" inputmode="decimal" value="${esc(hi)}" placeholder="${f.price?.max ?? ''}"></label><button class="btn">Apply</button></form></details>` : ''}
      ${kind === 'c' ? '' : box('cat', 'Category', f.cat, catName, true, true)}${specs.slice(0, 3).join('')}${box('brand', 'Brand', f.brand, x => x, true, true)}${specs.slice(3).join('')}${box('shop', 'Shop', f.shop, shopName, false, true)}</aside>
    <section><div class="crumbs"><a href="/">Home</a>${g ? `<a href="/g/${g.id}">${g.name}</a>` : ''}</div>
      <div class="head"><div><h1 dir="auto">${esc(title)}</h1><p>${plural(r.total, 'item')}${q && kind !== 'search' ? ` matching "${esc(q)}"` : ''}</p></div>
      <div class="tools"><button class="btn" id="openf" type="button">Filters${chips.length ? ` (${chips.length})` : ''}</button><label class="sr" for="sort">Sort by</label><select id="sort">${Object.entries(SORTS).map(([k, n]) => `<option value="${k}" ${(params.get('sort') || 'best') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div>
      ${r.corrected ? `<p class="note">No exact match, so this shows results for <strong>${esc(r.corrected)}</strong>.</p>` : ''}
      <div class="chips">${chips.map(([k, v, n]) => `<button data-rm="${esc(k)}" data-v="${esc(v)}" aria-label="Remove filter ${esc(n)}">${esc(n)}</button>`).join('')}${chips.length > 1 ? '<button class="clear" data-clear>Clear all</button>' : ''}</div>
      ${r.items.length ? `<div class="grid">${r.items.map((p, i) => (i === 12 ? adSlot() : i === 24 ? adSlot('box') : '') + card(p)).join('')}</div>` : `<div class="empty"><h2>Nothing matches</h2><p>${chips.length ? 'Remove a filter or two to see more items.' : 'Try fewer words, a brand name, or the model number.'}</p>${chips.length ? '<button class="btn go" data-clear>Clear all filters</button>' : '<a class="btn go" href="/">Browse categories</a>'}</div>`}
      ${r.pages > 1 ? `<div class="pager">${r.page > 1 ? `<a class="btn" href="${at(path, params, { page: r.page > 2 ? r.page - 1 : null })}">Previous</a>` : ''}<span>Page ${count(r.page)} of ${count(r.pages)}</span>${r.page < r.pages ? `<a class="btn" href="${at(path, params, { page: r.page + 1 })}">Next</a>` : ''}</div>` : ''}</section>${r.items.length > 8 && innerWidth >= 1370 ? `<div class="rail">${adSlot('tall')}</div>` : ''}</div>`;
}
const at = (path, params, change) => { const p = new URLSearchParams(params); for (const [k, v] of Object.entries(change)) v == null || v === '' ? p.delete(k) : p.set(k, v); const s = p.toString(); return path + (s ? '?' + s : ''); };

async function product(id) {
  const p = await api('product', id); document.title = `${p.title} - Rig Hub`;
  const live = p.offers.filter(o => o.p && o.s !== false), best = live[0] || p.offers.find(o => o.p) || p.offers[0], most = Math.max(...p.offers.map(o => o.p || 0)), g = groupOf(p.cat), specs = Object.entries(p.specs), dear = Math.max(...live.map(o => o.p), 0);
  return `<div class="wrap"><div class="prod"><div class="pics">${pic(p, false)}<div class="two">${toggles(p)}</div></div>
    <div class="more">${specs.length ? `<h2>Key specs</h2><dl class="specs">${specs.map(([k, v]) => `<div><dt>${esc(meta.specs[k] || k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
      ${p.desc ? `<h2>Description</h2><p class="desc" dir="auto">${esc(p.desc)}${p.desc.length > 395 ? '...' : ''}</p>` : ''}${adSlot('box')}</div>
    <div class="info"><div class="crumbs"><a href="/">Home</a><a href="/g/${g.id}">${g.name}</a><a href="/c/${p.cat}">${catName(p.cat)}</a></div><h1 dir="auto">${esc(p.title)}</h1>
      ${p.brand ? `<p class="meta" style="margin-top:8px">Brand: <a href="${at('/c/' + p.cat, '', { brand: p.brand })}">${esc(p.brand)}</a></p>` : ''}
      <div class="best"><div>${best.p ? `${price(best.p)}<p>${live.length ? 'Best price' : 'Last price, out of stock'} at <b>${esc(shopName(best.h))}</b>${live.length > 1 && dear > best.p ? `. ${jod(Math.round((dear - best.p) * 100) / 100)} JOD less than the highest.` : ''}</p>` : `<b>Price on request</b><p>Ask ${esc(shopName(best.h))} for a price.</p>`}</div><a class="btn go" href="${link(best.u)}" target="_blank" rel="noopener noreferrer">Go to ${esc(shopName(best.h))}</a></div>
      <h2>${p.offers.length > 1 ? `Compare ${plural(p.offers.length, 'shop')}` : 'Found at 1 shop'}</h2>
      <table class="offers"><thead><tr><th>Shop</th><th>Price</th><th>Stock</th><th><span class="sr">Link</span></th></tr></thead><tbody>${p.offers.map(o => `<tr class="${o.s === false ? 'no' : ''}"><td><strong>${esc(shopName(o.h))}</strong>${o.t ? `<span class="same" dir="auto">${esc(o.t)}</span>` : ''}<span class="meta">Checked ${ago(o.at)}</span></td>
        <td class="num">${o.p ? `${jod(o.p)} JOD${o.w ? ` <s class="was">${jod(o.w)}</s>` : ''}${p.offers.length > 1 ? `<div class="lane" aria-hidden="true"><i style="width:${Math.max(4, o.p / most * 100)}%"></i></div>` : ''}` : 'On request'}</td>
        <td>${o.s === true ? '<span class="in-stock">In stock</span>' : o.s === false ? '<span class="out">Out of stock</span>' : '<span class="meta">Not stated</span>'}</td><td><a class="btn" href="${link(o.u)}" target="_blank" rel="noopener noreferrer" aria-label="View at ${esc(shopName(o.h))}">View</a></td></tr>`).join('')}</tbody></table>
      ${p.offers.length > 1 ? '<p class="meta" style="margin-top:10px">Items are matched by name, model number and specs. Check that the version is the one you need.</p>' : ''}</div></div>
    ${adSlot()}<section class="sec" id="alike" data-id="${esc(id)}" style="padding-inline:0" hidden></section></div>`;
}

const CART_MAX = 60; let cartItems = [];
const cartLines = () => cartItems.map(p => ({ id: p.id, image: p.image, title: p.title, category: catName(p.cat), brand: p.brand || '', shop: shopName(p.shop), qty: inCart(p.id)?.n || 1, price: p.price ?? null, stock: p.stock, url: p.url }));
async function cartPage() {
  document.title = 'Cart - Rig Hub'; cartItems = cart.length ? await api('many', cart.map(c => c.id)) : [];
  return `<div class="wrap page" id="cart">${cartHtml()}</div>${cartItems.length ? adSlot('short') : ''}`; // outside #cart, so changing a quantity does not reload the ad
}
function cartHtml() {
  cartItems = cartItems.filter(p => inCart(p.id));
  const lines = cartLines(), gone = cart.length - lines.length, off = lines.filter(l => !counts(l)).length, shops = new Set(lines.filter(counts).map(l => l.shop)).size;
  const note = gone ? `<p class="meta">${plural(gone, 'item')} in your cart ${gone === 1 ? 'is' : 'are'} no longer sold by any shop. <button class="plain" data-prune type="button">Remove ${gone === 1 ? 'it' : 'them'}</button></p>` : '';
  if (!lines.length) return `<h1>Shopping cart</h1>${note}<div class="empty"><h2>Your cart is empty</h2><p>Press Add to cart on any item. You can then download your list as an Excel or text file.</p><a class="btn go" href="/">Find something</a></div>`;
  return `<h1>Shopping cart</h1><p>Each item uses its best price today. Kept in this browser.</p>${note}<div class="cart"><ul>${lines.map(l => `<li>${pic(l)}
      <div class="what"><a href="/p/${l.id}" dir="auto"><strong>${esc(l.title)}</strong></a><span class="meta">${l.price == null ? 'Price on request' : jod(l.price) + ' JOD'} at <a href="${link(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.shop)}</a>${l.stock === 1 ? '' : ' &middot; ' + stockText(l.stock)}</span></div>
      <div class="qty" role="group" aria-label="Quantity"><button type="button" data-less="${l.id}" aria-label="One less" ${l.qty < 2 ? 'disabled' : ''}>&minus;</button><span>${l.qty}</span><button type="button" data-more="${l.id}" aria-label="One more" ${l.qty > 98 ? 'disabled' : ''}>+</button></div>
      <div class="sum">${counts(l) ? price(lineTotal(l)) : '<span class="meta">Not in total</span>'}</div><button class="plain" type="button" data-cart="${l.id}" data-drop aria-label="Remove ${esc(l.title)}">Remove</button></li>`).join('')}</ul>
    <aside aria-label="Cart total"><h2>Total</h2>${price(cartTotal(lines), 'price big-sum')}<p class="meta">${shops ? `From ${plural(shops, 'shop')}. ` : ''}Delivery is not included.${off ? ` ${plural(off, 'item')} without a price or stock ${off === 1 ? 'is' : 'are'} not counted.` : ''}</p>
      <button class="btn go" type="button" data-file="xlsx">Download Excel (.xlsx)</button><button class="btn" type="button" data-file="txt">Download text (.txt)</button><button class="plain" type="button" data-empty>Empty cart</button></aside></div>`;
}
function setCart(next) { cart = next; store.set('cart', cart); sync(); const el = $('#cart'); if (el) el.innerHTML = cartHtml(); }
function download(kind) {
  const lines = cartLines(), xlsx = kind === 'xlsx', a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([xlsx ? toXlsx(lines) : toText(lines)], { type: xlsx ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 'text/plain;charset=utf-8' }));
  a.download = fileName(kind); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); say('Your list was downloaded.');
}
async function comparePage() {
  document.title = 'Compare - Rig Hub'; const items = compare.length ? await api('many', compare) : [];
  if (!items.length) return '<div class="wrap page"><h1>Compare</h1><p>Put up to four items side by side.</p><div class="empty"><h2>Nothing to compare yet</h2><p>Press Compare on two or more items.</p><a class="btn go" href="/">Find something</a></div></div>';
  const keys = Object.keys(meta.specs).filter(k => items.some(i => i.specs[k])), low = Math.min(...items.map(i => i.price ?? Infinity));
  const row = (name, f) => { const v = items.map(f); return `<tr class="${new Set(v).size > 1 ? 'diff' : ''}"><th scope="row">${name}</th>${v.map(x => `<td>${x}</td>`).join('')}</tr>`; };
  return `<div class="wrap page"><h1>Compare</h1><p>Shaded rows are where these items differ.</p><div class="scroll"><table class="cmp"><tbody><tr><th scope="row"><span class="sr">Item</span></th>${items.map(i => `<td>${pic(i)}<a href="/p/${i.id}" dir="auto"><strong>${esc(i.title)}</strong></a><br><button class="btn" style="margin-top:10px" data-cmp="${i.id}" aria-pressed="true">Remove</button></td>`).join('')}</tr>
    ${row('Best price', i => i.price ? `<strong class="${i.price === low ? 'low' : ''}">${jod(i.price)} JOD</strong>` : 'On request')}${row('Cheapest at', i => `<a href="${link(i.url)}" target="_blank" rel="noopener noreferrer">${esc(shopName(i.shop))}</a>`)}${row('Shops', i => i.shops)}${row('Stock', i => i.stock === 1 ? 'In stock' : i.stock === 0 ? 'Out of stock' : 'Not stated')}${row('Brand', i => esc(i.brand || 'Not stated'))}${keys.map(k => row(esc(meta.specs[k]), i => esc(i.specs[k] || 'Not stated'))).join('')}</tbody></table></div></div>`;
}
function privacyPage() {
  document.title = 'Privacy - Rig Hub';
  return `<div class="wrap page text"><h1>Privacy</h1><p>Rig Hub has no accounts and does not ask for your name, email or phone number.</p>
    <h2>Kept in your browser</h2><p>Your cart and compare list are saved only on your own device. Clearing your browser data removes them.</p>
    <h2>Searches</h2><p>Searching happens inside your browser. What you type is not sent to Rig Hub.</p>
    <h2>Other companies</h2><p>The company that hosts this site sees basic visit details, such as your IP address, to deliver pages and stop abuse. Product pictures load from the shops' own websites and fonts load from Google, so they also see your IP address.</p>
    ${ADS.on ? '<h2>Ads</h2><p>Ads help keep Rig Hub free. They are labelled "Ad" and come from an ad company that can see your IP address and browser type and may use cookies or similar technology to choose and count ads. Ads have no effect on prices or on the order of results.</p>' : '<h2>Ads</h2><p>Rig Hub does not show ads right now. This page will say so before that changes.</p>'}
    <div class="warn"><h2>Links to shops</h2><p>When you open a shop's website, that shop's own privacy rules apply. Rig Hub has no control over shop websites and cannot help with anything that happens there, such as orders, payments, delivery, returns or your personal data. On a shop's website, you are under that shop's rules.</p></div></div>`;
}
function termsPage() {
  document.title = 'Terms - Rig Hub';
  return `<div class="wrap page text"><h1>Terms</h1><p>&copy; 2026 Rig Hub. All rights reserved.</p>
    <h2>How prices are collected</h2><p>Once a day, a program reads the public product pages of shops in Jordan. It does not log in, it follows each shop's robots.txt rules, it reads a few pages at a time, and it stops when a shop refuses. Rig Hub does not read shops whose terms of use forbid automated collection. A shop that does not want to be listed can ask to be removed.</p>
    <h2>What belongs to Rig Hub</h2><p>The Rig Hub name, logo, design, text and code. Please do not copy, republish or sell them, or make a copy of this website, without written permission.</p>
    <h2>Collecting data</h2><p>Please do not use bots or scripts to copy Rig Hub's product matching or price comparisons in bulk. Search engines are welcome to list these pages.</p>
    <h2>What belongs to others</h2><p>Product names, pictures, descriptions and trademarks belong to the shops and brands. Rig Hub shows them to help you find and compare items, and links to the shop that sells each one.</p>
    <h2>Prices</h2><p>Prices and stock come from the shops' websites and may be wrong or out of date. Check the shop's page before you buy. Rig Hub does not sell anything and is not part of any purchase.</p>
    <h2>What you may do</h2><p>Use Rig Hub for your own shopping, share links to it, and download your own cart list.</p></div>`;
}
const missing = () => { document.title = 'Not found - Rig Hub'; return '<div class="wrap page"><div class="empty"><h2>This page is not here</h2><p>The item may have been removed by the shop. Search for it again to see what is available now.</p><a class="btn go" href="/">Go to the home page</a></div></div>'; };

// ---------------------------------------------------------------- navigation
async function render({ keep = false } = {}) {
  const me = ++seq, path = location.pathname.replace(/\/+$/, '') || '/', params = new URLSearchParams(location.search), filters = $('#filters'), fs = filters?.scrollTop, opened = filters?.classList.contains('open'), inner = new Map($$('#filters details').map(d => [d.dataset.f, $('.opts', d)?.scrollTop]));
  const focus = document.activeElement?.dataset?.k ? [document.activeElement.dataset.k, document.activeElement.value] : null;
  $('#q').value = params.get('q') || ''; closeMenus(); main.setAttribute('aria-busy', 'true');
  let html;
  try {
    html = path === '/' ? await home() : /^\/(c|g)\/[\w-]+$/.test(path) || path === '/search' ? await results(path, params) : /^\/p\/\w+$/.test(path) ? await product(path.slice(3)) : path === '/cart' || path === '/saved' ? await cartPage() : path === '/compare' ? await comparePage() : path === '/privacy' ? privacyPage() : path === '/terms' ? termsPage() : missing();
  } catch (e) { html = e.status === 404 ? missing() : `<div class="wrap page"><div class="empty"><h2>Could not load this page</h2><p>The prices did not load. Check your internet connection, then try again.</p><button class="btn go" data-retry>Try again</button></div></div>`; }
  if (me !== seq) return;
  main.innerHTML = html; main.removeAttribute('aria-busy');
  if (keep) { const f = $('#filters'); if (f) { if (opened) f.classList.add('open'); f.scrollTop = fs; for (const d of $$('details', f)) { const o = $('.opts', d); if (o) o.scrollTop = inner.get(d.dataset.f) || 0; } if (focus) $$('#filters input[data-k]').find(i => i.dataset.k === focus[0] && i.value === focus[1])?.focus({ preventScroll: true }); } say($('.head p')?.textContent || ''); }
  else { scrollTo(0, history.state?.y || 0); if (!first) main.focus({ preventScroll: true }); document.body.style.overflow = ''; }
  first = false; fillAlike();
}
let first = true;
function go(url, opt = {}) { history.replaceState({ ...history.state, y: scrollY }, ''); history.pushState({}, '', url); return render(opt); }
const filter = change => go(at(location.pathname, new URLSearchParams(location.search), { page: null, ...change }), { keep: true });
addEventListener('popstate', () => render());

document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="/"]');
  if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.button && !a.target) { e.preventDefault(); return go(a.getAttribute('href')); }
  const b = e.target.closest('button'); if (!b) { if (!e.target.closest('#menu, #search')) closeMenus(); return; }
  const d = b.dataset;
  if (d.cart) {
    if (!inCart(d.cart) && cart.length >= CART_MAX) { b.textContent = 'Cart is full'; return say(`The cart holds ${CART_MAX} items. Remove one first.`); }
    const had = inCart(d.cart); setCart(had ? cart.filter(c => c.id !== d.cart) : [...cart, { id: d.cart, n: 1 }]); say(had ? 'Removed from cart.' : 'Added to cart.');
  }
  else if (d.less || d.more) { const id = d.less || d.more, step = d.less ? -1 : 1; setCart(cart.map(c => c.id === id ? { ...c, n: Math.min(99, Math.max(1, c.n + step)) } : c)); const again = $(`[data-${d.less ? 'less' : 'more'}="${id}"]`); (again?.disabled ? $('button:not(:disabled)', again.parentElement) : again)?.focus(); say(`Quantity ${inCart(id).n}`); }
  else if (d.file) download(d.file);
  else if ('prune' in d) setCart(cart.filter(c => cartItems.some(p => p.id === c.id)));
  else if ('empty' in d) { if (confirm('Remove everything from your cart?')) setCart([]); }
  else if (d.cmp) { if (!compare.includes(d.cmp) && compare.length >= 4) return say('You can compare four items at a time. Remove one first.'), tray('Four at a time. Remove one first.'); compare = compare.includes(d.cmp) ? compare.filter(x => x !== d.cmp) : [...compare, d.cmp]; store.set('compare', compare); sync(); if (location.pathname === '/compare') render(); }
  else if (b.id === 'browse') { const open = $('#menu').hidden; closeMenus(); $('#menu').hidden = !open; b.setAttribute('aria-expanded', open); }
  else if (b.id === 'openf') { $('#filters').classList.add('open'); document.body.style.overflow = 'hidden'; $('[data-close]').focus(); }
  else if ('close' in d) { $('#filters').classList.remove('open'); document.body.style.overflow = ''; $('#openf').focus(); }
  else if ('retry' in d) boot();
  else if ('clear' in d) { const q = new URLSearchParams(location.search), keep = new URLSearchParams(); for (const k of ['q', 'sort']) if (q.get(k)) keep.set(k, q.get(k)); go(at(location.pathname, keep, {}), { keep: true }); }
  else if (d.rm) { const left = (new URLSearchParams(location.search).get(d.rm) || '').split('~').filter(x => d.v && x !== d.v); filter({ [d.rm]: left.join('~') }); }
});
document.addEventListener('change', e => {
  const i = e.target;
  if (i.dataset.k) filter({ [i.dataset.k]: $$('#filters input[data-k]').filter(x => x.dataset.k === i.dataset.k && x.checked).map(x => x.value).join('~') });
  else if (i.dataset.flag) filter({ [i.dataset.flag]: i.checked ? '1' : null });
  else if (i.id === 'sort') filter({ sort: i.value === 'best' ? null : i.value });
});
document.addEventListener('input', e => { if (e.target.matches('.find')) { const v = e.target.value.toLowerCase(); for (const o of $$('.opt', e.target.parentElement)) o.hidden = !o.textContent.toLowerCase().includes(v); } });
document.addEventListener('toggle', e => { if (e.target.dataset?.f) openGroups.set(e.target.dataset.f, e.target.open); }, true);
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
    const rows = [...r.cats.map(c => `<a role="option" href="/c/${c.id}?q=${encodeURIComponent(q)}"><span class="t">"${esc(q)}" in <strong>${c.name}</strong></span><span class="n">${count(c.n)}</span></a>`),
      ...r.items.map(p => `<a role="option" href="/p/${p.id}">${p.image ? `<img src="${link(p.image)}" alt="" referrerpolicy="no-referrer">` : PH}<span class="t" dir="auto">${esc(p.title)}</span><strong>${p.price ? jod(p.price) + ' JOD' : ''}</strong></a>`)];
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
  for (const b of $$('[data-cart]:not([data-drop])')) { const on = !!inCart(b.dataset.cart); b.setAttribute('aria-pressed', on); b.textContent = on ? 'In cart' : 'Add to cart'; }
  for (const b of $$('main [data-cmp]')) b.setAttribute('aria-pressed', compare.includes(b.dataset.cmp));
  tray();
}
let traySeq = 0;
async function tray(note) {
  const el = $('#tray'), show = compare.length && location.pathname !== '/compare', me = ++traySeq; document.body.classList.toggle('hastray', !!show); if (!show) { el.hidden = true; return; }
  const items = await api('many', compare).catch(() => []); if (me !== traySeq) return;
  el.innerHTML = `<div class="wrap"><ul>${items.map(i => `<li><button data-cmp="${i.id}" aria-label="Remove ${esc(i.title)} from compare"><span dir="auto">${esc(i.title)}</span> &times;</button></li>`).join('')}</ul>${note ? `<span>${note}</span>` : ''}<a class="btn go" href="/compare">Compare ${items.length}</a></div>`; el.hidden = !items.length;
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
  $('#state').textContent = fresh ? '' : late ? `The last refresh is late. These prices are from ${new Date(meta.built).toLocaleDateString('en-GB', { timeZone: 'Asia/Amman', day: 'numeric', month: 'long' })}.` : waiting ? 'New prices are on their way.' : `Prices updated ${ago(meta.built)}.`;
  if (waiting && !fresh && !document.hidden && now - checked > (late ? 10 : 1) * 6e4) { checked = now; look(); }
}
let fresh = false;
/** Are new prices out? Never swap the page under someone who is reading: offer a button instead. */
async function look() {
  const m = await readData('meta.json').catch(() => null);
  if (m && m.version !== meta.version) { fresh = true; $('#show').hidden = false; say('New prices are ready.'); clock(); }
}
$('#show').addEventListener('click', () => location.reload());

let ticking;
async function boot() {
  try { meta = await engine.open(); } catch {
    main.innerHTML = '<div class="wrap page"><div class="empty"><h2>Could not load the prices</h2><p>Check your internet connection, then try again.</p><button class="btn go" data-retry>Try again</button></div></div>'; return;
  }
  $('#menu').innerHTML = cats(); $('#refresh').hidden = false; clock(); ticking ??= setInterval(clock, 1000);
  history.scrollRestoration = 'manual'; await render(); sync();
  (window.requestIdleCallback || setTimeout)(() => engine.table().catch(() => {})); // so the first search is instant
}
const push = history.pushState.bind(history); history.pushState = (...a) => { push(...a); queueMicrotask(() => tray()); };
boot();
