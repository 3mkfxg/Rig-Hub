# How Rig Hub runs online for free

- **Website:** https://righub.pages.dev, on Cloudflare Pages.
- **Nightly refresh:** GitHub reads the shops from about 10 PM Jordan time and publishes the new prices at 12 AM (`.github/workflows/refresh.yml`). GitHub can start late. The site keeps the old prices until the new ones are ready.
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

This puts a copy at https://test.righub.pages.dev with ads off and leaves the real website alone. Anyone with the address can open it. It shows the prices saved on this computer, which can be older than the real website's, so new filters and offers can be tried there too.

To rehearse either command without uploading, add `-- --dry-run`.

## Refresh now
On GitHub, open **Actions > Refresh prices > Run workflow** and tick "Publish as soon as it is ready".

## Ads
Only the Native Banner on product pages is on. To turn it off, set `on: false` in `public/ads.js` and publish. The other spots have an empty `page` there. To replace a banner, change its code in the matching `public/ad-....html` page. How they were set up:
1. Create an Adsterra publisher account and add the site address.
2. Create two **Banner** units, 728x90 and 320x50. A **Native Banner** unit (`public/ad-native.html`) sits above similar items on product pages. Do not create Popunder, Social Bar or Smartlink units.
3. Paste each code into its page, set `on: true`, and publish.
4. Ask Adsterra whether banners may run inside a sandboxed frame. Rig Hub uses one to stop redirects and pop-ups.
5. Never click your own ads.
