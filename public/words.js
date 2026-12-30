// Search words shared by the website (in the browser) and the tools that prepare its data.
export const normalize = s => String(s ?? '').toLowerCase().normalize('NFKD').replace(/[̀-ًͯ-ْـ]/g, '')
  .replace(/(?<=[a-z])['’`](?=[a-z])/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
/** "RTX 5060", "RTX5060" and "rtx-5060" should all find each other, so glued words are split too. */
export function tokens(s) {
  const out = new Set();
  for (let w of normalize(s).split(/[^\p{L}\p{N}.]+/u)) {
    w = w.replace(/^\.+|\.+$/g, ''); if (!w) continue;
    out.add(w);
    if (/^ال.{3,}/.test(w)) out.add(w.slice(2));
    const parts = w.match(/^([a-z]{2,})(\d{2,}.*)$|^(\d+)([a-z]{2,})$/);
    if (parts) for (const p of parts.slice(1)) if (p) out.add(p);
  }
  return [...out];
}

// Words people type -> words shops write.
export const SYN = {
  'لابتوب': 'laptop', 'لابتوبات': 'laptop', 'لاب': 'laptop', 'ماوس': 'mouse', 'كيبورد': 'keyboard', 'كيبوردات': 'keyboard', 'طابعه': 'printer', 'طابعات': 'printer', 'حبر': 'ink', 'موبايل': 'phone', 'موبايلات': 'phone', 'هاتف': 'phone', 'تلفون': 'phone',
  'ايفون': 'iphone', 'سامسونج': 'samsung', 'شاومي': 'xiaomi', 'هواوي': 'huawei', 'قهوه': 'coffee', 'بن': 'coffee', 'اسبريسو': 'espresso', 'اسبرسو': 'espresso', 'مطحنه': 'grinder', 'كبسولات': 'capsules', 'راوتر': 'router', 'شاحن': 'charger', 'كيبل': 'cable', 'كابل': 'cable',
  'بلايستيشن': 'playstation', 'كاميرا': 'camera', 'كاميرات': 'camera', 'تابلت': 'tablet', 'ايباد': 'ipad', 'كرسي': 'chair', 'كراسي': 'chair', 'طاوله': 'desk', 'مكتب': 'desk', 'مكاتب': 'desk', 'راسبيري': 'raspberry', 'رازبيري': 'raspberry', 'اردوينو': 'arduino', 'حساس': 'sensor', 'فلمنت': 'filament', 'فيلامنت': 'filament', 'خيوط': 'filament', 'ريزن': 'resin', 'معالج': 'processor', 'رام': 'ram', 'رامات': 'ram', 'هارد': 'drive', 'سماعه': 'headphones', 'سماعات': 'headphones', 'تلفزيون': 'tv', 'ساعه': 'watch', 'شاشه': 'monitor', 'شاشات': 'monitor', 'ديلونجي': 'delonghi', 'باور': 'power', 'بانك': 'bank',
  gpu: 'graphics', vga: 'graphics', cpu: 'processor', psu: 'power', mobo: 'motherboard', mics: 'microphone', mic: 'microphone', earphones: 'earbuds', airbuds: 'earbuds', cellphone: 'phone', mobile: 'phone', television: 'tv', screen: 'monitor', notebook: 'laptop', pc: 'desktop', ps5: 'playstation', ps4: 'playstation', headphone: 'headphones',
};
// What a category is called in everyday words. Typing one of these puts that category first.
export const ALIASES = {
  gpu: 'graphics card gpu vga video', cpu: 'processor cpu', motherboard: 'motherboard mobo', ram: 'ram memory', ssd: 'ssd nvme m.2', hdd: 'hard drive hdd', psu: 'power supply psu', case: 'pc case', cooling: 'cooler cooling fan thermal paste', laptop: 'laptop laptops notebook', desktop: 'desktop gaming pc computer', tablet: 'tablet ipad',
  monitor: 'monitor monitors screen', tv: 'tv television', keyboard: 'keyboard keyboards', mouse: 'mouse mice', headset: 'headset headphones', headphones: 'headphones headphone', earbuds: 'earbuds earphones airpods', speaker: 'speaker speakers soundbar', phone: 'phone phones smartphone mobile iphone', smartwatch: 'smartwatch watch', printer: 'printer printers', ink: 'ink toner cartridge',
  router: 'router wifi', console: 'console playstation ps5 xbox nintendo', controller: 'controller gamepad', game: 'game games', espresso: 'espresso coffee machine', 'capsule-machine': 'capsule machine nespresso', 'coffee-maker': 'coffee maker filter', turkish: 'turkish coffee', grinder: 'coffee grinder', beans: 'coffee beans', capsules: 'coffee capsules pods', camera: 'camera lens', 'security-cam': 'security camera cctv', powerbank: 'power bank powerbank', charger: 'charger', cable: 'cable cables', chair: 'gaming office chair chairs desk desks table',
  'maker-board': 'raspberry pi arduino esp32 board boards', 'maker-sensor': 'sensor sensors module', 'maker-motor': 'motor motors servo robot', 'maker-tool': 'soldering iron multimeter', print3d: '3d printer printers', filament: '3d printer filament pla petg abs tpu', resin: '3d printer resin',
};
// Accessories rank below the product itself: "iphone 17" should show phones before cases.
export const MAIN = new Set(['laptop', 'phone', 'tablet', 'gpu', 'cpu', 'motherboard', 'ram', 'ssd', 'monitor', 'desktop', 'console', 'espresso', 'capsule-machine', 'coffee-maker', 'turkish', 'grinder', 'beans', 'printer', 'camera', 'smartwatch', 'tv', 'keyboard', 'mouse', 'headset', 'earbuds', 'headphones', 'speaker', 'router']);
export const MINOR = new Set(['phone-case', 'phone-part', 'watch-strap', 'laptop-part', 'laptop-acc', 'phone-holder', 'console-acc', 'cable', 'camera-acc', 'coffee-part', 'battery', 'tech']);

const firstNumber = s => { const m = String(s).match(/\d[\d,]*(?:\.\d+)?/); return m ? parseFloat(m[0].replace(/,/g, '')) * (/TB|kg/.test(s) ? 1000 : 1) - (/^Under/.test(s) ? 0.01 : 0) + (/^Over/.test(s) ? 0.01 : 0) : NaN; };
/** Small to big by the first number: "Under 100 RPM", "100 to 299 RPM", "1000 RPM and up". */
export const naturalSort = (a, b) => { const x = firstNumber(a), y = firstNumber(b); return Number.isFinite(x) && Number.isFinite(y) && x !== y ? x - y : String(a).localeCompare(String(b)); };

export const bins = sorted => { const hi = sorted[Math.floor(sorted.length * 0.97)], lo = sorted[0], n = 24, out = Array(n).fill(0); if (hi <= lo) return []; for (const p of sorted) out[Math.min(n - 1, Math.floor((p - lo) / (hi - lo) * n))]++; return out; };

/** Filters that list the most common choice first. The others (sizes, speeds...) go from small to big. */
export const BY_COUNT = new Set('cpu gpu type origin fits cpuModel chip panel condition system platform chipset kind maker use board wlan igpu fits4 tower works os tvos keys material plug genre region finish tint milk burr blend process flavour ends switches lensFor place speaks feed shape drive psuSize out gen desk rise family forCpu series soc face forPrinter partFor plugType upsType shield edition term roll58'.split(' '));

/** Filters that also work on lists with several categories, like "All items" or a search. */
export const COMMON = ['finish', 'connection', 'light', 'hasWifi', 'hasBluetooth'];
/** The filter for how much a shop took off its own price. `off` is in thousandths. */
export const discount = off => off <= 0 ? null : off < 100 ? 'Under 10% off' : off < 250 ? '10 to 24% off' : off < 500 ? '25 to 49% off' : '50% off or more';
/** The category that a list is mostly about, so a search for "motherboard" shows the motherboard filters too. */
export const mainCat = counts => { const all = Object.entries(counts), [c, n] = all.sort((a, b) => b[1] - a[1])[0] || []; return n >= 0.6 * all.reduce((s, x) => s + x[1], 0) ? c : null; };
