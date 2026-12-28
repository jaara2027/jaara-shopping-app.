(() => {
  const WHATSAPP_NUMBER = "94753915926"; // International format, digits only. Do not include +.
  const translations = {
    en:{welcome:"WELCOME TO JAARA",heroTitle:"Find something<br>you’ll love.",heroText:"Discover our collection and order simply through WhatsApp.",shopNow:"Shop now",curated:"CURATED FOR YOU",ourProducts:"Our products",search:"Search products",cart:"Cart",newNote:"New products are added regularly — message us on WhatsApp if you are looking for something specific.",easyOrder:"Easy WhatsApp ordering",localCurrency:"Prices in Sri Lankan Rupees",support:"Friendly customer support",footerText:"Thank you for shopping with us.",contactUs:"Contact us on WhatsApp",yourBag:"YOUR BAG",subtotal:"Subtotal",checkout:"Continue to checkout",deliveryNote:"Delivery charges can be confirmed on WhatsApp.",almostThere:"ALMOST THERE",fullName:"Full name",phone:"Phone number",address:"Delivery address",payment:"Preferred payment",cod:"Cash on delivery",bank:"Bank transfer",notes:"Order notes (optional)",sendOrder:"Send order on WhatsApp",whatsappNotice:"Your order details will open in WhatsApp. Please press Send there to place your order.",all:"All",empty:"Your cart is empty.",noProducts:"No products found.",added:"Added to cart.",remove:"Remove",qty:"Quantity",size:"Size",colour:"Colour",add:"Add to cart",orderSummary:"Order summary",order:"JAARA ORDER",customer:"Customer",customerPhone:"Phone",delivery:"Delivery address",payMethod:"Payment method",items:"Items",total:"Subtotal",extraNotes:"Notes",missing:"Please complete all required fields.",invalidPhone:"Please enter a valid Sri Lankan mobile number, e.g. 077 123 4567.",cartEmpty:"Please add a product first.",announce:"Cash on delivery & bank transfer available — order easily on WhatsApp",heroBadge:"New styles in store",sectionNote:"Choose your colour and size, add to cart, and send your order on WhatsApp.",codText:"Pay when your order arrives.",bankText:"Or pay by bank transfer — your choice at checkout.",whatsappText:"Your order opens ready to send in WhatsApp.",languages:"English • Tamil • Sinhala",languagesText:"Shop in the language you prefer.",newBadge:"NEW"},
    ta:{welcome:"JAARA-விற்கு வரவேற்கிறோம்",heroTitle:"உங்களுக்குப் பிடித்த<br>பொருளைக் கண்டறியுங்கள்.",heroText:"எங்கள் பொருட்களைப் பார்த்து WhatsApp மூலம் எளிதாக ஆர்டர் செய்யுங்கள்.",shopNow:"இப்போது வாங்குங்கள்",curated:"உங்களுக்காகத் தேர்ந்தெடுக்கப்பட்டது",ourProducts:"எங்கள் பொருட்கள்",search:"பொருட்களைத் தேடுங்கள்",cart:"கூடை",newNote:"புதிய பொருட்கள் தொடர்ந்து சேர்க்கப்படுகின்றன — குறிப்பிட்ட பொருள் தேவைப்பட்டால் WhatsApp-ல் எங்களைத் தொடர்புகொள்ளுங்கள்.",easyOrder:"WhatsApp மூலம் எளிய ஆர்டர்",localCurrency:"இலங்கை ரூபாயில் விலைகள்",support:"வாடிக்கையாளர் ஆதரவு",footerText:"எங்களிடம் வாங்கியதற்கு நன்றி.",contactUs:"WhatsApp-ல் தொடர்புகொள்ளுங்கள்",yourBag:"உங்கள் கூடை",subtotal:"மொத்த இடைநிலை",checkout:"செக்அவுட் தொடரவும்",deliveryNote:"டெலிவரி கட்டணத்தை WhatsApp-ல் உறுதிப்படுத்தலாம்.",almostThere:"இன்னும் ஒரு படி",fullName:"முழுப் பெயர்",phone:"தொலைபேசி எண்",address:"டெலிவரி முகவரி",payment:"விரும்பும் கட்டணம்",cod:"பொருள் கிடைத்ததும் பணம்",bank:"வங்கி பரிமாற்றம்",notes:"குறிப்புகள் (விருப்பம்)",sendOrder:"WhatsApp மூலம் ஆர்டர் அனுப்பவும்",whatsappNotice:"உங்கள் ஆர்டர் விவரங்கள் WhatsApp-ல் திறக்கும். ஆர்டர் செய்ய அங்கே Send அழுத்தவும்.",all:"அனைத்தும்",empty:"உங்கள் கூடை காலியாக உள்ளது.",noProducts:"பொருட்கள் கிடைக்கவில்லை.",added:"கூடையில் சேர்க்கப்பட்டது.",remove:"நீக்கு",qty:"அளவு",size:"அளவு",colour:"நிறம்",add:"கூடையில் சேர்",orderSummary:"ஆர்டர் சுருக்கம்",order:"JAARA ஆர்டர்",customer:"வாடிக்கையாளர்",customerPhone:"தொலைபேசி",delivery:"டெலிவரி முகவரி",payMethod:"கட்டண முறை",items:"பொருட்கள்",total:"மொத்த இடைநிலை",extraNotes:"குறிப்புகள்",missing:"தேவையான விவரங்களை நிரப்பவும்.",invalidPhone:"சரியான இலங்கை மொபைல் எண்ணை உள்ளிடவும், எ.கா. 077 123 4567.",cartEmpty:"முதலில் ஒரு பொருளைச் சேர்க்கவும்.",announce:"பொருள் கிடைத்ததும் பணம் மற்றும் வங்கி பரிமாற்றம் உண்டு — WhatsApp-ல் எளிதாக ஆர்டர் செய்யுங்கள்",heroBadge:"புதிய ஸ்டைல்கள் வந்துள்ளன",sectionNote:"நிறம் மற்றும் அளவைத் தேர்ந்தெடுத்து, கூடையில் சேர்த்து, WhatsApp-ல் ஆர்டர் அனுப்புங்கள்.",codText:"பொருள் வந்ததும் பணம் செலுத்துங்கள்.",bankText:"அல்லது வங்கி பரிமாற்றம் மூலம் செலுத்துங்கள் — செக்அவுட்டில் உங்கள் விருப்பம்.",whatsappText:"உங்கள் ஆர்டர் WhatsApp-ல் அனுப்பத் தயாராகத் திறக்கும்.",languages:"English • தமிழ் • සිංහල",languagesText:"உங்களுக்கு விருப்பமான மொழியில் வாங்குங்கள்.",newBadge:"புதியது"},
    si:{welcome:"JAARA වෙත සාදරයෙන් පිළිගනිමු",heroTitle:"ඔබ කැමති දෙයක්<br>සොයා ගන්න.",heroText:"අපගේ භාණ්ඩ බලන්න. WhatsApp හරහා පහසුවෙන් ඇණවුම් කරන්න.",shopNow:"දැන් මිලදී ගන්න",curated:"ඔබ වෙනුවෙන් තෝරාගත්",ourProducts:"අපගේ භාණ්ඩ",search:"භාණ්ඩ සොයන්න",cart:"කරත්තය",newNote:"නව භාණ්ඩ නිතර එක් කරනු ලැබේ — ඔබට අවශ්‍ය විශේෂ භාණ්ඩයක් ඇත්නම් WhatsApp හරහා අප අමතන්න.",easyOrder:"WhatsApp හරහා පහසු ඇණවුම්",localCurrency:"ශ්‍රී ලංකා රුපියල් වලින් මිල",support:"හිතවත් පාරිභෝගික සහාය",footerText:"අප සමඟ මිලදී ගැනීම ගැන ස්තුතියි.",contactUs:"WhatsApp හරහා අමතන්න",yourBag:"ඔබේ කරත්තය",subtotal:"උප එකතුව",checkout:"ගෙවීම වෙත යන්න",deliveryNote:"බෙදාහැරීමේ ගාස්තු WhatsApp හරහා තහවුරු කළ හැක.",almostThere:"තව එක් පියවරක්",fullName:"සම්පූර්ණ නම",phone:"දුරකථන අංකය",address:"බෙදාහැරීමේ ලිපිනය",payment:"කැමති ගෙවීම",cod:"භාණ්ඩ ලැබුණු පසු ගෙවීම",bank:"බැංකු මාරු කිරීම",notes:"සටහන් (විකල්ප)",sendOrder:"WhatsApp හරහා ඇණවුම යවන්න",whatsappNotice:"ඔබේ ඇණවුම් විස්තර WhatsApp තුළ විවෘත වේ. ඇණවුම යැවීමට එහි Send ඔබන්න.",all:"සියල්ල",empty:"ඔබේ කරත්තය හිස්ය.",noProducts:"භාණ්ඩ හමු නොවීය.",added:"කරත්තයට එක් කරන ලදී.",remove:"ඉවත් කරන්න",qty:"ප්‍රමාණය",size:"ප්‍රමාණය",colour:"වර්ණය",add:"කරත්තයට එක් කරන්න",orderSummary:"ඇණවුම් සාරාංශය",order:"JAARA ඇණවුම",customer:"පාරිභෝගිකයා",customerPhone:"දුරකථනය",delivery:"බෙදාහැරීමේ ලිපිනය",payMethod:"ගෙවීමේ ක්‍රමය",items:"භාණ්ඩ",total:"උප එකතුව",extraNotes:"සටහන්",missing:"අවශ්‍ය සියලු විස්තර පුරවන්න.",invalidPhone:"කරුණාකර නිවැරදි ශ්‍රී ලංකා ජංගම දුරකථන අංකයක් ඇතුළත් කරන්න, උදා. 077 123 4567.",cartEmpty:"පළමුව භාණ්ඩයක් එක් කරන්න.",announce:"භාණ්ඩ ලැබුණු පසු ගෙවීම සහ බැංකු මාරු කිරීම ඇත — WhatsApp හරහා පහසුවෙන් ඇණවුම් කරන්න",heroBadge:"නව විලාසිතා පැමිණ ඇත",sectionNote:"වර්ණය සහ ප්‍රමාණය තෝරා, කරත්තයට එක් කර, WhatsApp හරහා ඇණවුම යවන්න.",codText:"භාණ්ඩ ලැබුණු පසු ගෙවන්න.",bankText:"නැතහොත් බැංකු මාරු කිරීමෙන් ගෙවන්න — ගෙවීමේදී ඔබේ කැමැත්ත.",whatsappText:"ඔබේ ඇණවුම WhatsApp තුළ යැවීමට සූදානම්ව විවෘත වේ.",languages:"English • தமிழ் • සිංහල",languagesText:"ඔබ කැමති භාෂාවෙන් මිලදී ගන්න.",newBadge:"අලුත්"}
  };
  const products = Array.isArray(window.JAARA_PRODUCTS) ? window.JAARA_PRODUCTS : [];
  const $ = (s) => document.querySelector(s);
  const money = (n) => "LKR " + Number(n).toLocaleString("en-LK");
  const store = {
    get(key) { try { return window.localStorage.getItem(key); } catch (e) { return null; } },
    set(key, value) { try { window.localStorage.setItem(key, value); } catch (e) { /* private mode: cart still works for this visit */ } }
  };

  let lang = store.get("jaara-lang");
  if (!translations[lang]) lang = "en";
  let activeCategory = "all";
  // Cart lines keyed by product + size + colour, so the same product in
  // different sizes/colours stays on separate lines:
  // { "jaara-07|M|navy-blue": { id, size, colour, qty } }
  let cart = {};
  // Size/colour currently chosen on each product card.
  const selections = {};

  const tr = (k) => translations[lang][k] || translations.en[k] || k;
  const localized = (v) => (typeof v === "string" ? v : (v && (v[lang] || v.en)) || "");
  const categoryKey = (p) => (typeof p.category === "string" ? p.category : (p.category && p.category.en) || "");
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function saveCart() { store.set("jaara-cart", JSON.stringify(cart)); }

  const productById = (id) => products.find((p) => p.id === id);
  const productSizes = (p) => (Array.isArray(p.sizes) ? p.sizes : []);
  const productColours = (p) => (Array.isArray(p.colours) ? p.colours : []);
  function defaultSelection(p) {
    const sizes = productSizes(p);
    const colours = productColours(p);
    return {
      size: sizes.includes("M") ? "M" : (sizes[0] || null),
      colour: colours.length ? colours[0].id : null
    };
  }
  function selectionFor(p) {
    if (!selections[p.id]) selections[p.id] = defaultSelection(p);
    return selections[p.id];
  }
  const colourOf = (p, colourId) => productColours(p).find((c) => c.id === colourId) || null;
  const cartKey = (id, size, colour) => [id, size || "", colour || ""].join("|");
  function variantText(p, size, colourId) {
    const parts = [];
    if (size) parts.push(`${tr("size")}: ${size}`);
    const colour = colourOf(p, colourId);
    if (colour) parts.push(`${tr("colour")}: ${localized(colour.name)}`);
    return parts.join(" • ");
  }

  // Restore the saved cart. Older saved carts were { productId: qty }
  // with no size/colour; those lines get the product's default choices.
  try {
    const saved = JSON.parse(store.get("jaara-cart") || "{}");
    if (saved && typeof saved === "object") {
      Object.entries(saved).forEach(([key, value]) => {
        const line = typeof value === "number"
          ? { id: key, qty: value }
          : (value && typeof value === "object" ? value : null);
        if (!line) return;
        const p = productById(line.id);
        const qty = Number(line.qty);
        // Ignore products that no longer exist and nonsense quantities.
        if (!p || !Number.isFinite(qty) || qty <= 0) return;
        const fallback = defaultSelection(p);
        const size = productSizes(p).includes(line.size) ? line.size : fallback.size;
        const colour = colourOf(p, line.colour) ? line.colour : fallback.colour;
        const k = cartKey(p.id, size, colour);
        const existing = cart[k] ? cart[k].qty : 0;
        cart[k] = { id: p.id, size, colour, qty: Math.min(existing + Math.floor(qty), 99) };
      });
    }
  } catch (e) { cart = {}; }

  function applyLanguage() {
    document.documentElement.lang = lang;
    $("#language").value = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = tr(el.dataset.i18n);
      if (el.tagName === "OPTION") el.textContent = val; else el.innerHTML = val;
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => { el.placeholder = tr(el.dataset.i18nPlaceholder); });
    renderCategories();
    renderProducts();
    renderCart();
    renderSummary();
  }

  function categories() {
    const seen = new Map();
    products.forEach((p) => {
      const key = categoryKey(p);
      if (!key) return;
      if (!seen.has(key)) seen.set(key, { label: localized(p.category), count: 0 });
      seen.get(key).count += 1;
    });
    return [
      { id: "all", label: tr("all"), count: products.length },
      ...[...seen.entries()].map(([id, v]) => ({ id, label: v.label, count: v.count }))
    ];
  }
  function renderCategories() {
    const cats = categories();
    if (!cats.some((c) => c.id === activeCategory)) activeCategory = "all";
    $("#categories").innerHTML = cats.map((c) =>
      `<button type="button" class="category-chip ${activeCategory === c.id ? "active" : ""}" data-category="${escapeHtml(c.id)}" aria-pressed="${activeCategory === c.id}">${escapeHtml(c.label)}<span class="category-count">${c.count}</span></button>`
    ).join("");
    $("#categories").querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => { activeCategory = b.dataset.category; renderCategories(); renderProducts(); }));
  }

  // Colour dot shown on colour chips, keyed by colour id in products.js.
  const SWATCHES = {
    "dark-grey": "#3a3a40", "navy-blue": "#1f3350", "pink": "#d46a8a",
    "grey": "#8a8f94", "blue": "#2f6fb2", "maroon": "#6e1423",
    "black-grey": "linear-gradient(135deg,#1c1c1e 50%,#8a8f94 50%)",
    "red": "#c0392b", "beige": "#d9c3a3", "black": "#1c1c1e",
    "white": "#ffffff", "green": "#2e7d4f", "brown": "#7a4a2b"
  };
  const swatchDot = (colourId) => SWATCHES[colourId]
    ? `<span class="swatch-dot" style="background:${SWATCHES[colourId]}" aria-hidden="true"></span>` : "";

  function searchable(p) {
    const parts = [];
    [p.name, p.description, p.category].forEach((v) => {
      if (typeof v === "string") parts.push(v);
      else if (v) parts.push(v.en || "", v.ta || "", v.si || "");
    });
    productColours(p).forEach((c) => {
      if (c.name) parts.push(c.name.en || "", c.name.ta || "", c.name.si || "");
    });
    parts.push(...productSizes(p));
    return parts.join(" ").toLowerCase();
  }
  function renderProducts() {
    const q = $("#search").value.trim().toLowerCase();
    const filtered = products.filter((p) =>
      (activeCategory === "all" || categoryKey(p) === activeCategory) && searchable(p).includes(q));
    $("#product-grid").innerHTML = filtered.length ? filtered.map((p) => {
      const sel = selectionFor(p);
      const colours = productColours(p);
      const sizes = productSizes(p);
      const selectedColour = colourOf(p, sel.colour);
      const image = (selectedColour && selectedColour.image) || p.image;
      return `
      <article class="product-card" data-card="${escapeHtml(p.id)}">
        <div class="product-art">${p.isNew ? `<span class="new-badge">${escapeHtml(tr("newBadge"))}</span>` : ""}${image
          ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(localized(p.name))}" loading="lazy" decoding="async" style="object-position:${escapeHtml(p.imagePosition || "50% 20%")}">`
          : `<span class="product-symbol">${escapeHtml(p.symbol || "J")}</span>`}</div>
        <div class="product-info">
          <div class="product-category">${escapeHtml(localized(p.category))}</div>
          <div class="product-name">${escapeHtml(localized(p.name))}</div>
          <div class="product-desc">${escapeHtml(localized(p.description))}</div>
          ${colours.length ? `
          <div class="variant-row">
            <span class="variant-label">${escapeHtml(tr("colour"))}</span>
            <div class="variant-options">${colours.map((c) =>
              `<button type="button" class="variant-chip ${sel.colour === c.id ? "active" : ""}" data-colour="${escapeHtml(c.id)}" data-product="${escapeHtml(p.id)}" aria-pressed="${sel.colour === c.id}">${swatchDot(c.id)}${escapeHtml(localized(c.name))}</button>`).join("")}
            </div>
          </div>` : ""}
          ${sizes.length ? `
          <div class="variant-row">
            <span class="variant-label">${escapeHtml(tr("size"))}</span>
            <div class="variant-options">${sizes.map((s) =>
              `<button type="button" class="variant-chip variant-size ${sel.size === s ? "active" : ""}" data-size="${escapeHtml(s)}" data-product="${escapeHtml(p.id)}" aria-pressed="${sel.size === s}">${escapeHtml(s)}</button>`).join("")}
            </div>
          </div>` : ""}
          <div class="product-bottom">
            <div class="price-row"><span class="price">${money(p.price)}</span></div>
            <button type="button" class="add-button" data-add="${escapeHtml(p.id)}" aria-label="${escapeHtml(tr("add"))}: ${escapeHtml(localized(p.name))}">${escapeHtml(tr("add"))}</button>
          </div>
        </div>
      </article>`;
    }).join("")
      : `<div class="empty-state">${escapeHtml(tr("noProducts"))}</div>`;
    const grid = $("#product-grid");
    grid.querySelectorAll("[data-add]").forEach((b) =>
      b.addEventListener("click", () => addToCart(b.dataset.add)));
    grid.querySelectorAll("[data-colour]").forEach((b) =>
      b.addEventListener("click", () => {
        const p = productById(b.dataset.product);
        if (!p) return;
        selectionFor(p).colour = b.dataset.colour;
        const card = b.closest("[data-card]");
        const colour = colourOf(p, b.dataset.colour);
        const img = card && card.querySelector(".product-art img");
        if (img && colour && colour.image) img.src = colour.image;
        card.querySelectorAll("[data-colour]").forEach((chip) => {
          const active = chip.dataset.colour === b.dataset.colour;
          chip.classList.toggle("active", active);
          chip.setAttribute("aria-pressed", active);
        });
      }));
    grid.querySelectorAll("[data-size]").forEach((b) =>
      b.addEventListener("click", () => {
        const p = productById(b.dataset.product);
        if (!p) return;
        selectionFor(p).size = b.dataset.size;
        b.closest("[data-card]").querySelectorAll("[data-size]").forEach((chip) => {
          const active = chip.dataset.size === b.dataset.size;
          chip.classList.toggle("active", active);
          chip.setAttribute("aria-pressed", active);
        });
      }));
  }

  function addToCart(id) {
    const p = productById(id);
    if (!p) return;
    const sel = selectionFor(p);
    const key = cartKey(p.id, sel.size, sel.colour);
    const existing = cart[key] ? cart[key].qty : 0;
    cart[key] = { id: p.id, size: sel.size, colour: sel.colour, qty: Math.min(existing + 1, 99) };
    saveCart(); renderCart(); renderSummary(); toast(tr("added"));
  }
  function changeQty(key, delta) {
    if (!cart[key]) return;
    cart[key].qty += delta;
    if (cart[key].qty <= 0) delete cart[key];
    saveCart(); renderCart(); renderSummary();
  }
  function cartLines() {
    return Object.entries(cart)
      .map(([key, line]) => ({
        key,
        p: productById(line.id),
        size: line.size || null,
        colour: line.colour || null,
        qty: line.qty
      }))
      .filter((x) => x.p && x.qty > 0);
  }
  function cartTotal(lines) { return lines.reduce((s, x) => s + x.p.price * x.qty, 0); }

  function renderCart() {
    const lines = cartLines();
    const count = lines.reduce((s, x) => s + x.qty, 0);
    $("#cart-count").textContent = count;
    $("#cart-total").textContent = money(cartTotal(lines));
    $("#checkout-open").disabled = !lines.length;
    $("#cart-items").innerHTML = lines.length ? lines.map(({ key, p, size, colour, qty }) => {
      const variant = variantText(p, size, colour);
      const chosen = colourOf(p, colour);
      const thumb = (chosen && chosen.image) || p.image;
      return `
      <div class="cart-row">
        ${thumb ? `<img class="cart-thumb" src="${escapeHtml(thumb)}" alt="" loading="lazy" decoding="async" style="object-position:${escapeHtml(p.imagePosition || "50% 20%")}">` : `<span class="cart-thumb product-symbol">${escapeHtml(p.symbol || "J")}</span>`}
        <div><strong>${escapeHtml(localized(p.name))}</strong>
          ${variant ? `<small>${escapeHtml(variant)}</small>` : ""}
          <small>${money(p.price)} × ${qty}</small><small class="cart-line-total">${money(p.price * qty)}</small></div>
        <div class="qty-controls">
          <button type="button" data-qty="${escapeHtml(key)}" data-delta="-1" aria-label="−">−</button>
          <span aria-label="${escapeHtml(tr("qty"))}">${qty}</span>
          <button type="button" data-qty="${escapeHtml(key)}" data-delta="1" aria-label="+">+</button>
        </div>
      </div>`;
    }).join("")
      : `<div class="empty-state">${escapeHtml(tr("empty"))}</div>`;
    $("#cart-items").querySelectorAll("[data-qty]").forEach((b) =>
      b.addEventListener("click", () => changeQty(b.dataset.qty, Number(b.dataset.delta))));
  }

  function renderSummary() {
    const box = $("#order-summary");
    if (!box) return;
    const lines = cartLines();
    box.innerHTML = lines.length ? `
      <h3>${escapeHtml(tr("orderSummary"))}</h3>
      ${lines.map(({ p, size, colour, qty }) => {
        const variant = variantText(p, size, colour);
        return `<div class="summary-row"><span>${escapeHtml(localized(p.name))}${variant ? `<small class="summary-variant">${escapeHtml(variant)}</small>` : ""} × ${qty}</span><span>${money(p.price * qty)}</span></div>`;
      }).join("")}
      <div class="summary-row summary-total"><span>${escapeHtml(tr("subtotal"))}</span><strong>${money(cartTotal(lines))}</strong></div>
      <p class="tiny">${escapeHtml(tr("deliveryNote"))}</p>`
      : "";
  }

  function openCart() {
    $("#overlay").hidden = false;
    $("#cart-drawer").classList.add("open");
    $("#cart-drawer").setAttribute("aria-hidden", "false");
    $("#cart-close").focus();
  }
  function closeCart() {
    $("#overlay").hidden = true;
    $("#cart-drawer").classList.remove("open");
    $("#cart-drawer").setAttribute("aria-hidden", "true");
  }
  let toastTimer;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  // Sri Lankan mobile: 07X XXX XXXX, or with +94 / 94 country code.
  function validPhone(raw) {
    const digits = String(raw).replace(/[\s()-]/g, "");
    return /^(\+94|94|0)7\d{8}$/.test(digits);
  }

  $("#language").addEventListener("change", (e) => {
    lang = translations[e.target.value] ? e.target.value : "en";
    store.set("jaara-lang", lang);
    applyLanguage();
  });
  $("#search").addEventListener("input", renderProducts);
  $("#cart-open").addEventListener("click", openCart);
  $("#cart-close").addEventListener("click", closeCart);
  $("#overlay").addEventListener("click", closeCart);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeCart(); $("#checkout-modal").hidden = true; }
  });
  $("#checkout-open").addEventListener("click", () => {
    if (!cartLines().length) { toast(tr("cartEmpty")); return; }
    closeCart();
    renderSummary();
    $("#checkout-modal").hidden = false;
    $("#checkout-form").querySelector("input[name=name]").focus();
  });
  $("#checkout-close").addEventListener("click", () => { $("#checkout-modal").hidden = true; });

  $("#checkout-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") || "").trim();
    const phone = String(f.get("phone") || "").trim();
    const address = String(f.get("address") || "").trim();
    const notes = String(f.get("notes") || "").trim();
    if (!name || !phone || !address) { toast(tr("missing")); return; }
    if (!validPhone(phone)) { toast(tr("invalidPhone")); return; }
    const lines = cartLines();
    if (!lines.length) { toast(tr("cartEmpty")); return; }
    const payment = f.get("payment") === "bank" ? tr("bank") : tr("cod");
    const msg = [
      `*${tr("order")}*`, "",
      `${tr("customer")}: ${name}`,
      `${tr("customerPhone")}: ${phone}`,
      `${tr("delivery")}: ${address}`,
      `${tr("payMethod")}: ${payment}`, "",
      `${tr("items")}:`,
      ...lines.map((x) => {
        const variant = variantText(x.p, x.size, x.colour);
        return `• ${localized(x.p.name)}${variant ? ` (${variant})` : ""} × ${x.qty} = ${money(x.p.price * x.qty)}`;
      }), "",
      `${tr("total")}: ${money(cartTotal(lines))}`,
      tr("deliveryNote"),
      notes ? `${tr("extraNotes")}: ${notes}` : ""
    ].filter(Boolean).join("\n");
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  });

  $("#year").textContent = new Date().getFullYear();
  applyLanguage();
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./service-worker.js").catch(() => {}));
  }
})();
