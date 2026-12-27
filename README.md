# JAARA Shopping PWA

A free starter shopping website designed to be installable on Android and iPhone (PWA). Orders are composed and sent to the JAARA WhatsApp number.

## Included
- English, Tamil and Sinhala interface
- LKR prices
- Product catalogue, category filters and search
- Cart quantity controls and subtotal
- Checkout form that opens a pre-filled WhatsApp order
- PWA manifest, app icon and service worker for basic offline caching

## Before publishing
1. Open `products.js` and replace all four demo products with your actual products, prices and descriptions.
2. Add product images under `assets/` and set each product's `image` to a relative path such as `assets/product-1.jpg`.
3. Check the WhatsApp number in `app.js` and the footer link in `index.html`. It is currently set to `94753915926`.
4. Check delivery arrangements and bank-transfer instructions with your customers. The starter does not process payments.
5. The demo catalogue note is visible to customers. Once you replace the demo products, you can remove the `catalogue-note` paragraph from `index.html`.

## Publish free with GitHub Pages
1. Sign in at https://github.com and create a **Public** repository named `jaara-shopping-app`.
2. On the repository page, choose **Add file → Upload files**.
3. Upload all files and folders from this starter ZIP. Keep the structure: `index.html`, `style.css`, `app.js`, `products.js`, `manifest.json`, `service-worker.js`, and `assets/icon.svg`.
4. Commit the upload to the `main` branch.
5. Open **Settings → Pages**.
6. Under **Build and deployment**, choose **Deploy from a branch**.
7. Choose branch `main`, folder `/ (root)`, then click **Save**.
8. Wait a few minutes. GitHub will show your published URL, usually `https://YOUR-USERNAME.github.io/jaara-shopping-app/`.
9. Open that HTTPS URL on your phone to test.

## Install on Android
Open the published URL in Chrome. Use the browser menu → **Install app** or **Add to Home screen**.

## Install on iPhone
Open the published URL in Safari. Tap **Share → Add to Home Screen → Add**.

## Important limitations
- This is a PWA, not a native Play Store or App Store app.
- GitHub Pages is static hosting. This starter has no secure admin login, database, automatic inventory, order dashboard, customer accounts or payment gateway.
- WhatsApp opens a pre-filled order. The customer must press **Send** in WhatsApp. Do not assume an order is received until you confirm it.
- Do not put bank passwords, API keys, private customer data or secret credentials in this public repository.
- GitHub Pages sites are public. Use only product and business information you intend to publish.
- The Google Fonts import requires internet access; the app's local files still load if fonts are unavailable.
