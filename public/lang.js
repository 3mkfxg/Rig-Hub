// English or Arabic. The English sentence is the key: tr('Add to cart') gives the Arabic from ar.js, or the English itself.
// The choice is kept in the visitor's browser. Only visitors who use Arabic download ar.js.
const KEY = 'righub.lang';
let AR = null;
const load = async () => { try { AR = await import('./ar.js'); } catch { AR = null; } };
try { if (localStorage.getItem(KEY) === 'ar') await load(); } catch { /* storage is off: English */ }

export const lang = () => AR ? 'ar' : 'en';
export async function setLang(to) {
  if (to === 'ar') await load(); else AR = null;
  try { localStorage.setItem(KEY, lang()); } catch { /* private mode */ }
}
/** {name} in a sentence is replaced by vars.name. Escape anything that comes from a shop or a visitor before passing it. */
export const tr = (s, vars = {}) => (AR?.WORDS[s] ?? s).replace(/\{(\w+)\}/g, (all, k) => vars[k] ?? all);
export const count = n => Number(n || 0).toLocaleString('en-US');
export const plural = (n, w) => AR ? AR.noun(n, w) : `${count(n)} ${w}${n === 1 ? '' : 's'}`;
/** The value of a filter, such as "Wireless" or "4 slots". Model names and sizes stay as they are. */
export const value = (key, v) => AR ? AR.value(key, v) : v;
