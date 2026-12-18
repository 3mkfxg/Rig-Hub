// A cart as a link: /list#i=7kAkqyFxx.uI6BupPe0-2 is one of the first item and two of the second.
// The list sits after the #, which browsers never send to the server.
export const LIST_MAX = 60;
export const shareLink = (origin, cart) => `${origin}/list#i=${cart.map(c => c.id + (c.n > 1 ? `-${c.n}` : '')).join('.')}`;

/** The items in such a link, or [] when it is not one. Anything that does not look like an item is left out. */
export function readList(hash) {
  if (!hash.startsWith('#i=')) return [];
  const list = new Map();
  for (const part of hash.slice(3).split('.')) { const m = part.match(/^([A-Za-z0-9]{1,20})(?:-([1-9]\d?))?$/); if (m && !list.has(m[1])) list.set(m[1], Number(m[2] || 1)); }
  return [...list].slice(0, LIST_MAX).map(([id, n]) => ({ id, n }));
}

/** Put a shared list into a cart. What is already there keeps its own quantity. `left` is how many did not fit. */
export function addList(cart, list) {
  const fresh = list.filter(l => !cart.some(c => c.id === l.id)), fit = fresh.slice(0, Math.max(0, LIST_MAX - cart.length));
  return { cart: [...cart, ...fit], left: fresh.length - fit.length };
}

/** Years, months, weeks, days, hours, minutes and seconds until 1/1/2031 at midnight in Jordan (UTC+3 all year). Whole months are counted back from the end. */
export function timeLeft(t) {
  const now = t + 108e5, d = new Date(now), y = d.getUTCFullYear(), m = d.getUTCMonth(), starts = Date.UTC(y, m) === now; // Jordan's clock, read as UTC
  if (now >= Date.UTC(2031, 0)) return [0, 0, 0, 0, 0, 0, 0];
  const months = (2031 - y) * 12 - m - (starts ? 0 : 1), s = starts ? 0 : Math.floor((Date.UTC(y, m + 1) - now) / 1000), days = Math.floor(s / 86400);
  return [Math.floor(months / 12), months % 12, Math.floor(days / 7), days % 7, Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
}
