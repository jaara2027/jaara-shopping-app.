# JAARA Shopping

A free, installable shopping website (PWA) for JAARA customers in Sri Lanka.
Prices are in LKR, the shop works in English, Tamil and Sinhala, and orders
are sent to JAARA on WhatsApp.

**Live site:** https://jaara2027.github.io/jaara-shopping-app./
**Repository:** https://github.com/jaara2027/jaara-shopping-app.
(Note: the full stop at the end is part of the repository name and the URL.)

## What's included
- English / Tamil / Sinhala interface (the chosen language is remembered)
- Product catalogue with search and category filters
- Cart with quantity controls and subtotal (the cart is saved on the
  customer's phone, so refreshing the page does not lose it)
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
   (Women's Wear, Dresses, Shoes, Electronics, Groceries). A category
   filter appears automatically once a product uses it — empty categories
   are never shown to customers.

## Before publishing an update
- Check the WhatsApp number in `app.js` (`WHATSAPP_NUMBER`) and the footer
  link in `index.html` — both must be the same number, in international
  format with digits only.
- Delivery charges are not calculated by the shop; the order message says
  they will be confirmed on WhatsApp. Agree the delivery fee with the
  customer before dispatch.
- Bank Transfer orders: send your bank details to the customer on WhatsApp
  after they order. Never put bank passwords, API keys or other secrets in
  this public repository.
- If you change `index.html`, `app.js`, `products.js` or `style.css`,
  increase the cache version in `service-worker.js` (for example
  `jaara-pwa-v4` → `jaara-pwa-v5`) so returning customers get the update.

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
- The Google Fonts import needs internet; the shop still works without it.
