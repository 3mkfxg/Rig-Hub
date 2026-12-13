# How Rig Hub runs online for free

- **Website:** https://righub.pages.dev, on Cloudflare Pages.
- **Nightly refresh:** GitHub reads the shops from about 10 PM Jordan time and publishes the new prices at 12 AM (`.github/workflows/refresh.yml`). GitHub can start late. The site keeps the old prices until the new ones are ready.
- **No tokens or secrets are needed.**

## Change the pages
After editing anything in `public/`, publish it from this computer:

```powershell
npm run publish-site
```

## Refresh now
On GitHub, open **Actions > Refresh prices > Run workflow** and tick "Publish as soon as it is ready".

## Ads
Ads are on. To hide them, set `on: false` in `public/ads.js` and publish. To replace a banner, change its code in `public/ad-wide.html` or `public/ad-narrow.html`. How they were set up:
1. Create an Adsterra publisher account and add the site address.
2. Create two **Banner** units, 728x90 and 320x50. Do not create Popunder, Social Bar or Smartlink units.
3. Paste each code into its page, set `on: true`, and publish.
4. Ask Adsterra whether banners may run inside a sandboxed frame. Rig Hub uses one to stop redirects and pop-ups.
5. Never click your own ads.
