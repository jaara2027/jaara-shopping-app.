# JAARA Shopping

A free, installable shopping website (PWA) for JAARA customers in Sri Lanka.
Prices are in LKR and include taxes (no separate tax is added at
checkout), the shop works in English, Tamil and Sinhala, and orders
are sent to JAARA on WhatsApp.

**Live site:** https://jaara.lk/ (the old https://jaara2027.github.io/jaara-shopping-app./ address redirects there)
**Repository:** https://github.com/jaara2027/jaara-shopping-app.
(Note: the full stop at the end is part of the repository name and the URL.)

## What's included
- Full cinematic animation design: full-height hero with a slow-zoom
  (Ken Burns) dress photo that stays visible (light gradient at the
  top, stronger only behind the copy), large JAARA headline,
  parallax, scroll-reveal sections/cards and card zoom. On phones
  the hero fits the first screen under the header with the Shop now
  button and scroll cue in view, and the outlined JAARA word is
  hidden so the trust chips stay legible. Animations use transform/
  opacity only, respect `prefers-reduced-motion`, and content stays
  visible without JavaScript or IntersectionObserver
- English / Tamil / Sinhala interface (the chosen language is remembered)
- Product catalogue with search, category filters and "Shop by category"
  banners (a banner turns live automatically when an active product
  exists in that category; Kids Wear, Electronics, Shoes and Groceries
  show "Coming soon" until then), plus sort (featured / price /
  name), a price filter, and a results count
- Admin page (`admin.html`) + Supabase database (connected
  2026-12-29, see "Admin page setup" below): products are
  added/edited/hidden from the
  phone — name, price, category, sizes, colours with per-colour
  photos (auto-compressed before upload), badge, sort order. The shop
  loads active products from the database and falls back to the
  built-in `products.js` list if the database is not configured,
  offline or paused, so customers never see an empty shop
- Product detail view (tap a photo or name): larger photo with tap-to-zoom,
  size/colour choices, quantity, delivery/returns/tax details, and
  "You may also like" related products
- Wishlist (heart on products, saved on the customer's phone) and a
  "Recently viewed" row on the homepage
- Automatic festival wishes: on a Sri Lanka / world festival day
  (Asia/Colombo date) a greeting banner with confetti/lights
  decoration appears under the header in English/Tamil/Sinhala;
  customers can dismiss it for that festival. On other days nothing
  shows. Preview any banner with `?festival=<id>`, for example
  https://jaara.lk/?festival=vesak (also `new-year`, `thai-pongal`,
  `eid-ul-fitr`, `sinhala-tamil-new-year`, `deepavali`, `christmas`)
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

## Admin page setup (Supabase, free plan)
Status (2026-12-29): CONNECTED to the Supabase project
"jaara shopping app" — `supabase-config.js` holds the Project URL +
anon public key, the setup SQL has been run (products table, admin
allowlist, RLS, photo bucket, 5 seed products), public sign-ups are
off, the Data API grants are in place (anon SELECT; authenticated
CRUD under RLS), and the admin user exists. The invite link
confirmed the user but the account has no password yet, so a
password-recovery email is sent with redirect to
`https://jaara.lk/admin.html` (Supabase Site URL set to that too):
`admin.js` parses the `#access_token=...&type=recovery` hash and
shows a "Set your admin password" form (PUT `/auth/v1/user`), then
clears the hash and logs in. The login form also has a "Forgot
password?" button (POST `/auth/v1/recover`, same redirect) for
future resets. Expired links show a plain message to ask for a new
email.
Original setup steps, for reference:
1. Create a free account + project at supabase.com (choose a strong
   database password and keep it in a password manager, not chat).
2. Dashboard → SQL Editor → paste the whole `supabase-setup.sql`
   (kept with the project files, not published on the site) → Run.
   It creates the `products` table, an admin-email allowlist,
   row-level-security rules (public can read active products only;
   only the allowlisted admin email can write), the public
   `product-photos` storage bucket, and seeds the current 5 products.
   First replace `REPLACE-WITH-ADMIN-EMAIL@example.com` in that file
   with the admin login email. Note: re-running the SQL resets the
   5 seed products, so do not re-run it after admin edits.
3. Dashboard → Authentication → Users → Add user: create the admin
   user with that same email + a strong password. Also turn OFF
   public sign-ups (Authentication → Providers → Email → "Allow new
   users to sign up" off) so nobody else can register.
4. Dashboard → Project Settings → API: copy the **Project URL** and
   the **anon public** key into `supabase-config.js`
   (`window.JAARA_SUPABASE`). The anon key is safe to publish —
   security comes from the row-level rules. NEVER put the
   `service_role` key in this repo or the website.
5. Publish, then open https://jaara.lk/admin.html on the phone, log
   in, and add/edit products. Changes show in the shop on refresh.
Free-plan note: a Supabase free project pauses after about a week
with no activity. While paused, the shop automatically shows the
built-in `products.js` products; opening the Supabase dashboard and
restoring/unpausing the project brings database products back.
Keep `products.js` roughly in step with the real catalogue so the
fallback stays correct.

## Adding products by hand (fallback list)
1. Put the product photo in `assets/` with a simple lowercase filename,
   for example `assets/<product-name>.jpg`. A clean product photo works best —
   not a poster with text on it. Keep it under about 300 KB if you can.
2. Open `products.js` and copy an existing product block.
3. Give it a unique `id`, name/category/description in English (`en`),
   Tamil (`ta`) and Sinhala (`si`), a `price` in LKR (numbers only), and
   the photo path as `image`.
4. Ready-made category names are listed at the top of `products.js`
   (Women's Wear, Men's Wear, Kids Wear, Dresses, Shoes, Electronics,
   Groceries). A category filter and its banner tile turn live
   automatically once an active product uses that category — in the
   admin page or in this file. No `app.js` edit needed.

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
- If you change `index.html`, `app.js`, `products.js`, `style.css`,
  `admin.html`, `admin.js` or `supabase-config.js`, increase the cache
  version in `service-worker.js` (for example `jaara-pwa-v19` →
  `jaara-pwa-v20`) so returning customers get the update.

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
- GitHub Pages is static hosting: there is no automatic inventory,
  order dashboard or customer accounts. Product editing is via the
  admin page + Supabase (connected, above); `products.js` remains
  the offline/paused-database fallback list.
- There is no online card payment gateway. Cash on Delivery and Bank
  Transfer are arranged over WhatsApp. Adding card payments later needs a
  payment provider account (for example a Sri Lankan gateway) and a small
  server/backend — it cannot be done safely with static files alone.
- WhatsApp only opens a pre-filled order. Do not treat an order as received
  until the customer has pressed Send and you have confirmed it.
- No external fonts or libraries are used, so the shop works offline
  after the first visit (except WhatsApp links, which need internet).

## Festival calendar — yearly update needed
Fixed-date festivals (New Year Jan 1, Independence Day Feb 4,
Valentine's Feb 14, Women's Day Mar 8, Earth Day Apr 22, May Day
May 1, Halloween Oct 31, Christmas Eve/Day Dec 24–25, New Year's
Eve Dec 31) and Mother's Day (2nd Sunday of May) / Father's Day
(3rd Sunday of June) repeat automatically every year.

Movable festivals are listed per year in `app.js` (`DATED_FESTIVALS`).
2027 is included: Thai Pongal Jan 15, Duruthu Poya Jan 22, Chinese
New Year Feb 6, Navam Poya Feb 20, Maha Shivaratri Mar 6, Eid-ul-Fitr
Mar 10, Medin Poya Mar 22, Good Friday Mar 26, Easter Mar 28,
Sinhala & Tamil New Year Apr 13–14, Bak Poya Apr 20, Eid-ul-Adha
May 17, Vesak May 19–20, Poson Jun 18, Esala Poya Jul 18,
Milad-un-Nabi Aug 15, Nikini Poya Aug 16, Binara Poya Sep 15,
Vap Poya Oct 15, Deepavali Oct 28, Il Poya Nov 13, Unduvap Poya
Dec 13. **Each year, add the next year's movable dates** (Eid,
Vesak/Poya, Deepavali, Easter, Chinese New Year, Pongal, Sinhala &
Tamil New Year, Shivaratri, Milad-un-Nabi) from the Sri Lanka
Gazette holiday list; Eid can shift ±1 day with moon sighting.
