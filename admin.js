// JAARA admin page: login + product CRUD against Supabase using
// plain fetch (Auth / PostgREST / Storage REST APIs, no CDN library).
// Security: the anon key is public-safe; row-level security only
// lets the allowlisted admin email write. The service-role key is
// never used here.
(() => {
  const DB = window.JAARA_DB;
  const cfg = window.JAARA_SUPABASE || {};
  const $ = (s) => document.querySelector(s);
  const SESSION_KEY = "jaara-admin-session";
  let session = null;      // { access_token, refresh_token, expires_at, email }
  let products = [];       // raw database rows
  let reviews = [];        // raw review rows (pending first)
  let coupons = [];        // raw coupon rows
  let editingId = null;    // null = new product
  let pendingAuth = null;  // tokens from an invite/recovery email link

  // ---------- email-link (invite / recovery) helpers ----------
  // Supabase email links land here with tokens in the URL hash, e.g.
  // #access_token=...&refresh_token=...&type=recovery. The account
  // has no password yet, so we show a set-password form first.
  const ADMIN_REDIRECT = "https://jaara.lk/admin.html";
  const PASSWORD_CALLBACK_TYPES = ["recovery", "invite", "magiclink", "signup"];
  function parseAuthHash(hash) {
    const params = new URLSearchParams(String(hash || "").replace(/^#/, ""));
    return {
      access_token: params.get("access_token") || "",
      refresh_token: params.get("refresh_token") || "",
      expires_in: Number(params.get("expires_in")) || 3600,
      type: params.get("type") || "",
      error: params.get("error") || params.get("error_code") || "",
      error_description: params.get("error_description") || ""
    };
  }
  const isPasswordCallback = (p) =>
    !!(p && p.access_token && PASSWORD_CALLBACK_TYPES.includes(p.type));
  function setPasswordRequest(baseUrl, anonKey, accessToken, password) {
    return {
      url: baseUrl + "/auth/v1/user",
      options: {
        method: "PUT",
        headers: {
          apikey: anonKey,
          Authorization: "Bearer " + accessToken,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ password })
      }
    };
  }
  function recoverRequest(baseUrl, anonKey, email) {
    return {
      url: baseUrl + "/auth/v1/recover?redirect_to=" + encodeURIComponent(ADMIN_REDIRECT),
      options: {
        method: "POST",
        headers: { apikey: anonKey, "Content-Type": "application/json" },
        body: JSON.stringify({ email, redirect_to: ADMIN_REDIRECT })
      }
    };
  }
  // Exposed for logic tests (no secrets in here).
  window.JAARA_ADMIN_AUTH = { parseAuthHash, isPasswordCallback, setPasswordRequest, recoverRequest, ADMIN_REDIRECT };

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const money = (n) => "LKR " + Number(n || 0).toLocaleString("en-LK");
  function showMsg(text, ok) {
    const el = $("#msg");
    el.textContent = text;
    el.className = "msg " + (ok ? "ok" : "bad");
    el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  const clearMsg = () => { $("#msg").className = "msg"; $("#msg").textContent = ""; };

  // ---------- session ----------
  function saveSession(s) {
    session = s;
    try {
      if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
      else localStorage.removeItem(SESSION_KEY);
    } catch (e) { /* private mode: login lasts for this visit */ }
  }
  function loadSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); }
    catch (e) { return null; }
  }
  async function authRequest(path, body, token) {
    const res = await fetch(DB.baseUrl() + path, {
      method: "POST",
      headers: {
        apikey: cfg.anonKey,
        "Content-Type": "application/json",
        ...(token ? { Authorization: "Bearer " + token } : {})
      },
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error_description || data.msg || data.message || ("Login failed (" + res.status + ")"));
    return data;
  }
  function sessionFrom(data, email) {
    return {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: Date.now() + (Number(data.expires_in) || 3600) * 1000,
      email: (data.user && data.user.email) || email || ""
    };
  }
  async function ensureFreshSession() {
    if (!session) return false;
    if (session.expires_at - Date.now() > 60000) return true;
    if (!session.refresh_token) { saveSession(null); return false; }
    try {
      const data = await authRequest("/auth/v1/token?grant_type=refresh_token",
        { refresh_token: session.refresh_token });
      saveSession(sessionFrom(data, session.email));
      return true;
    } catch (e) { saveSession(null); return false; }
  }

  // ---------- REST helpers ----------
  async function api(path, options = {}) {
    if (!(await ensureFreshSession())) { showLogin(); throw new Error("Session mudinjiduchu — marubadiyum login pannunga."); }
    const res = await fetch(DB.baseUrl() + path, {
      ...options,
      headers: {
        apikey: cfg.anonKey,
        Authorization: "Bearer " + session.access_token,
        "Content-Type": "application/json",
        ...(options.headers || {})
      }
    });
    if (res.status === 401 || res.status === 403) {
      throw new Error("Permission illa. Admin email allowlist-la irukka-nu check pannunga (supabase-setup.sql step).");
    }
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
    if (!res.ok) throw new Error((data && (data.message || data.hint)) || ("Error " + res.status));
    return data;
  }
  const fetchProducts = () =>
    api("/rest/v1/products?select=*&order=sort_order.asc,created_at.asc");

  // ---------- photo compression + upload ----------
  // Resize to max 1200px and re-encode as JPEG so phone photos
  // (often 3-8 MB) become ~100-300 KB before upload.
  async function compressImage(file) {
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.82));
      if (blob && blob.size < file.size) return blob;
      if (blob && file.size > 400 * 1024) return blob;
      return file;
    } catch (e) { return file; }
  }
  async function uploadPhoto(file, nameHint) {
    if (!(await ensureFreshSession())) throw new Error("Session mudinjiduchu — marubadiyum login pannunga.");
    const blob = await compressImage(file);
    const path = DB.slugify(nameHint || "photo") + "-" + Date.now() + ".jpg";
    const res = await fetch(DB.baseUrl() + "/storage/v1/object/product-photos/" + path, {
      method: "POST",
      headers: {
        apikey: cfg.anonKey,
        Authorization: "Bearer " + session.access_token,
        "Content-Type": blob.type || "image/jpeg",
        "x-upsert": "true"
      },
      body: blob
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error("Photo upload fail: " + (data.message || res.status));
    }
    return DB.baseUrl() + "/storage/v1/object/public/product-photos/" + path;
  }

  // ---------- views ----------
  function showLogin() {
    $("#login-card").hidden = false;
    $("#set-password-card").hidden = true;
    $("#admin-area").hidden = true;
  }
  function showSetPassword() {
    $("#login-card").hidden = true;
    $("#set-password-card").hidden = false;
    $("#admin-area").hidden = true;
  }
  function showAdmin() {
    $("#login-card").hidden = true;
    $("#set-password-card").hidden = true;
    $("#admin-area").hidden = false;
    $("#who").textContent = session && session.email ? "Login: " + session.email : "";
  }
  function clearHashFromUrl() {
    try { history.replaceState(null, "", location.pathname + location.search); }
    catch (e) { /* older browser: hash stays, harmless */ }
  }
  function renderList() {
    $("#product-count").textContent = products.length + " products";
    $("#product-list").innerHTML = products.length ? products.map((row) => {
      const p = DB.mapRow(row) || { name: { en: row.id }, price: row.price, image: row.image, category: { en: "" } };
      return `<div class="product">
        <img src="${esc(p.image || "./assets/icon-192.png")}" alt="" loading="lazy">
        <div class="grow">
          <strong>${esc(p.name.en)}</strong>
          <small>${esc(p.category.en)} • ${money(p.price)} • sort ${esc(row.sort_order)}</small><br>
          <span class="pill${row.active ? "" : " off"}">${row.active ? "Shop-la irukku" : "Hidden"}</span>
          ${row.is_new ? '<span class="pill">NEW</span>' : ""}
          ${p.stock === 0 ? '<span class="pill out">Out of stock</span>'
            : p.stock !== null && p.stock !== undefined ? `<span class="pill stock">Stock: ${esc(p.stock)}</span>` : ""}
          ${DB.discountPercent && DB.discountPercent(p) ? `<span class="pill discount">-${DB.discountPercent(p)}% (${money(p.oldPrice)})</span>` : ""}
        </div>
        <div>
          <button type="button" class="small" data-edit="${esc(row.id)}">Edit</button>
          <button type="button" class="small" data-toggle="${esc(row.id)}">${row.active ? "Hide" : "Show"}</button>
          <button type="button" class="small danger" data-delete="${esc(row.id)}">Delete</button>
        </div>
      </div>`;
    }).join("") : '<p class="hint">Products illa. "+ New product" tap pannunga.</p>';
    $("#product-list").querySelectorAll("[data-edit]").forEach((b) =>
      b.addEventListener("click", () => openForm(b.dataset.edit)));
    $("#product-list").querySelectorAll("[data-toggle]").forEach((b) =>
      b.addEventListener("click", () => toggleActive(b.dataset.toggle)));
    $("#product-list").querySelectorAll("[data-delete]").forEach((b) =>
      b.addEventListener("click", () => deleteProduct(b.dataset.delete)));
  }
  async function refreshList() {
    products = await fetchProducts();
    renderList();
    await refreshReviews();
    await refreshCoupons();
  }


  // ---------- customer reviews ----------
  // Pending first (oldest waiting first), then approved newest first.
  function sortReviews(list) {
    return [...(Array.isArray(list) ? list : [])].sort((a, b) => {
      if (!!a.approved !== !!b.approved) return a.approved ? 1 : -1;
      const ta = String(a.created_at || ""), tb = String(b.created_at || "");
      return a.approved ? tb.localeCompare(ta) : ta.localeCompare(tb);
    });
  }
  const reviewPatch = (approved) => ({ approved: approved === true });
  window.JAARA_ADMIN_REVIEWS = { sortReviews, reviewPatch };
  const reviewStars = (n) => {
    const full = Math.min(5, Math.max(0, Math.round(Number(n) || 0)));
    return "★".repeat(full) + "☆".repeat(5 - full);
  };
  function productNameFor(id) {
    const row = products.find((r) => r.id === id);
    return row ? DB.localized(row.name).en : id;
  }
  function renderReviews() {
    const pending = reviews.filter((r) => !r.approved).length;
    $("#review-pending-count").textContent = pending ? pending + " approve pannanum" : "pending illa";
    $("#review-list").innerHTML = reviews.length ? sortReviews(reviews).map((r) => `
      <div class="review">
        <strong>${esc(r.customer_name)}</strong>
        <span class="stars" aria-label="${esc(r.rating)} / 5">${reviewStars(r.rating)}</span>
        <span class="pill ${r.approved ? "live" : "pending"}">${r.approved ? "Shop-la theriyudhu" : "Approve pannanum"}</span><br>
        <small>${esc(productNameFor(r.product_id))} • ${esc(String(r.created_at || "").slice(0, 10))}</small>
        <p>${esc(r.review_text)}</p>
        <div class="top-actions">
          ${r.approved
            ? `<button type="button" class="small" data-review-hide="${esc(r.id)}">Hide</button>`
            : `<button type="button" class="small" data-review-approve="${esc(r.id)}">Approve ✓</button>`}
          <button type="button" class="small danger" data-review-delete="${esc(r.id)}">Delete</button>
        </div>
      </div>`).join("")
      : '<p class="hint">Innum review varala. Customer product page-la review ezhudina inga varum.</p>';
    $("#review-list").querySelectorAll("[data-review-approve]").forEach((b) =>
      b.addEventListener("click", () => setReviewApproved(b.dataset.reviewApprove, true)));
    $("#review-list").querySelectorAll("[data-review-hide]").forEach((b) =>
      b.addEventListener("click", () => setReviewApproved(b.dataset.reviewHide, false)));
    $("#review-list").querySelectorAll("[data-review-delete]").forEach((b) =>
      b.addEventListener("click", () => deleteReview(b.dataset.reviewDelete)));
  }
  async function refreshReviews() {
    try {
      reviews = await api("/rest/v1/reviews?select=*&order=created_at.desc&limit=500");
      renderReviews();
    } catch (e) {
      // Table not created yet (migration not run): products still work.
      reviews = [];
      $("#review-pending-count").textContent = "";
      $("#review-list").innerHTML =
        '<p class="hint">Reviews innum set aagala. Muse kitta sollunga — oru SQL step pannanum.</p>';
    }
  }
  async function setReviewApproved(id, approved) {
    try {
      await api("/rest/v1/reviews?id=eq." + encodeURIComponent(id), {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify(reviewPatch(approved))
      });
      await refreshReviews();
      showMsg(approved ? "Review approve aayiduchu! Shop-la theriyum." : "Review hide panniyachu. Shop-la theriyaadhu.", true);
    } catch (e) { showMsg(e.message, false); }
  }
  async function deleteReview(id) {
    if (!window.confirm("Indha review delete pannalama? Marubadiyum varaadhu.")) return;
    try {
      await api("/rest/v1/reviews?id=eq." + encodeURIComponent(id), { method: "DELETE" });
      await refreshReviews();
      showMsg("Review delete panniyachu.", true);
    } catch (e) { showMsg(e.message, false); }
  }

  // ---------- coupon codes ----------
  // Raji creates codes here; customers apply them in the cart.
  // Minimum order LKR 1,500 is checked before the coupon, free
  // delivery LKR 5,000 after the coupon discount (see app.js).
  const couponLabel = (c) => c.discount_type === "percent"
    ? c.discount_value + "% off" : money(c.discount_value) + " off";
  const couponPatch = (active) => ({ active: active === true });
  // Tanglish validation message, or "" when the input is fine.
  function couponError(input) {
    const v = input || {};
    const code = DB.normalizeCouponCode(v.code);
    if (!/^[A-Z0-9]{3,20}$/.test(code))
      return "Coupon code 3–20 letters / numbers irukkanum. e.g. JAARA10.";
    const value = Math.round(Number(v.discount_value));
    if (v.discount_type === "percent" && !(value >= 1 && value <= 90))
      return "Percent discount 1–90 irukkanum.";
    if (v.discount_type === "fixed" && !(value >= 1))
      return "Fixed discount kurainjadhu LKR 1 irukkanum.";
    if (v.discount_type !== "percent" && v.discount_type !== "fixed")
      return "Discount type select pannunga.";
    const min = v.min_subtotal === "" || v.min_subtotal == null
      ? 0 : Math.round(Number(v.min_subtotal));
    if (!Number.isFinite(min) || min < 0)
      return "Minimum order 0 illa adhuku mela irukkanum.";
    return "";
  }
  window.JAARA_ADMIN_COUPONS = { couponLabel, couponPatch, couponError };
  function renderCoupons() {
    const on = coupons.filter((c) => c.active).length;
    $("#coupon-count").textContent = coupons.length
      ? on + " ON / " + coupons.length + " codes" : "code illa";
    $("#coupon-list").innerHTML = coupons.length ? coupons.map((c) => `
      <div class="coupon">
        <code>${esc(c.code)}</code>
        <span class="pill ${c.active ? "live" : "off"}">${c.active ? "ON — shop-la work aagum" : "OFF"}</span><br>
        <small>${esc(couponLabel(c))}${Number(c.min_subtotal) > 0
          ? " • minimum order " + esc(money(c.min_subtotal)) : " • minimum illa"}</small>
        <div class="top-actions">
          <button type="button" class="small" data-coupon-toggle="${esc(c.id)}">${c.active ? "Off pannunga" : "On pannunga"}</button>
          <button type="button" class="small danger" data-coupon-delete="${esc(c.id)}">Delete</button>
        </div>
      </div>`).join("")
      : '<p class="hint">Innum coupon code illa. Mela form-la first code create pannunga, e.g. JAARA10 = 10% off.</p>';
    $("#coupon-list").querySelectorAll("[data-coupon-toggle]").forEach((b) =>
      b.addEventListener("click", () => toggleCoupon(b.dataset.couponToggle)));
    $("#coupon-list").querySelectorAll("[data-coupon-delete]").forEach((b) =>
      b.addEventListener("click", () => deleteCoupon(b.dataset.couponDelete)));
  }
  async function refreshCoupons() {
    try {
      coupons = await api("/rest/v1/coupons?select=*&order=created_at.asc");
      renderCoupons();
    } catch (e) {
      // Table not created yet (migration not run): products still work.
      coupons = [];
      $("#coupon-count").textContent = "";
      $("#coupon-list").innerHTML =
        '<p class="hint">Coupons innum set aagala. Muse kitta sollunga — oru SQL step pannanum.</p>';
    }
  }
  async function createCoupon() {
    const input = {
      code: $("#c-code").value,
      discount_type: $("#c-type").value,
      discount_value: $("#c-value").value,
      min_subtotal: $("#c-min").value,
      active: $("#c-active").checked
    };
    const error = couponError(input);
    if (error) { showMsg(error, false); return; }
    const row = DB.cleanCouponInput(input);
    if (!row) { showMsg("Coupon details check pannunga.", false); return; }
    if (coupons.some((c) => DB.normalizeCouponCode(c.code) === row.code)) {
      showMsg(row.code + " code already irukku. Vera code podunga.", false); return;
    }
    try {
      await api("/rest/v1/coupons", {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify(row)
      });
      $("#c-code").value = ""; $("#c-value").value = ""; $("#c-min").value = "";
      $("#c-active").checked = true;
      await refreshCoupons();
      showMsg("Coupon " + row.code + " create aayiduchu! Customer cart-la use pannalam.", true);
    } catch (e) {
      showMsg(/duplicate|unique/i.test(e.message)
        ? row.code + " code already irukku. Vera code podunga." : e.message, false);
    }
  }
  async function toggleCoupon(id) {
    const c = coupons.find((x) => String(x.id) === String(id));
    if (!c) return;
    try {
      await api("/rest/v1/coupons?id=eq." + encodeURIComponent(id), {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify(couponPatch(!c.active))
      });
      await refreshCoupons();
      showMsg(c.active ? c.code + " OFF panniyachu. Shop-la work aagaadhu."
                       : c.code + " ON panniyachu! Shop-la work aagum.", true);
    } catch (e) { showMsg(e.message, false); }
  }
  async function deleteCoupon(id) {
    const c = coupons.find((x) => String(x.id) === String(id));
    if (!window.confirm((c ? c.code + " " : "") + "coupon delete pannalama? Marubadiyum varaadhu.")) return;
    try {
      await api("/rest/v1/coupons?id=eq." + encodeURIComponent(id), { method: "DELETE" });
      await refreshCoupons();
      showMsg("Coupon delete panniyachu.", true);
    } catch (e) { showMsg(e.message, false); }
  }

  // ---------- product form ----------
  function colourRow(colour = {}) {
    const name = DB.localized(colour.name);
    const div = document.createElement("div");
    div.className = "colour-row";
    div.innerHTML = `
      <div class="row">
        <img alt="" src="${esc(colour.image || "./assets/icon-192.png")}">
        <div>
          <label>Colour name</label>
          <input type="text" class="c-name" maxlength="40" value="${esc(name.en)}" placeholder="e.g. Navy Blue">
          <label>Colour photo</label>
          <input type="file" class="c-file" accept="image/*">
          <label>…illa photo link</label>
          <input type="text" class="c-image" value="${esc(colour.image || "")}" placeholder="assets/... illa https://...">
        </div>
      </div>
      <button type="button" class="small danger" style="margin-top:8px">Remove colour</button>`;
    div.querySelector("button").addEventListener("click", () => div.remove());
    div.querySelector(".c-image").addEventListener("input", (e) => {
      div.querySelector("img").src = e.target.value || "./assets/icon-192.png";
    });
    div.dataset.ta = name.ta === name.en ? "" : name.ta;
    div.dataset.si = name.si === name.en ? "" : name.si;
    return div;
  }
  const MAX_GALLERY = ((DB && DB.MAX_GALLERY_EXTRA) || 3);
  function galleryRow(url = "") {
    const div = document.createElement("div");
    div.className = "gallery-row";
    div.innerHTML = `
      <div class="row">
        <img alt="" src="${esc(url || "./assets/icon-192.png")}">
        <div>
          <label>Extra photo</label>
          <input type="file" class="g-file" accept="image/*">
          <label>…illa photo link</label>
          <input type="text" class="g-image" value="${esc(url || "")}" placeholder="assets/... illa https://...">
        </div>
      </div>
      <button type="button" class="small danger" style="margin-top:8px">Remove photo</button>`;
    div.querySelector("button").addEventListener("click", () => { div.remove(); syncGalleryButton(); });
    div.querySelector(".g-image").addEventListener("input", (e) => {
      div.querySelector("img").src = e.target.value || "./assets/icon-192.png";
    });
    div.querySelector(".g-file").addEventListener("change", (e) => {
      const f = e.target.files[0];
      if (f && window.URL && URL.createObjectURL) div.querySelector("img").src = URL.createObjectURL(f);
    });
    return div;
  }
  function syncGalleryButton() {
    const count = document.querySelectorAll(".gallery-row").length;
    const btn = $("#add-gallery-btn");
    if (btn) {
      btn.disabled = count >= MAX_GALLERY;
      btn.textContent = count >= MAX_GALLERY
        ? "4 photo mudinjiduchu (main + 3)"
        : "+ Add extra photo (" + count + "/" + MAX_GALLERY + ")";
    }
  }
  function openForm(id) {
    clearMsg();
    editingId = id || null;
    const row = id ? products.find((r) => r.id === id) : null;
    const p = row ? DB.mapRow(row) : null;
    $("#form-title").textContent = row ? "Edit product" : "New product";
    $("#f-name").value = p ? p.name.en : "";
    $("#f-name-ta").value = p && p.name.ta !== p.name.en ? p.name.ta : "";
    $("#f-name-si").value = p && p.name.si !== p.name.en ? p.name.si : "";
    $("#f-price").value = p ? p.price : "";
    $("#f-old-price").value = p && p.oldPrice ? p.oldPrice : "";
    $("#f-stock").value = p && p.stock !== null && p.stock !== undefined ? p.stock : "";
    $("#f-category").value = p ? p.category.en : "Women's Wear";
    $("#f-desc").value = p ? p.description.en : "";
    $("#f-desc-ta").value = p && p.description.ta !== p.description.en ? p.description.ta : "";
    $("#f-desc-si").value = p && p.description.si !== p.description.en ? p.description.si : "";
    $("#f-sizes").value = p ? p.sizes.join(", ") : "";
    $("#f-image").value = p ? p.image : "";
    $("#f-image-preview").src = (p && p.image) || "./assets/icon-192.png";
    $("#f-image-file").value = "";
    $("#f-keywords").value = row ? String(row.keywords || "") : "";
    $("#f-badge").value = p ? p.badge : "";
    $("#f-sort").value = row ? row.sort_order : 100;
    $("#f-new").checked = p ? p.isNew : false;
    $("#f-active").checked = row ? row.active !== false : true;
    const gbox = $("#gallery-rows");
    gbox.innerHTML = "";
    (p ? DB.cleanGallery(p.gallery, p.image) : []).forEach((url) => gbox.appendChild(galleryRow(url)));
    syncGalleryButton();
    const box = $("#colour-rows");
    box.innerHTML = "";
    (p ? p.colours : []).forEach((c) => box.appendChild(colourRow(c)));
    $("#form-card").hidden = false;
    $("#form-card").scrollIntoView({ behavior: "smooth" });
  }
  const closeForm = () => { $("#form-card").hidden = true; editingId = null; };

  async function collectRow() {
    const nameEn = $("#f-name").value.trim();
    const price = Number($("#f-price").value);
    if (!nameEn) throw new Error("Product name podunga.");
    if (!Number.isFinite(price) || price < 0) throw new Error("Price sariya podunga (LKR).");
    const stockRaw = $("#f-stock").value.trim();
    const stock = stockRaw === "" ? null : Number(stockRaw);
    if (stock !== null && (!Number.isFinite(stock) || stock < 0 || Math.floor(stock) !== stock))
      throw new Error("Stock count sariya podunga (0, 1, 2... illa empty = unlimited).");
    const oldRaw = $("#f-old-price").value.trim();
    const oldPrice = oldRaw === "" ? null : Number(oldRaw);
    if (oldPrice !== null && (!Number.isFinite(oldPrice) || oldPrice <= price))
      throw new Error("Old price, price vida adhigama irukkanum (discount illana empty vidunga).");
    let image = $("#f-image").value.trim();
    const mainFile = $("#f-image-file").files[0];
    if (mainFile) image = await uploadPhoto(mainFile, nameEn);
    const colours = [];
    for (const div of document.querySelectorAll(".colour-row")) {
      const cname = div.querySelector(".c-name").value.trim();
      if (!cname) continue;
      let cimage = div.querySelector(".c-image").value.trim();
      const cfile = div.querySelector(".c-file").files[0];
      if (cfile) cimage = await uploadPhoto(cfile, nameEn + "-" + cname);
      colours.push({
        id: DB.slugify(cname),
        name: { en: cname, ta: div.dataset.ta || cname, si: div.dataset.si || cname },
        image: cimage || image
      });
    }
    if (!image && colours.length) image = colours[0].image;
    const gallery = [];
    for (const div of document.querySelectorAll(".gallery-row")) {
      if (gallery.length >= MAX_GALLERY) break;
      let gimage = div.querySelector(".g-image").value.trim();
      const gfile = div.querySelector(".g-file").files[0];
      if (gfile) gimage = await uploadPhoto(gfile, nameEn + "-gallery-" + (gallery.length + 1));
      if (gimage && gimage !== image && !gallery.includes(gimage)) gallery.push(gimage);
    }
    const existing = editingId ? products.find((r) => r.id === editingId) : null;
    return DB.toRow({
      id: editingId || DB.slugify(nameEn) + "-" + Date.now().toString(36),
      name: { en: nameEn, ta: $("#f-name-ta").value.trim() || nameEn, si: $("#f-name-si").value.trim() || nameEn },
      category: $("#f-category").value,
      description: {
        en: $("#f-desc").value.trim(),
        ta: $("#f-desc-ta").value.trim() || $("#f-desc").value.trim(),
        si: $("#f-desc-si").value.trim() || $("#f-desc").value.trim()
      },
      price,
      stock,
      oldPrice,
      sizes: $("#f-sizes").value.split(",").map((s) => s.trim()).filter(Boolean),
      image,
      gallery,
      imagePosition: existing ? existing.image_position : "50% 20%",
      colours,
      keywords: $("#f-keywords").value.trim(),
      badge: $("#f-badge").value.trim(),
      isNew: $("#f-new").checked,
      active: $("#f-active").checked,
      sortOrder: Number($("#f-sort").value) || 100
    });
  }

  async function toggleActive(id) {
    const row = products.find((r) => r.id === id);
    if (!row) return;
    try {
      await api("/rest/v1/products?id=eq." + encodeURIComponent(id), {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ active: !row.active })
      });
      await refreshList();
      showMsg(row.active ? "Product hide panniyachu. Shop-la theriyaadhu." : "Product shop-la kaattiyachu.", true);
    } catch (e) { showMsg(e.message, false); }
  }
  async function deleteProduct(id) {
    const row = products.find((r) => r.id === id);
    const name = row ? DB.localized(row.name).en : id;
    if (!window.confirm('"' + name + '" delete pannalama? Idhu marubadiyum varaadhu.')) return;
    try {
      await api("/rest/v1/products?id=eq." + encodeURIComponent(id), { method: "DELETE" });
      if (editingId === id) closeForm();
      await refreshList();
      showMsg("Product delete panniyachu.", true);
    } catch (e) { showMsg(e.message, false); }
  }

  // ---------- wiring ----------
  function init() {
    const select = $("#f-category");
    select.innerHTML = DB.CATEGORIES.map((c) =>
      `<option value="${esc(c.en)}">${esc(c.en)}</option>`).join("");
    $("#f-image").addEventListener("input", (e) => {
      $("#f-image-preview").src = e.target.value || "./assets/icon-192.png";
    });
    $("#add-gallery-btn").addEventListener("click", () => {
      if (document.querySelectorAll(".gallery-row").length >= MAX_GALLERY) return;
      $("#gallery-rows").appendChild(galleryRow());
      syncGalleryButton();
    });
    $("#add-colour-btn").addEventListener("click", () =>
      $("#colour-rows").appendChild(colourRow()));
    $("#new-btn").addEventListener("click", () => openForm(null));
    $("#refresh-reviews-btn").addEventListener("click", async () => {
      await refreshReviews();
      showMsg("Reviews refresh aayiduchu.", true);
    });
    $("#coupon-form").addEventListener("submit", (e) => {
      e.preventDefault();
      createCoupon();
    });
    $("#refresh-coupons-btn").addEventListener("click", async () => {
      await refreshCoupons();
      showMsg("Coupons refresh aayiduchu.", true);
    });
    $("#cancel-btn").addEventListener("click", closeForm);
    $("#refresh-btn").addEventListener("click", async () => {
      try { await refreshList(); showMsg("List refresh aayiduchu.", true); }
      catch (e) { showMsg(e.message, false); }
    });
    $("#logout-btn").addEventListener("click", async () => {
      try { await authRequest("/auth/v1/logout", null, session && session.access_token); } catch (e) { /* already out */ }
      saveSession(null);
      closeForm();
      showLogin();
      showMsg("Logout aayiduchu.", true);
    });
    $("#login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      clearMsg();
      $("#login-btn").disabled = true;
      try {
        const email = $("#login-email").value.trim();
        const data = await authRequest("/auth/v1/token?grant_type=password",
          { email, password: $("#login-password").value });
        saveSession(sessionFrom(data, email));
        $("#login-password").value = "";
        showAdmin();
        await refreshList();
        showMsg("Login ok! Products inga edit pannalam.", true);
      } catch (err) {
        saveSession(null);
        showMsg(err.message + " Email/password check pannunga.", false);
      } finally { $("#login-btn").disabled = false; }
    });
    $("#forgot-btn").addEventListener("click", async () => {
      clearMsg();
      const email = $("#login-email").value.trim();
      if (!email || !email.includes("@")) {
        showMsg("Mudhal-la unga admin email type pannunga, apram Forgot password tap pannunga.", false);
        return;
      }
      $("#forgot-btn").disabled = true;
      try {
        const req = recoverRequest(DB.baseUrl(), cfg.anonKey, email);
        const res = await fetch(req.url, req.options);
        if (!res.ok) throw new Error("Email anupa mudiyala (" + res.status + ").");
        showMsg("Email anupiyachu! Gmail check pannunga — password set panna link varum. Spam folder-um paarunga.", true);
      } catch (err) {
        showMsg(err.message + " Konja neram kalichu marubadiyum try pannunga, illa Muse kitta sollunga.", false);
      } finally { $("#forgot-btn").disabled = false; }
    });
    $("#set-password-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      clearMsg();
      if (!pendingAuth || !pendingAuth.access_token) {
        showLogin();
        showMsg("Indha link work aagala. Muse kitta pudhu email anupa sollunga.", false);
        return;
      }
      const password = $("#new-password").value;
      if (password.length < 8) {
        showMsg("Password kurainjadhu 8 letters/numbers irukkanum.", false);
        return;
      }
      if (password !== $("#confirm-password").value) {
        showMsg("Rendu password-um onnu illa. Marubadiyum check panni podunga.", false);
        return;
      }
      $("#set-password-btn").disabled = true;
      try {
        const req = setPasswordRequest(DB.baseUrl(), cfg.anonKey, pendingAuth.access_token, password);
        const res = await fetch(req.url, req.options);
        const user = await res.json().catch(() => ({}));
        if (!res.ok) {
          if (res.status === 401 || res.status === 403) {
            pendingAuth = null;
            clearHashFromUrl();
            showLogin();
            showMsg("Indha link expired aayiduchu. Muse kitta pudhu email anupa sollunga.", false);
            return;
          }
          throw new Error(user.msg || user.message || ("Password set panna mudiyala (" + res.status + ")"));
        }
        let email = user.email || "";
        if (!email) {
          try {
            const me = await fetch(DB.baseUrl() + "/auth/v1/user", {
              headers: { apikey: cfg.anonKey, Authorization: "Bearer " + pendingAuth.access_token }
            });
            if (me.ok) email = (await me.json().catch(() => ({}))).email || "";
          } catch (err) { /* email label only; session still valid */ }
        }
        saveSession({
          access_token: pendingAuth.access_token,
          refresh_token: pendingAuth.refresh_token,
          expires_at: Date.now() + (pendingAuth.expires_in || 3600) * 1000,
          email
        });
        pendingAuth = null;
        $("#new-password").value = "";
        $("#confirm-password").value = "";
        clearHashFromUrl();
        showAdmin();
        try { await refreshList(); } catch (err) { showMsg(err.message, false); return; }
        showMsg("Password set aayiduchu! Login ok — products inga edit pannalam.", true);
      } catch (err) {
        showMsg(err.message + " Marubadiyum try pannunga, illa Muse kitta pudhu email anupa sollunga.", false);
      } finally { $("#set-password-btn").disabled = false; }
    });
    $("#product-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      clearMsg();
      $("#save-btn").disabled = true;
      $("#save-btn").textContent = "Save pannitu irukku…";
      try {
        const row = await collectRow();
        if (editingId) {
          await api("/rest/v1/products?id=eq." + encodeURIComponent(editingId), {
            method: "PATCH",
            headers: { Prefer: "return=minimal" },
            body: JSON.stringify(row)
          });
        } else {
          await api("/rest/v1/products", {
            method: "POST",
            headers: { Prefer: "return=minimal" },
            body: JSON.stringify(row)
          });
        }
        closeForm();
        await refreshList();
        showMsg("Save aayiduchu! Shop refresh panna pudhu product theriyum.", true);
      } catch (err) { showMsg(err.message, false); }
      finally {
        $("#save-btn").disabled = false;
        $("#save-btn").textContent = "Save product";
      }
    });

    if (!DB.isConfigured()) {
      $("#setup-card").hidden = false;
      return;
    }
    // Email link? Invite/recovery links carry tokens in the hash and
    // the account may have no password yet — set one before anything.
    const callback = parseAuthHash(location.hash);
    if (callback.error) {
      clearHashFromUrl();
      showLogin();
      showMsg("Indha link expired aayiduchu. Muse kitta pudhu email anupa sollunga.", false);
      return;
    }
    if (isPasswordCallback(callback)) {
      pendingAuth = callback;
      showSetPassword();
      showMsg("Email link ok! Pudhu admin password set pannunga.", true);
      return;
    }
    session = loadSession();
    ensureFreshSession().then(async (ok) => {
      if (!ok) { showLogin(); return; }
      showAdmin();
      try { await refreshList(); }
      catch (e) { showMsg(e.message, false); }
    });
  }
  if (typeof document !== "undefined") init();
})();
