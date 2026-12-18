# Rig Hub

We help you find what you need, not what you want.

Rig Hub compares prices for tech, electronics, chairs and desks, and coffee across the Jordanian shops listed in `urls.txt`. It needs Node.js 20 or newer and has no packages to install.

## Run it

Double-click `Start Rig Hub.bat`, or:

```powershell
npm start
```

Then open http://localhost:4321.

While it runs on this computer, Rig Hub reads every shop once a day from 10 PM Jordan time, or when it opens if that was missed. Every product page is read again each day, which uses a lot of data. Turn it off with the environment variable `AUTO_UPDATE=0`.

How the online version works: [GO-ONLINE.md](GO-ONLINE.md).

## Open it on other devices

Double-click `Start Rig Hub on network.bat` instead. The window shows an address such as `http://192.168.1.20:4321`. Open it on any phone or computer connected to the same Wi-Fi or router.

- If Windows asks about the firewall, allow Node.js on private networks.
- The address can change when the router or computer restarts. The window always shows the current one.
- Anyone on the same network can open the site, so use the normal start file on public Wi-Fi.
- Each device keeps its own cart.

## Shopping cart

Add to cart keeps up to 60 items, with quantities, in the visitor's own browser. The cart page downloads the list as an Excel (`.xlsx`) or text (`.txt`) file. Each item uses its best price, and items that are out of stock or have no price are left out of the total. The files are made in `public/cart.js`.

**Share with a QR code** on the cart page makes a code and a link that open the same list on another device, at `/list`. The list is inside the link itself, so nothing is stored online. The code uses the address the site is open at: one made on `localhost` only works on this computer. The code is made in `public/qr.js` and the link in `public/share.js`.

## Commands

| Command | What it does |
| --- | --- |
| `npm start` | Runs the website and the automatic updates |
| `npm run scrape` | Reads all shops now, then rebuilds the catalog |
| `npm run scrape -- --only gts.jo,dna.jo` | Reads only these shops |
| `npm run scrape -- --minutes 20` | Limits the time per shop. The next run continues where it stopped |
| `npm run build` | Rebuilds categories, matches and the finished website in `dist/` without visiting the shops |
| `npm test` | Runs the tests |
| `npm run preview-site` | Puts a test copy online at a separate address, with ads off |
| `npm run publish-site` | Publishes the real website, only from `main` and only if the tests pass |

Do not run `npm run scrape` while an automatic update is running.

## Shops that are not read

Shops whose terms of use forbid bots or automated collection are listed in `NO_BOTS` in `scraper/sites.mjs`, and Rig Hub does not read them. Only remove one from that list after the shop gives written permission.

Some shops are only read in part. `NOT_SAFE` in `scraper/classify.mjs` keeps fakes, drone parts, SIM and long-range radio transmitters, knives and high-voltage items from the electronics, 3D printing and office furniture shops off the site. From Carezma only chairs and desks are listed.

## Add a shop

Add its address to `urls.txt` and run `npm run scrape -- --only its-address.com`. Shopify, WooCommerce and most shops with a sitemap work without any setup. If one does not, add a line for it in `scraper/sites.mjs`, where every option is explained at the top.

## How it works

| File | Job |
| --- | --- |
| `scraper/sites.mjs` | Per-shop settings and display names |
| `scraper/http.mjs` | Requests: obeys robots.txt and crawl delays, backs off, stops when a shop refuses |
| `scraper/extract.mjs` | Reads name, price, stock and image from a product page |
| `scraper/scrape.mjs` | Visits the shops, saves to `data/raw` |
| `scraper/classify.mjs` | Categories, brands and the specs used as filters |
| `scraper/more-specs.mjs` | The extra filters of every category, such as RAM slots and motherboard size |
| `scraper/catalog.mjs` | Groups the same product across shops, writes `data/catalog.json` |
| `scraper/site.mjs` | Cuts the catalog into small files and writes the finished website to `dist/` |
| `scraper/publish.mjs` | Puts the real website or the test copy online |
| `scraper/nightly.mjs` | Checks and midnight timing for the online refresh |
| `public/` | The pages |
| `public/engine.js` | Search and filters, running in the visitor's browser |
| `public/news.js` | The messages on the Updates page and in the pop-up. Add new ones at the end |
| `public/lang.js`, `public/ar.js` | The language button, and the Arabic version of every sentence |
| `public/ads.js` | Turns ads on or off. The banner codes are in the `ad-....html` pages |
| `lib/deals.mjs` | Finds the best offers: items at least 25% cheaper than similar items in stock |
| `lib/search.mjs` | The full search, used to prepare the home page and to test `engine.js` |
| `server.mjs` | Shows the website on this computer and runs the daily update |
| `.github/workflows/refresh.yml` | The nightly refresh online |


The site listens on this computer only. To let other devices on your network open it, start it with `HOST=0.0.0.0`.

## Copyright

Copyright (c) 2026 Rig Hub. All rights reserved. This is not open source. See [LICENSE](LICENSE).
