// The ready carts page. Each button opens the cart's list on the main site, where "Add all to my cart" puts the parts in the visitor's own cart.
// A browser keeps a separate cart for each address, so the parts have to be added there and not here.
import { CARTS } from './list.js';
import { Engine } from './engine.js';
import { cartTotal, counts } from './cart.js';
import { lang, plural, setLang } from './lang.js';
import { readList } from './share.js';

const SITE = 'https://righub.pages.dev', DATA = 'https://3mkfxg.github.io/Rig-Hub/data/', $ = s => document.querySelector(s);
const t = (en, ar) => lang() === 'ar' ? ar : en;
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cash = n => `${n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })} ${t('JOD', 'د.أ')}`;
const PH = '<span class="ph"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><rect x="11" y="11" width="26" height="26" rx="3"/></svg></span>';
const engine = new Engine(async name => { const r = await fetch(DATA + name, name === 'meta.json' ? { cache: 'no-cache' } : {}); if (!r.ok) throw new Error('Missing data file'); return r.json(); });
document.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.outerHTML = PH; }, true);

const wanted = CARTS.map(c => readList(new URL(c.link).hash));
let found = null, failed = false; // the parts of each cart, once the prices are here

function row(p) {
  const image = /^https?:\/\//i.test(p.image || '') ? `<img src="${esc(p.image)}" alt="" referrerpolicy="no-referrer" loading="lazy" decoding="async">` : PH;
  const side = p.stock === 0 ? `<span class="out">${t('Out of stock', 'نفدت الكمية')}</span>` : p.price == null ? `<span class="meta">${t('Price on request', 'السعر عند الطلب')}</span>` : cash(p.price * p.qty);
  return `<li><div class="pic">${image}</div><div class="part"><a href="${SITE}/p/${p.id}" title="${esc(p.title)}" dir="auto">${esc(p.title)}</a>${p.qty > 1 ? `<span class="meta" dir="ltr">&times;${p.qty}</span>` : ''}</div><span class="cash">${side}</span></li>`;
}
function set(c, i) {
  const parts = found?.[i], gone = parts ? wanted[i].length - parts.length : 0, off = parts ? parts.filter(p => !counts(p)).length : 0;
  const note = [gone && t(`${plural(gone, 'item')} no longer sold by any shop.`, `لم يعد يباع في أي متجر: ${plural(gone, 'item')}.`), off && t(`${plural(off, 'item')} not counted in the total.`, `غير محسوب في المجموع: ${plural(off, 'item')}.`)].filter(Boolean).join(' ');
  return `<article class="set">${c.nick ? `<h3>${esc(t(c.nick, c.nickAr || c.nick))}</h3><p class="use">${esc(t(c.name, c.ar || c.name))}</p>` : `<h3>${esc(t(c.name, c.ar || c.name))}</h3>`}<p>${esc(t(c.about, c.aboutAr || c.about) || '')}</p>
    ${parts ? `<details${innerWidth >= 760 ? ' open' : ''}><summary>${t('See the parts', 'اعرض القطع')}</summary><ul>${parts.map(row).join('')}</ul></details>` : `<p class="meta" style="margin-block:16px">${failed ? t('Prices could not be loaded. You can still open the list.', 'تعذر تحميل الأسعار. ما زال بإمكانك فتح القائمة.') : t('Loading prices...', 'جارٍ تحميل الأسعار...')}</p>`}
    <div class="foot">${parts?.some(counts) ? `<span class="price big-sum">${cash(cartTotal(parts))}</span>` : ''}<span class="meta">${plural(wanted[i].length, 'item')}${t(', delivery not included.', '، التوصيل غير مشمول.')} ${note}</span>
    <a class="btn go" href="${esc(c.link)}">${c.combo ? t('Open this combo', 'افتح هذه المجموعة') : t('Open this build', 'افتح هذه التجميعة')}</a></div></article>`;
}
const sets = combo => `<div class="sets">${CARTS.map((c, i) => !!c.combo === combo ? set(c, i) : '').join('')}</div>`;
function draw() {
  const h = document.documentElement; h.lang = lang(); h.dir = lang() === 'ar' ? 'rtl' : 'ltr';
  document.title = `${t('Ready carts', 'سلات جاهزة')} - Rig Hub`;
  $('#skip').textContent = t('Skip to content', 'انتقل إلى المحتوى');
  const b = $('#lang button'); b.textContent = t('العربية', 'English'); b.lang = t('ar', 'en');
  $('#main').innerHTML = `<div class="wrap page"><h1>${t('Ready carts', 'سلات جاهزة')}</h1><p class="lead">${t('Pick a cart, open it on Rig Hub, then press "Add all to my cart". You can change any part after that.', 'اختر سلة وافتحها في Rig Hub، ثم اضغط "أضف الكل إلى سلتي". يمكنك تغيير أي قطعة بعد ذلك.')}</p>
    <p class="jump"><a class="btn" href="#builds">${t('PC builds', 'تجميعات الكمبيوتر')}</a><a class="btn" href="#combos">${t('Keyboard, mouse and headset combos', 'مجموعات لوحة المفاتيح والماوس والسماعة')}</a></p>
    <section id="builds"><h2>${t('PC builds', 'تجميعات الكمبيوتر')}</h2><p class="lead">${t('Every part inside the PC. A screen and Windows are not included.', 'كل القطع داخل الجهاز. الشاشة ونظام Windows غير مشمولين.')}</p>${sets(false)}</section>
    <section id="combos"><h2>${t('Combos for your desk', 'مجموعات لمكتبك')}</h2><p class="lead">${t('Already have a build in your cart? A combo is added next to it, and nothing you picked is removed.', 'لديك تجميعة في سلتك؟ تُضاف المجموعة إلى جانبها، ولا يُحذف أي شيء اخترته.')}</p>${sets(true)}</section></div>`;
  $('#foot').innerHTML = `<p>${t("Prices come from each shop's own website and can change. Check the shop's page before you buy.", 'الأسعار من مواقع المتاجر نفسها وقد تتغير. تحقق من صفحة المتجر قبل الشراء.')} <strong class="warn">${t('Rig Hub does not sell anything.', 'لا يبيع Rig Hub أي شيء.')}</strong></p>`;
  h.classList.remove('wait-ar');
}
$('#lang button').addEventListener('click', async () => { await setLang(lang() === 'ar' ? 'en' : 'ar'); draw(); });
draw();
try {
  found = await Promise.all(wanted.map(async list => (await engine.call('many', list.map(c => c.id))).map(p => ({ ...p, qty: list.find(c => c.id === p.id).n }))));
} catch (e) { failed = true; console.error(e); }
draw();
