// JAARA Supabase connection settings + shared catalogue helpers.
//
// Connected 2026-12-29 to Supabase project "jaara shopping app".
//   url     = Project URL
//   anonKey = the "anon public" key (safe to publish: row-level
//             security in supabase-setup.sql controls access —
//             public can only read active products).
// NEVER put the "service_role" key here or anywhere in this repo.
//
// If Supabase is offline/paused/unreachable, the shop falls back
// to the built-in products in products.js — customers never see
// an empty shop.
window.JAARA_SUPABASE = {
  url: "https://khgwcfgqvpibuzdsdzyn.supabase.co",
  anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtoZ3djZmdxdnBpYnV6ZHNkenluIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgzNzc5OTAsImV4cCI6MjExMzk1Mzk5MH0.bkkqeeH9bq3-yAPXKt6ndRAROmLEqVWn00QY-WT1z6E"
};

window.JAARA_DB = (() => {
  // Category names exactly as used by the shop filters/banners,
  // with Tamil/Sinhala labels and extra search words so products
  // added from the admin page are findable in all three languages
  // even when no keywords are typed.
  const CATEGORIES = [
    { en: "Women's Wear", ta: "பெண்கள் ஆடை", si: "කාන්තා ඇඳුම්",
      keywords: "women woman ladies pen pengal dress frock aadai ஆடை பெண்கள் ඇඳුම කාන්තා" },
    { en: "Men's Wear", ta: "ஆண்கள் ஆடை", si: "පිරිමි ඇඳුම්",
      keywords: "men man gents aan aangal shirt sattai pant ஆண்கள் சட்டை පිරිමි කමිසය" },
    { en: "Kids Wear", ta: "குழந்தைகள் ஆடை", si: "ළමා ඇඳුම්",
      keywords: "kids kid children baby child kuzhandhai குழந்தைகள் ළමා ළමයි" },
    { en: "Dresses", ta: "உடைகள்", si: "ඇඳුම්",
      keywords: "dress frock gown aadai udai ஆடை உடை ඇඳුම ගවුම" },
    { en: "Shoes", ta: "காலணிகள்", si: "සපත්තු",
      keywords: "shoes shoe footwear sandals seruppu காலணிகள் செருப்பு සපත්තු" },
    { en: "Electronics", ta: "மின்னணு பொருட்கள்", si: "ඉලෙක්ට්‍රොනික භාණ්ඩ",
      keywords: "electronics electronic phone mobile gadget மின்னணு ඉලෙක්ට්‍රොනික දුරකථන" },
    { en: "Groceries", ta: "மளிகை பொருட்கள்", si: "සිල්ලර භාණ්ඩ",
      keywords: "groceries grocery food maligai மளிகை සිල්ලර ආහාර" }
  ];

  const config = () => window.JAARA_SUPABASE || {};
  const baseUrl = () => String(config().url || "").replace(/\/+$/, "");
  const isConfigured = () =>
    /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(baseUrl()) &&
    String(config().anonKey || "").trim().length > 20;

  const slugify = (text) => String(text || "")
    .toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "product";

  // Accept {en,ta,si}, a plain string, or nothing; always return
  // {en,ta,si} with English as the fallback for missing languages.
  function localized(value, fallbackEn) {
    if (typeof value === "string" && value.trim()) {
      return { en: value.trim(), ta: value.trim(), si: value.trim() };
    }
    const v = value && typeof value === "object" ? value : {};
    const en = String(v.en || fallbackEn || "").trim();
    return { en, ta: String(v.ta || en).trim(), si: String(v.si || en).trim() };
  }

  function categoryOf(value) {
    const raw = typeof value === "string" ? value : (value && value.en) || "";
    const known = CATEGORIES.find((c) => c.en.toLowerCase() === String(raw).trim().toLowerCase());
    if (known) return { en: known.en, ta: known.ta, si: known.si };
    return localized(value, raw);
  }

  // Photo gallery: main photo + up to 3 extra = 4 photos total.
  const MAX_GALLERY_EXTRA = 3;
  // Clean a gallery value (DB jsonb / form / static) into an array of
  // up to 3 unique photo URLs, excluding the main photo. Missing or
  // broken values (e.g. before the gallery migration runs) -> [].
  function cleanGallery(value, mainImage) {
    const seen = new Set();
    const main = String(mainImage || "").trim();
    if (main) seen.add(main);
    const out = [];
    for (const item of Array.isArray(value) ? value : []) {
      const url = String((item && typeof item === "object" ? item.image || item.url : item) || "").trim();
      if (!url || seen.has(url)) continue;
      seen.add(url);
      out.push(url);
      if (out.length >= MAX_GALLERY_EXTRA) break;
    }
    return out;
  }
  // Photos for the detail page, in order: selected colour photo (or
  // main), then gallery extras. Duplicates removed, capped at 4.
  function galleryPhotos(product, colourImage) {
    const p = product || {};
    const first = String(colourImage || p.image || "").trim();
    const photos = [];
    const seen = new Set();
    for (const url of [first, p.image, ...cleanGallery(p.gallery, "")]) {
      const u = String(url || "").trim();
      if (!u || seen.has(u)) continue;
      seen.add(u);
      photos.push(u);
      if (photos.length >= MAX_GALLERY_EXTRA + 1) break;
    }
    return photos;
  }

  // Stock + discount (old) price. Both nullable: stock null =
  // not tracked / unlimited (the original behaviour); old_price
  // null or <= price = no discount shown. Missing columns (before
  // the stock/discount migration runs) clean to null, so the shop
  // keeps working exactly as before.
  function cleanStock(value) {
    if (value === null || value === undefined || value === "") return null;
    const n = Number(value);
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : null;
  }
  function cleanOldPrice(value, price) {
    if (value === null || value === undefined || value === "") return null;
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0) return null;
    const rounded = Math.round(n);
    const p = Number(price);
    return Number.isFinite(p) && rounded <= p ? null : rounded;
  }
  // Whole-percent saving, e.g. price 600 / old 1000 -> 40. 0 = none.
  function discountPercent(product) {
    const p = product || {};
    const price = Number(p.price);
    const old = cleanOldPrice(p.oldPrice !== undefined ? p.oldPrice : p.old_price, price);
    if (!old || !(price >= 0)) return 0;
    return Math.round((1 - price / old) * 100);
  }
  const isOutOfStock = (product) => cleanStock(product && product.stock) === 0;
  // Per-size pricing: size_prices jsonb {size: price}; null/empty =
  // base price for every size (existing products unchanged). A size
  // with no entry falls back to the base price.
  function cleanSizePrices(value, sizes) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    const allowed = Array.isArray(sizes) && sizes.length ? new Set(sizes.map((s)=>String(s).trim())) : null;
    const out = {};
    for (const [k,v] of Object.entries(value)) {
      const size = String(k).trim(); const n = Number(v);
      if (!size || (allowed && !allowed.has(size))) continue;
      if (v === "" || v === null || v === undefined || !Number.isFinite(n) || n < 0) continue;
      out[size] = Math.round(n);
    }
    return out;
  }
  const sizePricesOf = (p) => cleanSizePrices(p && (p.sizePrices !== undefined ? p.sizePrices : p.size_prices), p && p.sizes);
  function priceForSize(product, size) {
    const p = product || {}; const base = Math.max(0, Math.round(Number(p.price) || 0));
    const sp = sizePricesOf(p);
    return size && Object.prototype.hasOwnProperty.call(sp, String(size).trim()) ? sp[String(size).trim()] : base;
  }
  // Per-colour pricing: colours jsonb entries may carry price;
  // null/absent = no colour price. Precedence (predictable):
  // colour price if set, else size price, else base price.
  function cleanColourPrice(value) {
    if (value === null || value === undefined || value === "") return null;
    const n = Number(value);
    return Number.isFinite(n) && n >= 0 ? Math.round(n) : null;
  }
  function colourEntry(product, colour) {
    const colours = product && Array.isArray(product.colours) ? product.colours : [];
    if (!colour) return null;
    if (typeof colour === "object") return colour;
    return colours.find((c) => c && (c.id === colour ||
      (c.name && (c.name.en === colour)))) || null;
  }
  function priceForVariant(product, size, colour) {
    const entry = colourEntry(product, colour);
    const cp = entry ? cleanColourPrice(entry.price) : null;
    return cp !== null ? cp : priceForSize(product, size);
  }
  function allPrices(product) {
    const p = product || {}; const sizes = Array.isArray(p.sizes) && p.sizes.length ? p.sizes : [null];
    const colours = Array.isArray(p.colours) && p.colours.length ? p.colours : [null];
    const vals = [];
    for (const s of sizes) for (const c of colours) vals.push(priceForVariant(p, s, c));
    return vals.length ? vals : [priceForVariant(p, null, null)];
  }
  const minPrice = (p) => Math.min(...allPrices(p));
  const hasVaryingPrices = (p) => new Set(allPrices(p)).size > 1;
  const hasVaryingSizePrices = hasVaryingPrices;

  // Marketplace seller link: products.seller_id is a uuid or null
  // (null = JAARA's own product). Seller name/phone/commission live
  // in the admin-only sellers table and are NEVER put on the shop
  // product shape: mapRow strips seller_id so customers (and the
  // WhatsApp order message) never see a seller. Admin reads the
  // raw row's seller_id directly.
  // Product highlights: small plain text, one point per line
  // (Daraz-style bullet points). Max 10 points, 160 chars each.
  // Empty = no highlights section on the product page.
  const HIGHLIGHTS_MAX_POINTS = 10;
  const HIGHLIGHTS_POINT_MAX = 160;
  const cleanHighlights = (value) => {
    const lines = (Array.isArray(value) ? value : String(value || "").split(/\r?\n/))
      .map((s) => String(s || "").replace(/^\s*[-•*]\s*/, "").trim().slice(0, HIGHLIGHTS_POINT_MAX))
      .filter(Boolean)
      .slice(0, HIGHLIGHTS_MAX_POINTS);
    return lines.join("\n");
  };
  const highlightPoints = (value) => {
    const clean = cleanHighlights(value);
    return clean ? clean.split("\n") : [];
  };

  const cleanSellerId = (value) => {
    const s = String(value || "").trim().toLowerCase();
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(s) ? s : null;
  };

  // One database row -> the product shape app.js already renders.
  // Returns null for rows too broken to sell (no id/name/price).
  function mapRow(row) {
    if (!row || typeof row !== "object") return null;
    const id = String(row.id || "").trim();
    const name = localized(row.name);
    const price = Number(row.price);
    if (!id || !name.en || !Number.isFinite(price) || price < 0) return null;
    const category = categoryOf(row.category);
    const known = CATEGORIES.find((c) => c.en === category.en);
    const colours = (Array.isArray(row.colours) ? row.colours : [])
      .map((c) => {
        if (!c || typeof c !== "object") return null;
        const cname = localized(c.name);
        if (!cname.en) return null;
        return {
          id: slugify(c.id || cname.en),
          name: cname,
          image: String(c.image || "").trim(),
          price: cleanColourPrice(c.price)
        };
      })
      .filter(Boolean);
    const image = String(row.image || (colours[0] && colours[0].image) || "").trim();
    const badge = String(row.badge || "").trim();
    return {
      id,
      name,
      category,
      description: localized(row.description),
      highlights: cleanHighlights(row.highlights),
      price,
      stock: cleanStock(row.stock),
      oldPrice: cleanOldPrice(row.old_price !== undefined ? row.old_price : row.oldPrice, price),
      sizePrices: cleanSizePrices(row.size_prices !== undefined ? row.size_prices : row.sizePrices,
        (Array.isArray(row.sizes) ? row.sizes : []).map((s) => String(s).trim()).filter(Boolean)),
      keywords: [String(row.keywords || "").trim(), known ? known.keywords : ""]
        .filter(Boolean).join(" "),
      symbol: String(row.symbol || "J").slice(0, 2) || "J",
      image,
      gallery: cleanGallery(row.gallery, image),
      imagePosition: String(row.image_position || row.imagePosition || "50% 20%"),
      sizes: (Array.isArray(row.sizes) ? row.sizes : [])
        .map((s) => String(s).trim()).filter(Boolean),
      colours,
      isNew: row.is_new === true || row.isNew === true || /^new$/i.test(badge),
      badge: badge && !/^new$/i.test(badge) ? badge : "",
      active: row.active !== false,
      deletedAt: row.deleted_at || row.deletedAt || null,
      sortOrder: Number.isFinite(Number(row.sort_order)) ? Number(row.sort_order) : 0
    };
  }

  // Product (admin form / static shape) -> database row to save.
  function toRow(p) {
    return {
      id: slugify(p.id || (p.name && p.name.en) || p.name),
      name: localized(p.name),
      category: categoryOf(p.category),
      description: localized(p.description),
      highlights: cleanHighlights(p.highlights) || null,
      price: Math.max(0, Math.round(Number(p.price) || 0)),
      stock: cleanStock(p.stock),
      old_price: cleanOldPrice(p.oldPrice !== undefined ? p.oldPrice : p.old_price,
        Math.max(0, Math.round(Number(p.price) || 0))),
      size_prices: (() => { const sp = cleanSizePrices(p.sizePrices !== undefined ? p.sizePrices : p.size_prices,
        (Array.isArray(p.sizes) ? p.sizes : []).map((s) => String(s).trim()).filter(Boolean));
        return Object.keys(sp).length ? sp : null; })(),
      keywords: String(p.keywords || "").trim(),
      symbol: String(p.symbol || "J").slice(0, 2) || "J",
      image: String(p.image || "").trim(),
      gallery: cleanGallery(p.gallery, p.image),
      image_position: String(p.imagePosition || "50% 20%"),
      sizes: (Array.isArray(p.sizes) ? p.sizes : []).map((s) => String(s).trim()).filter(Boolean),
      colours: (Array.isArray(p.colours) ? p.colours : [])
        .map((c) => ({
          id: slugify(c.id || (c.name && c.name.en) || c.name),
          name: localized(c.name),
          image: String(c.image || "").trim(),
          price: cleanColourPrice(c.price)
        }))
        .filter((c) => c.name.en),
      seller_id: cleanSellerId(p.sellerId !== undefined ? p.sellerId : p.seller_id),
      badge: String(p.badge || "").trim() || null,
      is_new: p.isNew === true,
      active: p.active !== false,
      sort_order: Number.isFinite(Number(p.sortOrder)) ? Math.round(Number(p.sortOrder)) : 0
    };
  }

  // A category banner is live exactly when an active product uses it.
  const categoryIsLive = (products, categoryEn) =>
    (Array.isArray(products) ? products : []).some((p) =>
      p && p.active !== false &&
      (typeof p.category === "string" ? p.category : p.category && p.category.en) === categoryEn);


  // ---------- customer reviews + star ratings ----------
  // Reviews are real customer submissions only. They start
  // unapproved in the database and show in the shop only after the
  // admin approves them (RLS enforces this; see
  // supabase-reviews-migration.sql). No fake reviews anywhere.
  const REVIEW_NAME_MAX = 60;
  const REVIEW_TEXT_MAX = 500;
  function mapReview(row) {
    if (!row || typeof row !== "object") return null;
    const productId = String(row.product_id || row.productId || "").trim();
    const rating = Math.round(Number(row.rating));
    const name = String(row.customer_name || row.customerName || row.name || "").trim().slice(0, REVIEW_NAME_MAX);
    const text = String(row.review_text || row.reviewText || row.text || "").trim().slice(0, REVIEW_TEXT_MAX);
    if (!productId || !name || !text || !(rating >= 1 && rating <= 5)) return null;
    return {
      id: String(row.id || ""),
      productId, name, rating, text,
      approved: row.approved === true,
      createdAt: String(row.created_at || row.createdAt || "")
    };
  }
  // { count, average } for one product from approved reviews only.
  function reviewSummary(reviews, productId) {
    const list = (Array.isArray(reviews) ? reviews : [])
      .map(mapReview).filter((r) => r && r.approved && r.productId === productId);
    if (!list.length) return { count: 0, average: 0 };
    const average = list.reduce((sum, r) => sum + r.rating, 0) / list.length;
    return { count: list.length, average: Math.round(average * 10) / 10 };
  }
  const starText = (rating) => {
    const full = Math.min(5, Math.max(0, Math.round(Number(rating) || 0)));
    return "★".repeat(full) + "☆".repeat(5 - full);
  };
  // Validate + trim a submission. Returns null when invalid.
  // approved is ALWAYS false here — only the admin can approve.
  function cleanReviewInput(input) {
    const v = input || {};
    const productId = String(v.productId || v.product_id || "").trim();
    const name = String(v.name || v.customer_name || "").trim().replace(/\s+/g, " ");
    const text = String(v.text || v.review_text || "").trim();
    const rating = Math.round(Number(v.rating));
    if (!productId || name.length < 1 || name.length > REVIEW_NAME_MAX ||
        text.length < 1 || text.length > REVIEW_TEXT_MAX ||
        !(rating >= 1 && rating <= 5)) return null;
    return { product_id: productId, customer_name: name, rating, review_text: text, approved: false };
  }
  function reviewHeaders(extra) {
    return { apikey: config().anonKey, Authorization: "Bearer " + config().anonKey, ...(extra || {}) };
  }
  async function fetchApprovedReviews(fetchFn, timeoutMs) {
    if (!isConfigured()) throw new Error("Supabase not configured");
    const doFetch = fetchFn || (typeof fetch !== "undefined" ? fetch : null);
    if (!doFetch) throw new Error("fetch unavailable");
    const url = baseUrl() +
      "/rest/v1/reviews?select=*&approved=eq.true&order=created_at.desc&limit=500";
    const options = { headers: reviewHeaders({ Accept: "application/json" }) };
    let timer = null;
    if (typeof AbortController !== "undefined") {
      const controller = new AbortController();
      options.signal = controller.signal;
      timer = setTimeout(() => controller.abort(), timeoutMs || 4000);
    }
    try {
      const res = await doFetch(url, options);
      if (!res || !res.ok) throw new Error("Supabase HTTP " + (res && res.status));
      const rows = await res.json();
      if (!Array.isArray(rows)) throw new Error("Bad Supabase response");
      return rows.map(mapReview).filter((r) => r && r.approved);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
  async function submitReview(input, fetchFn) {
    const payload = cleanReviewInput(input);
    if (!payload) throw new Error("Invalid review");
    if (!isConfigured()) throw new Error("Supabase not configured");
    const doFetch = fetchFn || (typeof fetch !== "undefined" ? fetch : null);
    if (!doFetch) throw new Error("fetch unavailable");
    // return=minimal: anon cannot read the unapproved row back (RLS).
    const res = await doFetch(baseUrl() + "/rest/v1/reviews", {
      method: "POST",
      headers: reviewHeaders({ "Content-Type": "application/json", Prefer: "return=minimal" }),
      body: JSON.stringify(payload)
    });
    if (!res || !res.ok) throw new Error("Supabase HTTP " + (res && res.status));
    return payload;
  }

  // ---------- coupon codes ----------
  // Raji creates coupons in admin.html; customers type the code in
  // the cart. Public can read ACTIVE non-staff coupons only (RLS);
  // staff-only (employee discount) coupons are invisible to anon
  // and validate only via the validate_coupon RPC with a staff /
  // admin login token. Discount
  // comes off the products subtotal. Threshold rules (documented in
  // README + admin hint): minimum order (admin Settings) is checked on the
  // subtotal BEFORE the coupon, so a coupon never blocks checkout;
  // free delivery threshold (admin Settings) is checked AFTER the coupon discount.
  const COUPON_CODE_RE = /^[A-Z0-9]{3,20}$/;
  // Coupon offer dates (starts_on / ends_on, both optional, empty
  // = always works). Compared against the Asia/Colombo calendar
  // date so an offer starts/ends at Sri Lanka midnight, matching
  // the database RLS + validate_coupon RPC exactly.
  const COUPON_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  function cleanCouponDate(v) {
    if (v === "" || v === null || v === undefined) return null;
    const s = String(v).slice(0, 10);
    if (!COUPON_DATE_RE.test(s)) return undefined; // invalid
    const d = new Date(s + "T00:00:00Z");
    return !isNaN(d) && d.toISOString().slice(0, 10) === s ? s : undefined;
  }
  function colomboToday(now) {
    try {
      return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Colombo",
        year: "numeric", month: "2-digit", day: "2-digit" })
        .format(now || new Date());
    } catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  // "upcoming" | "expired" | "active" for a coupon's date range.
  function couponDateStatus(coupon, today) {
    const c = coupon || {};
    const starts = c.starts_on || c.startsOn || null;
    const ends = c.ends_on || c.endsOn || null;
    const day = today || colomboToday();
    if (starts && day < starts) return "upcoming";
    if (ends && day > ends) return "expired";
    return "active";
  }
  const normalizeCouponCode = (code) =>
    String(code || "").trim().toUpperCase().replace(/[\s-]/g, "");
  // Validate admin form input -> database row, or null when invalid.
  // Percent must be 1-90, fixed at least LKR 1, code 3-20 letters/
  // numbers (stored uppercase), min_subtotal 0 or more.
  function cleanCouponInput(input) {
    const v = input || {};
    const code = normalizeCouponCode(v.code);
    const type = v.discount_type || v.discountType || v.type;
    const value = Math.round(Number(v.discount_value !== undefined ? v.discount_value
      : v.discountValue !== undefined ? v.discountValue : v.value));
    const minRaw = v.min_subtotal !== undefined ? v.min_subtotal
      : v.minSubtotal !== undefined ? v.minSubtotal : v.min;
    const min = minRaw === "" || minRaw === null || minRaw === undefined
      ? 0 : Math.round(Number(minRaw));
    if (!COUPON_CODE_RE.test(code)) return null;
    if (type !== "percent" && type !== "fixed") return null;
    if (!Number.isFinite(value)) return null;
    if (type === "percent" && (value < 1 || value > 90)) return null;
    if (type === "fixed" && value < 1) return null;
    if (!Number.isFinite(min) || min < 0) return null;
    const startsOn = cleanCouponDate(v.starts_on !== undefined ? v.starts_on : v.startsOn);
    const endsOn = cleanCouponDate(v.ends_on !== undefined ? v.ends_on : v.endsOn);
    if (startsOn === undefined || endsOn === undefined) return null;
    if (startsOn && endsOn && endsOn < startsOn) return null;
    const out = { code, discount_type: type, discount_value: value,
             min_subtotal: min, active: v.active !== false,
             staff_only: v.staff_only === true || v.staffOnly === true,
             starts_on: startsOn, ends_on: endsOn };
    // Only sent when true, so normal coupon saves keep working
    // before the coming-soon migration adds the column.
    if (v.launch_only === true || v.launchOnly === true) out.launch_only = true;
    return out;
  }
  function mapCoupon(row) {
    if (!row || typeof row !== "object") return null;
    const clean = cleanCouponInput(row);
    if (!clean) return null;
    return { id: String(row.id || ""), code: clean.code,
             discountType: clean.discount_type, discountValue: clean.discount_value,
             minSubtotal: clean.min_subtotal, active: row.active !== false,
             staffOnly: clean.staff_only, launchOnly: clean.launch_only,
             usedAt: row.used_at || row.usedAt || null,
             usedBillId: row.used_bill_id || row.usedBillId || null,
             startsOn: clean.starts_on, endsOn: clean.ends_on,
             createdAt: String(row.created_at || "") };
  }
  const findCoupon = (coupons, code) => {
    const wanted = normalizeCouponCode(code);
    return (Array.isArray(coupons) ? coupons : [])
      .map(mapCoupon).find((c) => c && c.code === wanted) || null;
  };
  // { ok, discount, reason } — reason: invalid | inactive |
  // upcoming | expired | min | "". Discount is whole LKR, never
  // more than the subtotal. Optional `today` (YYYY-MM-DD) is for
  // tests; normally the Asia/Colombo date is used.
  function validateCoupon(coupon, subtotal, today) {
    const c = mapCoupon(coupon && coupon.discountType
      ? { code: coupon.code, discount_type: coupon.discountType,
          discount_value: coupon.discountValue, min_subtotal: coupon.minSubtotal,
          active: coupon.active, staff_only: coupon.staffOnly === true, launch_only: coupon.launchOnly === true,
          used_at: coupon.usedAt || null,
          starts_on: coupon.startsOn || null, ends_on: coupon.endsOn || null }
      : coupon);
    const sub = Math.max(0, Math.round(Number(subtotal) || 0));
    if (!c) return { ok: false, discount: 0, reason: "invalid" };
    if (!c.active) return { ok: false, discount: 0, reason: "inactive" };
    // Launch (Coming Soon) codes are one-use: once used on a bill
    // they never validate again. Normal coupons stay reusable.
    if (c.launchOnly && c.usedAt) return { ok: false, discount: 0, reason: "used" };
    const dateStatus = couponDateStatus(c, today);
    if (dateStatus !== "active")
      return { ok: false, discount: 0, reason: dateStatus };
    if (sub < c.minSubtotal) return { ok: false, discount: 0, reason: "min" };
    const raw = c.discountType === "percent"
      ? Math.round(sub * c.discountValue / 100) : c.discountValue;
    return { ok: true, discount: Math.min(raw, sub), reason: "" };
  }
  const couponDiscount = (coupon, subtotal) => validateCoupon(coupon, subtotal).discount;
  async function fetchActiveCoupons(fetchFn, timeoutMs) {
    if (!isConfigured()) throw new Error("Supabase not configured");
    const doFetch = fetchFn || (typeof fetch !== "undefined" ? fetch : null);
    if (!doFetch) throw new Error("fetch unavailable");
    const url = baseUrl() +
      "/rest/v1/coupons?select=*&active=eq.true&order=created_at.asc";
    const options = { headers: reviewHeaders({ Accept: "application/json" }) };
    let timer = null;
    if (typeof AbortController !== "undefined") {
      const controller = new AbortController();
      options.signal = controller.signal;
      timer = setTimeout(() => controller.abort(), timeoutMs || 4000);
    }
    try {
      const res = await doFetch(url, options);
      if (!res || !res.ok) throw new Error("Supabase HTTP " + (res && res.status));
      const rows = await res.json();
      if (!Array.isArray(rows)) throw new Error("Bad Supabase response");
      return rows.map(mapCoupon).filter((c) => c && c.active && couponDateStatus(c) === "active");
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
  // Validate ONE coupon code through the security-definer RPC.
  // The database returns the coupon only when it is active AND
  // (not staff-only OR the caller's token belongs to staff/admin),
  // so a leaked employee code is useless without an employee
  // login, and staff codes can never be listed by the public.
  // Returns the mapped coupon, or null when invalid / not allowed.
  // Throws on HTTP/network error (e.g. RPC not migrated yet) so
  // the caller can fall back to the public coupon list.
  async function validateCouponRpc(code, accessToken, fetchFn) {
    if (!isConfigured()) throw new Error("Supabase not configured");
    const doFetch = fetchFn || (typeof fetch !== "undefined" ? fetch : null);
    if (!doFetch) throw new Error("fetch unavailable");
    const res = await doFetch(baseUrl() + "/rest/v1/rpc/validate_coupon", {
      method: "POST",
      headers: { apikey: config().anonKey,
                 Authorization: "Bearer " + (accessToken || config().anonKey),
                 "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ p_code: normalizeCouponCode(code) })
    });
    if (!res || !res.ok) throw new Error("Supabase HTTP " + (res && res.status));
    const row = await res.json();
    if (!row || typeof row !== "object") return null;
    const mapped = mapCoupon({ ...row, active: true });
    return mapped && mapped.active ? mapped : null;
  }


  // ---------- help / contact messages ----------
  // Customers send a help message from the shop; it lands in the
  // admin inbox only. Raji's email is never shown anywhere.
  // Public can INSERT only (RLS) — nobody can read messages back.
  const HELP_TOPICS = ["delivery", "order", "payment", "return", "other"];
  const HELP_NAME_MAX = 80, HELP_MESSAGE_MAX = 1000;
  function cleanHelpInput(input) {
    const v = input || {};
    const name = String(v.name || v.customer_name || "").trim().replace(/\s+/g, " ");
    const phone = String(v.phone || v.customer_phone || "").trim();
    const topic = String(v.topic || "other").trim().toLowerCase();
    const message = String(v.message || "").trim();
    if (name.length < 1 || name.length > HELP_NAME_MAX) return null;
    if (phone.length < 7 || phone.length > 20) return null;
    if (!HELP_TOPICS.includes(topic)) return null;
    if (message.length < 1 || message.length > HELP_MESSAGE_MAX) return null;
    return { customer_name: name, customer_phone: phone, topic, message, is_read: false };
  }
  async function submitHelpMessage(input, fetchFn) {
    const payload = cleanHelpInput(input);
    if (!payload) throw new Error("Invalid help message");
    if (!isConfigured()) throw new Error("Supabase not configured");
    const doFetch = fetchFn || (typeof fetch !== "undefined" ? fetch : null);
    if (!doFetch) throw new Error("fetch unavailable");
    // return=minimal: anon cannot read the message back (RLS).
    const res = await doFetch(baseUrl() + "/rest/v1/help_messages", {
      method: "POST",
      headers: reviewHeaders({ "Content-Type": "application/json", Prefer: "return=minimal" }),
      body: JSON.stringify(payload)
    });
    if (!res || !res.ok) throw new Error("Supabase HTTP " + (res && res.status));
    return payload;
  }

  // ---------- shop settings (delivery fee etc, admin-editable) ----------
  // Defaults = values live before the settings table existed.
  // Shop falls back to these if the table is missing / offline,
  // so checkout never breaks.
  // Design settings (admin Settings, 2026-12-31): theme preset +
  // home welcome text + 3 offer-slide texts. Empty text = built-in
  // trilingual default. Presets only (no free colour picker), so
  // contrast stays safe on every phone.
  const THEME_PRESETS = {
    plum:   { label: "Plum (JAARA)", plum: "#5e123d", plumDeep: "#3d0a28", plumDark: "#2b1220", pink: "#c2185b", pinkBright: "#e91e7f", rose: "#fbeaf2", roseLine: "#f0d3e0" },
    emerald:{ label: "Emerald green", plum: "#065f46", plumDeep: "#064e3b", plumDark: "#122b24", pink: "#059669", pinkBright: "#10b981", rose: "#e6f4ee", roseLine: "#c3e2d4" },
    navy:   { label: "Navy blue", plum: "#1e3a8a", plumDeep: "#172554", plumDark: "#141c33", pink: "#2563eb", pinkBright: "#3b82f6", rose: "#e8eefb", roseLine: "#c7d4f2" },
    maroon: { label: "Maroon red", plum: "#7f1d1d", plumDeep: "#450a0a", plumDark: "#2b1212", pink: "#b91c1c", pinkBright: "#dc2626", rose: "#fbeaea", roseLine: "#f0cccc" },
    purple: { label: "Royal purple", plum: "#5b21b6", plumDeep: "#3b0764", plumDark: "#221133", pink: "#7c3aed", pinkBright: "#8b5cf6", rose: "#f0eafb", roseLine: "#d9c8f5" }
  };
  const DEFAULT_DESIGN = { theme: "plum", welcome: "", offers: ["", "", ""] };
  const cleanDesignText = (v, max) =>
    String(v === null || v === undefined ? "" : v).replace(/[<>]/g, "").trim().slice(0, max);
  function cleanDesign(input) {
    const v = input && typeof input === "object" && !Array.isArray(input) ? input : {};
    const theme = Object.prototype.hasOwnProperty.call(THEME_PRESETS, v.theme) ? v.theme : "plum";
    const offersIn = Array.isArray(v.offers) ? v.offers : [];
    return {
      theme,
      welcome: cleanDesignText(v.welcome, 120),
      offers: [0, 1, 2].map((i) => cleanDesignText(offersIn[i], 160))
    };
  }
  // Coming Soon mode (admin Settings): default OFF, shop unchanged.
  // enabled = shop shows Coming Soon overlay + signup for a unique
  // launch discount code. discountPercent is admin-chosen (1-50).
  const DEFAULT_COMING_SOON = { enabled: false, discountPercent: 10, message: "" };
  function cleanComingSoon(input) {
    const v = input && typeof input === "object" && !Array.isArray(input) ? input : {};
    const pct = Math.round(Number(v.discountPercent !== undefined ? v.discountPercent : v.discount_percent));
    const removed = v.removed === true;
    return {
      enabled: !removed && v.enabled === true,
      discountPercent: Number.isInteger(pct) && pct >= 1 && pct <= 50 ? pct : 10,
      message: cleanDesignText(v.message, 160),
      removed
    };
  }
  const DEFAULT_SHOP_SETTINGS = { deliveryFee: 450, freeDeliveryThreshold: 5000, minOrder: 1500, festivalDates: {}, design: cleanDesign(null), comingSoon: cleanComingSoon(null) };
  // Festival date overrides (admin Settings): { id: ["YYYY-MM-DD"] }.
  // Also accepts admin textarea lines "eid-ul-fitr 2028-02-28".
  // Returns {} for empty, null for a bad line/value (admin input),
  // so the shop can fail safe to built-in dates.
  function cleanFestivalDates(input) {
    const out = {};
    const add = (id, date) => {
      id = String(id || "").trim().toLowerCase();
      date = String(date || "").trim();
      if (!/^[a-z0-9][a-z0-9-]{0,60}$/.test(id)) return false;
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
      if (!m) return false;
      const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
      if (d.getUTCFullYear() !== +m[1] || d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) return false;
      if (+m[1] < 2026 || +m[1] > 2100) return false;
      out[id] = out[id] || [];
      if (!out[id].includes(date)) out[id].push(date);
      return true;
    };
    if (input === null || input === undefined || input === "") return {};
    if (typeof input === "string") {
      for (const line of input.split(/\r?\n/)) {
        const t = line.trim();
        if (!t) continue;
        const parts = t.split(/[\s,=]+/).filter(Boolean);
        if (parts.length !== 2 || !add(parts[0], parts[1])) return null;
      }
    } else if (typeof input === "object" && !Array.isArray(input)) {
      for (const [id, dates] of Object.entries(input)) {
        const list = Array.isArray(dates) ? dates : [dates];
        for (const date of list) if (!add(id, date)) return null;
      }
    } else return null;
    Object.values(out).forEach((list) => list.sort());
    return Object.keys(out).length > 100 ? null : out;
  }
  const festivalDatesToText = (input) => {
    const clean = cleanFestivalDates(input) || {};
    return Object.entries(clean).flatMap(([id, dates]) => dates.map((d) => `${id} ${d}`)).join("\n");
  };
  function cleanShopSettings(input) {
    const v = input && typeof input === "object" ? input : {};
    const pick = (camel, snake, dflt) => {
      const raw = v[camel] !== undefined ? v[camel] : v[snake];
      const n = Number(raw);
      return Number.isInteger(n) && n >= 0 && n <= 10000000 ? n : dflt;
    };
    return {
      deliveryFee: pick("deliveryFee", "delivery_fee", DEFAULT_SHOP_SETTINGS.deliveryFee),
      freeDeliveryThreshold: pick("freeDeliveryThreshold", "free_delivery_threshold", DEFAULT_SHOP_SETTINGS.freeDeliveryThreshold),
      minOrder: pick("minOrder", "min_order", DEFAULT_SHOP_SETTINGS.minOrder),
      festivalDates: cleanFestivalDates(
        v.festivalDates !== undefined ? v.festivalDates : v.festival_dates) || {},
      design: cleanDesign(v.design),
      comingSoon: cleanComingSoon(v.comingSoon !== undefined ? v.comingSoon : v.coming_soon)
    };
  }
  // Admin form validation: all three whole numbers >= 0.
  function cleanShopSettingsInput(input) {
    const v = input && typeof input === "object" ? input : {};
    const fields = [["deliveryFee", v.deliveryFee], ["freeDeliveryThreshold", v.freeDeliveryThreshold], ["minOrder", v.minOrder]];
    const out = {};
    for (const [key, raw] of fields) {
      if (raw === "" || raw === null || raw === undefined) return null;
      const n = Number(raw);
      if (!Number.isInteger(n) || n < 0 || n > 10000000) return null;
      out[key] = n;
    }
    const festivalDates = cleanFestivalDates(
      v.festivalDates !== undefined ? v.festivalDates : v.festival_dates);
    if (festivalDates === null) return null;
    out.festivalDates = festivalDates;
    out.design = cleanDesign(v.design);
    out.comingSoon = cleanComingSoon(v.comingSoon !== undefined ? v.comingSoon : v.coming_soon);
    return out;
  }
  async function fetchShopSettings(fetchFn, timeoutMs) {
    if (!isConfigured()) return cleanShopSettings(null);
    const doFetch = fetchFn || (typeof fetch !== "undefined" ? fetch : null);
    if (!doFetch) return cleanShopSettings(null);
    const url = baseUrl() + "/rest/v1/shop_settings?select=*&id=eq.1";
    const options = { headers: { apikey: config().anonKey, Authorization: "Bearer " + config().anonKey, Accept: "application/json" } };
    let timer = null;
    if (typeof AbortController !== "undefined") {
      const controller = new AbortController();
      options.signal = controller.signal;
      timer = setTimeout(() => controller.abort(), timeoutMs || 4000);
    }
    try {
      const res = await doFetch(url, options);
      if (!res || !res.ok) return cleanShopSettings(null);
      const rows = await res.json();
      if (!Array.isArray(rows) || !rows.length) return cleanShopSettings(null);
      return cleanShopSettings(rows[0]);
    } catch (e) {
      return cleanShopSettings(null);
    } finally { if (timer) clearTimeout(timer); }
  }

  // Coming Soon signup: one RPC creates the waitlist row AND the
  // customer's unique launch coupon (database-side, so anon can
  // never read the list or invent codes). Same phone/email again
  // returns the same code. Throws with a short reason code:
  // closed | invalid | http.
  function cleanLaunchSignup(input) {
    const v = input || {};
    const name = String(v.name || "").trim().replace(/\s+/g, " ").slice(0, 80);
    let phone = String(v.phone || "").replace(/[\s-]/g, "");
    if (phone.startsWith("+94")) phone = "0" + phone.slice(3);
    else if (/^94\d{9}$/.test(phone)) phone = "0" + phone.slice(2);
    const email = String(v.email || "").trim().toLowerCase().slice(0, 120);
    if (!name || !/^07\d{8}$/.test(phone)) return null;
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
    return { name, phone, email: email || null };
  }
  async function submitLaunchSignup(input, fetchFn) {
    const payload = cleanLaunchSignup(input);
    if (!payload) throw new Error("invalid");
    if (!isConfigured()) throw new Error("http");
    const doFetch = fetchFn || (typeof fetch !== "undefined" ? fetch : null);
    if (!doFetch) throw new Error("http");
    const res = await doFetch(baseUrl() + "/rest/v1/rpc/signup_launch", {
      method: "POST",
      headers: { apikey: config().anonKey, Authorization: "Bearer " + config().anonKey,
                 "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ p_name: payload.name, p_phone: payload.phone, p_email: payload.email })
    });
    if (!res || !res.ok) throw new Error("http");
    const row = await res.json();
    if (!row || row.ok !== true || !row.code) throw new Error(row && row.reason ? String(row.reason) : "http");
    return { code: String(row.code), discountPercent: Math.round(Number(row.discount_percent) || 0),
             existing: row.existing === true };
  }

  // ---------- visitor count (privacy anonymous) ----------
  // Phone keeps a random token; once per Asia/Colombo day the shop
  // calls record_visit(). Database stores only sha256(token)+date:
  // no IP, name, phone, page or location. Same phone same day is
  // counted once. Admin reads today/week/month totals only.
  const VISITOR_TOKEN_RE = /^[A-Za-z0-9-]{16,80}$/;
  function cleanVisitorToken(value) {
    const t = String(value || "").trim();
    return VISITOR_TOKEN_RE.test(t) ? t : "";
  }
  function newVisitorToken() {
    try {
      const c = typeof crypto !== "undefined" ? crypto : null;
      if (c && typeof c.randomUUID === "function") return c.randomUUID();
      if (c && typeof c.getRandomValues === "function") {
        const bytes = new Uint8Array(16);
        c.getRandomValues(bytes);
        return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
      }
    } catch (e) { /* fall through */ }
    let out = "";
    while (out.length < 32)
      out += Math.floor(Math.random() * 0xffffffff).toString(16).padStart(8, "0");
    return out.slice(0, 32);
  }
  // Count at most once per Colombo day on this phone.
  function shouldRecordVisit(lastCountedDate, today) {
    return String(lastCountedDate || "") !== (today || colomboToday());
  }
  async function recordVisit(token, fetchFn) {
    const clean = cleanVisitorToken(token);
    if (!clean) return false;
    if (!isConfigured()) throw new Error("Supabase not configured");
    const doFetch = fetchFn || (typeof fetch !== "undefined" ? fetch : null);
    if (!doFetch) throw new Error("fetch unavailable");
    const res = await doFetch(baseUrl() + "/rest/v1/rpc/record_visit", {
      method: "POST",
      headers: { apikey: config().anonKey, Authorization: "Bearer " + config().anonKey,
                 "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ p_visitor_token: clean })
    });
    if (!res || !res.ok) throw new Error("Supabase HTTP " + (res && res.status));
    return (await res.json()) === true;
  }
  function cleanVisitorStats(input) {
    const v = input && typeof input === "object" && !Array.isArray(input) ? input : null;
    if (!v) return null;
    const n = (x) => {
      const num = Math.round(Number(x));
      return Number.isFinite(num) && num >= 0 ? num : 0;
    };
    return { today: n(v.today), week: n(v.week), month: n(v.month), all: n(v.all) };
  }

  // Fetch active products from Supabase PostgREST with plain fetch
  // (no CDN library, so the PWA keeps working offline). Throws on
  // any problem so the caller can keep the static fallback.
  async function fetchActiveProducts(fetchFn, timeoutMs) {
    if (!isConfigured()) throw new Error("Supabase not configured");
    const doFetch = fetchFn || (typeof fetch !== "undefined" ? fetch : null);
    if (!doFetch) throw new Error("fetch unavailable");
    const url = baseUrl() +
      "/rest/v1/products?select=*&active=eq.true&deleted_at=is.null&order=sort_order.asc,created_at.asc";
    const options = {
      headers: {
        apikey: config().anonKey,
        Authorization: "Bearer " + config().anonKey,
        Accept: "application/json"
      }
    };
    let timer = null;
    if (typeof AbortController !== "undefined") {
      const controller = new AbortController();
      options.signal = controller.signal;
      timer = setTimeout(() => controller.abort(), timeoutMs || 4000);
    }
    try {
      const res = await doFetch(url, options);
      if (!res || !res.ok) throw new Error("Supabase HTTP " + (res && res.status));
      const rows = await res.json();
      if (!Array.isArray(rows)) throw new Error("Bad Supabase response");
      const products = rows.map(mapRow).filter((p) => p && p.active && !p.deletedAt);
      if (!products.length) throw new Error("No active products in database");
      return products;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  return { CATEGORIES, isConfigured, baseUrl, slugify, localized, categoryOf,
           mapRow, toRow, categoryIsLive, fetchActiveProducts,
           MAX_GALLERY_EXTRA, cleanGallery, galleryPhotos,
           cleanStock, cleanOldPrice, discountPercent, isOutOfStock, cleanSellerId,
           HIGHLIGHTS_MAX_POINTS, HIGHLIGHTS_POINT_MAX, cleanHighlights, highlightPoints,
           cleanSizePrices, priceForSize, cleanColourPrice, priceForVariant, minPrice, hasVaryingSizePrices, hasVaryingPrices,
           REVIEW_NAME_MAX, REVIEW_TEXT_MAX, mapReview, reviewSummary,
           starText, cleanReviewInput, fetchApprovedReviews, submitReview,
           normalizeCouponCode, cleanCouponInput, mapCoupon, findCoupon,
           cleanCouponDate, colomboToday, couponDateStatus,
           validateCoupon, couponDiscount, fetchActiveCoupons, validateCouponRpc,
           HELP_TOPICS, cleanHelpInput, submitHelpMessage,
           DEFAULT_SHOP_SETTINGS, cleanShopSettings, cleanShopSettingsInput, fetchShopSettings, cleanFestivalDates, festivalDatesToText,
           THEME_PRESETS, DEFAULT_DESIGN, cleanDesign,
           DEFAULT_COMING_SOON, cleanComingSoon, cleanLaunchSignup, submitLaunchSignup,
           cleanVisitorToken, newVisitorToken, shouldRecordVisit, recordVisit, cleanVisitorStats };
})();
