(() => {
  const WHATSAPP_NUMBER = "94753915926"; // International format, digits only. Do not include +.
  const translations = {
    en:{welcome:"WELCOME TO JAARA",heroTitle:"Find something<br>you’ll love.",heroText:"Discover our collection and order simply through WhatsApp.",shopNow:"Shop now",curated:"CURATED FOR YOU",ourProducts:"Our products",search:"Search products",cart:"Cart",demoNote:"Demo products are shown. Replace them with your real products in products.js before publishing.",easyOrder:"Easy WhatsApp ordering",localCurrency:"Prices in Sri Lankan Rupees",support:"Friendly customer support",footerText:"Thank you for shopping with us.",contactUs:"Contact us on WhatsApp",yourBag:"YOUR BAG",subtotal:"Subtotal",checkout:"Continue to checkout",deliveryNote:"Delivery charges can be confirmed on WhatsApp.",almostThere:"ALMOST THERE",fullName:"Full name",phone:"Phone number",address:"Delivery address",payment:"Preferred payment",cod:"Cash on delivery",bank:"Bank transfer",notes:"Order notes (optional)",sendOrder:"Send order on WhatsApp",whatsappNotice:"Your order details will open in WhatsApp. Please press Send there to place your order.",all:"All",empty:"Your cart is empty.",noProducts:"No products found.",added:"Added to cart.",remove:"Remove",qty:"Quantity",order:"JAARA ORDER",customer:"Customer",customerPhone:"Phone",delivery:"Delivery address",payMethod:"Payment method",items:"Items",total:"Total",extraNotes:"Notes",missing:"Please complete all required fields.",cartEmpty:"Please add a product first."},
    ta:{welcome:"JAARA-விற்கு வரவேற்கிறோம்",heroTitle:"உங்களுக்குப் பிடித்த<br>பொருளைக் கண்டறியுங்கள்.",heroText:"எங்கள் பொருட்களைப் பார்த்து WhatsApp மூலம் எளிதாக ஆர்டர் செய்யுங்கள்.",shopNow:"இப்போது வாங்குங்கள்",curated:"உங்களுக்காகத் தேர்ந்தெடுக்கப்பட்டது",ourProducts:"எங்கள் பொருட்கள்",search:"பொருட்களைத் தேடுங்கள்",cart:"கூடை",demoNote:"இவை மாதிரி பொருட்கள். வெளியிடுவதற்கு முன் products.js கோப்பில் உங்கள் உண்மையான பொருட்களைச் சேர்க்கவும்.",easyOrder:"WhatsApp மூலம் எளிய ஆர்டர்",localCurrency:"இலங்கை ரூபாயில் விலைகள்",support:"வாடிக்கையாளர் ஆதரவு",footerText:"எங்களிடம் வாங்கியதற்கு நன்றி.",contactUs:"WhatsApp-ல் தொடர்புகொள்ளுங்கள்",yourBag:"உங்கள் கூடை",subtotal:"மொத்த இடைநிலை",checkout:"செக்அவுட் தொடரவும்",deliveryNote:"டெலிவரி கட்டணத்தை WhatsApp-ல் உறுதிப்படுத்தலாம்.",almostThere:"இன்னும் ஒரு படி",fullName:"முழுப் பெயர்",phone:"தொலைபேசி எண்",address:"டெலிவரி முகவரி",payment:"விரும்பும் கட்டணம்",cod:"பொருள் கிடைத்ததும் பணம்",bank:"வங்கி பரிமாற்றம்",notes:"குறிப்புகள் (விருப்பம்)",sendOrder:"WhatsApp மூலம் ஆர்டர் அனுப்பவும்",whatsappNotice:"உங்கள் ஆர்டர் விவரங்கள் WhatsApp-ல் திறக்கும். ஆர்டர் செய்ய அங்கே Send அழுத்தவும்.",all:"அனைத்தும்",empty:"உங்கள் கூடை காலியாக உள்ளது.",noProducts:"பொருட்கள் கிடைக்கவில்லை.",added:"கூடையில் சேர்க்கப்பட்டது.",remove:"நீக்கு",qty:"அளவு",order:"JAARA ஆர்டர்",customer:"வாடிக்கையாளர்",customerPhone:"தொலைபேசி",delivery:"டெலிவரி முகவரி",payMethod:"கட்டண முறை",items:"பொருட்கள்",total:"மொத்தம்",extraNotes:"குறிப்புகள்",missing:"தேவையான விவரங்களை நிரப்பவும்.",cartEmpty:"முதலில் ஒரு பொருளைச் சேர்க்கவும்."},
    si:{welcome:"JAARA වෙත සාදරයෙන් පිළිගනිමු",heroTitle:"ඔබ කැමති දෙයක්<br>සොයා ගන්න.",heroText:"අපගේ භාණ්ඩ බලන්න. WhatsApp හරහා පහසුවෙන් ඇණවුම් කරන්න.",shopNow:"දැන් මිලදී ගන්න",curated:"ඔබ වෙනුවෙන් තෝරාගත්",ourProducts:"අපගේ භාණ්ඩ",search:"භාණ්ඩ සොයන්න",cart:"කරත්තය",demoNote:"මෙහි දැක්වෙන්නේ ආදර්ශ භාණ්ඩයි. ප්‍රකාශයට පෙර products.js ගොනුවේ ඔබේ සැබෑ භාණ්ඩ ඇතුළත් කරන්න.",easyOrder:"WhatsApp හරහා පහසු ඇණවුම්",localCurrency:"ශ්‍රී ලංකා රුපියල් වලින් මිල",support:"හිතවත් පාරිභෝගික සහාය",footerText:"අප සමඟ මිලදී ගැනීම ගැන ස්තුතියි.",contactUs:"WhatsApp හරහා අමතන්න",yourBag:"ඔබේ කරත්තය",subtotal:"උප එකතුව",checkout:"ගෙවීම වෙත යන්න",deliveryNote:"බෙදාහැරීමේ ගාස්තු WhatsApp හරහා තහවුරු කළ හැක.",almostThere:"තව එක් පියවරක්",fullName:"සම්පූර්ණ නම",phone:"දුරකථන අංකය",address:"බෙදාහැරීමේ ලිපිනය",payment:"කැමති ගෙවීම",cod:"භාණ්ඩ ලැබුණු පසු ගෙවීම",bank:"බැංකු මාරු කිරීම",notes:"සටහන් (විකල්ප)",sendOrder:"WhatsApp හරහා ඇණවුම යවන්න",whatsappNotice:"ඔබේ ඇණවුම් විස්තර WhatsApp තුළ විවෘත වේ. ඇණවුම යැවීමට එහි Send ඔබන්න.",all:"සියල්ල",empty:"ඔබේ කරත්තය හිස්ය.",noProducts:"භාණ්ඩ හමු නොවීය.",added:"කරත්තයට එක් කරන ලදී.",remove:"ඉවත් කරන්න",qty:"ප්‍රමාණය",order:"JAARA ඇණවුම",customer:"පාරිභෝගිකයා",customerPhone:"දුරකථනය",delivery:"බෙදාහැරීමේ ලිපිනය",payMethod:"ගෙවීමේ ක්‍රමය",items:"භාණ්ඩ",total:"එකතුව",extraNotes:"සටහන්",missing:"අවශ්‍ය සියලු විස්තර පුරවන්න.",cartEmpty:"පළමුව භාණ්ඩයක් එක් කරන්න."}
  };
  let lang="en", activeCategory="all", cart={};
  const $=s=>document.querySelector(s), money=n=>"LKR "+Number(n).toLocaleString("en-LK");
  const products=Array.isArray(window.JAARA_PRODUCTS)?window.JAARA_PRODUCTS:[];
  const tr=k=>translations[lang][k]||translations.en[k]||k;
  const localized=(v)=>typeof v==="string"?v:(v?.[lang]||v?.en||"");
  function applyLanguage(){
    document.documentElement.lang=lang;
    document.querySelectorAll("[data-i18n]").forEach(el=>{const val=tr(el.dataset.i18n); if(el.tagName==="OPTION")el.textContent=val;else el.innerHTML=val;});
    document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>el.placeholder=tr(el.dataset.i18nPlaceholder));
    renderCategories();renderProducts();renderCart();
  }
  function categories(){
    const vals=[...new Set(products.map(p=>localized(p.category)).filter(Boolean))];
    return [{id:"all",label:tr("all")},...vals.map(v=>({id:v,label:v}))];
  }
  function renderCategories(){
    $("#categories").innerHTML=categories().map(c=>`<button class="category-chip ${activeCategory===c.id?"active":""}" data-category="${escapeHtml(c.id)}">${escapeHtml(c.label)}</button>`).join("");
    $("#categories").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{activeCategory=b.dataset.category;renderCategories();renderProducts();}));
  }
  function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function renderProducts(){
    const q=$("#search").value.trim().toLowerCase();
    const filtered=products.filter(p=>(activeCategory==="all"||localized(p.category)===activeCategory)&&(`${localized(p.name)} ${localized(p.description)} ${localized(p.category)}`).toLowerCase().includes(q));
    $("#product-grid").innerHTML=filtered.length?filtered.map(p=>`<article class="product-card">
      <div class="product-art">${p.image?`<img src="${escapeHtml(p.image)}" alt="${escapeHtml(localized(p.name))}" style="width:100%;height:100%;object-fit:cover">`:`<span class="product-symbol">${escapeHtml(p.symbol||"J")}</span>`}</div>
      <div class="product-info"><div class="product-category">${escapeHtml(localized(p.category))}</div><div class="product-name">${escapeHtml(localized(p.name))}</div><div class="product-desc">${escapeHtml(localized(p.description))}</div><div class="product-bottom"><span class="price">${money(p.price)}</span><button class="add-button" data-add="${escapeHtml(p.id)}" aria-label="Add ${escapeHtml(localized(p.name))}">+</button></div></div></article>`).join(""):`<div class="empty-state">${tr("noProducts")}</div>`;
    $("#product-grid").querySelectorAll("[data-add]").forEach(b=>b.addEventListener("click",()=>addToCart(b.dataset.add)));
  }
  function addToCart(id){const p=products.find(x=>x.id===id);if(!p)return;cart[id]=(cart[id]||0)+1;renderCart();toast(tr("added"));}
  function changeQty(id,delta){cart[id]=(cart[id]||0)+delta;if(cart[id]<=0)delete cart[id];renderCart();}
  function cartLines(){return Object.entries(cart).map(([id,qty])=>({p:products.find(p=>p.id===id),qty})).filter(x=>x.p);}
  function renderCart(){
    const lines=cartLines(),count=lines.reduce((s,x)=>s+x.qty,0),total=lines.reduce((s,x)=>s+x.p.price*x.qty,0);
    $("#cart-count").textContent=count;$("#cart-total").textContent=money(total);
    $("#cart-items").innerHTML=lines.length?lines.map(({p,qty})=>`<div class="cart-row"><div><strong>${escapeHtml(localized(p.name))}</strong><small>${money(p.price)} × ${qty}</small><small>${money(p.price*qty)}</small></div><div class="qty-controls"><button data-qty="${escapeHtml(p.id)}" data-delta="-1" aria-label="Decrease">−</button><span>${qty}</span><button data-qty="${escapeHtml(p.id)}" data-delta="1" aria-label="Increase">+</button></div></div>`).join(""):`<div class="empty-state">${tr("empty")}</div>`;
    $("#cart-items").querySelectorAll("[data-qty]").forEach(b=>b.addEventListener("click",()=>changeQty(b.dataset.qty,Number(b.dataset.delta))));
  }
  function openCart(){ $("#overlay").hidden=false;$("#cart-drawer").classList.add("open");$("#cart-drawer").setAttribute("aria-hidden","false"); }
  function closeCart(){ $("#overlay").hidden=true;$("#cart-drawer").classList.remove("open");$("#cart-drawer").setAttribute("aria-hidden","true"); }
  function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200);}
  $("#language").addEventListener("change",e=>{lang=e.target.value;activeCategory="all";applyLanguage();});
  $("#search").addEventListener("input",renderProducts);
  $("#cart-open").addEventListener("click",openCart);$("#cart-close").addEventListener("click",closeCart);$("#overlay").addEventListener("click",closeCart);
  $("#checkout-open").addEventListener("click",()=>{if(!cartLines().length){toast(tr("cartEmpty"));return;}closeCart();$("#checkout-modal").hidden=false;});
  $("#checkout-close").addEventListener("click",()=>$("#checkout-modal").hidden=true);
  $("#checkout-form").addEventListener("submit",e=>{
    e.preventDefault();const f=new FormData(e.currentTarget),name=String(f.get("name")||"").trim(),phone=String(f.get("phone")||"").trim(),address=String(f.get("address")||"").trim();
    if(!name||!phone||!address){toast(tr("missing"));return;}
    const lines=cartLines(),total=lines.reduce((s,x)=>s+x.p.price*x.qty,0);
    const msg=[`*${tr("order")}*`,``,`${tr("customer")}: ${name}`,`${tr("customerPhone")}: ${phone}`,`${tr("delivery")}: ${address}`,`${tr("payMethod")}: ${f.get("payment")}`,``,`${tr("items")}:`,...lines.map(x=>`• ${localized(x.p.name)} × ${x.qty} = ${money(x.p.price*x.qty)}`),``,`${tr("total")}: ${money(total)}`,f.get("notes")?`${tr("extraNotes")}: ${f.get("notes")}`:""].filter(Boolean).join("\n");
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`,"_blank","noopener");
  });
  $("#year").textContent=new Date().getFullYear();
  applyLanguage();
  if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").catch(()=>{}));
})();
