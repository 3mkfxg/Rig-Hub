// Puts the pages online with Cloudflare Pages.
//   npm run publish-site    the real website. Stops unless you are on the main branch and every test passes.
//   npm run preview-site    a separate test address, with ads off. The real website is not touched.
// Add  -- --dry-run  to either one to do everything except the upload.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { DIST, buildSite } from './site.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), PROJECT = 'righub', LIVE = 'main', PREVIEW = 'test';

/** Why the real website must not be published from this branch, or '' when it may be. */
export const branchProblem = branch => branch === LIVE ? '' : `You are on ${branch ? `the "${branch}" branch` : 'no branch'}. The real website is only published from "${LIVE}".`;

/** The text of ads.js with ads off. Fails instead of letting real ads onto the test address. */
export function adsOff(text) {
  const on = /^(\s*on:\s*)(true|false)\b/m;
  if (!on.test(text)) throw new Error('Could not find the "on" setting in public/ads.js');
  return text.replace(on, '$1false');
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
  if (preview) fs.writeFileSync(ads, adsOff(fs.readFileSync(ads, 'utf8')));

  const command = `npx --yes wrangler@4 pages deploy ${path.basename(out)} --project-name ${PROJECT} --branch ${preview ? PREVIEW : LIVE} --commit-dirty=true`;
  if (dryRun) return console.log(`\nDry run: everything is ready and nothing was published. The upload would be:\n  ${command}`);
  if (spawnSync(command, { cwd: ROOT, stdio: 'inherit', shell: true }).status !== 0) stop('The upload failed. The message above says why.');
  console.log(preview ? `\nTest copy is online at https://${PREVIEW}.${PROJECT}.pages.dev. The real website was not changed.` : `\nPublished to https://${PROJECT}.pages.dev`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.includes('--preview'), process.argv.includes('--dry-run'));
