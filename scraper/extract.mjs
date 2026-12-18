// Turns a product page into { title, price, was, stock, image, brand, sku, cats, desc }.
import { FULL, KEPT } from './classify.mjs';
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '-', mdash: '-', rsquo: "'", lsquo: "'", rdquo: '"', ldquo: '"', hellip: '...', trade: '', reg: '', deg: '°', times: 'x', middot: '·', bull: '•', zwnj: '', zwj: '', ensp: ' ', emsp: ' ', frac12: '½', plusmn: '±', micro: 'µ', ohm: 'Ω', omega: 'ω', ge: '≥', le: '≤' };
const cp = n => { try { return String.fromCodePoint(n); } catch { return ''; } };
export const decode = s => String(s ?? '')
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => cp(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => cp(+d))
  .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m);
export const strip = h => decode(decode(String(h ?? '')
  .replace(/<(script|style|svg|noscript|template)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ')))
  .replace(/<\/?[a-z][^>]*>/gi, ' ').replace(/\s+/g, ' ').trim();

/** Like strip, but keeps the line breaks of paragraphs, lists and tables. */
export function lines(h) {
  let s = String(h ?? ''); if (!/<[a-z]/i.test(s) && /&lt;[a-z/]/i.test(s)) s = decode(s);
  if (!/<(?:p|br|li|div|tr|h\d)\b/i.test(s)) s = s.replace(/\r?\n/g, '\u0001'); // plain text: its own line breaks count
  s = s.replace(/<(script|style|svg|noscript|template|button|select|form)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<br\b[^>]*>|<\/?(?:p|div|tr|table|ul|ol|h\d|section|article|dl|dt|blockquote)\b[^>]*>/gi, '\u0001').replace(/<li\b[^>]*>/gi, '\u0001• ').replace(/<\/li>/gi, '\u0001').replace(/<\/t[dh]>\s*(?=<t[dh])/gi, ': ');
  let words = strip(s);
  // Some shops pasted page code (CSS) into their own text.
  if (/!important/.test(words)) words = words.replace(/[^{}\u0001]*\{[^{}]*\}/g, '\u0001').split('\u0001').filter(l => !/!important|[{}]|^\s*(?:\/\*|\[contenteditable|[.#@*:][\w(:-]|(?:html|body)\b|[a-z-]+:\s*[^\s]+;\s*$)/.test(l)).join('\u0001');
  const out = words.split('\u0001').map(l => l.replace(/^[\s\u200b\ufeff]+|[\s\u200b\ufeff:]+$/g, (m, at) => at ? m.includes(':') ? ':' : '' : '').replace(/^• *(?=[•·▪✔✅●-])/, '')), kept = [];
  for (const l of out) if (/[\p{L}\p{N}]/u.test(l) && l !== kept.at(-1) && !/^(?:f?rom the (?:manufacturer|brand)|play video|previous page|next page|read more|show more|رؤية المزيد)$/i.test(l)) kept.push(l);
  return kept.join('\n').slice(0, FULL);
}
const flat = s => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
/** Two texts of one item (a summary and a description) as one, without saying anything twice. */
export const joinText = (a, b) => !a || flat(b).includes(flat(a).slice(0, 60)) ? b : !b || flat(a).includes(flat(b).slice(0, 60)) ? a : (a + '\n\n' + b).slice(0, FULL);

// Where shop pages keep the whole description, best place first. Most shops share a few page builders, so this is one list for all.
const PLACES = [/class="electro-description/, /id="tab-description"/, /id="ProductDescriptionSystem_/, /class="full-description"/, /id="product-description-collapse"/, /id="product_full_description"/, /class="n1-desc-original"/, /class="product-extra-description/,
  /id="descriptionTab"/, /class="tp-product-details-description/, /id="product-description"/, /class="rte pd-desc"/, /class="product attribute description"/, /class="mobile-description-tab"/, /class="blog-content card/, /class="prose max-w-none"/, /class="prose prose-lg/, /id="desc-collapse-wrapper"/,
  /class="[^"]*line-clamp-6 description"/, /_ul\]:list-disc/, /productDetails__decsription--long-txt/, /class="product_extra-283/, /class="item-property"/, /<(?:div|section)[^>]*id="description"/, /class="tab-pane[^"]*"\s+id="overview"/].map(r => new RegExp('<[a-z][^<>]*' + r.source.replace(/^<\(.*?\)\[\^>\]\*/, '') + '[^>]*>', 'i'));
/** The inside of the element that starts at this place. */
function inside(html, at) {
  const tag = html.slice(at + 1).match(/^[a-z][\w-]*/i)[0], re = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'gi'); let deep = 0, from = 0, m; re.lastIndex = at;
  while ((m = re.exec(html))) { if (!from) from = re.lastIndex; if (m[1]) deep--; else if (!m[0].endsWith('/>')) deep++; if (!deep) return html.slice(from, m.index); }
  return '';
}
/** The whole description on a product page. Many shops put only a shortened one in the data made for search engines. */
export function fullText(html, short) {
  const page = html.replace(/<(script|style|svg|noscript|template)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' '), own = lines(short); let best = '';
  for (const p of PLACES) { const m = p.exec(page); if (m && (best = lines(inside(page, m.index)).replace(/^(?:Description|الوصف)\n/i, '')).length > 20) break; best = ''; }
  if (/product-details__short-description/.test(page)) best = joinText(own, best);
  const start = flat(own).slice(0, 40);
  if (start.length > 20) for (const m of html.matchAll(/\\?"description(?:Short)?(?:En)?\\?":\s*\\?"((?:(?!\\?"[,}])[\s\S]){60,60000})\\?"[,}]/g)) { // data the page was built from
    const t = lines(m[1].replace(/\\+u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\+r/g, '').replace(/\\+n/g, '\n').replace(/\\+(["'/])/g, '$1')); if (t.length > best.length && t.length > own.length && flat(t).startsWith(start)) best = t;
  }
  return best.length >= own.length * 0.8 ? best : own;
}

export function num(v) {
  if (typeof v === 'number') return v > 0 ? v : null;
  const latin = String(v ?? '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/٬/g, ',');
  let m = latin.match(/\d[\d,.]*/)?.[0]?.replace(/[,.]+$/, '');
  if (!m) return null;
  if (/,\d{1,2}$/.test(m) && !m.includes('.')) m = m.replace(/,(\d{1,2})$/, '.$1');
  const n = parseFloat(m.replace(/,/g, ''));
  return n > 0 ? n : null;
}

const SKIP = /^(itemListElement|isRelatedTo|isSimilarTo|review|isAccessoryOrSparePartFor)$/, NONE = /^$/;
function* walk(node, skip = SKIP) {
  if (Array.isArray(node)) { for (const n of node) yield* walk(n, skip); return; }
  if (!node || typeof node !== 'object') return;
  yield node;
  for (const [k, v] of Object.entries(node)) if (v && typeof v === 'object' && !skip.test(k)) yield* walk(v, skip);
}
const is = (n, t) => [].concat(n?.['@type'] ?? []).some(x => String(x).replace(/^.*\//, '') === t);

export function jsonLd(html) {
  const out = [];
  for (const m of html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    const s = m[1].trim().replace(/^<!\[CDATA\[|\]\]>$/g, '');
    try { out.push(JSON.parse(s)); } catch {
      try { out.push(JSON.parse(s.replace(/[\u0000-\u001f]+/g, ' ').replace(/,\s*([}\]])/g, '$1'))); } catch { /* unreadable block */ }
    }
  }
  return out;
}

const text = v => Array.isArray(v) ? text(v[0]) : v && typeof v === 'object' ? text(v.name ?? v.url ?? v.contentUrl ?? v['@value']) : v == null ? '' : String(v);
const stockOf = s => /InStock|LimitedAvail|OnlineOnly|InStoreOnly/i.test(s) ? true : /OutOfStock|SoldOut|Discontinued/i.test(s) ? false : null;

export function offerOf(p) {
  const offers = [...walk(p.offers ?? [], /^(priceSpecification|seller|review|shippingDetails|hasMerchantReturnPolicy)$/)].filter(o => o.price != null || o.lowPrice != null || o.priceSpecification);
  let best = null;
  for (const o of offers) {
    const specs = [].concat(o.priceSpecification ?? []);
    const list = specs.find(s => /ListPrice|Strikethrough/i.test(String(s.priceType)));
    const price = num(o.price ?? o.lowPrice ?? specs.find(s => s !== list)?.price);
    const r = { price, was: num(list?.price), stock: stockOf(text(o.availability)), currency: o.priceCurrency || specs[0]?.priceCurrency || '' };
    if (price && (!best?.price || price < best.price)) best = r; else best ??= r;
  }
  return best;
}

const meta = (html, name) => {
  const tag = html.match(new RegExp(`<meta[^>]+(?:property|name|itemprop)=["']${name}["'][^>]*>`, 'i'))?.[0];
  return tag ? decode(tag.match(/content=(["'])([\s\S]*?)\1/i)?.[2] ?? '') : '';
};
const CUR = '(?:JOD|JDs?|د\\.?\\s?[أا]\\.?|دينار)';
export const MONEY = new RegExp(`${CUR}\\.?\\s*(\\d[\\d,.]*)|(\\d[\\d,.]*)\\s*${CUR}`, 'gi');

/** Position of the first heading that has text (some themes wrap an empty logo in an <h1>). */
function heading(html) {
  for (const m of html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)) { const t = strip(m[1]); if (t) return { at: m.index, t }; }
  return { at: -1, t: '' };
}

/** Prices written as plain text directly under the page heading. */
export function textPrice(html) {
  const { at } = heading(html); if (at < 0) return null;
  const body = html.slice(at, at + 40000).split(/related products|you may also|similar products|منتجات (?:ذات|مشابهة)|customers also/i)[0];
  const plain = strip(body);
  const struck = [...body.matchAll(/<(del|s|strike)\b[^>]*>([\s\S]*?)<\/\1>/gi), ...body.matchAll(/<(span|div|p)[^>]+(?:class|id)="[^"]*old[^"]*"[^>]*>([^<]*)/gi)].map(m => num(strip(m[2]))).find(Boolean) ?? null;
  const offer = plain.match(new RegExp(`(?:offer|special|sale)\\s*price\\s*:?\\s*(${CUR}?\\s*[\\d,.]+)`, 'i'));
  if (offer && num(offer[1])) return { price: num(offer[1]), was: num(plain.match(/old price\s*:?\s*([\d,.]+)/i)?.[1]) ?? struck };
  const all = [...plain.slice(0, 2500).matchAll(MONEY)].map(m => num(m[1] ?? m[2])).filter(Boolean).slice(0, 2);
  const price = all.find(p => p !== struck) ?? all[0];
  return price ? { price, was: struck } : null;
}

export function extractProduct(html, url, opt = {}) {
  const ld = jsonLd(html), nodes = ld.flatMap(d => [...walk(d)]);
  const groups = nodes.filter(n => is(n, 'ProductGroup')), prods = nodes.filter(n => is(n, 'Product'));
  let p = groups[0] ?? prods.find(x => x.offers) ?? prods[0];
  const { at: h1At, t: h1 } = heading(html);
  // Several products on one page: related items, or a listing. Pick the one this page is about.
  if (!groups.length && prods.length > 3) p = prods.find(x => text(x.url) === url || (h1 && strip(text(x.name)) === h1)) ?? null;
  const ogPrice = num(meta(html, 'product:price:amount') || meta(html, 'og:price:amount'));
  const micro = num(html.match(/itemprop=["']price["'][^>]*content=["']([^"']+)/i)?.[1] ?? html.match(/itemprop=["']price["'][^>]*>\s*([\d.,]+)/i)?.[1]);
  const tp = opt.text ? textPrice(html) : null;
  if (!p && !ogPrice && !micro && !tp) return null;

  let offer = p ? offerOf(p) : null;
  if (p?.hasVariant && !offer?.price) {
    offer = [].concat(p.hasVariant).map(offerOf).filter(o => o?.price).sort((a, b) => a.price - b.price)[0] ?? offer;
  }
  const crumbs = ld.flatMap(d => [...walk(d, NONE)]).filter(n => is(n, 'BreadcrumbList')).flatMap(b => [].concat(b.itemListElement ?? [])).map(i => strip(text(i.name ?? i.item))).filter(Boolean);
  const title = strip(text(p?.name)) || (opt.text ? h1 : '') || strip(meta(html, 'og:title')) || h1;
  if (!title) return null;
  const price = offer?.price ?? ogPrice ?? micro ?? tp?.price ?? null;
  const at = Math.max(0, h1At);
  const real = s => s && !/ogImages|logo|placeholder|social-card|default-image|^data:/i.test(s) ? s : '';
  let image = real(text(p?.image)) || real(meta(html, 'og:image')) || html.slice(Math.max(0, at - 6000)).match(/<img[^>]+src=["'](?!data:)([^"']+)/i)?.[1] || '';
  image = image.replace(/^https?:\/\/localhost(:\d+)?/, '');
  try { image = image ? new URL(decode(image), url).href : ''; } catch { image = ''; }
  const near = opt.text && offer?.stock == null ? strip(html.slice(at, at + 20000)).slice(0, 2000) : '';
  const was = offer?.was ?? tp?.was ?? num(meta(html, 'product:original_price:amount'));
  return {
    title: title.slice(0, 300), price, was: was > price ? was : null,
    currency: (offer?.currency || meta(html, 'product:price:currency') || 'JOD').toUpperCase(),
    stock: offer?.stock ?? stockOf(meta(html, 'product:availability').replace(/\s/g, '')) ?? (/out of stock|sold out|غير متوفر/i.test(near) ? false : /in stock|متوفر/i.test(near) ? true : null),
    image, brand: strip(text(p?.brand)), sku: strip(text(p?.mpn ?? p?.sku ?? p?.model)).slice(0, 60), gtin: strip(text(p?.gtin13 ?? p?.gtin ?? p?.gtin12)).slice(0, 20),
    cats: [strip(text(p?.category)), ...crumbs.slice(1, -1)].filter(Boolean).join(' > ').slice(0, 200),
    desc: strip(text(p?.description) || meta(html, 'description')).slice(0, KEPT), full: fullText(html, text(p?.description) || meta(html, 'description')),
  };
}

export const links = (html, base) => [...new Set([...html.matchAll(/href=["']([^"'#]+)/gi)].map(m => { try { return new URL(decode(m[1]).trim(), base).href; } catch { return ''; } }))].filter(Boolean);
export const locs = xml => [...xml.matchAll(/<(url|sitemap)>([\s\S]*?)<\/\1>/gi)].map(m => ({
  loc: decode(m[2].match(/<loc>\s*(?:<!\[CDATA\[)?\s*([\s\S]*?)\s*(?:\]\]>)?\s*<\/loc>/i)?.[1] ?? '').trim(),
  mod: Date.parse(m[2].match(/<lastmod>\s*([^<]+)/i)?.[1] ?? '') || 0,
})).filter(x => x.loc);
