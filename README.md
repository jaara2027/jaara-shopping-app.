# JAARA Shopping

A free, installable shopping website (PWA) for JAARA customers in Sri Lanka.
Prices are in LKR and include taxes (no separate tax is added at
checkout), the shop works in English, Tamil and Sinhala, and orders
are sent to JAARA on WhatsApp.

**Live site:** https://jaara.lk/ (the old https://jaara2027.github.io/jaara-shopping-app./ address redirects there)
**Repository:** https://github.com/jaara2027/jaara-shopping-app.
(Note: the full stop at the end is part of the repository name and the URL.)

## What's included
- English / Tamil / Sinhala interface (the chosen language is remembered)
- Product catalogue with search, category filters and "Shop by category"
  banners (Kids Wear, Electronics, Shoes and Groceries show "Coming soon"
  until their first products are added), plus sort (featured / price /
  name), a price filter, and a results count
- Product detail view (tap a photo or name): larger photo with tap-to-zoom,
  size/colour choices, quantity, delivery/returns/tax details, and
  "You may also like" related products
- Wishlist (heart on products, saved on the customer's phone) and a
  "Recently viewed" row on the homepage
- Size/colour choices on products that have them; the chosen size/colour
  is saved with the cart line and sent in the WhatsApp order
- Cart with quantity controls, subtotal, delivery fee and total (the cart
  is saved on the customer's phone, so refreshing does not lose it)
- Delivery across Sri Lanka in 4–7 days: fee LKR 450, FREE on orders
  with a products total of LKR 5,000 or more, minimum order LKR 1,500
  (checkout is blocked below the minimum)
- Help / shop info section: how to order, delivery & payment, returns
  (accepted within 8 days only), WhatsApp contact, and the shop in
  Kinniya, Trincomalee, Sri Lanka (open 24 hours; also shown in the footer)
- Policy page (`policies.html`, linked from the footer): Terms &
  Conditions, Privacy Policy, and Refund & Return Policy, plus shop
  contact details — added so the shop is ready for a payment-gateway
  (PayHere) merchant application. Card payment is NOT live yet.
- Checkout form with an order summary, Sri Lankan mobile-number check, and
  a payment choice: **Cash on Delivery** or **Bank Transfer**
- Orders open as a pre-filled WhatsApp message; the customer presses Send
- PWA manifest, app icons and a service worker, so the shop can be added
  to a phone home screen and opens offline after the first visit

## Adding products (later, when you have real products)
1. Put the product photo in `assets/` with a simple lowercase filename,
   for example `assets/<product-name>.jpg`. A clean product photo works best —
   not a poster with text on it. Keep it under about 300 KB if you can.
2. Open `products.js` and copy an existing product block.
3. Give it a unique `id`, name/category/description in English (`en`),
   Tamil (`ta`) and Sinhala (`si`), a `price` in LKR (numbers only), and
   the photo path as `image`.
4. Ready-made category names are listed at the top of `products.js`
   (Women's Wear, Men's Wear, Kids Wear, Dresses, Shoes, Electronics,
   Groceries). A category filter appears automatically once a product
   uses it. For Kids/Electronics/Shoes/Groceries, also switch that
   banner tile in `app.js` (`CATEGORY_BANNERS`) from `category: null`
   to the category name so it stops saying "Coming soon".

## Before publishing an update
- Check the WhatsApp number in `app.js` (`WHATSAPP_NUMBER`) and the footer
  link in `index.html` — both must be the same number, in international
  format with digits only.
- Delivery is set in `app.js` (`DELIVERY_FEE` LKR 450,
  `FREE_DELIVERY_THRESHOLD` LKR 5,000, `MINIMUM_ORDER` LKR 1,500,
  islandwide 4–7 days). If these terms
  change, update the delivery wording in all three languages too.
- Bank Transfer orders: send your bank details to the customer on WhatsApp
  after they order. Never put bank passwords, API keys or other secrets in
  this public repository.
- If you change `index.html`, `app.js`, `products.js` or `style.css`,
  increase the cache version in `service-worker.js` (for example
  `jaara-pwa-v15` → `jaara-pwa-v16`) so returning customers get the update.

## Publishing with GitHub Pages
The site is already published from the `main` branch (Settings → Pages →
Deploy from a branch → `main` / root). To update it, upload the changed
files to the repository and commit to `main`; GitHub Pages redeploys
automatically within a few minutes.

## Install on a phone
- **Android (Chrome):** open the live site → menu → **Install app** /
  **Add to Home screen**.
- **iPhone (Safari):** open the live site → **Share** →
  **Add to Home Screen** → **Add**.

## Important limitations
- This is a PWA, not a Play Store / App Store app.
- GitHub Pages is static hosting: there is no admin login, database,
  automatic inventory, order dashboard or customer accounts. Products are
  edited by hand in `products.js`.
- There is no online card payment gateway. Cash on Delivery and Bank
  Transfer are arranged over WhatsApp. Adding card payments later needs a
  payment provider account (for example a Sri Lankan gateway) and a small
  server/backend — it cannot be done safely with static files alone.
- WhatsApp only opens a pre-filled order. Do not treat an order as received
  until the customer has pressed Send and you have confirmed it.
- No external fonts or libraries are used, so the shop works offline
  after the first visit (except WhatsApp links, which need internet).
