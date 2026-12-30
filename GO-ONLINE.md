# How Rig Hub runs online for free

- **Website:** https://righub.pages.dev, on Cloudflare Pages.
- **Nightly refresh:** GitHub reads the shops from about 10 PM Jordan time and publishes the new prices at 12 AM (`.github/workflows/refresh.yml`). GitHub can start late, so the Windows task "Rig Hub online refresh" on the owner's computer starts it at 10 PM, or later when the computer was off (`scraper/start-online.mjs`, log in `data/online-refresh.log`). To turn that off, disable the task in Task Scheduler. The site keeps the old prices until the new ones are ready.
- **No tokens or secrets are needed.**

## Change the pages
After editing anything in `public/`, publish it from this computer:

```powershell
npm run publish-site
```

It stops without publishing if you are not on the `main` branch or if a test fails.

## Try changes online first
```powershell
npm run preview-site
```

This puts a copy at https://test.righub.pages.dev with its own ad units and leaves the real website alone. Anyone with the address can open it. It shows the prices saved on this computer, which can be older than the real website's, so new filters and offers can be tried there too.

The test copy has its own Adsterra units, all set in `scraper/publish.mjs`: the banner keys are in `TEST_BANNERS`, and scripts that run on the whole page (now a Social Bar and a Popunder) are in `TEST_ADS`. Empty a list to turn those ads off there. While `TEST_ADS` has a script, the test copy uses looser security rules than the real website.

To rehearse either command without uploading, add `-- --dry-run`.

## Ready carts
https://carts.righub.pages.dev lists ready carts of PC parts. A visitor opens one, then presses "Add all to my cart" on the main site. Prices are read live.

To add a cart: fill a cart on the website, press **Share with a QR code**, then **Copy link**, and paste the link into a new block in `carts/list.js`. Then run:

```powershell
npm run publish-carts
```

Cloudflare tells search engines to skip addresses like this one, so share its link yourself.

## Refresh now
On GitHub, open **Actions > Refresh prices > Run workflow** and tick "Publish as soon as it is ready".

## Ads
The six banner sizes are on and the Native Banner is off. Every page except error pages has a banner at the top and the bottom, and longer pages have more in between. To turn all ads off, set `on: false` in `public/ads.js` and publish. A spot with an empty `page` there shows nothing. To replace a banner, change its code in the matching `public/ad-....html` page. How they were set up:
1. Create an Adsterra publisher account and add the site address.
2. Create two **Banner** units, 728x90 and 320x50. A **Native Banner** unit (`public/ad-native.html`) sits above similar items on product pages. Do not create Popunder, Social Bar or Smartlink units.
3. Paste each code into its page, set `on: true`, and publish.
4. Ask Adsterra whether banners may run inside a sandboxed frame. Rig Hub uses one to stop redirects and pop-ups.
5. Never click your own ads.
