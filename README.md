# JAARA Shopping

A free, installable shopping website (PWA) for JAARA customers in Sri Lanka.
Prices are in LKR and include taxes (no separate tax is added at
checkout), the shop works in English, Tamil and Sinhala, and orders
are sent to JAARA on WhatsApp.

**Live site:** https://jaara.lk/ (the old https://jaara2027.github.io/jaara-shopping-app./ address redirects there)
**Repository:** https://github.com/jaara2027/jaara-shopping-app.
(Note: the full stop at the end is part of the repository name and the URL.)

## What's included
- Simple Amazon/Flipkart-style home (2026-12-31): header with crown-J
  logo + search (with photo search), a welcome card, category circles
  row, an offer carousel (existing offers only — free delivery, Cash
  on Delivery/bank transfer, islandwide delivery; swipe + dots,
  gentle auto-slide), then the product grid. On phones a bottom
  navigation (Home / Categories / Cart with count / Help) stays
  fixed. Light animation only: cards already in view reveal
  immediately on every render (never blank until scroll), animations
  respect `prefers-reduced-motion`, and content stays visible without
  JavaScript or IntersectionObserver. All earlier features (Supabase
  products, cart/WhatsApp checkout, coupons, wishlist, detail,
  reviews, festival banner, trilingual, help, policies) are unchanged
- English / Tamil / Sinhala interface (the chosen language is remembered)
- Product catalogue with search, category filters and "Shop by category"
  circles (a circle turns live automatically when an active product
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
  size/colour choices, quantity, delivery/exchange/tax details, and
  "You may also like" related products. A **Highlights** bullet list
  (Daraz-style) shows under the description when the admin has typed
  highlight points for that product — in the admin product form, one
  point per line (max 10 points); empty means no Highlights section.
  The heading is trilingual; the points show as typed. Highlights are
  small plain text (`products.highlights`), so storage is not an issue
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
- Help / shop info section: how to order, delivery & payment, exchange
  policy (exchange only within 5 days of delivery, no refunds; bill +
  unboxing photo/video; unused with tags; torn/dirty no exchange;
  customer pays return + exchange delivery unless JAARA sent a
  wrong/damaged item), WhatsApp contact, and the shop in
  Kinniya, Trincomalee, Sri Lanka (open 24 hours; also shown in the footer)
- Policy page (`policies.html`, linked from the footer): Terms &
  Conditions, Privacy Policy, and Exchange Policy, plus shop
  contact details — added so the shop is ready for a payment-gateway
  (PayHere) merchant application. Card payment is NOT live yet.
- Checkout form with an order summary, Sri Lankan mobile-number check, and
  a payment choice: **Cash on Delivery** or **Bank Transfer**. Delivery
  address is picked Daraz-style — **Province (9) → District (25) →
  City/Town** (major towns per district, including Kinniya and the
  Trincomalee-area towns; "Other" lets the customer type a small
  village) — plus a house/street line. The choice is remembered on the
  customer's phone and the full address (street, city, district,
  province) goes in the WhatsApp order message. Labels are trilingual;
  delivery fee/minimum/free-delivery amounts are unchanged. The admin
  bill address stays free text — type it the same way (street, city,
  district, province)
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
Photo gallery (2026-12-29): each product can have the main photo
plus up to 3 extra gallery photos (4 total — front/back/close-up).
In the admin form use "Extra photos — gallery" → "+ Add extra
photo" (max 3); photos are compressed and uploaded to the
`product-photos` bucket on save, existing gallery photos are kept
on edit, and each can be replaced or removed. The shop detail
page shows a swipeable photo carousel with thumbnails and a
1/4 counter; the selected colour photo comes first, then the
main photo and gallery extras (duplicates removed, capped at 4),
and tap-to-zoom opens the photo currently shown. Cards keep the
main/colour photo. This needs the `gallery` jsonb column: run
`supabase-gallery-migration.sql` once in the Supabase SQL Editor
(idempotent, touches no rows). Until it runs the shop/admin work
as before with an empty gallery, but admin saves with extra
photos need the column, so run the migration first.

Customer reviews + star ratings (2026-12-29): customers write a
review (name, 1-5 stars, text) on the product page in English,
Tamil or Sinhala. Every review starts unapproved; it appears in
the shop (average stars + count on the card and product page, plus
the review list) only after Raji approves it in the admin page
"Customer reviews" section (Approve / Hide / Delete, pending
first). No fake reviews are seeded. Spam guards: name max 60 and
text max 500 characters (enforced in the database too), and one
submission per product per browser per day. This needs the
`reviews` table: run `supabase-reviews-migration.sql` once in the
Supabase SQL Editor (idempotent, touches no existing rows). Until
it runs the shop shows no reviews and works as before, but review
submissions and the admin Reviews list need the table, so run the
migration first.

Stock count + discount price (2026-12-29): each product may have
a `stock` count and an `old_price`, set in the admin form. Stock
empty = not tracked / unlimited (original behaviour); stock 0 =
"Out of stock" (trilingual badge, Add to Cart disabled), stock
1-5 shows "Only X left" on the product page, and quantity/cart
are capped at the stock total. Old price empty = no discount;
when it is higher than price, cards/detail show it struck
through with a "-X%" badge. Stock is NOT decremented
automatically — orders arrive on WhatsApp, so Raji adjusts the
count manually in admin after each sale. This needs the two
columns: run `supabase-stock-discount-migration.sql` once in the
Supabase SQL Editor (idempotent, touches no existing rows).
Until it runs the shop works as before, but admin saves that
include stock/old price need the columns, so run it first.
Coupon codes (2026-12-29): Raji creates codes in the admin page
"Coupon codes" section (code 3-20 letters/numbers, percent 1-90
or fixed LKR off, optional minimum products subtotal, on/off
switch, delete). No coupon is seeded. Customers type the code in
the cart (Apply / Remove, trilingual messages); the discount
comes off the products subtotal and shows in the cart, checkout
summary and WhatsApp order message. Threshold rules: the
minimum order LKR 1,500 is checked on the subtotal BEFORE the
coupon, so a coupon never blocks checkout; free delivery at
LKR 5,000 is checked AFTER the coupon discount, so e.g. LKR 5,000
with a 10% coupon becomes LKR 4,500 + LKR 450 delivery. A fixed
discount never exceeds the subtotal. If the cart drops below a
coupon's own minimum, the coupon is removed with a message.
Public read is active non-staff coupons only (RLS); switching a
code off in admin stops it working. This needs the `coupons`
table: run `supabase-coupons-migration.sql` once in the Supabase
SQL Editor (idempotent, touches no existing rows). Until it runs
the shop works as before with no coupons, but applying a code and
the admin Coupons list need the table, so run it first.
Per-size pricing (2026-12-30): admin product form shows a price
box per size typed (e.g. honey 100g/250g/500g); empty = base
price for that size, all empty = original behaviour. Stored in
`products.size_prices` jsonb — run
`supabase-size-prices-migration.sql` BEFORE publishing. Shop card
shows "from <lowest>" when size prices vary; detail/cart/WhatsApp
use the selected size's price. Old-price strikethrough is hidden
when size prices vary (it belongs to the base price). Bill product
picker still fills the base price — edit the bill price by hand
for a size-priced item.
Per-colour pricing (2026-12-30): each colour row in admin has an
optional Colour price; empty = normal/size price. Stored inside
the existing `colours` jsonb, so NO migration is needed.
Precedence: colour price if set, else size price, else base
price. Detail colour select updates the price; card "from
<lowest>" covers size x colour combinations; cart/WhatsApp use
the variant price; old-price strikethrough hides when variant
prices vary. Bill picker still fills the base price.


Employee-only discount (2026-12-30): ticking "Employee only" when
creating a coupon (e.g. STAFF10 = 10% off; Raji sets the %, no
code is seeded) makes a staff-only coupon. It is invisible to
customers/anon in the API and validates only through the
security-definer `validate_coupon` RPC when the shopper is logged
in as staff/admin — the cart has an "Employee? Login for
discount" form using the same employee email/password as
admin.html (session in localStorage `jaara-shop-staff-session`,
separate from the admin session; logout removes an applied staff
coupon). A leaked code without an employee login gets the same
"not valid" answer as an unknown code. Employees see their code
in the admin "Employee discount" card; staff can read active
coupons but never create/edit/delete them. Needs
`supabase-staff-coupon-migration.sql` run once BEFORE publishing
(idempotent, no seed); until then public coupons work as before
and staff codes simply do not exist.

Coupon offer dates (2026-12-30): creating a coupon (customer or
employee) can set optional start/end dates; empty = always works.
With dates set, the code works only on those Asia/Colombo days
(start and end day included) and stops by itself after the end
date — enforced in RLS (public + staff select) and the
`validate_coupon` RPC, which returns the same null for
not-started/expired as for unknown codes. Admin list shows the
dates plus upcoming/active/expired status; the employee discount
card shows dates too. Needs `supabase-coupon-dates-migration.sql`
run once BEFORE publishing (idempotent, existing coupons keep
working always, no seed). SW jaara-pwa-v39.

Shop settings (2026-12-30): admin Settings tab (admin only)
edits delivery fee, FREE-delivery amount and minimum order —
no coding needed. Stored as single row in `shop_settings`
(seeded 450 / 5,000 / 1,500); public read, admin update only.
Shop fetches settings with fail-safe defaults, so offline /
pre-migration checkout is unchanged. Minimum order is checked
before coupon, FREE delivery after coupon discount, as before.
Announce/offer/help/detail text follows the settings in all
three languages; policies.html and meta descriptions are static
and still say 450 / 5,000 / 1,500 — update them by hand if the
values change materially. Needs
`supabase-shop-settings-migration.sql` run once BEFORE
publishing. SW jaara-pwa-v40.

Design settings (2026-12-31): admin Settings → Design edits the
website look with no coding — theme colour preset (Plum JAARA
default, Emerald, Navy, Maroon, Royal purple; presets only so
contrast stays safe), home welcome text and the 3 offer-banner
slide texts. Empty text keeps the built-in English/Tamil/Sinhala
default; typed text shows in every language. Stored in
`shop_settings.design` jsonb (nullable); shop applies it
fail-safe (unknown theme → plum, offline/pre-migration → plum +
defaults). Crown logo and gold accents unchanged. Needs
`supabase-design-settings-migration.sql` run once BEFORE
publishing. SW jaara-pwa-v52.

Bills / invoices (2026-12-29): the admin page "Bills" section
makes one bill per WhatsApp order in about a minute — customer
name, WhatsApp number (07x is auto-corrected to +94), optional
address, item rows (pick a product to auto-fill name/price, then
edit size/colour/qty/price), delivery fee (default LKR 450, 0 =
free), optional discount, payment Cash on Delivery / Bank
Transfer / Paid, live totals, automatic bill number
JR-YYYYMMDD-XXXX. After saving, the bill preview (JAARA logo,
Kinniya/Trincomalee address, items, totals, prices-include-tax
note, exchange only within 5 days, no refunds) offers "WhatsApp-la anupunga" (opens
that customer's WhatsApp chat with the bill text pre-filled —
Raji still taps Send; nothing is sent automatically), Copy bill
text, and Print (print view shows only the bill). Past bills are
listed for view / re-send / delete. Customer details are private:
the `bills` table is admin-only with no anon access. This needs
the table: run `supabase-bills-migration.sql` once in the
Supabase SQL Editor (idempotent, touches no existing rows).
Until it runs the rest of admin works as before, but saving and
listing bills need the table, so run it first.

Orders & sales (2026-12-30): bills double as the order list. The
admin "Orders & sales" section lists bills newest first with a
status select (New / Packed / Sent / Delivered / Cancelled, with
Tanglish labels), a status filter, and tap-to-view bill preview.
Sales cards show order count + total LKR for today, this week
(Monday start), this month and all time, plus top products by
quantity — cancelled orders never count. Everything is computed
in the browser from the latest 200 fetched bills. This needs the
`status` column: run `supabase-orders-migration.sql` once in the
Supabase SQL Editor (idempotent; existing bills become "new").
Until it runs, orders still list and sales still report, every
order reads as New, and the status select is disabled with a hint.

Admin tabs (2026-12-30): after login the admin page shows a sticky
tab bar — Products | Reviews | Coupons | Bills | Orders | Help |
Employees | Sellers | Settings —
and only the selected section is visible, so the page stays short
on the phone. Badges on Reviews / Orders / Help show pending
reviews, new orders and unread help messages. The last tab is
remembered on that phone (localStorage `jaara-admin-tab`);
Products is the default. All data still loads on login whichever
tab is open. Opening the product form switches to Products;
viewing a bill from Orders switches to Bills.

Help / contact form (2026-12-30): the shop Help section has a
trilingual message form (name, phone/WhatsApp number, topic
Delivery/Order/Payment/Return/Other, message) and a footer
"Help / Contact us" link. Messages go to the admin page "Help
messages" inbox only — Raji's personal email is never shown;
the shop business email jaara.shopping@gmail.com (created and
approved for publishing 2026-12-30) is shown in the footer,
Help section and policies contact section, and in JSON-LD. Admin shows an unread count, newest/unread first, with
WhatsApp reply, Call, Read/Unread mark and Delete. Public access
is INSERT only (RLS): customers cannot read messages back. Spam
guard: one message per browser per hour plus length limits. This
needs the `help_messages` table: run `supabase-help-migration.sql`
once in the Supabase SQL Editor (idempotent, touches no existing
rows). Until it runs the shop works as before and the form tells
customers to message on WhatsApp instead, so run it first.

Employees (2026-12-30): the admin "Employees" tab keeps staff
details — name, phone, role (packing / delivery / help / other,
or free text), monthly salary LKR (optional), joined date,
notes — with Call / WhatsApp buttons, edit, active/inactive
toggle, delete, and the total monthly salary of active
employees. This is private: the `employees` table is admin-only
(RLS `is_admin()`, grants to authenticated only, no anon access
at all), like bills. Run `supabase-employees-migration.sql` once
in the Supabase SQL Editor (idempotent, touches no existing
rows). Until it runs, the tab shows a Tanglish hint and the rest
of the admin works as before.

Sellers / marketplace (2026-12-31): the admin "Sellers" tab keeps
other shops Raji sells for on commission — name, phone, commission
%, active, notes; unlimited sellers (small text rows, no storage
issue). Product add/edit has a Seller select (empty = JAARA's own
product, stored as `products.seller_id`, null when own). When a
bill is made from the product picker, each item snapshots seller
name + commission % into `bills.items`; Bills and Orders group
items by seller (subtotal + commission due, cancelled excluded,
commission on item subtotal only — discount/delivery not
allocated), and the Sellers tab shows per-seller sold/commission
totals from the latest 200 bills. Privacy: the `sellers` table is
admin-only (RLS `is_admin()`, grants to authenticated only, no
anon/staff access); the shop strips `seller_id` in `mapRow`, and
customer bill text/preview and the WhatsApp order never show a
seller. Deleting a seller keeps its products (seller_id set null)
and past bill snapshots. Run `supabase-sellers-migration.sql` once
in the Supabase SQL Editor (idempotent) BEFORE publishing; until
it runs, the Sellers tab shows a Tanglish hint and product saves
with a seller selected will fail, so run it first. Note: staff
can read `bills` rows for Orders, so a technically skilled
employee calling the API directly could read the seller snapshot
inside items (same known limitation as bill totals); the employee
UI never shows it. Service worker jaara-pwa-v49.

Employee limited login (2026-12-30): an employee can have their
own login that sees only Orders + Help — change order status,
reply to help messages — and nothing else: no product
add/edit/delete, no Bills, Reviews, Coupons, Employees, salary
or sales totals, and no order/message delete. This is enforced
in the database, not just by hiding tabs: `staff_users` +
`is_staff()` RLS gives staff select/update on `bills` and
`help_messages` only (no insert/delete, no staff policies on
products/reviews/coupons/employees), and BEFORE UPDATE triggers
(`bills_staff_guard`, `help_staff_guard`) reject any staff change
except `bills.status` / `help_messages.is_read`. Run
`supabase-staff-migration.sql` once in the Supabase SQL Editor
(idempotent) BEFORE publishing/using it. To create the first
employee login: (1) Raji adds the employee's email under
Employees → "Employee login" in admin; (2) the
`invite-employee` Edge Function (source kept outside the site
in `edge-function-invite-employee.ts`, deployed once in
Supabase dashboard → Edge Functions, "Verify JWT" ON) checks
the caller is the admin, saves the `staff_users` row, and
emails the invitation automatically — no dashboard visit per
employee, any number of employees; (3) the employee opens
the email link, sets a password, and logs in at
https://jaara.lk/admin.html — only Orders + Help tabs show.
If the function is not deployed, admin falls back to saving
the staff row only and the invite must be sent manually
(Authentication → Users → Add user → Send invitation; public
sign-ups stay off). The service-role key exists only as an
Edge Function environment variable — never in this repo/site.
Removing the email in admin revokes access immediately. An
email with neither admin nor staff permission sees no tabs.

Employee product permission (2026-12-31): Raji can switch ON
product add/edit for one employee login (Employees tab → login
list → "Product add/edit permission kodunga"); default OFF for
everyone. That employee then sees Products + Orders + Help and
can add/edit products incl. photo upload (`staff_users.can_products`
+ `is_product_staff()` RLS on products and the product-photos
bucket; run `supabase-product-staff-migration.sql` BEFORE
publishing). Product DELETE and seller/commission stay
admin-only — a DB trigger blocks an employee setting/changing
`products.seller_id`, and the seller picker/pill never show for
employees. Bills, salary, sales, coupons, reviews, employees,
sellers and settings stay closed. Service worker jaara-pwa-v58.

Per-employee permissions (2026-12-31): Raji toggles Products /
Bills / Orders / Help separately for each employee login
(Employees tab → login list; defaults Orders + Help ON,
Products + Bills OFF; `staff_users.can_products/can_orders/
can_help/can_bills`). Run
`supabase-staff-permissions-migration.sql` BEFORE publishing
SW v59. RLS: bills read needs Orders or Bills, bill create/edit
needs Bills, order status-only needs Orders, help read/reply
needs Help; bill/product delete admin-only; employee cannot
toggle own permissions. Salary, sales report, coupons, reviews,
employees, sellers and settings stay admin-only. Note: a bill
created by a Bills employee does not snapshot seller commission
(sellers stay hidden), so it counts as JAARA own. Service
worker jaara-pwa-v59.

Employee product-delete permission (2026-12-31): fifth per-login
toggle, Product Delete (`staff_users.can_delete_products`,
default OFF). Employee delete button shows only when Products
AND Product Delete are ON. Run
`supabase-product-delete-staff-migration.sql` BEFORE publishing
SW v60. Bill delete, salary, sales, coupons, reviews, employees,
sellers and settings stay admin-only; employee cannot toggle
own permissions. Since SW v83 delete is a soft delete into the
admin-only Deleted list (below), not a hard row delete.

Employee GPS (2026-12-31): sixth per-login toggle, GPS
(`staff_users.can_gps`, default OFF) for promotion/leaflet staff
only. Employee sees a "My location" card, taps Start and allows
location on the phone (consent); while that page stays open a
small ping saves to `employee_locations` every 60 seconds.
Stop/logout/page close stops pings (no background tracking).
Admin Employees tab shows last location + time per employee with
a Google Maps link and per-employee delete. RLS: staff insert
own rows only when can_gps ON; admin read/delete only; no
staff/anon read. Run `supabase-employee-gps-migration.sql`
BEFORE publishing SW v75.

Visitor count (2027-01-01): admin Tools → **Visitor count 👀**
shows unique visitors today / this week (Monday–today) / this
month / all kept days. The shop phone keeps a random anonymous
token and calls `record_visit()` at most once per Asia/Colombo
day; the database stores only `sha256(token)` + date in
`site_visits` — no IP, name, phone, page or location. Same phone
again the same day counts once; week/month are distinct visitors
in the period. Do-Not-Track and the `?comingsoon=1` preview are
not counted. Rows older than 400 days are deleted automatically,
so storage stays tiny. Counting starts when SW v76 + the
migration are live — earlier visitors are not counted. RLS:
admin SELECT only; anon can only call `record_visit()`, totals
come from admin-only `visitor_stats()`. Run
`supabase-visitor-count-migration.sql` BEFORE publishing SW v76.

Admin folders (2027-01-01, SW v77): every long admin section is
a collapsible 📁 folder (`<details class="admin-folder">`), so
Raji taps a folder bar instead of scrolling a long page. Tools
(Visitor count / Customer list / Profit / Expenses / Poster /
Stock), Settings (Delivery / Festival / Design / Coming Soon /
Signup list), Employees (Details / Leave / Work time / GPS /
Login) and the other long tabs (Products form, Coupons, Bills,
Orders, Sellers, Reviews, Help) are all foldered; the first
folder in each tab starts open and opening one closes its
tab-mates. Wrapping only moves existing DOM nodes
(`ADMIN_FOLDER_GROUPS` + `setupAdminFolders()` in admin.js), so
all ids, forms and listeners are preserved, count pills stay on
the folder bar, and Edit/preview actions auto-open their folder
(`openAdminFolderFor`). **Future rule (Raji asked): every new
long admin section must ship inside a folder** — add its
heading/anchor to `ADMIN_FOLDER_GROUPS`, or wrap it directly in
`<details class="admin-folder"><summary>📁 Title</summary>
<div class="admin-folder-body">…</div></details>` in admin.html.
Never leave a long section flat. No SQL needed for folders.

Employee folders (2027-01-01, SW v82): employee login cards
(My work time / My location / My salary / My ID card / My leave /
Employee discount) are 📁 folders too, one open at a time, first
visible folder open; permitted tabs (Products/Bills/Orders/Help)
already use the folder pattern above. Employee language
(English/தமிழ்/සිංහල) is unchanged inside the folders.
**Future rule (Raji asked): every new employee card must ship
as a folder** — add its selector to `EMPLOYEE_FOLDER_CARDS` in
admin.js; the test suite fails if a `my-*-card` in admin.html
is not listed there. Same for admin: new long section goes in
`ADMIN_FOLDER_GROUPS` or `details.admin-folder` markup. No SQL.

Deleted list (2027-01-01, SW v83): product Delete (Raji or an
employee with Products + Product Delete ON) is a soft delete —
`products.deleted_at` / `deleted_by`, row and photos stay.
Products tab shows a 📁 **Deleted list** folder to Raji's full
admin only, with who deleted it and when (Asia/Colombo),
**Restore** (back to its category folder) and **Permanent
delete** (row + uploaded photos gone for good). Employees and
the shop never see a deleted product: RLS public read is
active + `deleted_at is null`, product-staff read/update is
live rows only, hard delete is admin-only, and the
`guard_products_deleted()` trigger stamps who/when server-side,
requires Product Delete permission to trash, and allows
restore only for admin. Run
`supabase-deleted-list-migration.sql` BEFORE publishing SW v83.

Seller login (2027-01-01, SW v84): Raji adds a seller login
email in Sellers, saves, then taps **Invite seller login** —
the updated `invite-employee` Edge Function (kind:"seller")
checks the caller is admin, links `sellers.login_email`, rejects
employee/admin/other-seller email reuse, and emails the seller a
set-password link. Seller login sees only Products (own live
products: add/edit/stock/photo/hide, category folders) and
**My sales** (📁 Sales summary + Recent sales folders:
today/week/month/all qty + item subtotal, cancelled excluded,
latest 50 lines). **Commission % and commission amount are
hidden from the seller** — the `sellers` table stays admin-only
and `my_seller()` / `my_seller_sales()` RPCs return no
commission, no notes and no customer details. RLS + triggers:
seller reads/inserts/updates own live products only, cannot move
a product to another seller, photo upload allowed, hard delete
admin-only; seller Delete is soft trash into Raji's Deleted list
(who/when stamped), restore/permanent admin-only. Remove login
or mark seller Inactive to revoke access. Seller UI is
English/தமிழ்/සිංහල with the language selector; Tanglish stays
full-admin only. Run `supabase-seller-login-migration.sql`
BEFORE redeploying the Edge Function and publishing SW v84.

Seller folders (2027-01-01, SW v85): Raji admin Products list
is grouped by seller — **JAARA own** folder first, then one
folder per seller under their name, each with a product count
pill (a seller with 5 products shows 5 in their folder, another
with 4 shows 4; sellers with no products yet still get an empty
folder, inactive sellers are labelled, and a product whose
seller is missing from the Sellers list gets its own
"name theriyala" folder so nothing is hidden or mixed into
JAARA own). Category folders are preserved inside each seller
folder (only categories that have products, with counts).
"+ Add product" in a seller folder preselects that seller, and
inside a category folder preselects seller + category; after
save, that seller + category folder opens. First seller folder
with products starts open; opening one closes the others.
Employee and seller logins never see seller folders or seller
names — they keep the flat category folders (a seller sees only
their own products, enforced by RLS), and logout clears the
seller folder list. No SQL needed.

Product category folders (2027-01-01, SW v78): admin Products
list is grouped into thani category folders — Men's Wear,
Women's Wear, Groceries, Kids Wear, Electronics, Shoes (in
that order, each with a product count pill; any other category
such as Dresses gets its own folder after them, so no product
is hidden). Existing products are grouped by their saved
category. Each folder has "+ Add product — <category>" which
opens the same product form with that category preselected;
the top "+ New product" button still defaults to Women's Wear.
Editing a product and changing its Category moves it to the
new folder, and after save that folder opens so Raji sees it.
First folder with products starts open; opening one category
folder closes the others. Phone product cards wrap so the full
product name shows (no "Men..." truncation). No SQL needed.

Employee ID card (2027-01-01, SW v79): Raji demo paarhtu
approve pannina plum-gold ID card real admin-la. Employees
form-la photo upload (illa employee own login-la "My ID card"-
la upload) — photo phone-laye centre square crop + compress
aagi about 100 KB (600px JPEG), PRIVATE employee-photos
bucket-la save aagum (public URL illa, signed link mattum;
admin ellaame, employee own photo mattum, customer/anon
onnum illa; bucket limit 512 KB, 20 employee = about 2 MB).
Employees -> "Employee ID card" folder-la employee select
panna front + back preview (photo/illa initials, name, role,
JR-xxxxxx ID, phone, joined, active) udane varum, Download
front/back PNG phone-la save / print pannalam; employee list-
layum 🪪 ID card button irukku. Employee login-la "My ID
card" card: linked employee (login_email match) own card
paathu photo upload + download pannalam (my_id_card RPC —
salary/bank/other employees theriyaadhu). Migration
supabase-employee-id-card-migration.sql BEFORE publishing.

Employee photo crop (2027-01-01, SW v80, no SQL): photo select
panna admin form-layum employee "My ID card"-layum crop box
varum — finger drag panni face-a move pannalam, pinch illa
+ / - button-la zoom pannalam, Reset-um irukku. "Photo use
pannunga" tap panna 600x600 JPEG about 100 KB-a save aagum;
Cancel panna pazhaya photo apdiye irukkum.

Work time + hourly salary (2026-12-30): part-time/student
employees clock in/out from a "My work time" card above the
tabs in their employee login (Work start / Work stop, current
session elapsed, today total). Sessions live in `work_sessions`;
RLS lets staff read/insert/update only their own rows, clock-in
must be ~now with no end time (no back-dating), clock-out sets
`ended_at` (not future), there is no staff delete, one open
session per employee, and the `work_sessions_staff_guard`
trigger rejects staff changes to anything except ending an open
session. Admin sets each employee's hourly rate (LKR/hour) and
login email in the Employees form (`employees.hourly_rate` /
`login_email`); the Employees tab "Work time report" shows this
month's hours per employee and hours x rate = pay due (a session
counts in the month it started; an open session counts up to
now), recent sessions, and End now / Delete to fix mistakes.
Sessions from an email not linked to an employee record still
show, flagged to link it. Run `supabase-worktime-migration.sql`
once in the Supabase SQL Editor (idempotent) BEFORE publishing;
until it runs, the work card/report show a Tanglish hint and the
rest of admin works as before.

Work-time visibility (2026-12-30): permanent employees (monthly
salary, `hourly_rate` empty) do NOT see the work-time system at
all; only part-time employees with an hourly rate set see
Work start/stop. The `employees` table stays admin-only — the
employee login calls the narrow security-definer RPC
`my_worktime_enabled()`, which returns only true/false for the
caller's login email (no salary/rate value), and the card stays
hidden unless it returns true (including on error). RLS also
requires `my_worktime_enabled()` for staff clock-in, so a
permanent employee cannot create a work session via the API
either; clock-out stays allowed. Run
`supabase-worktime-visibility-migration.sql` once in the
Supabase SQL Editor (idempotent) BEFORE publishing, otherwise
part-time staff temporarily lose the card (hidden on RPC error).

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

## Festival calendar — automatic through 2035, admin-editable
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
Dec 13. Movable dates for **2028–2035 are also built in**
(`MOVABLE_FESTIVAL_DATES` in `app.js`, calendar estimates: Eid/
Milad Umm al-Qura +1 day for Sri Lanka moon sighting, Poya from
full moons, Deepavali/Shivaratri Hindu tables, Easter computed),
so the banner runs for years with no coding and no Muse.
Official Gazette / moon sighting can still shift Eid/Poya by
±1 day: Raji corrects it in **Admin → Settings → Festival
dates** with one line per date, e.g. `eid-ul-fitr 2028-02-28`
(stored in `shop_settings.festival_dates` jsonb, migration
`supabase-festival-dates-migration.sql`; small text, no storage
issue). An override replaces that festival's built-in date that
year only; empty = automatic. After 2035, add more years in
`MOVABLE_FESTIVAL_DATES` or use the admin field.

Photo search (2026-12-30): camera button beside search; customer
picks a photo, similar-colour products rank first in the grid with
a clear button. Fully client-side (canvas colour histogram, photo
never uploaded, no API/storage/SQL). Product images sampled with
CORS; if a canvas is tainted, colour-name matching is the fallback.

Help/info cards mobile fix (2026-12-30): the help form card used
`grid-column: span 6`, which forced six implicit columns inside the
phone/tablet grids and squeezed How to order / Delivery & payment /
Exchange policy into narrow tall columns. It is now `1 / -1`
(full width at every size, same desktop look); on phones every help
card stacks full-width in one column with slightly larger text.
Category banners go 2-across on phones (was 3). No content/terms
changed.

Help form collapsed (2026-12-30): the "Send us a message" form
looked like an order form, so it now starts hidden behind a big
trilingual "Question? Send us a message" button (aria-expanded);
tapping expands/collapses it, and #help links open it expanded.
Fields, submit and the admin inbox are unchanged.

Photo azhagu / enhance in admin (2026-12-31): every product photo
upload (main, gallery, colour) gets a "✨ Photo azhagu" button.
It brightens/contrasts/colours the photo, centre-crops square,
adds a cream frame and compresses to JPEG — all on-device in
canvas, no AI/API/cost. It is NOT background removal: the
background stays, only the light improves (hint says so in
Tanglish). Before/after preview with "Azhagu photo use pannunga"
or "Original use pannunga"; the chosen version is uploaded on
save. Service worker jaara-pwa-v48.

Crown-J logo (2026-12-31): Raji chose the gold crown + plum
"JAARA SHOPPING" wordmark. `assets/logo.png` (640x375, transparent,
~34 KB) is the header logo on the shop and policies pages
(48px tall, 40px on phones; footer keeps the square icon + JAARA
text because the plum letters would vanish on the dark footer).
Square crown-J icons on a soft cream background replace the old
JR bag icon everywhere: `icon-512.png` / `icon-192.png` (any),
`icon-maskable-512.png` (maskable, extra padding), `icon-180.png`
(apple touch), `icon-32.png` (favicon; the old `icon.svg` is no
longer referenced). Manifest lists the three PWA icons, plum
theme `#5e123d` unchanged. JSON-LD logo still points at
`icon-512.png` (now the crown-J). The og/twitter image is still
the floral dress photo (not logo-based; WhatsApp preview change
was deferred by Raji). Admin header/bill preview use `icon-192.png`
and pick up the new mark automatically. Service worker
jaara-pwa-v50.

Simple home redesign (2026-12-31): Raji approved the Amazon/Flipkart
demo style ("Ama") — the cinematic full-height hero is replaced by a
simple home everyone can use: logo + search header, welcome card,
category circles, offer carousel with the existing offers only (no
fake discount/rating), product grid cards with price + Add to cart,
and a mobile bottom nav (Home / Categories / Cart / Help). Light
animation only. Service worker jaara-pwa-v51.


JR queen/king logo (2026-12-31): Raji chose the plum/gold JR mark
(J = queen crown, R = king crown) after seeing the demo, replacing
the crown-J. `assets/logo.png` (320x320, ~41 KB, tight crop on
cream) sits beside the JAARA text in the shop + policies header;
footer keeps icon + JAARA. Square icons regenerated from the same
source: `icon-512.png` / `icon-192.png` (any), `icon-maskable-512.png`
(extra padding for maskable safe zone), `icon-180.png` (apple
touch), `icon-32.png` (favicon). Admin header/bill preview use
`icon-192.png` and pick up the new mark automatically. JSON-LD
logo still points at `icon-512.png` (now the JR mark); og/twitter
image unchanged (WhatsApp preview change deferred). Service
worker jaara-pwa-v55.

Share image JR logo (2026-12-31): Raji approved changing the
Facebook/WhatsApp share photo from the floral dress to the JR
queen/king logo. New cache-busted `assets/share-jr-logo-v56.jpg`
(1200x630, ~77 KB, plum/gold, JR mark + JAARA + jaara.lk) is the
og:image and twitter:image in index.html, with og width/height/alt.
Policies page has no og image. Facebook/WhatsApp may cache the old
preview for a while; the new filename helps. Service worker
jaara-pwa-v58.

Employee bank details + leave (2026-12-31): the Employees form
also keeps optional bank name / branch / account name / account
number (`employees.bank_*`) for salary payment — admin-only like
the rest of the employees table, never shown to the employee,
customer or shop. An employee requests leave from a "My leave"
card in their own login (date + reason, `leave_requests` table;
RLS: own rows only, insert pending for own email, read own,
delete own pending to cancel, no staff update so they cannot
approve their own leave). Admin approves/rejects in Employees →
"Leave requests" (pending count shown); approved leave days in
the current month deduct monthly_salary / 30 per day and the
employee list shows leave days, deduction and pay due (salary
total line shows the after-leave total too). Part-time hourly
pay is unchanged (hours x rate, no leave deduction). Leave is
matched to the employee record by login_email, so set that in
the employee form. Run
`supabase-employee-bank-leave-migration.sql` once in the
Supabase SQL Editor (idempotent) BEFORE publishing SW v61;
until it runs, bank fields will fail to save and the leave
cards show a Tanglish hint.

Employee own salary (2026-12-31): Raji approved employees seeing
their OWN salary. A "My salary" card in the employee login shows
monthly salary, approved leave days this month, deduction
(monthly / 30 per day) and pay due; part-time employees see
work hours this month x hourly rate = hourly pay. Data comes
only from the security-definer `my_salary()` RPC, matched by
employees.login_email = the caller's JWT email and requiring
is_staff() — no bank details, no other employees, no sales,
and the employees table stays admin-only. Unlinked login shows
a Tanglish hint to ask Raji to link the login email. Run
`supabase-my-salary-migration.sql` once in the Supabase SQL
Editor (idempotent) BEFORE publishing SW v62; until it runs the
card shows a Tanglish "not set yet" hint.

Email typo warning (2026-12-31): the employee form login email
and the Add employee login email check common provider-domain
typos (gmai.com, gamil.com, yaho.com, hotmial.com, gmail.co
and similar). A Tanglish warning suggests the correction
(e.g. gmail.com) and save/invite stops until Raji fixes the
spelling or confirms the email is correct as typed. Unknown
company domains are never guessed. No SQL needed. SW v63.

Save warnings (2026-12-31): suspicious-but-possible values warn
in Tanglish before saving — OK saves as typed, Cancel stops to
fix. Phone (employee/seller/bill: not 07 mobile, example or
repeated number), product price 0 (incl. size/colour price 0),
stock 0 (Out of stock), bank account (unusual digit count,
repeated digits, missing bank/account name), and coupon dates
(end date already passed, offer over a year). Clearly invalid
values still hard-error as before. No SQL needed. SW v64.

Low stock warning (2026-12-31): admin Products shows a red
warning banner + count when any product has tracked stock
1-5, and each such product gets a red "Low stock: N mattum"
pill (stock 0 stays Out of stock, empty stock = unlimited,
no warning). Shop product cards and detail show the truthful
trilingual "Only N left" line only for stock 1-5. No SQL
needed. SW v65.

Admin Tools (2026-12-31): new admin-only **Tools 🧰** tab —
customer list grouped from bills (orders, total spent, last
order, WhatsApp/call, search; cancelled excluded), profit
calculator (cost/sell/qty/other cost → profit per piece,
margin %, total profit), expense list (date/category/amount/
note with today/month/all totals, edit/delete), offer poster
maker (title/offer/price text on a 1080×1080 plum/gold canvas
with the JR logo, download PNG to share), and stock report
(total/active/hidden/out/low/unlimited counts, tracked pieces,
stock value, out/low first). Employee never sees Tools;
expenses are admin-only in the database too. Run
`supabase-expenses-migration.sql` once in the Supabase SQL
Editor (idempotent) BEFORE publishing SW v66; until it runs
the expense list shows a Tanglish "not set yet" hint and the
other tools still work.

Coming Soon mode (2026-12-31): admin Settings toggle, **default
OFF** (shop unchanged). ON = jaara.lk shows a Coming Soon page;
customer name + phone (+ optional email) signup gets a **unique
launch discount code** (percent set in Settings, minimum = shop
minimum order; same phone/email returns the same code). Codes
work only after the mode is turned OFF (shop open) and are hidden
from public coupon lists. Signup list is admin-only in Settings
with a WhatsApp notify button per customer (manual send — no
automatic SMS/email, that would cost money) and a Notified mark.
Preview without turning on: `jaara.lk/?comingsoon=1`. Run
`supabase-coming-soon-migration.sql` once in the Supabase SQL
Editor (idempotent) BEFORE publishing SW v67. After launch,
**🗑️ Coming Soon delete** button in Settings permanently turns
the mode OFF and hides that section (SW v68, no SQL needed);
the signup list and customers' launch codes are preserved and
codes keep working. There is no restore button — delete only
after the shop is open. The Coming Soon page is trilingual
(English / Tamil / Sinhala, SW v69): it follows the shop
language and has its own language buttons; a custom message
typed in Settings shows as typed in every language.

Launch codes are **one-use** (SW v71): when Raji saves a bill
with the customer's launch code typed in Bills → Coupon code,
the database marks that code used (`coupons.used_at` /
`used_bill_id`, AFTER trigger on `bills.coupon_code`) in the same
transaction; a second bill with the same launch code is rejected
and `validate_coupon` stops returning it, so it no longer works
in the cart. Normal coupons stay reusable, and an unknown code
typed on a bill is rejected so a typo cannot leave a launch code
unused. Cancelling or deleting the bill releases the code;
un-cancelling re-claims it. The signup list shows Code used /
use pannala with a **Reset code** button (admin only). Note the
WhatsApp order itself does not consume the code — there is no
server order until the bill is made, so the code is consumed
when the bill is saved. Run
`supabase-launch-code-one-use-migration.sql` once in the
Supabase SQL Editor (idempotent) BEFORE publishing SW v71.

Coming Soon **✕ close** (SW v72, no SQL): the card has a top-right
× button (and Escape) so a customer who does not want the offer
can close it and browse the shop. Closing is remembered for that
day (Asia/Colombo, `jaara-cs-closed` in localStorage) so it does
not pop up again on every load; a small **🎁 Opening offer** pill
(trilingual) stays at the bottom-right to reopen it and sign up.
The `?comingsoon=1` preview closes for that visit only. Turning
the mode OFF or deleting it hides both overlay and pill.

Coming Soon **small box** (SW v73, no SQL): the overlay is now a
compact card (max 400px wide, max-height `100dvh` minus margins)
over a translucent blurred backdrop, so the shop stays visible
behind it instead of a full plum page. The × is a big 52px plum
button with a white ring at the card's top-right, outside the
scroll area, so it stays visible and easy to tap; the form
scrolls inside the card (`overscroll-behavior: contain`) on
small phones. Logo/title/inputs are smaller so the whole offer
fits better on mobile.

Coming Soon **phone bottom sheet** (SW v74, no SQL): on phones
(≤600px) the card is no longer near-full-screen. It sits at the
bottom as a sheet capped at `min(78dvh, 640px)` with the shop
visible above it, a smaller 40px logo / 24px title, the eyebrow
and intro line hidden, compact inputs, and a bigger 56px × at
the top-right (outside the scroll area, safe-area padding at the
bottom). Desktop keeps the centred 400px card.

## Language rule (2027-01-01, SW v81)

Tanglish is ONLY in Raji's full-admin view. Shop, bill text,
offer poster and policies are English / Tamil / Sinhala (bill
English, poster typed text as entered). Employee login has an
English / தமிழ் / සිංහල selector at the top, remembered on the
employee phone (`jaara-employee-lang`, default English); the
language bar hides for full admin and admin text is never
translated. Employee cards (work time, GPS, salary, ID card,
leave, discount), login/set-password, permitted tabs and
messages render in the selected language via the EMP_TEXT
dictionary + MutationObserver in admin.js. ID card front/back
labels and back text use the selected language; admin can pick
the card language in Employees -> Employee ID card ->
"ID card language". Future employee/customer text must be
EN/TA/SI — never Tanglish outside full admin.

Shop QR referral (2027-01-01, SW v86): small shops stick a
JAARA QR poster; each shop has a unique code
(`jaara.lk/?shop=JRQ-XXXXXX`, remembered 30 days on the
customer phone, carried as "Shop code:" in the WhatsApp
order). Employee login (Shop QR permission ON, see below)
or Raji adds the shop
in the **Shop QR 📷** tab — name, phone, bank name/branch/
account name/number, shop login password — in 📁 folders;
the unique QR poster (1080x1350 PNG, QR generated on-device,
no library/cost) downloads for printing. **Commission % is
Raji-admin only** (default 2%, editable per shop in admin;
employee RPCs strip it, employee form hides it). Scan alone
earns nothing: commission = bill subtotal x % snapshot in
the admin-only `referral_commissions` table when Raji/an
employee types the shop code on a saved bill (unknown code
rejects the bill; cancelled bills excluded). Admin list
shows per-shop orders + commission to pay (month + all);
pay month-end by bank/cash using the saved bank details.
Shop login = **phone number + password, no email, no SMS**
(synthetic login email inside, never shown; Edge Function
`kind:"referral"` creates/resets it, caller admin or the
employee who added the shop). Shop sees only own commission
amount (today/month/all + recent, no %, no customer details)
and own QR poster, in English/தமிழ்/සිංහල folders; Tanglish
stays full-admin only. Run `supabase-shop-qr-migration.sql`
BEFORE redeploying the Edge Function and publishing SW v86.
Visible wording uses "Shop" since SW v87;
English/தமிழ்/සිංහල employee/shop text is unchanged.
Shop QR permission (2027-01-01, SW v88): per-employee
**Shop QR 📷 ON/OFF** toggle in admin Employees -> login list
(`staff_users.can_shop_qr`, default ON so existing employees
keep the access they already had; Raji turns it OFF for staff
who should not add shops, promotion staff keep ON). OFF = no
Shop QR tab and the database refuses the list/save shop RPCs
(`is_shop_qr_staff()`); the Edge Function also refuses shop
phone-login creation for OFF employees. Employee refresh /
re-login shows the change. Run
`supabase-shop-qr-permission-migration.sql` BEFORE redeploying
the Edge Function and publishing SW v88.
WhatsApp login link (2027-01-01, SW v89): employee, seller
and Shop QR shop lists show a **💬 WhatsApp login link**
button when a phone number is saved. Tapping it opens
WhatsApp to that number with the `jaara.lk/admin.html` login
link ready to send (employee/seller: login email + own
password; shop: shop phone number + own password). No
password is ever put in the message; the sender still taps
Send. No SQL.
SMS login link (2027-01-01, SW v90): the same employee,
seller and Shop QR shop lists also show a **📩 SMS login
link** button beside the WhatsApp one, for people without
WhatsApp. Tapping it opens the phone SMS app to that number
with the same `jaara.lk/admin.html` login message ready; the
sender still taps Send, and no password is ever put in the
message. No SQL.
Employee folders split (2027-01-01, SW v91): the Employees
tab now has separate **📁 Add employee ➕** (the form) and
**📁 Employee list 👥** folders instead of one combined
folder; the salary total stays visible above both. The list
folder starts open, tapping **Edit** on an employee opens the
Add employee folder with their details filled in, and saving
(or cancelling an edit) reopens the list folder. No SQL.
Employee + seller phone login (2027-01-01, SW v92): employee
and seller no longer need an email — Raji sets a **Phone
login password** in the Add employee / Seller form (phone
number must be saved), and they log in at
`jaara.lk/admin.html` with **phone number + password**.
Email login keeps working beside it (both can be kept; the
login page accepts email or phone, and for a phone number
tries the employee, seller and shop logins — the password
decides which opens, so one phone number can hold all three
roles). Inside, a synthetic login email per role is used
(`@employee.jaara.lk` / `@seller.jaara.lk` / `@shop.jaara.lk`)
and is never shown; lists show the phone number instead.
Employee salary/leave/work time/ID card/photo and seller
own products/sales link to the same record on either login.
Editing with the password box empty keeps the old phone
password; typing a new one resets it. The WhatsApp/SMS
login-link message now starts **Hello** and gives the login
steps in **English + தமிழ் + සිංහල** (phone + password, or
email + password when an email login exists; never the
password itself), and the Coming Soon opening WhatsApp
message is Hello + English/தமிழ்/සිංහල too. Run
`supabase-phone-login-migration.sql` BEFORE redeploying the
invite-employee Edge Function and publishing SW v92.
