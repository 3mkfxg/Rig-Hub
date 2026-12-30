// Puts the ready carts online at https://carts.righub.pages.dev. The carts themselves are in carts/list.js.
//   npm run publish-carts                 checks the list, builds dist-carts/ and uploads it. The real website is not touched.
//   npm run publish-carts -- --dry-run    does everything except the upload.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { CARTS } from '../carts/list.js';
import { LIST_MAX, readList } from '../public/share.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, 'dist-carts'), SITE = 'https://righub.pages.dev';
/** Files the page shares with the main site. */
export const SHARED = ['style.css', 'icon.svg', 'lang-first.js', 'lang.js', 'ar.js', 'engine.js', 'words.js', 'cart.js', 'share.js'];

/** What is wrong with the list, one sentence each. Empty when it can be published. */
export function cartProblems(carts) {
  const out = []; if (!carts.length) out.push('There are no carts in carts/list.js.');
  carts.forEach((c, i) => {
    const who = `Cart ${i + 1}${c.name ? ` ("${c.name}")` : ''}`; if (!c.name) out.push(`${who} has no name.`);
    const link = c.link || '', hash = link.slice(`${SITE}/list`.length);
    if (!link.startsWith(`${SITE}/list#i=`)) return out.push(`${who} needs a link that starts with ${SITE}/list#i=`);
    const asked = hash.slice(3).split('.').length, read = readList(hash).length;
    if (read !== asked) out.push(`${who} has a broken link: ${read} of its ${asked} items can be read (the most is ${LIST_MAX}). Copy the link again.`);
  });
  return out;
}

export function buildCarts(out = OUT) {
  fs.rmSync(out, { recursive: true, force: true }); fs.cpSync(path.join(ROOT, 'carts'), out, { recursive: true });
  for (const f of SHARED) fs.copyFileSync(path.join(ROOT, 'public', f), path.join(out, f));
}

function main(dryRun) {
  const stop = why => { console.error(`\nNothing was published. ${why}`); process.exit(1); };
  const wrong = cartProblems(CARTS); if (wrong.length) stop(wrong.join('\n'));
  buildCarts(); console.log(`${CARTS.length} ready carts built in dist-carts/`);
  const command = 'npx --yes wrangler@4 pages deploy dist-carts --project-name righub --branch carts --commit-dirty=true';
  if (dryRun) return console.log(`\nDry run: nothing was published. The upload would be:\n  ${command}`);
  if (spawnSync(command, { cwd: ROOT, stdio: 'inherit', shell: true }).status !== 0) stop('The upload failed. The message above says why.');
  console.log('\nReady carts are online at https://carts.righub.pages.dev. The real website was not changed.');
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.includes('--dry-run'));
