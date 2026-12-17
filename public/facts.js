// Reads what the shops say about one item (title, specs, description, the names other shops use) and turns it into details for its 3D model:
// ports, screen curve, buttons, antennas, which phone it is. Nothing is guessed: what no shop mentions stays unknown and is not drawn.
const WORD = { one: 1, single: 1, two: 2, dual: 2, double: 2, three: 3, triple: 3, four: 4, quad: 4, five: 5, six: 6, seven: 7, eight: 8 };
const count = v => WORD[String(v).toLowerCase()] || +v || 0, N = '(\\d{1,2}|one|two|dual|three|triple|four|quad|five|six|seven|eight)';
const KIND = { // in the order they are drawn
  power: null, hdmi: '(?:full[- ]size )?(?:mini |micro )?hdmi', dp: '(?:mini ?)?display ?-?ports?|\\bdp\\b', usbc: '(?:usb[- ]?(?:[234](?:\\.\\d)?)?[- ]?(?:gen ?\\d(?: ?x ?\\d)?)?[- ]?)?type[- ]?c|usb[- ]?c\\b|thunderbolt',
  usba: 'usb[- ]?(?:type[- ]?)?a\\b|usb(?:[- ]?[23](?:\\.\\d)?)(?:[- ]?gen ?\\d(?: ?x ?\\d)?)?(?![\\d.]|[- ]*(?:usb[- ]?)?(?:type[- ]?)?c\\b)', vga: 'vga|d-sub', dvi: 'dvi(?:-[di])?', lan: 'rj-?45|ethernet(?: port)?|lan ports?', audio: '(?:3\\.5 ?mm|headphone|audio)[- ]?(?:audio |headphone |stereo )?(?:jack|port|out|combo)|headphones?\\/mic\\w*|aux\\b', sd: '\\b(?:micro ?)?sd(?:hc|xc)?(?: ?\\/ ?(?:micro ?sd|tf))?(?: media)? ?(?:card)?(?: (?:reader|slot))',
};
/** Sockets named in t: { list: ['hdmi', 'hdmi', 'dp'], counted: every number was stated }. `only` limits the kinds. */
export function portsIn(t, only, max = 6) {
  const list = []; let counted = true; const from = t.replace(/[®™©]/g, '').replace(/\bto (?:usb|hdmi|lightning|type)[\w -]*cable/gi, ' ').replace(/\b(usb-?[ac]|type-?c|hdmi|vga|displayport)[\w/ -]{0,14}(cable|cord)s?\b/gi, ' ').replace(/(?:hdmi|vga|dvi|display ?port) ?: ?no\b|\bno (?:hdmi|vga|dvi|usb)\b/gi, ' ');
  for (const k of only) {
    const K = KIND[k], any = new RegExp(K, 'i'); if (!any.test(from)) continue;
    let n = 0; const seen = re => { for (const m of from.matchAll(re)) n = Math.max(n, count(m[1])); };
    seen(new RegExp(`(?<![\\d.,]|gen ?|hdmi ?|usb ?|type ?|[vw] ?)\\b${N} ?(?:[x×*] ?)?(?:native |full |fast |high-speed )?(?:${K})`, 'gi')); seen(new RegExp(`(?:${K})(?: (?:ports?|inputs?|outputs?))? ?(?:: ?|[x×*(] ?)${N}(?![\\d.]|\\w)`, 'gi')); // "2 x HDMI" and "HDMI ports: 2"
    if (!n || n > 8) { n = 1; counted = false; } for (let i = 0; i < Math.min(n, 4); i++) list.push(k);
  }
  return list.length ? { list: list.slice(0, max), counted } : null;
}
const number = (t, ...res) => { for (const re of res) { const m = re.exec(t), n = m && count(m[1]); if (n) return n; } };

/** Which phone design the title names. */
export function lookOf(t) {
  const i = /iphone\s?(\d{1,2}|x[rs]?\b|se|air)\s?(pro|plus|mini|e\b)?/i.exec(t);
  if (i) {
    const g = i[1].toLowerCase(), n = +g, v = (i[2] || '').toLowerCase();
    if (g === 'air') return 'iphone-air'; if (g === 'se' || (n && n < 9)) return 'iphone-se'; if (/^x|^10$/.test(g)) return 'iphone-x';
    if (v === 'pro') return n >= 17 ? 'iphone-17pro' : 'iphone-pro'; if (v === 'e') return 'iphone-16e';
    return n >= 17 ? 'iphone-17' : n === 16 ? 'iphone-16' : n >= 13 ? 'iphone-13' : n === 12 ? 'iphone-12' : 'iphone-11';
  }
  if (/\bs2\d ?\+? ?(?:5g )?ultra|galaxy note/i.test(t)) return 'galaxy-ultra'; if (/\bgalaxy s\d|\bs2\d(?:\+| plus| fe)?\b/i.test(t)) return 'galaxy-s';
  if (/galaxy ?[amf] ?\d|samsung ?(?:galaxy )?[amf]\d\d/i.test(t)) return 'galaxy-a'; if (/pixel/i.test(t)) return 'pixel'; if (/\bxiaomi 1[3-7]t? ?ultra/i.test(t)) return 'xiaomi-round';
  if (/redmi|poco|xiaomi/i.test(t)) return 'redmi'; if (/honor/i.test(t)) return 'honor';
}
const IPHONE = [[/1[67] pro max|18 pro max/i, 6.9], [/pro max|1[456] plus/i, 6.7], [/1[678] pro|\b17\b/i, 6.3], [/air/i, 6.5], [/mini/i, 5.4], [/\bse\b|\b[678]\b/i, 4.7], [/iphone/i, 6.1]];

/** { options for the shape, list of [label, value] shown under the model, missing: 'ports' | 'buttons' when shoppers would expect them but no shop says, example: true when a number in the shape is only a typical one }. */
export function factsOf(p, shape) {
  if (p.facts) return p.facts; // already read from the shops' full texts when the catalog was built
  const s = p.specs || {}, title = p.title, t = [title, ...(p.offers || []).map(o => o.t), p.full || p.desc].filter(Boolean).join(' . '), options = {}, list = []; let missing, example;
  const ports = (only, max) => { const r = portsIn(t, only, max); if (r) { options.ports = r.list; list.push(['Ports', r]); } else missing = 'ports'; };
  const set = (key, label, value, shown = value) => { if (value) { options[key] = value; if (label) list.push([label, String(shown)]); } };
  switch (shape) {
    case 'monitor': { const r = +/\b(\d{3,4}) ?R\b/.exec(t)?.[1]; if (r >= 800 && r <= 4000) { options.curved = true; set('curve', 'Curve', r, r + 'R'); } else if (s.curved) list.push(['Curve', 'Curved']);
      const inch = parseFloat(s.size) || 0; if (inch >= 49 || [34, 35, 38, 39, 45].includes(inch) || s.wide || /ultra ?-?wide|21:9|32:9|3440|5120 ?[x×] ?1440|\bd[qu]hd\b|uwqhd/i.test(t)) options.wide = true; if (s.kind === 'Gaming') options.foot = 'v';
      if (/odyssey/i.test(title) && /\bg9\b|\bg9[35]\w*|\b[cd]g9\d+/i.test(t) && inch >= 49) { options.curved = true; if (/oled/i.test(title)) { options.curve ||= 1800; Object.assign(options, { shell: 'Silver', base: 'Silver', foot: 'plate', halo: true }); } else { options.curve ||= 1000; Object.assign(options, { shell: 'White', halo: true, foot: 'v' }); } } ports(['hdmi', 'dp', 'usbc', 'usba', 'vga', 'dvi', 'audio']); break; }
    case 'tv': case 'tvbox': ports(['hdmi', 'usba', 'lan']); break;
    case 'projector': ports(['hdmi', 'vga', 'usba', 'usbc', 'audio']); break;
    case 'laptop': if (/macbook|\bmac\b/i.test(title)) options.mac = true; ports(['hdmi', 'usbc', 'usba', 'lan', 'sd', 'audio'], 9); break;
    case 'tower': case 'office': case 'minipc': case 'aio': { const r = portsIn(t, ['hdmi', 'dp', 'usbc', 'usba', 'lan', 'audio'], 10); if (r && p.cat === 'desktop') { options.ports = r.list; list.push(['Ports', r]); } break; }
    case 'gpu': ports(['hdmi', 'dp', 'dvi', 'vga', 'usbc'], 5); set('fans', 'Fans', parseInt(s.fans) || 0); break;
    case 'motherboard': if (parseInt(s.ramSlots)) set('slots', 'RAM slots', parseInt(s.ramSlots)); else { options.slots = /Mini/.test(s.board) ? 2 : 4; example = true; } set('m2', 'M.2 slots', parseInt(s.m2) || 0); { const r = portsIn(t, ['hdmi', 'dp', 'usbc', 'vga', 'dvi', 'lan'], 8); if (r) { options.ports = r.list; list.push(['Ports', r]); } } break;
    case 'nas': set('bays', 'Bays', parseInt(s.bays) || 0); break;
    case 'mouse': { const n = number(t, new RegExp(`\\b${N}[ -](?:programmable |macro |custom\\w* |tactile |silent )*(?:buttons?|keys)\\b`, 'i'), new RegExp(`buttons? ?(?:number|count)? ?: ?${N}\\b`, 'i'), new RegExp(`\\b${N}D\\b`)); if (n >= 2 && n <= 20) set('buttons', 'Buttons', n); else missing = 'buttons'; break; }
    case 'keyboard': if (/\b(?:volume|multi\w*|control|rotary|metal) ?(?:knob|wheel|dial|roller)|\bknob\b/i.test(t)) set('wheel', 'Volume knob', true, 'Yes'); break;
    case 'headphones': {
      const n = number(t, new RegExp(`\\b${N} (?:control |physical |multi\\w* )?buttons?\\b`, 'i')); if (n > 1 && n <= 8) set('buttons', 'Buttons', n); else missing = 'buttons';
      if (/volume (?:wheel|dial|knob|slider)|scroll wheel/i.test(t)) set('wheel', 'Volume wheel', true, 'Yes'); if (/3\.5 ?mm|\baux\b/i.test(t) || /3\.5/.test(s.plug)) set('jack', '3.5 mm plug', true, 'Yes'); if (/usb[- ]?c|type[- ]?c/i.test(t)) set('usbc', 'USB-C', true, 'Yes');
      const boom = /detachable|removable (?:mic|noise)/i.test(t) ? 'detachable' : /flip[- ](?:up|to|down)|retractable/i.test(t) ? 'flip' : ''; if (options.mic !== false && boom) set('boom', 'Microphone', boom, boom === 'flip' ? 'Moves away' : 'Comes off');
      if (/on[- ]ear/i.test((s.kind || '') + title) && !/over/i.test(title)) options.onear = true; break;
    }
    case 'phone': case 'phonecase': case 'phoneback': { const look = lookOf(title); if (look) options.look = look; if (/iphone/i.test(title)) options.size = IPHONE.find(([re]) => re.test(title))[1]; else options.size = { 'Under 6"': 5.6, '6 to 6.3"': 6.2, '6.4 to 6.6"': 6.5, '6.7 to 6.8"': 6.75, '6.9" and up': 6.9 }[s.screen] || 6.5; if (shape === 'phone') { options.port = /iphone\s?(?:[5-9]\b|1[0-4]\b|x|se)/i.test(title) ? 'lightning' : 'usbc'; } break; }
    case 'wallcharger': case 'carcharger': case 'powerbank': {
      const c = number(title, /\b(\d) ?(?:x ?)?c(?: ?\+| ?\d? ?a\b)/i), a = number(title, /\b(\d) ?a\b(?!\d|mp|h)/i), all = parseInt(s.ports4) || number(title, new RegExp(`\\b${N}[- ]ports?\\b`, 'i'));
      let r = c ? { list: [...Array(Math.min(4, c)).fill('usbc'), ...Array(Math.min(4, a || 0)).fill('usba')], counted: true } : portsIn(t, ['usbc', 'usba'], 6);
      if (!r && s.out) r = { list: s.out.split(' and ').map(x => x === 'USB-A' ? 'usba' : 'usbc'), counted: false };
      if (r && all && all <= 8 && r.list.length !== all) { while (r.list.length < all) r.list.push(r.list.at(-1)); r.list.length = all; r.mixed = true; }
      if (r) { options.ports = r.list; if (r.mixed) list.push(['Ports', String(all)]); else list.push(['Ports', r]); } else { missing = 'ports'; options.ports = []; }
      if (shape === 'powerbank') { const mah = parseInt(String(s.capacity || '').replace(/,/g, '')); if (mah) set('size', 'Capacity', mah, mah.toLocaleString('en') + ' mAh'); if (s.lcd) set('screen', 'Battery screen', true, 'Yes'); } break;
    }
    case 'hub': case 'splitterbox': { const r = portsIn(t.replace(/\d+[- ]?in[- ]?(?:1|one)\b/gi, ' ').replace(/\b(?:usb[- ]?)?(?:type[- ]?)?c\b(?= (?:to|hub|dock|data|multi|adapter|docking|splitter)\b)|usb ?3(?:\.\d)?(?= (?:hub|data hub))/gi, ' '), ['hdmi', 'dp', 'vga', 'lan', 'usba', 'usbc', 'sd', 'audio'], 12); options.plug = /lightning/i.test(title) ? 'lightning' : /usb[- ]?c|type[- ]?c/i.test(title) ? 'usbc' : 'usba'; if (r && (r.list.length > 1 || shape === 'splitterbox')) { options.ports = r.list; list.push(['Ports', r]); } else missing = 'ports'; break; }
    case 'adapter': { const name = x => ['hdmi', 'dp', 'usbc', 'usba', 'vga', 'dvi', 'lan'].find(k => new RegExp(KIND[k], 'i').test(x)) || (/lightning/i.test(x) ? 'lightning' : /3\.5|aux|audio|jack|headphone/i.test(x) ? 'audio' : /\busb\b/i.test(x) ? 'usba' : undefined), [a, ...b] = title.split(/\bto\b/i); if (b.length) { options.from = name(a); options.to = name(b.join(' ')); if (options.from && options.to) list.push(['Plug and socket', { list: [options.from, options.to], join: ' → ' }]); } break; }
    case 'router': { const n = number(t, new RegExp(`\\b${N} ?(?:[x×] ?)?(?:\\d+ ?dbi )?(?:(?:external|high[- ]gain|fixed|omni\\S*|detachable|multi-directional|dual[- ]band|gain|\\d+dbi) )*antennas?`, 'i')); if (n && n <= 8) set('antennas', 'Antennas', n); else example = true; const l = number(t, new RegExp(`\\b${N} ?(?:[x×] ?)?(?:(?:gigabit|ethernet|10\\/100\\S*|fast|2\\.5\\S*) )*(?:lan|ethernet|rj-?45)(?: ports?)?`, 'i')); if (l && l <= 8) set('lan', 'LAN ports', l); else missing = 'ports'; break; }
    case 'netswitch': { const n = parseInt(s.ports) || number(title, /(\d{1,2})[- ‑]?ports?\b/i); if (n) set('ports', 'LAN ports', n); else missing = 'ports'; const f = number(t, /\b(\d{1,2}) ?(?:[x×] ?)?(?:gigabit |10g |1g )*sfp/i); if (f && f <= 8) set('sfp', 'Fibre ports (SFP)', f); break; }
    case 'powerstrip': case 'ups': { const n = parseInt(s.outlets) || number(t, new RegExp(`\\b${N}[ -](?:\\w+ )?(?:outlets?|sockets?)\\b`, 'i')); if (n && n <= 12) set('outlets', 'Outlets', n); else if (shape === 'powerstrip') example = true; if (shape === 'powerstrip') { const r = portsIn(t, ['usbc', 'usba']); if (r) { options.ports = r.list; list.push(['Ports', r]); } } break; }
    case 'controller': if (s.paddles) { const n = number(t, new RegExp(`\\b${N} (?:\\w+ )?(?:paddles|back buttons|rear buttons)`, 'i')) || 2; options.paddles = n; list.push(['Back buttons', 'Yes']); } break;
    case 'casefan': case 'liquidcooler': { const n = parseInt(s.fans); if (n) list.push(['Fans', String(n)]); break; }
    case 'external': case 'enclosure': { const r = portsIn(t, ['usbc']); if (r) options.ports = ['usbc']; break; }
  }
  return { options, list, ...(missing && { missing }), ...(example && { example }) };
}
