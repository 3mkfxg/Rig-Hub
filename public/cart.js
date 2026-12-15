// Turns the cart into a text file or an Excel workbook, in the browser, with no libraries.
// `tr` translates the fixed words (see lang.js) and `rtl` makes the sheet run from right to left.
// A line is { title, category, brand, shop, qty, price, stock, url }. price is null when the shop gives none.

/** Only lines that can be bought now, at a known price, count towards the total. */
export const counts = l => l.price != null && l.stock !== 0;
const cents = n => Math.round(n * 100) / 100;
export const lineTotal = l => cents(l.price * l.qty);
export const cartTotal = lines => cents(lines.filter(counts).reduce((sum, l) => sum + l.price * l.qty, 0));
const stockName = s => s === 1 ? 'In stock' : s === 0 ? 'Out of stock' : 'Not stated';
const money = n => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const day = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const fileName = (ext, date = new Date()) => `rig-hub-cart-${day(date)}.${ext}`;
const english = (s, vars = {}) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k]);
export const NOTE = 'Prices can change and do not include delivery. Check the shop before you buy.';

export function toText(lines, date = new Date(), tr = english) {
  const out = [tr('RIG HUB SHOPPING CART'), day(date), ''];
  lines.forEach((l, i) => {
    out.push(`${i + 1}. ${l.title}`, `   ${tr('Shop')}: ${l.shop}`, `   ${tr('Quantity')}: ${l.qty}`,
      `   ${tr('Price')}: ${l.price == null ? tr('On request') : l.qty > 1 ? tr('{one} JOD each, {all} JOD together', { one: money(l.price), all: money(lineTotal(l)) }) : `${money(l.price)} ${tr('JOD')}`}`,
      `   ${tr('Stock')}: ${tr(stockName(l.stock))}${counts(l) ? '' : ` ${tr('(not in the total)')}`}`, `   ${tr('Link')}: ${l.url}`, '');
  });
  out.push(`${tr('TOTAL')}: ${money(cartTotal(lines))} ${tr('JOD')}`, '', tr(NOTE), '');
  return '﻿' + out.join('\r\n'); // the mark makes Arabic names open correctly everywhere
}

// ---------------------------------------------------------------- Excel
const xml = v => String(v ?? '').replace(/[^\t\n\r\x20-퟿-�\u{10000}-\u{10ffff}]/gu, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'http://schemas.openxmlformats.org/', MAIN = NS + 'spreadsheetml/2006/main', REL = NS + 'officeDocument/2006/relationships', PKG = NS + 'package/2006/';
const STYLES = `<styleSheet xmlns="${MAIN}"><fonts count="4"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><u/><color rgb="FF95501C"/><sz val="11"/><name val="Calibri"/></font></fonts>
<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF3E2619"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF2E8DA"/></patternFill></fill></fills>
<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="7"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="2" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="4" fontId="2" fillId="3" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1"/></cellXfs></styleSheet>`;

export function toXlsx(lines, date = new Date(), tr = english, rtl = false) {
  const text = (ref, v, s = 0) => `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`, num = (ref, v, s = 0, f = '') => `<c r="${ref}" s="${s}">${f ? `<f>${f}</f>` : ''}<v>${v}</v></c>`;
  const rows = [`<row r="1">${[tr('Item'), tr('Category'), tr('Brand'), tr('Shop'), tr('Quantity'), tr('Price (JOD)'), tr('Total (JOD)'), tr('Stock'), tr('Link')].map((h, i) => text('ABCDEFGHI'[i] + 1, h, 1)).join('')}</row>`], links = [];
  lines.forEach((l, i) => {
    const r = i + 2, web = /^https?:\/\//i.test(l.url || ''); if (web) links.push([`I${r}`, l.url]);
    rows.push(`<row r="${r}">${text('A' + r, l.title, 3)}${text('B' + r, l.category)}${text('C' + r, l.brand)}${text('D' + r, l.shop)}${num('E' + r, l.qty)}${l.price == null ? text('F' + r, tr('On request')) : num('F' + r, l.price, 2)}${counts(l) ? num('G' + r, lineTotal(l), 2, `E${r}*F${r}`) : text('G' + r, tr('Not in total'))}${text('H' + r, tr(stockName(l.stock)))}${web ? text('I' + r, tr('Open in shop'), 4) : ''}</row>`);
  });
  const last = lines.length + 1, t = last + 1;
  rows.push(`<row r="${t}">${text('A' + t, tr('Total'), 5)}${['B', 'C', 'D', 'E', 'F'].map(c => `<c r="${c}${t}" s="5"/>`).join('')}${num('G' + t, cartTotal(lines), 6, `SUM(G2:G${last})`)}</row>`, `<row r="${t + 2}">${text('A' + (t + 2), `Rig Hub, ${day(date)}. ${tr(NOTE)}`)}</row>`);
  const sheet = `<worksheet xmlns="${MAIN}" xmlns:r="${REL}"><sheetViews><sheetView${rtl ? ' rightToLeft="1"' : ''} workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${[60, 22, 16, 22, 10, 13, 13, 14, 15].map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.join('')}</sheetData>${links.length ? `<hyperlinks>${links.map(([ref], i) => `<hyperlink ref="${ref}" r:id="rId${i + 1}"/>`).join('')}</hyperlinks>` : ''}</worksheet>`;
  const rels = list => `<Relationships xmlns="${PKG}relationships">${list.join('')}</Relationships>`, type = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
  return zip({
    '[Content_Types].xml': `<Types xmlns="${PKG}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${type}sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${type}worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${type}styles+xml"/></Types>`,
    '_rels/.rels': rels([`<Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/>`]),
    'xl/workbook.xml': `<workbook xmlns="${MAIN}" xmlns:r="${REL}"><sheets><sheet name="Cart" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': rels([`<Relationship Id="rId1" Type="${REL}/worksheet" Target="worksheets/sheet1.xml"/>`, `<Relationship Id="rId2" Type="${REL}/styles" Target="styles.xml"/>`]),
    'xl/styles.xml': STYLES,
    'xl/worksheets/sheet1.xml': sheet,
    ...(links.length ? { 'xl/worksheets/_rels/sheet1.xml.rels': rels(links.map(([, url], i) => `<Relationship Id="rId${i + 1}" Type="${REL}/hyperlink" Target="${xml(url)}" TargetMode="External"/>`)) } : {}),
  });
}

const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc32 = b => { let c = ~0; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
/** A plain zip without compression, which is all an .xlsx needs. */
function zip(files) {
  const enc = new TextEncoder(), parts = [], dir = []; let at = 0, dirSize = 0;
  const head = (sig, size, fill) => { const b = new Uint8Array(size), v = new DataView(b.buffer); v.setUint32(0, sig, true); fill((o, x) => v.setUint16(o, x, true), (o, x) => v.setUint32(o, x, true)); return b; };
  for (const [name, body] of Object.entries(files)) {
    const n = enc.encode(name), d = enc.encode(HEAD + body), crc = crc32(d);
    const shared = (o, u16, u32) => { u16(o, 20); u16(o + 8, 0x21); u32(o + 10, crc); u32(o + 14, d.length); u32(o + 18, d.length); u16(o + 22, n.length); };
    parts.push(head(0x04034b50, 30, (a, b) => shared(4, a, b)), n, d);
    const entry = head(0x02014b50, 46, (a, b) => { a(4, 20); shared(6, a, b); b(42, at); });
    dir.push(entry, n); at += 30 + n.length + d.length; dirSize += 46 + n.length;
  }
  const total = Object.keys(files).length, end = head(0x06054b50, 22, (a, b) => { a(8, total); a(10, total); b(12, dirSize); b(16, at); });
  const all = [...parts, ...dir, end], out = new Uint8Array(at + dirSize + 22); let o = 0; for (const p of all) { out.set(p, o); o += p.length; }
  return out;
}
