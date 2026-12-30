// Puts the pages online with Cloudflare Pages.
//   npm run publish-site    the real website. Stops unless you are on the main branch and every test passes.
//   npm run preview-site    a separate test address, with its own ads (TEST_BANNERS and TEST_ADS) instead of the real ones. The real website is not touched.
// Add  -- --dry-run  to either one to do everything except the upload.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { DIST, buildSite } from './site.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), PROJECT = 'righub', LIVE = 'main', PREVIEW = 'test';

/** Why the real website must not be published from this branch, or '' when it may be. */
export const branchProblem = branch => branch === LIVE ? '' : `You are on ${branch ? `the "${branch}" branch` : 'no branch'}. The real website is only published from "${LIVE}".`;

/** The text of ads.js with the banners off. Fails instead of letting the real banners onto the test address. */
export function adsOff(text) {
  const on = /^(\s*on:\s*)(true|false)\b/m;
  if (!on.test(text)) throw new Error('Could not find the "on" setting in public/ads.js');
  return text.replace(on, '$1false');
}

/** Addresses of ad scripts to try on the test address only. Empty means no ads there. */
const TEST_ADS = [
  'https://bauval.org/14/5f153b13838c7530adffda3ec5509c8c',  // Social Bar
  'https://abscloud.org/1/c7b937d380b4b0583d0702dc68fff8c4', // Popunder: a click anywhere can open an ad page
];
/** These units load code from many changing addresses, so the test address needs looser rules than the real website. */
const TEST_CSP = "default-src 'self' https: data: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval' https: blob:; style-src 'self' 'unsafe-inline' https:; connect-src 'self' https: wss:; frame-ancestors 'self'; object-src 'none'; base-uri 'self'";

/** The test address has its own Adsterra units: the key to use in each ad page there. Empty means no banners there. */
export const TEST_BANNERS = {
  'ad-wide': '9ebf35a3df8822d2f4f67ef6f237baf3',   // 728x90
  'ad-medium': 'db136441cddfdaa018f608691b775ec6', // 468x60
  'ad-narrow': '805fe4e770eb9f540d92ed4699db9b87', // 320x50
  'ad-box': 'cec3e716422d5b863acd578556e576e7',    // 300x250
  'ad-tall': '4bfe9b59159454813ea6d72dce3ba3ed',   // 160x600
  'ad-short': 'bef7b4c64b4b269db5cc14bb6228679e',  // 160x300
  'ad-native': '141068b531694cf1f4ed97e86b3537f0', // Native Banner
};

/** An ad page with its unit key replaced. Fails instead of letting a real unit run on the test address. */
export function withKey(html, key) {
  const keys = new Set(html.match(/\b[0-9a-f]{32}\b/g));
  if (keys.size !== 1) throw new Error('Expected one ad key in the ad page, found ' + keys.size);
  return html.replaceAll([...keys][0], key);
}

/** The text of ads.js with exactly the given ad pages on. */
export function adsOn(text, pages = Object.keys(TEST_BANNERS)) {
  let out = adsOff(text).replace(/^(\s*on:\s*)false\b/m, '$1true');
  for (const page of pages) {
    const spot = new RegExp(`^(\\s*${page.slice(3)}: \\{ page: )'[^']*'`, 'm');
    if (!spot.test(out)) throw new Error(`Could not find the spot for ${page} in public/ads.js`);
    out = out.replace(spot, `$1'/${page}'`);
  }
  return out;
}

/** Changes the finished pages of the test copy so the test ads can run. Fails if a page no longer looks as expected. */
export function withTestAds({ html, headers, app }, ads = TEST_ADS) {
  if (!ads.length) return { html, headers, app };
  const swap = (text, from, to) => { if (text.split(from).length !== 2) throw new Error(`Could not add the test ads: expected "${from}" once`); return text.replace(from, () => to); };
  const csp = headers.match(/^  Content-Security-Policy: .+$/m)?.[0]; if (!csp) throw new Error('Could not add the test ads: no Content-Security-Policy in public/_headers');
  return {
    html: swap(html, '</body>', `${ads.map(src => `<script data-cfasync="false" src="${src}"></script>\n`).join('')}</body>`),
    headers: swap(headers, csp, `  Content-Security-Policy: ${TEST_CSP}`),
    app: swap(app, '${ADS.on ? `<h2>', '${true ? `<h2>'), // the privacy page must say that there are ads
  };
}

const stop = why => { console.error(`\nNothing was published. ${why}`); process.exit(1); };

function main(preview, dryRun) {
  if (!preview) {
    const problem = branchProblem(spawnSync('git', ['branch', '--show-current'], { cwd: ROOT, encoding: 'utf8' }).stdout?.trim());
    if (problem) stop(`${problem}\nTo see this version online without touching the real website, use: npm run preview-site`);
    console.log('Running the tests...');
    if (spawnSync(process.execPath, ['--test'], { cwd: ROOT, stdio: 'inherit' }).status !== 0) stop('A test failed. Fix it, then publish again.');
  }
  const out = preview ? path.join(ROOT, 'dist-preview') : DIST, ads = path.join(out, 'ads.js');
  console.log('Building the website...'); buildSite(undefined, out);
  if (preview) {
    const text = fs.readFileSync(ads, 'utf8'), units = Object.entries(TEST_BANNERS);
    fs.writeFileSync(ads, units.length ? adsOn(text) : adsOff(text));
    for (const [page, key] of units) { const f = path.join(out, page + '.html'); fs.writeFileSync(f, withKey(fs.readFileSync(f, 'utf8'), key)); }
    const names = { html: 'index.html', headers: '_headers', app: 'app.js' }, read = name => fs.readFileSync(path.join(out, name), 'utf8');
    const changed = withTestAds({ html: read(names.html), headers: read(names.headers), app: read(names.app) });
    for (const k in names) fs.writeFileSync(path.join(out, names[k]), changed[k]);
  }

  const command = `npx --yes wrangler@4 pages deploy ${path.basename(out)} --project-name ${PROJECT} --branch ${preview ? PREVIEW : LIVE} --commit-dirty=true`;
  if (dryRun) return console.log(`\nDry run: everything is ready and nothing was published. The upload would be:\n  ${command}`);
  if (spawnSync(command, { cwd: ROOT, stdio: 'inherit', shell: true }).status !== 0) stop('The upload failed. The message above says why.');
  console.log(preview ? `\nTest copy is online at https://${PREVIEW}.${PROJECT}.pages.dev. The real website was not changed.` : `\nPublished to https://${PROJECT}.pages.dev`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.includes('--preview'), process.argv.includes('--dry-run'));
