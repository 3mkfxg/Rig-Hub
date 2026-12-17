// Which 3D model an item page shows.
// EXACT: made by hand from the maker's measurements and photos, so an item is listed only when the model really is that product. `size` is the maker's own figure in mm.
// Almost everything else gets an example shape from public/shapes, picked by its category, specs and title. Cables, gift cards and software get none.
const EXACT = [
  { file: 'models/kingston-xs2000', size: [69.54, 32.58, 13.5], cats: ['external', 'ssd'], is: /\bkingston\b.*\bxs2000\b/i, not: /\b(case|cover|sleeve|cable|for kingston)\b/i },
];

const COLOR = [['Black', /\b(black|graphite|midnight|obsidian|onyx)\b|أسود|اسود/i], ['White', /\b(white|snow|pearl|ivory)\b|أبيض|ابيض/i], ['Silver', /\b(silver|platinum|chrome|stainless)\b|فضي/i], ['Grey', /\b(gr[ae]y|titanium|gunmetal|anthracite)\b|رمادي/i], ['Blue', /\b(blue|navy|sierra|ultramarine)\b|أزرق|ازرق|كحلي/i], ['Red', /\b(red|crimson|burgundy)\b|أحمر|احمر/i],
  ['Pink', /\b(pink|rose)\b|وردي|زهري/i], ['Green', /\b(green|mint|olive)\b|أخضر|اخضر/i], ['Purple', /\b(purple|violet|lavender|lilac)\b|بنفسجي/i], ['Gold', /\b(gold|champagne)\b|ذهبي/i], ['Orange', /\b(orange|coral|copper)\b|برتقالي/i], ['Yellow', /\byellow\b|أصفر|اصفر/i], ['Beige', /\b(beige|cream|sand)\b|بيج/i], ['Brown', /\b(brown|tan)\b|بني/i]];
// "80+ Gold", "Blue switches" and colours inside brand names are not the colour of the item
const NOISE = /80\s*(\+|plus)\s*\w+|\b(gold|platinum|silver|bronze|titanium)\s*(rated|certified|efficiency|psu)|\b(wd|western digital)\s+(red|blue|black|gold|green|purple)|\b(blue|red|brown|black|yellow|silver|white)\s+(switch(es)?|yeti|shark|magic|light|label)|\bgreen\s*lion\b|\bred\s*(dragon|mi)\b|\b(xeon|office)\s+(gold|silver|bronze|platinum)|\bblack\s*(view|berry|myth|friday)\b/gi;
export function colorOf(p) {
  const c = p.specs?.finish; if (c) return c;
  const t = p.title.replace(NOISE, ' '); let best, at = 1e9;
  for (const [name, re] of COLOR) { const i = t.search(re); if (i >= 0 && i < at) { at = i; best = name; } }
  return best;
}

const num = (v, d) => parseFloat(String(v ?? '').replace(/,/g, '')) || d;
const inches = (t, d, lo, hi) => { for (const m of t.matchAll(/(\d{1,3}(?:\.\d)?)\s*(?:"|''|”|″|-?inch|in\b|بوصة|بوصه|انش|إنش)/gi)) if (+m[1] >= lo && +m[1] <= hi) return +m[1]; return d; };
const lit = (s, t) => /RGB/.test(s.light || '') || /\ba?rgb\b/i.test(t);
const fans = (s, t) => num(s.fans, 0) || num(/(\d)\s*(x\s*)?fans?\b/i.exec(t)?.[1], 0);

// Shops file some items in the wrong category. These words say what the thing is, unless it is already in one of the listed categories.
const STRAY = [
  [/^(?!.*(?:\d ?gb\b|\bcore\b|\bintel\b|ryzen|celeron|\bi[3579]-)).*(?:\b(?:top ?loader|laptop (?:bag|case|briefcase)|carrying case|briefcase)\b|^\s*حقيبة)/i, 'h/laptopbag', 'only', ['laptop', 'desktop', 'tablet', 'phone']],
  [/^(?!.*(?:\d ?gb\b|\bcore\b|\bintel\b|ryzen|celeron|\bi[3579]-)).*(?:\b(?:hub|\d+[- ]in[- ]1)\b.*\b(?:type-?c|usb)\b|\b(?:type-?c|usb)\b.*\b(?:hub|\d+[- ]in[- ]1)\b)|^\s*موزع/i, 'o/hub', 'only', ['laptop', 'phone']],
  [/^(?!.*\b(?:core|ryzen|ram|with)\b).*\b(?:mouse|razer (?:mamba|viper|deathadder|basilisk|naga|cobra))\b/i, 'c/mouse', 'only', ['laptop', 'phone', 'desktop']],
  [/^\s*(?:شاشة|شاشه)(?!.*\d ?gb)/i, 'm/phonescreen', 'only', ['phone']],
  [/^\s*(?:غطاء|كفر|كفرات|بيت|جراب)|\b(?:back cover|silicone case|phone case)\b/i, 'm/phonecase', 'only', ['phone']],
  [/^(?!.*(?:chair|monitor|hdmi|\bips\b|\btv\b|sound ?bar|\bbar\b|portable|pixel|\d\.1 ?w\b)).*(?:\b[2-7]\.1\b.*\bspeakers?\b|\bspeakers?\b.*\b[2-7]\.1\b)/i, 'm/pcspeakers', 'only', ['speaker']],
  [/\bhuawei wi-?fi\b|\bwi-?fi (?:be|ax)\d\b.*\bhuawei\b|\bmesh (?:wi-?fi )?router\b/i, 'o/router', 'only', ['phone', 'tablet', 'speaker', 'camera', 'security-cam', 'laptop', 'hub', 'net-adapter', 'tech']],
  [/\b(?:razer (?:kraken|blackshark|barracuda)|gaming headset|wireless headset)\b/i, 'm/headphones', 'only', ['phone', 'microphone', 'webcam', 'controller', 'console-acc', 'speaker', 'camera', 'tech', 'mouse', 'keyboard', 'laptop', 'camera-acc']],
  [/\b(?:blackwidow|huntsman|ornata|mechanical (?:gaming )?keyboard)\b(?!.*\b(?:mouse|combo|wrist|keycap|switches)\b)/i, 'c/keyboard', 'only', ['camera-acc', 'camera', 'desktop', 'mouse', 'mousepad', 'microphone', 'phone', 'headset', 'controller', 'tech', 'laptop', 'webcam']],
  [/^(?!.*(\d ?gb\b|\d ?tb\b|protector|guard|glass|film)).*(\bi?pad\b.*\b(case|cover|folio)\b|\b(case|cover|folio)\b.*\bi?pad\b|\b(tab|tablet|matepad)\b.*\b(case|cover|folio)\b|\b(case|cover|folio)\b.*\b(tab|tablet|matepad)\b)/i, 'm/tabletcase', ['tablet', 'phone', 'laptop', 'keyboard', 'combo', 'stylus', 'laptop-acc', 'charger']],
  [/\bair ?pods\b|\bbuds\b/i, 'm/budcase', 'only', ['phone-case']],
  [/^(?!.*(\d ?gb\b|\bcore\b|ryzen)).*\b(macbook|laptop)\b.*\b(case|cover|sleeve)\b/i, 'h/sleeve', ['laptop', 'desktop', 'laptop-acc', 'laptop-part', 'tablet', 'case', 'keyboard', 'cooling', 'charger']],
  [/\bapple\b.*\bipad (pro|air|mini)\b.*\b\d+ ?(gb|tb)\b/i, 'm/tablet', ['tablet', 'phone-case', 'stylus']],
  [/\b([3-9]|1\d)[- ]in[- ]1\b.*\b(hub|docking)\b|\b(hub|docking)\b.*\b([3-9]|1\d)[- ]in[- ]1\b|\busb-?c (hub|docking)|\bdocking station\b/i, 'o/hub', ['hub', 'mount', 'camera-acc', 'dock', 'enclosure', 'adapter', 'cable', 'console-acc', 'laptop', 'monitor', 'desktop', 'external', 'phone-holder', 'printer']],
  [/^(?!.*\b(poweredge|proliant|rack server|tower server|xeon|nvr|xvr|camera)\b).*\bssd\b/i, 'c/ssd25', 'only', ['server', 'security-cam']],
  [/\b(laptop|notebook|zenbook|ideapad|thinkpad|vivobook|zephyrus|proart px|inspiron 1\d|15-fd\w+|strix g\d\d|aorus 1\dp?|loq|probook|omnibook)\b.*\b(core|ryzen|celeron|ultra \d|i[3579]-\d+\w*)\b|\b(core|ryzen|rtx)\b.*\b(laptop|notebook)\b/i, 'c/laptop', ['laptop', 'desktop', 'laptop-acc', 'cooling', 'charger', 'powerbank', 'hub', 'monitor', 'external', 'laptop-part', 'phone-case']],
  [/\bgaming monitor\b|\b(1[5-9]|2\d|3[0-4])(\.\d)?\s?(["”″]|-?inch).{0,25}\b(ips|va|oled|tn)\b.*\b(full hd|fhd|qhd|uhd|4k|\d+ ?hz)\b/i, 'c/monitor', ['monitor', 'laptop', 'tv', 'desktop', 'tablet', 'mount', 'laptop-part', 'pen-tablet', 'pos']],
  [/\bdiskstation\b|\b\d+[- ]bay nas\b/i, 'c/nas', ['server', 'hdd']],
  [/^(?!.*\b(hdmi|kvm|nintendo|displayport|usb)\b).*(\b\d+[- ‑]ports?\b.*\bswitch\b|\bswitch\b.*\b\d+[- ‑]ports?\b)/i, 'o/netswitch', ['switch', 'hub', 'router', 'ups']],
  [/\b(mid|full|mini)[- ]tower\b|\b(e-?)?(atx|itx)\b.{0,40}\b(chassis|case)\b|\b(gaming|computer|pc) case\b|\btorrent\b.*\btempered\b|\bO11\b/i, 'c/tower', ['case', 'desktop', 'cooling', 'psu', 'motherboard', 'gpu', 'cpu', 'laptop-acc', 'phone-holder']],
  [/\bbackpack\b|حقيبة ظهر/i, 'h/backpack', ['laptop-acc', 'laptop', 'desktop', 'camera-acc']],
  [/\bmouse ?pad\b|ماوس باد/i, 'c/mousepad', ['mousepad', 'mouse', 'combo', 'keyboard', 'laptop-acc']],
  [/\b(gaming|office) chair\b/i, 'h/gamingchair', ['chair', 'sim']],
  [/\b(gaming|office|standing|computer) desk\b/i, 'h/desk', ['chair']],
  [/\bprojector screen\b/i, 'o/projectorscreen', ['projector']],
  [/\bled strip\b/i, 'h/ledstrip', ['case', 'cooling', 'speaker', 'motherboard', 'mousepad']],
  [/\bscrewdriver\b/i, 'h/toolkit', []],
  [/\bgaming mouse\b/i, 'c/mouse', ['mouse', 'combo', 'keyboard', 'mousepad']],
  [/\bsmart ?glasses\b/i, 'm/smartglasses', ['tracker']],
  [/\b(poe|gigabit|ethernet) switch\b/i, 'o/netswitch', ['switch', 'hub']],
];

const bag = (s, t) => /Backpack/.test(s.kind) || /backpack|حقيبة ظهر/i.test(t) ? ['h/backpack'] : /Sleeve/.test(s.kind) || /sleeve/i.test(t) ? ['h/sleeve'] : /Cooling/.test(s.kind) || /cool/i.test(t) ? ['h/coolingpad', { light: /rgb|led/i.test(t) }] : /Stand/.test(s.kind) || /\bstand\b|ستاند|حامل/i.test(t) ? ['h/laptopstand'] : s.kind || /\b(bag|case|brief)|حقيبة|شنطة/i.test(t) ? ['h/laptopbag'] : null;

// For every category: from its specs (s) and title (t) to [shape, options], or null when there is nothing honest to show.
const PICK = {
  laptop: (s, t) => /^(شاشة|screen)\b/i.test(t) ? ['c/laptopscreen'] : ['c/laptop', { size: num(s.size, inches(t, 15.6, 11, 18)), gaming: s.kind === 'Gaming' || /gaming|\brog\b|\brtx\b|legion/i.test(t) }],
  desktop: (s, t) => s.kind === 'All-in-one' || /\b(aio|all[- ]in[- ]one|imac)\b/i.test(t) ? ['c/aio', { size: inches(t, 24, 18, 34) }] : s.kind === 'Mini PC' || /\b(mini pc|nuc|mac mini|tiny|micro)\b/i.test(t) ? ['c/minipc'] : s.kind === 'Gaming PC' || /\brtx|gaming|radeon rx/i.test(t) ? ['c/tower', { light: true }] : ['c/office'],
  server: (s, t) => s.kind === 'NAS' || /\bnas\b|diskstation|synology|qnap/i.test(t) ? ['c/nas', { bays: num(s.bays, num(/(\d+)[- ]bay/i.exec(t)?.[1], 2)) }] : /\bups\b/i.test(t) ? ['o/ups'] : s.kind === 'Tower server' ? ['c/office'] : /\bcabinet\b/i.test(t) ? ['o/netcabinet'] : ['c/workserver'],
  monitor: (s, t) => /\barm\b/i.test(t) && !s.resolution ? ['h/monitorarm'] : ['c/monitor', { size: num(s.size, inches(t, 27, 14, 57)), curved: !!s.curved || /curved|منحني/i.test(t), wide: num(s.size, 0) === 34 || /ultra ?-?wide|21:9/i.test(t), portable: s.kind === 'Portable' }],
  tv: (s, t) => /\brouter\b/i.test(t) ? ['o/router'] : /Satellite|Streaming/.test(s.kind) || /\b(receiver|tv box|stick|chromecast|android box|apple tv)\b|رسيفر/i.test(t) ? ['c/tvbox'] : ['c/tv', { size: num(s.size, inches(t, 55, 19, 110)) }],
  keyboard: (s, t) => ['c/keyboard', { light: lit(s, t), layout: /TKL|80%/.test(s.layout) ? 'tkl' : /75%/.test(s.layout) ? '75' : /6[05]%/.test(s.layout) ? '60' : 'full' }],
  mouse: (s, t) => /pad\b/i.test(t) && !/mouse(?! ?pad)/i.test(t) ? ['c/mousepad'] : s.kind === 'Presenter' ? ['o/remote'] : ['c/mouse', { light: lit(s, t), vertical: s.kind === 'Vertical', trackball: s.kind === 'Trackball' }],
  combo: (s, t) => /keyboard/i.test(t) && !/mouse|combo|\bset\b|bundle|desktop|\bkit\b|\+|&|\d[- ]?in[- ]?1|ماوس/i.test(t) ? ['c/keyboard', { light: lit(s, t) }] : /keyboard|combo|mouse|كيبورد|لوحة|ماوس/i.test(t) || s.layout ? ['c/combo'] : null,
  mousepad: s => ['c/mousepad', /Desk size/.test(s.padSize) ? { w: 900, d: 400 } : /XL/.test(s.padSize) ? { w: 800, d: 300 } : /Medium/.test(s.padSize) ? { w: 360, d: 280 } : /Small/.test(s.padSize) ? { w: 250, d: 210 } : {}],
  gpu: (s, t) => ['c/gpu', { fans: Math.min(3, num(s.fans, /trio|strix|gaming oc|windforce 3|eagle|aorus|\btuf\b|triple/i.test(t) ? 3 : 2)), light: lit(s, t) }],
  motherboard: s => ['c/motherboard', { board: /Micro/.test(s.board) ? 'matx' : /Mini/.test(s.board) ? 'itx' : 'atx' }],
  cpu: (s, t) => /macbook|laptop/i.test(t) ? ['c/laptop', { size: 14 }] : ['c/cpu', { amd: /ryzen|amd|threadripper/i.test(t) }],
  ram: (s, t) => /laptop.*(core|ryzen)|core i\d/i.test(t) ? ['c/laptop'] : ['c/ram', { sticks: Math.min(4, num(s.sticks, 1)), light: lit(s, t), laptop: s.form === 'Laptop' }],
  psu: () => ['c/psu'],
  ssd: (s, t) => /enclosure|case\b/i.test(t) ? ['c/enclosure'] : /M\.2|mSATA/.test(s.drive) || /NVMe/.test(s.interface) || /nvme|m\.2/i.test(t) ? ['c/m2', { sink: !!s.sink }] : ['c/ssd25'],
  hdd: (s, t) => ['c/hdd', { small: /2\.5/.test(s.drive) || /2\.5|laptop/i.test(t) }],
  external: (s, t) => s.type === 'Enclosure' || /enclosure|docking/i.test(t) ? ['c/enclosure'] : ['c/external', { ssd: s.type === 'SSD' || /\bssd\b/i.test(t) }],
  'usb-drive': (s, t) => ['c/usbdrive', { typec: /USB-C/.test(s.plug) || /type[- ]?c|usb-c/i.test(t) }],
  'memory-card': (s, t) => s.kind === 'Card reader' || /reader/i.test(t) ? ['c/cardreader'] : ['c/memorycard', { micro: s.kind === 'microSD' || /micro/i.test(t) }],
  cooling: (s, t) => /\bddr\d/i.test(t) ? ['c/ram', { light: lit(s, t) }] : /nvme/i.test(t) ? ['c/m2', { sink: true }] : (s.type === 'Thermal paste' && !/cooler|\bfans?\b/i.test(t)) || /paste|grease|thermal (pad|compound)|معجون/i.test(t) ? ['c/paste'] : s.type === 'Liquid cooler' || /liquid|\baio\b|water cool|مائي/i.test(t) ? ['c/liquidcooler', { fans: /360|420/.test(s.radiator || t) ? 3 : /120mm|140mm/.test(s.radiator) ? 1 : 2, light: lit(s, t) }] : s.type === 'Air cooler' || /air cooler|cpu cooler|heatsink|tower cooler/i.test(t) ? ['c/aircooler'] : ['c/casefan', { light: lit(s, t), count: Math.min(3, fans(s, t) || 1) }],
  case: (s, t) => ['c/tower', { light: lit(s, t), fans: Math.min(3, fans(s, t) || 3), size: /Full/.test(s.tower) ? 'full' : /Mini tower/.test(s.tower) || /Micro/.test(s.fits4) ? 'mini' : /Small/.test(s.tower) || /Mini-ITX/.test(s.fits4) ? 'small' : 'mid' }],
  webcam: s => [/Meeting/.test(s.kind) ? 'c/meetingcam' : 'c/webcam'],
  'laptop-part': (s, t) => /cooling pad|laptop cooler/i.test(t) ? ['h/coolingpad', { light: lit(s, t) }] : /speaker/i.test(t) ? ['m/pcspeakers'] : s.type === 'Charger' || /charger|adapter|شاحن/i.test(t) ? ['m/laptopcharger'] : s.type === 'Battery' || /battery|بطارية/i.test(t) ? ['c/laptopbattery'] : s.type === 'Screen' || /screen|lcd|display|شاشة/i.test(t) ? ['c/laptopscreen', { size: inches(t, 15.6, 11, 18) }] : s.type === 'Keyboard' || /keyboard|كيبورد|لوحة/i.test(t) ? ['c/laptopkeyboard'] : null,
  'laptop-acc': bag,

  phone: (s, t) => s.kind === 'Foldable' || /\bfold|\bflip\b|razr/i.test(t) ? ['m/foldphone'] : s.kind === 'Button phone' || /nokia (1|2|3|5|6|8)\d{2}\b|feature phone/i.test(t) ? ['m/buttonphone'] : ['m/phone', { cams: /iphone/i.test(t) ? (/\bpro\b/i.test(t) ? 3 : 2) : 3, bar: /pixel|iphone (17|18) pro|iphone air/i.test(t) }],
  'phone-part': (s, t) => /back|housing/i.test(s.type) || (/\bback (glass|cover)\b|housing|باك|خلفي/i.test(t) && !/كاميرا/.test(t)) ? ['m/phoneback'] : s.type === 'Battery' || /battery|بطارية/i.test(t) ? ['m/phonebattery'] : s.type === 'Camera' || /camera|كاميرا/i.test(t) ? ['m/phonecamera'] : /Flex/.test(s.type) || /flex|charging (port|board)|فلكس|فليكس|مدخل/i.test(t) ? ['m/flexpart'] : s.type === 'Screen' || /screen|lcd|oled|display|شاشة/i.test(t) ? ['m/phonescreen'] : null,
  'phone-case': (s, t) => /lens/i.test(s.kind) || /lens (protector|shield|glass)|حماية (كاميرا|عدسة)/i.test(t) ? ['m/lensprotector'] : s.type === 'Screen & lens protection' || /screen protector|tempered|privacy|لاصق|حماية شاشة|سكرين/i.test(t) ? ['m/screenprotector'] : ['m/phonecase', { clear: /Clear/.test(s.material) || /clear|transparent|شفاف/i.test(t) }],
  'phone-holder': (s, t) => /Pen|stylus/i.test(s.kind) || /pencil|stylus|\bpen\b|قلم/i.test(t) ? ['m/stylus'] : /Ring/.test(s.kind) || (!s.kind && /ring|grip|popsocket/i.test(t)) ? ['m/ringgrip'] : /charger|FM/.test(s.kind) ? ['m/carcharger'] : /Car/.test(s.kind) || /\bcar\b|vent|dashboard|سيارة/i.test(t) ? ['m/carholder'] : ['m/phonestand'],
  tablet: (s, t) => /\b(case|cover|protector)\b|^حماية/i.test(t) && !/gb\b/i.test(t) ? ['h/sleeve'] : ['m/tablet', { size: num(s.size, inches(t, 11, 7, 15)), pen: !!s.pen }],
  smartwatch: (s, t) => s.kind === 'Fitness band' || /\b(mi|smart|fitness) band\b|\bband \d/i.test(t) ? ['m/band'] : ['m/smartwatch', { round: s.kind !== 'Kids watch' && !/apple|iwatch|\bfit\b|ultra|square|series \d|kids|\bse\b/i.test(t) }],
  'watch-strap': (s, t) => /Charger/.test(s.kind) || /charg|شاحن/i.test(t) ? ['m/watchcharger'] : /Case/.test(s.kind) || /case|protector|bumper|glass/i.test(t) ? ['m/watchcase'] : ['m/watchstrap', { metal: s.material === 'Metal' || /steel|metal|link|milanese/i.test(t) }],
  tracker: (s, t) => /glasses/i.test(s.kind + t) ? ['m/smartglasses'] : /ring\b/i.test(s.kind + t) && !/tag/i.test(t) ? ['m/smartring'] : ['m/tagtracker'],
  earbuds: (s, t) => s.kind === 'Neckband' || /neck ?band/i.test(t) ? ['m/neckband'] : s.kind === 'Open-ear' || /open[- ]ear|bone conduction|shokz/i.test(t) ? ['m/openear'] : s.kind === 'Wired in-ear' || s.connection === 'Wired' ? ['m/wiredbuds'] : ['m/earbuds', { stems: !/galaxy buds ?(2|fe|\+|live)|wf-|\bbeats\b|\bgaming\b/i.test(t) }],
  headphones: () => ['m/headphones', { mic: false }],
  headset: (s, t) => ['m/headphones', { mic: true, light: lit(s, t) }],
  speaker: (s, t) => s.kind === 'Party speaker' || /party ?box|\bdj\b|trolley/i.test(t) ? ['m/partyspeaker', { light: true }] : s.kind === 'Soundbar' || /sound ?bar/i.test(t) ? ['m/soundbar'] : /Home theatre/.test(s.kind) || /subwoofer|5\.1|home theat/i.test(t) ? ['m/subwoofer'] : s.kind === 'Computer speakers' || /\b2\.[01]\b|desktop speaker/i.test(t) ? ['m/pcspeakers', { light: lit(s, t) }] : ['m/speaker', { light: lit(s, t) }],
  microphone: (s, t) => /Stand, arm/.test(s.kind) || (/\barm\b|boom|pop filter/i.test(t) && !/condenser|usb mic/i.test(t)) ? ['m/micarm'] : s.kind === 'Wireless' || /wireless|لاسلكي/i.test(t) ? ['m/wirelessmic'] : /clip/.test(s.kind) || /lavalier|lapel|clip/i.test(t) ? ['m/clipmic'] : /shotgun/i.test((s.kind || '') + t) ? ['m/shotgunmic'] : ['m/deskmic', { light: lit(s, t) }],
  powerbank: (s, t) => /jump starter/i.test((s.kind || '') + t) ? ['m/jumpstarter'] : s.kind === 'Solar' || /solar/i.test(t) ? ['m/solarbank'] : ['m/powerbank', { magnetic: /Magnetic/.test(s.kind) || /magsafe|magnetic|مغناطيس/i.test(t), wire: /Built-in/.test(s.kind) || /built[- ]in.{0,20}cable/i.test(t) }],
  charger: (s, t) => s.type === 'Wireless' || (s.type !== 'Car' && /wireless charg|magsafe|qi2?\b|لاسلكي/i.test(t)) ? ['m/wirelesscharger'] : s.type === 'Car' || /\bcar\b|سيارة/i.test(t) ? ['m/carcharger'] : /power strip|outlets/i.test(t) ? ['o/powerstrip'] : /laptop|thinkpad|macbook|\bhp\b|\bdell\b|لابتوب|\bac adapter/i.test(t) && !/gan|port|wall/i.test(t) ? ['m/laptopcharger'] : ['m/wallcharger', { ports: Math.min(4, num(s.ports4, /usb[- ]?c.*usb[- ]?a|dual/i.test(t) ? 2 : 1)), typec: s.out !== 'USB-A' }],
  'pen-tablet': (s, t) => s.kind === 'Accessory' ? ['m/stylus'] : ['m/pentablet', { size: /13/.test(s.area) ? 14 : /17/.test(s.area) ? 20 : /Under/.test(s.area) ? 7 : 10, screen: /Screen|LCD/.test(s.kind) || /display|kamvas|cintiq/i.test(t) }],
  console: (s, t) => /capture/i.test(t) ? ['o/splitterbox'] : s.kind === 'Handheld' || /switch|steam deck|\bally\b|handheld|legion go|claw|portal/i.test(t) ? ['m/handheld'] : /playstation 5|\bps5\b|بلايستيشن 5/i.test((s.platform || '') + t) ? ['m/ps5'] : /xbox/i.test((s.platform || '') + t) ? ['m/xboxconsole'] : ['m/retroconsole'],
  controller: (s, t) => /\brc\b|1:\d\d/i.test(t) ? null : ['m/controller', { xbox: /Xbox|Switch/.test(s.works) || /xbox|switch|8bitdo|gamesir/i.test(t) }],
  game: () => ['m/gamecase'],
  'console-acc': (s, t) => /Charging dock/.test(s.kind) || /charg|dock/i.test(t) ? ['m/chargedock'] : /Case, bag/.test(s.kind) || /\b(case|bag|cover|pouch)\b/i.test(t) ? ['h/softcase'] : /Cooling/.test(s.kind) ? ['h/coolingpad'] : /Stand/.test(s.kind) || /stand/i.test(t) ? ['m/chargedock'] : /Grips/.test(s.kind) ? ['m/controller'] : null,
  sim: (s, t) => s.kind === 'VR headset' || /\bvr\b|quest/i.test(t) ? ['m/vrheadset'] : /Seat/.test(s.kind) || /cockpit|seat|stand/i.test(t) ? ['h/racingseat'] : /Flight/.test(s.kind) || /flight|throttle|hotas|joystick|shifter|handbrake/i.test(t) ? ['m/flightstick'] : ['m/racingwheel', { pedals: s.kind !== 'Wheel' }],

  router: (s, t) => /vpn router/i.test(t) ? ['o/netswitch', { rack: true }] : s.type === 'Mesh' || /mesh|deco|orbi/i.test(t) ? ['o/mesh', { count: Math.min(3, num(s.packs, 2)) }] : /mobile|mi-?fi|pocket|portable/i.test(t) ? ['o/mobilerouter'] : ['o/router'],
  switch: (s, t) => /\bkvm\b/i.test(t) ? ['o/splitterbox'] : (n => ['o/netswitch', { ports: n, rack: /Rack/.test(s.rack) || /rack/i.test(t) || n >= 16 }])(num(s.ports, num(/(\d+)[- ‑]ports?\b/i.exec(t)?.[1], 8))),
  'access-point': (s, t) => /\brouter\b/i.test(t) ? PICK.router(s, t) : /deco|mesh wi-?fi sys/i.test(t) ? ['o/mesh'] : s.kind === 'Antenna' || /antenna/i.test(t) ? ['o/antenna'] : /extender|Powerline/.test(s.kind) || /extender|repeater|مقو/i.test(t) ? ['o/extender'] : ['o/accesspoint'],
  'net-adapter': (s, t) => s.kind === 'Bluetooth' || (/bluetooth/i.test(t) && !/wi-?fi/i.test(t)) ? ['o/bluetoothdongle'] : /inside/.test(s.kind) || /pci/i.test(t) ? ['o/wificard'] : /PoE/.test(s.kind) || /\bpoe\b/i.test(t) ? ['o/poeinjector'] : s.kind === 'Wired network' ? ['o/adapter'] : ['o/wifiusb', { antenna: /antenna|high gain|archer t/i.test(t) }],
  'net-cable': (s, t) => /patch panel/i.test(t) ? ['o/patchpanel'] : /\bpdu\b/i.test(t) ? ['o/rackpdu'] : /Cabinet/.test(s.kind) ? ['o/netcabinet'] : /Connectors/.test(s.kind) ? ['o/netplug'] : /Tools/.test(s.kind) ? ['o/crimper'] : null,
  hub: (s, t) => s.kind === 'Splitter or video switch' ? ['o/splitterbox'] : s.kind === 'USB hub' || /\bhub\b|dock/i.test(t) ? ['o/hub', { ports: Math.min(7, num(s.ports4, 4)) }] : ['o/adapter'],
  'security-cam': (s, t) => s.type === 'Recorder' || /\b(nvr|dvr|xvr|recorder)\b/i.test(t) ? ['o/recorder'] : s.type === 'Doorbell' || /doorbell|جرس/i.test(t) ? ['o/doorbell'] : s.shape === 'Bullet' || /bullet|أسطواني/i.test(t) ? ['o/bulletcam'] : s.shape === 'Turret' || /turret/i.test(t) ? ['o/turretcam'] : s.shape === 'Dome' || /dome/i.test(t) ? ['o/domecam'] : s.place !== 'Outdoor' && (s.place === 'Indoor' || s.turns || s.type === 'Wi-Fi camera') ? ['o/indoorcam'] : ['o/bulletcam'],
  ink: (s, t) => { const o = { tint: s.tint || 'Black' }; return /Ribbon/.test(s.kind) || /ribbon/i.test(t) ? ['o/ribbon'] : s.kind === 'Drum' || /\bdrum\b/i.test(t) ? ['o/drum'] : /bottle/i.test((s.kind || '') + t) ? ['o/inkbottle', o] : s.kind === 'Ink cartridge' || s.type === 'Ink' ? ['o/inkcartridge', o] : ['o/toner', o]; },
  printer: (s, t) => ['o/printer', { kind: s.type === '3D' ? '3d' : /Receipts/.test(s.paper) || /receipt|thermal/i.test(t) ? 'receipt' : /plotter/i.test((s.paper || '') + t) ? 'plotter' : /Photos/.test(s.paper) && !s.functions ? 'photo' : s.type === 'Inkjet' ? 'inkjet' : 'laser', scan: !!s.functions || /\bmfp\b|3[- ]in|all[- ]in/i.test(t), tank: !!s.tank }],
  scanner: (s, t) => s.kind === 'Flatbed' || /lide|perfection/i.test(t) ? ['o/flatbed'] : /Handheld/.test(s.kind) ? ['o/handscanner'] : ['o/feederscanner'],
  pos: (s, t) => s.kind === 'Barcode scanner' || /scanner|قارئ/i.test(t) ? ['o/handscanner'] : s.kind === 'Receipt printer' || /receipt printer/i.test(t) ? ['o/printer', { kind: 'receipt', scan: false }] : s.kind === 'Label printer' || /label printer/i.test(t) ? ['o/labelprinter'] : /Paper/.test(s.kind) || /paper|label|roll/i.test(t) ? ['o/paperrolls'] : s.kind === 'POS computer' || /\bpos\b/i.test(t) ? ['o/pos'] : null,
  ups: (s, t) => s.kind === 'Power strip' || /strip|surge|extension/i.test(t) ? ['o/powerstrip', { outlets: Math.min(8, num(s.outlets, 4)) }] : s.kind === 'Inverter' || /inverter/i.test(t) ? ['o/inverter'] : s.kind === 'Power station' ? ['o/powerstation'] : s.kind === 'Rack PDU' || /\bpdu\b/i.test(t) ? ['o/rackpdu'] : ['o/ups'],
  tech: (s, t) => /Door phone/.test(s.kind) || /intercom|door phone/i.test(t) ? ['o/intercom'] : /Shredder/.test(s.kind) && !/tape|pouch|tze/i.test(t) ? [/laminator/i.test(t) ? 'o/feederscanner' : 'o/shredder'] : s.kind === 'Remote control' && !/\br\/?c\b|\bfan\b|\blight|\bled\b/i.test(t) ? ['o/remote'] : s.kind === 'Torch' ? ['o/torch'] : s.kind === 'Calculator' ? ['o/calculator'] : /dash ?cam|dash camera/i.test(t) ? ['o/actioncam'] : /speaker/i.test(t) ? ['m/speaker'] : null,
  'smart-home': (s, t) => /Bulb/.test(s.kind) || /bulb|lamp|لمبة/i.test(t) ? ['o/bulb'] : s.kind === 'Wall switch' || /wall switch|مفتاح/i.test(t) ? ['o/wallswitch'] : /plug|socket|مقبس/i.test(t) ? ['o/smartplug'] : /Sensor/.test(s.kind) || /sensor|حساس/i.test(t) ? ['o/sensor'] : s.kind === 'Air purifier' || /purifier/i.test(t) ? ['o/airpurifier'] : s.kind === 'Door lock' || /\block\b|قفل/i.test(t) ? ['o/doorlock'] : /strip/i.test(t) ? ['h/ledstrip'] : /chromecast|tv (box|stick)/i.test(t) ? ['c/tvbox'] : /\brv\d\d|robot vacuum/i.test(t) ? ['h/robotvacuum'] : null,
  camera: (s, t) => s.kind === 'Lens' || (/\blens\b|\d+mm f/i.test(t) && !/kit|body/i.test(t)) ? ['o/lens'] : s.kind === 'Instant' || /instax|instant|polaroid/i.test(t) ? ['o/instantcamera'] : /Compact/.test(s.kind) ? ['o/compactcamera'] : ['o/slr'],
  'camera-acc': (s, t) => /Tripod/.test(s.kind) || /tripod|monopod|selfie stick|ترايبود/i.test(t) ? ['o/tripod'] : s.kind === 'Gimbal' || /gimbal|osmo mobile/i.test(t) ? ['o/gimbal'] : /Battery/.test(s.kind) || /batter/i.test(t) ? ['o/camerabattery'] : /^(?!.*\b(with|w\/|kit)\b|.*&.*bag).*\b(bag|backpack)\b/i.test(t) ? ['h/backpack'] : s.kind === 'Light' || /light|softbox|اضاءة|إضاءة/i.test(t) ? ['o/studiolight'] : /Cage/.test(s.kind) || /cage|mount|clamp/i.test(t) ? ['o/cameracage'] : null,
  drone: (s, t) => /memory card|microsd/i.test(t) ? ['c/memorycard', { micro: true }] : /selfie|tripod|extension po/i.test(t) ? ['o/tripod'] : s.kind === 'Accessory' ? ['o/cameracage'] : s.kind === 'Drone' || /\bdrone\b|mavic|\bmini \d (pro|se)|\bneo\b|\bflip\b/i.test(t) ? ['o/drone'] : s.kind === '360 camera' ? ['o/camera360'] : s.kind === 'Pocket camera' || /pocket/i.test(t) ? ['o/pocketcam'] : ['o/actioncam'],
  projector: (s, t) => s.kind === 'Projector screen' ? ['o/projectorscreen'] : /Star/.test(s.kind) || /galaxy|star|night light/i.test(t) ? ['o/nightlight'] : s.kind === 'Portable' || /mini|portable|hy\d{3}/i.test(t) ? ['o/miniprojector'] : ['o/projector'],

  mount: (s, t) => /TV wall/.test(s.kind) || (/\b(tv|wall) ?(wall )?mount|حامل (تلفزيون|شاشة)/i.test(t) && !/monitor/i.test(t)) ? ['h/tvmount'] : s.kind === 'Light bar' || /light ?bar|screenbar/i.test(t) ? ['h/lightbar'] : s.kind === 'Monitor stand' || /riser|monitor stand/i.test(t) ? ['h/monitorstand'] : s.kind === 'Monitor arm' || /\barm\b/i.test(t) ? ['h/monitorarm', { screens: Math.min(3, num(s.screens, 1)) }] : null,
  chair: (s, t) => s.kind === 'Desk' || (/\b(desk|table)\b|طاولة|مكتب\b/i.test(t) && !/chair/i.test(t)) ? ['h/desk'] : s.kind === 'Accessory' && !(/\bchair\b/i.test(t) && !/\b(mat|cushion|floor)\b/i.test(t)) ? (/foot/i.test(t) ? ['h/footrest'] : null) : s.use === 'Office' || s.material === 'Mesh' || (/office|ergonomic|mesh/i.test(t) && !/gaming/i.test(t)) ? ['h/officechair'] : ['h/gamingchair'],
  battery: (s, t) => /kindle|paperwhite/i.test(t) ? ['m/tablet', { size: 7 }] : ['h/battery', { kind: s.kind || (/cr\d{4}|coin|button|lithium 3v/i.test(t) ? 'Coin' : /\baaa\b/i.test(t) ? 'AAA' : /9v/i.test(t) ? '9V' : 'AA') }],
  'robot-vacuum': (s, t) => /\b(brush|filter|bag|mop (pad|cloth)|dust bag|accessor)/i.test(t) && !/robot vacuum/i.test(t) ? null : ['h/robotvacuum', { station: !!s.station || /omni|station|\bplus\b/i.test(t) }],
  espresso: (s, t) => /Bean-to-cup/.test(s.type) || /automatic coffee|super automatic|magnifica|eletta|dinamica/i.test(t) ? ['h/autoespresso'] : s.type === 'Portable' || /portable|nanopresso|wacaco/i.test(t) ? ['h/portableespresso'] : s.type === 'Commercial' ? ['h/proespresso'] : ['h/espresso', { grinder: !!s.grinder }],
  'capsule-machine': () => ['h/capsulemachine'],
  capsules: (s, t) => [/machine/i.test(t) ? 'h/capsulemachine' : 'h/capsules'],
  beans: () => ['h/coffeebag'], ground: () => ['h/groundcoffee'],
  grinder: (s, t) => s.type === 'Manual' || /manual|hand grinder/i.test(t) ? ['h/handgrinder'] : s.burr === 'Blade' || /blade/i.test(t) || (!s.burr && !/burr/i.test(t)) ? ['h/blademill'] : ['h/grinder'],
  'coffee-maker': () => ['h/coffeemaker'],
  turkish: (s, t) => s.kind !== 'Electric' && /\bpot\b|cezve|ركوة|غلاية/i.test(t) ? ['h/cezve'] : ['h/turkishmachine', { pots: /2/.test(s.pots) ? 2 : 1 }],
  brewer: (s, t) => s.type === 'Moka pot' || /moka/i.test(t) ? ['h/mokapot'] : s.type === 'French press' || /french press/i.test(t) ? ['h/frenchpress'] : s.type === 'AeroPress' || /aeropress/i.test(t) ? ['h/aeropress'] : ['h/pourover'],
  cups: (s, t) => s.kind === 'Travel mug' || /travel|tumbler|thermos/i.test(t) ? ['h/travelmug'] : s.kind === 'Capsule holder' ? ['h/capsuleholder'] : /machin|macchina/i.test(t) ? ['h/turkishmachine'] : ['h/cups', { small: /Espresso/.test(s.kind) || /espresso|فنجان/i.test(t), count: Math.min(2, num(s.setOf, 2)) }],
  scale: (s, t) => [s.kind === 'Scale' || /scale|ميزان/i.test(t) ? 'h/coffeescale' : 'h/kettle'],
  barista: (s, t) => [s.kind === 'Milk jug' || /jug|pitcher/i.test(t) ? 'h/milkjug' : 'h/tamper'],
  frother: s => [s.kind === 'Handheld' ? 'h/frother' : 'h/frotherjug'],
  'coffee-part': () => ['h/cleaner'], filters: () => ['h/filterpapers'], syrup: (s, t) => [/coffee maker/i.test(t) ? 'h/coffeemaker' : 'h/syrup'],
};
const SAME = { 'c/laptop': 'laptop', 'c/monitor': 'monitor', 'c/nas': 'server', 'o/netswitch': 'switch' }; // a misfiled item is then read like its real category
const FILE = { c: 'computers', m: 'mobile', o: 'office', h: 'home' };
const isCable = p => p.cat === 'cable' || (['hub', 'net-adapter', 'charger', 'net-cable', 'tech'].includes(p.cat) && !(p.cat === 'charger' && /\b(wall|car|gan|desktop|\d-?port)\b.*\bcharger\b|\bcharger\b.*\b(wall|gan|port|adapter)\b/i.test(p.title)) && /^(?!.*\b(with|and|includ\w+|built)\b.*\bcables?\b)(?!.*\+.*\bcables?\b).*\bcables?\b|^\s*(كيبل|كابل|وصلة)/i.test(p.title));

/** The model for an item: { file, shape, options } for an example shape, { file, size } for an exact one, undefined when there is none. */
const FIXED = new Set(['motherboard', 'm2', 'cpu', 'phonescreen', 'laptopscreen', 'screenprotector', 'lensprotector', 'flexpart', 'phonebattery', 'laptopbattery', 'toolkit', 'paste', 'groundcoffee', 'syrup', 'paperrolls', 'filterpapers']); // always look the same
const ODD = [ /^(?!.*robot).*\bwet\b.*\bvacuum\b|\bphone refrigeration\b|\bsubject notebook\b|\b\d-subject\b|\bmonitor protect/i, // things with no shape here, filed among things that have one
  /^(?!.*charger).*\br\/?c\b.*\b(car|truck|drone|tank)\b|\br\/c\b|\bremote control (car|truck)\b|\bstunt\b.*\bcar\b/i, /\baudio interface\b|\bscarlett\b(?=.*(interface|2i2|4i4|solo|18i))/i, /\b(ear ?piece|ear) ?speaker\b|\bloud ?speaker\b.*\b(iphone|macbook|galaxy)\b|\b(iphone|macbook)\b.*\bloud ?speaker\b/i,
  /^(?!.*\bkva\b).*\b(rail kit|slide rail)\b|\b(thinksystem|proliant|poweredge)\b.*\b(adapter|controller|caddy|backplane|heatsink|riser)\b/i,
];
export function modelFor(p) {
  const t = p.title, s = p.specs || {}, exact = EXACT.find(m => m.cats.includes(p.cat) && m.is.test(t) && !m.not.test(t)); if (exact) return exact;
  if (isCable(p) || p.cat === 'giftcard' || ODD.some(re => re.test(t))) return;
  const stray = STRAY.find(([re, , home, only]) => (only ? only.includes(p.cat) : !home.includes(p.cat)) && re.test(t)), [name, options] = (stray ? PICK[SAME[stray[1]]]?.(s, t) || [stray[1]] : PICK[p.cat]?.(s, t)) || []; if (!name) return;
  const color = colorOf(p), [f, shape] = name.split('/');
  return { file: 'shapes/' + FILE[f], shape, options: { ...options, ...(color && { color }), ...(p.paint && !FIXED.has(shape) && { paint: p.paint }) } };
}

/** A colour like #5a2137 as lightness, green to red and blue to yellow: close to how different colours look to people. */
export function lab(h) {
  const [r, g, b] = h.replace('#', '').match(/../g).map(x => { const v = parseInt(x, 16) / 255; return v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92; }), f = v => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116;
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505), y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const apart = (a, b) => { const p = lab(a), q = lab(b); return Math.hypot(...p.map((v, i) => v - q[i])); };
/** Some shapes have fixed colours. When the picture's colour is nowhere on the model, its largest surface gets it. */
function repaint(k, to) {
  const W = 14, v = k.v, area = new Map(), at = i => v.slice(i * W + 6, i * W + 9), same = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 0.004;
  for (let i = 0; i < k.n; i++) if (same(at(i), to)) return;
  for (let t = 0; t < k.i.length; t += 3) {
    const [a, b, c] = [0, 1, 2].map(q => k.i[t + q] * W), e = [0, 1, 2].map(q => v[b + q] - v[a + q]), f = [0, 1, 2].map(q => v[c + q] - v[a + q]); if (v[a + 9] < 0) continue; // lights and screens keep their colours
    const key = at(k.i[t]).join(), size = Math.hypot(e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]); area.set(key, (area.get(key) || 0) + size);
  }
  const main = [...area].sort((a, b) => b[1] - a[1])[0]?.[0].split(',').map(Number); if (main) for (let i = 0; i < k.n; i++) if (v[i * W + 9] >= 0 && same(at(i), main)) v.splice(i * W + 6, 3, ...to);
}

/** Fetches the model modelFor() chose, ready for show() in three-d.js. */
export async function load({ file, shape, options }) {
  const part = import(`./${file}.js`); if (!shape) return part;
  const [{ Kit, COLORS, plastic }, { shapes, views }] = await Promise.all([import('./shapes/kit.js'), part]), { paint, ...rest } = options;
  // paint is the colour in the item's picture. The shapes know it by its nearest name, so that name means the exact colour while this item is drawn.
  if (paint) rest.color = Object.keys(COLORS).reduce((a, b) => apart(COLORS[b], paint) < apart(COLORS[a], paint) ? b : a);
  return { build() { const k = new Kit(), c = rest.color, was = COLORS[c]; if (paint) COLORS[c] = '#' + paint; try { shapes[shape](k, rest); } finally { if (paint) COLORS[c] = was; } if (paint && !rest.clear) repaint(k, plastic('#' + paint).color); return k; }, view: { yaw: -0.5, pitch: 0.3, ...views[shape] } };
}
