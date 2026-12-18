// Per-shop settings. Shops not listed here are auto-detected:
//   Shopify feed -> WooCommerce feed -> sitemap + structured data.
// type:     shopify | woo | sitemap | crawl | cards | acs | dejabrew | skip
// include / exclude: which URLs may be product pages
// follow:   (crawl) which links to walk to find products
// must:     a product page's HTML has to match this
// text:     page has no structured data, read the <h1> and the price shown under it
// browser:  page only works with JavaScript, render it in headless Edge/Chrome
import fs from 'node:fs';

const blocked = { type: 'skip', why: 'Blocks automated access' };
const noList = { type: 'skip', why: 'No products listed online' };

export const SITES = {
  // Shops that refuse automated visitors. We respect that.
  'alrejjall.com': blocked, 'phonatech.shop': blocked, 'cellavenuestore.com': blocked, 'adawatonline.com': blocked, 'maysaloon-jo.com': blocked,
  // Pages without a usable online product list.
  'r8mobile.com': noList, 'ifor.jo': noList, 'scrollmobilejo.com': noList, 'soubtech.com': noList,
  '48specialty.com': { type: 'skip', why: 'Cafe menu only, no shop' },
  'darweesh.coffee': { type: 'skip', why: 'No prices published' },
  'gamers-cash.com': { type: 'skip', why: 'Shop only shows placeholder prices' },
  'jo.izhiman.com': { type: 'skip', why: 'Does not state which currency its prices use' },

  'whiteangeljo.com': { type: 'sitemap' },
  'jordancomputers.com': { type: 'sitemap', include: /\/en\/./ },
  'officejo.com': { type: 'sitemap', include: /\/product\// },
  'mcc-jo.com': { type: 'sitemap', include: /\/product\// },
  'drt-jo.com': { type: 'sitemap', include: /\/products\// },
  'theprofpc.com': { type: 'sitemap', text: true, include: /\/shop\// },
  'ayyadpc.com': { type: 'sitemap', include: /\/product\// },
  'platinum-jo.com': { type: 'sitemap', concurrency: 1, include: /\/items\// },
  'icenter-jo.com': { type: 'sitemap', text: true, include: /\/products\// },
  'aladdinvideogames.com': { type: 'sitemap', include: /\/products\// },
  'pcstores.com.jo': { type: 'sitemap', include: /\/en\/shop\/product\// },
  'action.jo': { type: 'sitemap', include: /\/en\/product\// },
  'isystem.jo': { type: 'sitemap', include: /\/product\// },
  'karmahtech.com': { type: 'sitemap', include: /\/shop\/(?!category)/ },
  'newtonstores.com': { type: 'sitemap', include: /\/shop\/(?!category)/ },
  'abutawileh.com': { type: 'sitemap', include: /\.com\/p\// },
  'cartivajo.com': { type: 'sitemap', include: /\/products\// },
  'bonas-jo.com': { type: 'sitemap', include: /\/product\// },
  'belmio.jo': { type: 'sitemap', include: /\/product\//, text: true },
  'ammarmobile.com': { type: 'sitemap', include: /\/product\// },
  'store.reach-tele.com': { type: 'sitemap', sitemap: '/sitemap.xml' },
  'kaffeinejo.com': { type: 'sitemap', include: /\/product\// },
  'iss.com.jo': { type: 'sitemap', exclude: /route=/ },
  'abelaelectronic.com': { type: 'sitemap', include: /\/p\// },
  'futureelectronicsjo.com': { type: 'sitemap', sitemap: '/1_en_0_sitemap.xml', include: /\/\d+-[^/]+\.html$/ },
  'jocam3d.com': { type: 'sitemap', sitemap: '/en/sitemap.xml', include: /\/en\/products\/./ },
  'amman3d.com': { type: 'sitemap', sitemap: '/store-products-sitemap.xml', include: /\/product-page\// },
  'printie3d.com': { type: 'sitemap', include: /\/en\/store\/[^/?]+$/ }, // the ?variant= pages are the same item in another colour
  // General department store: only fetch the departments Rig Hub covers.
  'dumyah.com': { type: 'sitemap', max: 6000, include: /\/en\/(?=.*(coffee|espresso|computer|laptop|phone|electronic|gaming|printer|camera|audio|headphone|tablet|smart-?watch|monitor|keyboard)).+\/.+\/.+/i },

  'toreno-jo.com': { type: 'sitemap', include: /\/product\//, browser: true },
  '51smart.co': { type: 'sitemap', include: /\/product\//, browser: true },
  'rawsmith.com': { type: 'sitemap', include: /\/(coffee|shop|product|equipment)\/./, browser: true },

  'atcsjo.com': { type: 'crawl', include: /\/product\//, follow: /\/(category|brand)\//, text: true, max: 1500 },
  'zi-jo.com': { type: 'crawl', include: /zi-jo\.com\/[^?/]{30,}$/, follow: /zi-jo\.com\/[^?]+(\?page=\d+)?$/, text: true, max: 2500 },
  'fantech-jo.com': { type: 'crawl', start: '/en', include: /\/en\/product\//, follow: /\/en\/(categor|product|shop|collection|brand)/, max: 1500 },
  'alrewaaq.com': { type: 'crawl', include: /\/product\//, follow: /\/(category|brand|products)(\/|\?|$)/, max: 6000 },
  'eshop.umniah.com': { type: 'crawl', start: '/ar/', include: /\.html$/, follow: /\.html(\?p=\d+)?$/, max: 1500 },
  'plutogamesonline.com': { type: 'crawl', start: '/en-gb', include: /\/product\//, follow: /\/en-gb\/(catalog|product)|route=product\/(category|manufacturer)/, text: true, max: 1500 },
  'fotografia-jo.com': { type: 'crawl', include: /\/product\/view\//, follow: /\/index\.php\/(?!.*(cart|wishlist|user|search|article|login))/, text: true, max: 2500 },
  'cloudsjo.com': { type: 'crawl', include: /\/product\//, follow: /\/(category|browse|canon)/, text: true, max: 800 },
  'samsung.com': { type: 'crawl', start: '/levant/', include: /\/levant\/.+-(sm|ef|ep|eb|gp|qa|ua|hw|ls|lc|mu|et|ej)-?[a-z0-9]+\/?$/i, follow: /\/levant\/(smartphones|tablets|watches|audio|mobile|computers|monitors|tvs|memory)/, max: 800 },
  'nespresso.com': { type: 'crawl', start: '/jo/en/home', include: /\/jo\/en\/(?!static|checkout|customer|stores|recipes|offer|discover|home)/, follow: /\/jo\/en\/(coffee|accessories|pro)/, must: /catalog-product-view/, text: true, max: 400 },
  'cr-jo.com': { type: 'crawl', include: /\/products?\/./, follow: /\/(category|products)/, browser: true, text: true, max: 1200 },
  'eshop.jo.zain.com': { type: 'cards', start: '/en', include: /\/en\/(?!services|contact|about)[a-z0-9-]+$/, box: 'data-productid="', link: /href="([^"]+)" title="Show details for ([^"]+)"/, browser: true },
  'apex-amman.com': { type: 'cards', include: /\/store\//, box: 'class="e-commerce-product-box', link: /product-title"><a[^>]*href="([^"]+)"[^>]*>([^<]+)/, browser: true },
  'acs-jordan.com': { type: 'acs' },
  'dejabrew-jo.com': { type: 'dejabrew' },
};

export const NAMES = {
  'os-jo.com': 'Oriental Store', 'igeekjo.com': 'iGeek', 'whiteangeljo.com': 'White Angel', 'gameonjo.com': 'Game On', 'apex-amman.com': 'Apex',
  'ayyadpc.com': 'Ayyad PC', 'eagleco.net': 'Eagle Computer', 'sammanpc.com': 'Samman PC', 'zi-jo.com': 'Zi-Jo', 'citycenter.jo': 'City Center',
  'officejo.com': 'OfficeJo', 'jordancomputers.com': 'Computers Mall', 'compujordan.com': 'Compu Jordan', 'gts.jo': 'GTS', 'gds.jo': 'Green Dara Stars',
  'iss.com.jo': 'ISS', 'mcc-jo.com': 'Midas Computer Center', 'jo-cell.com': 'Jo Cell', 'maysaloon-jo.com': 'Maysaloon', 'drt-jo.com': 'Digital Ring (DRT)',
  'numberonestore.net': 'Number One Store', 'theprofpc.com': 'The Professional', 'pccircle.com': 'PC Circle', 'smartsystems.jo': 'Smart Systems',
  'midteks.com': 'MIDTeks', 'cr-jo.com': 'C-Road Computer', 'alrejjall.com': 'Al Rejjall', 'wetechjo.com': 'WeTech', 'soubtech.com': 'Soub Tech',
  'atcsjo.com': 'Arrow & Thunder', 'store.pcyard.net': 'PC Yard', 'compume.jo': 'CompuMe', 'cse.jo': 'CSE', 'almohanadtech.com': 'Almohanad Tech',
  'toreno-jo.com': 'Napoli Torino', 'acs-jordan.com': 'Al Saleh (ACS)', 'geniusmindpc.com': 'Genius Mind', 'jarirstore.com': 'Jarir Store',
  'jaziahtech.com': 'Jaziah Tech', 'nasertech.com': 'Naser Tech', 'aladdinvideogames.com': 'Aladdin Video Games', 'pro4card.com': 'Pro4Card',
  'gamers-cash.com': 'Gamers Cash', 'funtouchjo.com': 'Fun Touch', 'fantech-jo.com': 'Fantech JO', 'fantechjordan.com': 'Fantech Jordan',
  'platinum-jo.com': 'Platinum', 'alrewaaq.com': 'Al Rewaaq', 'ammanzone.com': 'Amman Zone', 'amman-store.store': 'Amman Store',
  'pcstores.com.jo': 'PC Stores', 'icenter-jo.com': 'iCenter', 'iservicejo.com': 'iService', 'smartbuy-me.com': 'SmartBuy', 'leaders.jo': 'Leaders Center',
  'dna.jo': 'DNA', 'action.jo': 'Action', 'isystem.jo': 'iSystem', 'cellbay.jo': 'Cell Bay', 'estorejo.com': 'E-Store', 'alaryanmobile.com': 'Al Aryan Mobile',
  'scrollmobilejo.com': 'Scroll Mobile', 'limamobilejordan.com': 'Lima Mobile', 'signalsjo.com': 'Signals', 'r8mobile.com': 'R8 Mobile', 'ifor.jo': 'iFor',
  'ammarmobile.com': 'Ammar Mobile', 'karmahtech.com': 'Karmah Tech', 'phonatech.shop': 'Phonatech', 'h4mjo.com': 'H4M', 'cellavenuestore.com': 'Cell Avenue',
  'jo.bcitechstore.com': 'BCI Tech Store', 'samsung.com': 'Samsung', 'store.reach-tele.com': 'Reach', 'eshop.jo.zain.com': 'Zain', 'eshop.orange.jo': 'Orange',
  'eshop.umniah.com': 'Umniah', 'ammancart.com': 'Amman Cart', 'catchyjo.net': 'Catchy', 'rock-store.net': 'Rock Store', 'ward.jo': 'WARD',
  'yellowstore.jo': 'Yellow Store', '51smart.co': '51Smart', 'teqane.com': 'Teqane', 'jopanda.com': 'JoPanda', 'xmart.jo': 'Xmart',
  'plutogamesonline.com': 'Pluto Games', 'youcamjor.com': 'YouCam', 'fotografia-jo.com': 'Fotografia', 'cloudsjo.com': 'Clouds (Canon)',
  'abutawileh.com': 'Abu Tawileh', 'newtonstores.com': 'Newton Stores', 'cartivajo.com': 'Cartiva', 'bunni.coffee': 'Bunni Coffee',
  'dimitriscoffee.com': "Dimitri's Coffee", 'jfnasr.com': 'JF Nasr', 'neboroastery.com': 'Nebo Roastery', 'bonas-jo.com': 'Bonas Roastery',
  'dejabrew-jo.com': 'DejaBrew', 'kaffeinejo.com': 'Kaffeine', 'rawsmith.com': 'Raw Smith', 'darweesh.coffee': 'Darweesh Coffee',
  '48specialty.com': '48 Specialty', 'jo.izhiman.com': 'Izhiman', 'illyjo.com': 'illy Jordan', 'nespresso.com': 'Nespresso', 'belmio.jo': 'Belmio',
  'wholeandall.com': 'Whole and All', 'adawatonline.com': 'Adawat', 'philipsjordan.com': 'Philips Jordan', 'bambinijo.com': 'Bambini',
  'brandatjordan.com': 'Brandat', 'jafarshop.com': 'Jafar Shop', 'dumyah.com': 'Dumyah',
  'waslleh.com': 'Waslleh', 'abelaelectronic.com': 'Abela Electronics', 'futureelectronicsjo.com': 'Future Electronics', 'jocam3d.com': 'JOCAM 3D',
  'printie3d.com': 'PRINTie 3D', 'amman3d.com': 'Amman3D', 'carezmajo.com': 'Carezma',
};

// Shops whose terms of use forbid bots, scraping or automated data collection (checked 13 December 2026).
// Rig Hub does not read them. To add one back, get the shop's written permission first, then remove it here.
export const NO_BOTS = ['ammanzone.com', 'bambinijo.com', 'brandatjordan.com', 'catchyjo.net', 'compume.jo', 'dimitriscoffee.com', 'dumyah.com', 'funtouchjo.com', 'gameonjo.com', 'jafarshop.com',
  'jarirstore.com', 'jo-cell.com', 'nasertech.com', 'neboroastery.com', 'pro4card.com', 'rock-store.net', 'sammanpc.com', 'teqane.com', 'wholeandall.com', 'yellowstore.jo'];
// Looked at on 18 December 2026 and left out on purpose: their terms forbid scraping, or copying or linking to the site without permission.
NO_BOTS.push('thetargetjo.com', 'karaz-store-jo.com', 'ammanhardware.com', 'murjan-jo.com');
for (const h of NO_BOTS) SITES[h] = { type: 'skip', why: 'Its terms do not allow automated collection' };

export const hostOf = u => new URL(u).hostname.toLowerCase().replace(/^www\./, '');

export function loadSites(file) {
  const seen = new Map();
  for (const url of fs.readFileSync(file, 'utf8').split(/\s+/)) {
    if (!/^https?:\/\//.test(url)) continue;
    const host = hostOf(url);
    if (!seen.has(host)) seen.set(host, { host, url, origin: new URL(url).origin, name: NAMES[host] || host, ...(SITES[host] || {}) });
  }
  return [...seen.values()];
}
