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
  let products = [];       // raw live rows (deleted split out below)
  let deletedProducts = []; // admin-only Deleted list rows
  let reviews = [];        // raw review rows (pending first)
  let coupons = [];        // raw coupon rows
  let helpMessages = [];   // raw help message rows (newest first)
  let employees = [];      // raw employee rows (private, admin only)
  let sellers = [];        // raw seller rows (private, admin only)
  let editingSellerId = null;
  let editingEmployeeId = null;
  let pendingEmployeePhotoBlob = null;
  let userRole = null;     // "admin" | "employee" | "seller" | null
  let mySeller = null;     // own seller profile (my_seller RPC, no commission)
  let sellerSales = null;  // own sales (my_seller_sales RPC, no commission)
  // Per-employee permissions (admin toggles per login).
  // Defaults: Orders + Help + Shop QR ON, Products + Bills OFF.
  let myPerms = { products: false, orders: true, help: true, bills: false, deleteProducts: false, gps: false, shopQr: true };
  let staffLogins = [];    // staff_users rows (admin manages these)
  let workSessions = [];   // all work_sessions rows (admin report)
  let myWorkSessions = []; // own work_sessions rows (employee view)
  let workTimer = null;    // elapsed-time ticker for open session
  let myWorktimeEnabled = false; // part-time only (hourly_rate set); permanent = card hidden
  let myStaffCoupons = []; // active staff-only coupons (employee view)
  let leaveRequests = [];  // all leave rows (admin approve/reject)
  let myLeave = [];        // own leave rows (employee view)
  let mySalary = null;     // own salary only (my_salary RPC)
  let myIdCard = null;     // own ID card only (my_id_card RPC)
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


  // ---------- email typo warning ----------
  // Common provider-domain typos (gmai.com, gamil.com, yaho.com,
  // hotmial.com...). Returns the suggested corrected email, or ""
  // when the domain looks fine / unknown (never guess a company
  // domain). Raji must fix it or confirm before save/invite.
  const EMAIL_DOMAIN_TYPOS = {
    "gmai.com": "gmail.com", "gamil.com": "gmail.com",
    "gmial.com": "gmail.com", "gmaill.com": "gmail.com",
    "gnail.com": "gmail.com", "gmail.co": "gmail.com",
    "gmail.con": "gmail.com", "gmail.cm": "gmail.com",
    "gmail.om": "gmail.com", "gmail.coom": "gmail.com",
    "yaho.com": "yahoo.com", "yahooo.com": "yahoo.com",
    "yahoo.co": "yahoo.com", "yahoo.con": "yahoo.com",
    "hotmial.com": "hotmail.com", "hotmal.com": "hotmail.com",
    "hotmail.co": "hotmail.com", "hotmail.con": "hotmail.com",
    "outlok.com": "outlook.com", "outlook.co": "outlook.com",
    "outlook.con": "outlook.com",
    "iclud.com": "icloud.com", "icloud.co": "icloud.com",
    "icloud.con": "icloud.com"
  };
  function emailTypoSuggestion(raw) {
    const email = String(raw || "").trim().toLowerCase();
    const at = email.lastIndexOf("@");
    if (at < 1) return "";
    const fixed = EMAIL_DOMAIN_TYPOS[email.slice(at + 1)];
    return fixed ? email.slice(0, at + 1) + fixed : "";
  }
  function emailTypoWarning(raw) {
    const email = String(raw || "").trim().toLowerCase();
    const fixed = emailTypoSuggestion(email);
    return fixed
      ? "⚠️ Email spelling thappu pola: " + email + " — " + fixed +
        " dhaana? Sari pannunga, illa confirm pannunga."
      : "";
  }
  // true = proceed (no typo, or Raji confirmed it is correct).
  function confirmEmailTypo(raw) {
    const warning = emailTypoWarning(raw);
    if (!warning) return true;
    return window.confirm(warning +
      "\n\nOK = indha email apdiye use pannunga. Cancel = sari pannuren.");
  }

  // ---------- save warnings (confirm / cancel) ----------
  // Suspicious-but-possible values warn in Tanglish before save:
  // OK = apdiye save, Cancel = sari pannuren. Clearly invalid
  // values still hard-error in each form's own validation.
  function phoneWarning(raw) {
    const text = String(raw || "").trim();
    if (!text) return "";
    let d = text.replace(/\D/g, "");
    if (d.startsWith("0094")) d = d.slice(2);
    if (/^0\d{9}$/.test(d)) d = "94" + d.slice(1);
    else if (/^7\d{8}$/.test(d)) d = "94" + d;
    if (!/^94\d{9}$/.test(d))
      return "⚠️ Phone number thappu pola: " + text +
        " — Sri Lanka number 10 digits (0771234567 pola) irukkanum.";
    const sub = d.slice(2);
    if (!sub.startsWith("7"))
      return "⚠️ Phone number mobile illa pola: " + text +
        " — 07-la start aaganum, WhatsApp varuma check pannunga.";
    if (/^(\d)\1{8}$/.test(sub) || sub === "771234567" || sub === "712345678")
      return "⚠️ Phone number example / thappu pola: " + text +
        " — sariyana number dhaana check pannunga.";
    return "";
  }
  function priceStockWarnings(price, stock, variantPrices) {
    const out = [];
    if (Number(price) === 0)
      out.push("⚠️ Price LKR 0 potrukkinga — customer-ku free-nu theriyum. Sariyana price dhaana?");
    (Array.isArray(variantPrices) ? variantPrices : []).forEach((v) => {
      if (v !== "" && v != null && Number(v) === 0)
        out.push("⚠️ Size/colour price LKR 0 irukku — andha option free aayidum. Sariya?");
    });
    if (stock === 0)
      out.push("⚠️ Stock 0 potrukkinga — shop-la Out of stock kaatum, order panna mudiyaadhu. Stock irundha number podunga, illa empty vidunga.");
    return out;
  }
  function bankWarning(input) {
    const v = input || {};
    const num = String(v.bank_account_number || "").trim();
    const digits = num.replace(/\D/g, "");
    const out = [];
    if (num && (digits.length < 10 || digits.length > 18))
      out.push("⚠️ Bank account number " + digits.length +
        " digits irukku — sariyana number dhaana check pannunga (salary thappa pogalam).");
    if (num && /^(\d)\1+$/.test(digits))
      out.push("⚠️ Bank account number thappu pola — ella digits-um onne irukku.");
    if (num && (!String(v.bank_name || "").trim() ||
        !String(v.bank_account_name || "").trim()))
      out.push("⚠️ Bank name / account name empty irukku — salary anuppa rendu-me venum pola.");
    return out;
  }
  function couponDateWarning(input, today) {
    const v = input || {};
    const starts = String(v.starts_on || "").trim();
    const ends = String(v.ends_on || "").trim();
    const now = today || new Date().toLocaleDateString("en-CA",
      { timeZone: "Asia/Colombo" });
    const out = [];
    if (ends && /^\d{4}-\d{2}-\d{2}$/.test(ends) && ends < now)
      out.push("⚠️ Coupon end date mudinjiduchu (" + ends +
        ") — code work aagaadhu. Date sariya?");
    if (starts && ends && /^\d{4}-\d{2}-\d{2}$/.test(starts) &&
        /^\d{4}-\d{2}-\d{2}$/.test(ends) &&
        (Date.parse(ends) - Date.parse(starts)) > 366 * 86400000)
      out.push("⚠️ Coupon offer oru varushathuku mela irukku (" +
        starts + " – " + ends + ") — date sariya?");
    return out;
  }
  // true = proceed (no warning, or Raji confirmed OK).
  function confirmWarnings(warnings) {
    const list = (Array.isArray(warnings) ? warnings : [warnings])
      .filter(Boolean);
    if (!list.length) return true;
    return window.confirm(list.join("\n\n") +
      "\n\nOK = apdiye save pannunga. Cancel = sari pannuren.");
  }
  window.JAARA_ADMIN_WARNINGS = { phoneWarning, priceStockWarnings,
    bankWarning, couponDateWarning, confirmWarnings };

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const money = (n) => "LKR " + Number(n || 0).toLocaleString("en-LK");

  // ---------- language: Tanglish = Raji full-admin ONLY ----------
  // Shop / bill / poster / policies are English-Tamil-Sinhala.
  // Employee login + ID card use the employee's selected language
  // (English / Tamil / Sinhala), remembered on their phone.
  // Full-admin view is never translated (Raji's Tanglish stays).
  const EMP_LANG_KEY = "jaara-employee-lang";
  const cleanEmpLang = (v) => ["en", "ta", "si"].includes(String(v || "")) ? String(v) : "en";
  let empLang = "en";
  try { empLang = cleanEmpLang(localStorage.getItem(EMP_LANG_KEY)); } catch (e) {}
  // Tanglish source fragment -> [English, Tamil, Sinhala]
  const EMP_TEXT = {
    "Products add / edit / hide — shop-la udane theriyum": ["Products add / edit / hide — shown in the shop at once", "பொருட்களைச் சேர்க்கவும் / மாற்றவும் / மறைக்கவும் — கடையில் உடனே தெரியும்", "භාණ්ඩ එක් කරන්න / වෙනස් කරන්න / සඟවන්න — සාප්පුවේ වහාම පෙනේ"],
    "Raji full admin. Employee login potta avangaluku kodutha permission mattum theriyum (Products / Bills / Orders / Help).": ["Employees see only the sections Raji has allowed (Products / Bills / Orders / Help).", "ஊழியர்கள் ராஜி அனுமதித்த பகுதிகளை மட்டுமே பார்க்கலாம் (Products / Bills / Orders / Help).", "සේවකයින්ට රාජි අවසර දුන් කොටස් පමණක් පෙනේ (Products / Bills / Orders / Help)."],
    "Forgot password? Email anupunga": ["Forgot password? Send email", "கடவுச்சொல் மறந்துவிட்டீர்களா? மின்னஞ்சல் அனுப்பவும்", "මුරපදය අමතක වුණාද? විද්‍යුත් තැපෑල යවන්න"],
    "Password marandha, mela email type panni indha button tap pannunga. Password set panna link email-ku varum.": ["If you forgot your password, type your email above and tap this button. A set-password link will come to your email.", "கடவுச்சொல் மறந்தால், மேலே மின்னஞ்சலை உள்ளிட்டு இந்தப் பொத்தானைத் தட்டவும். கடவுச்சொல் அமைக்கும் இணைப்பு மின்னஞ்சலில் வரும்.", "මුරපදය අමතක නම්, ඉහත ඔබේ විද්‍යුත් තැපෑල ලියා මෙම බොත්තම ඔබන්න. මුරපදය සැකසීමේ සබැඳිය විද්‍යුත් තැපෑලට එනු ඇත."],
    "Pudhu password podunga. Apram indha password vechu dhaan admin login pannanum. Yaar kitta-yum sollaadheenga.": ["Enter a new password. Use this password to log in. Do not tell it to anyone.", "புதிய கடவுச்சொல்லை உள்ளிடவும். இந்தக் கடவுச்சொல்லால் உள்நுழையவும். யாரிடமும் சொல்லாதீர்கள்.", "නව මුරපදයක් ඇතුළත් කරන්න. මෙම මුරපදයෙන් ඇතුළු වන්න. කිසිවෙකුට නොකියන්න."],
    "New password (kurainjadhu 8 letters/numbers)": ["New password (at least 8 letters/numbers)", "புதிய கடவுச்சொல் (குறைந்தது 8 எழுத்துகள்/எண்கள்)", "නව මුරපදය (අවම වශයෙන් අක්ෂර/අංක 8)"],
    "Marubadiyum adhe password": ["Same password again", "அதே கடவுச்சொல்லை மீண்டும்", "එම මුරපදය නැවත"],
    "Password set pannunga": ["Set password", "கடவுச்சொல்லை அமைக்கவும்", "මුරපදය සකසන්න"],
    "Permission illa 🔒": ["No permission 🔒", "அனுமதி இல்லை 🔒", "අවසර නැත 🔒"],
    "Indha email-ku admin / employee permission set pannala. Raji kitta sollunga — Employees tab-la unga login email add pannanum.": ["This email has no admin / employee permission. Please tell Raji — your login email must be added in the Employees tab.", "இந்த மின்னஞ்சலுக்கு அனுமதி இல்லை. ராஜியிடம் சொல்லுங்கள் — Employees பகுதியில் உங்கள் மின்னஞ்சலைச் சேர்க்க வேண்டும்.", "මෙම විද්‍යුත් තැපෑලට අවසර නැත. රාජිට කියන්න — Employees කොටසේ ඔබේ විද්‍යුත් තැපෑල එක් කළ යුතුය."],
    "Velai start pannumbodhu": ["When you start work, tap", "வேலை தொடங்கும்போது", "වැඩ ආරම්භ කරන විට"],
    ", mudiyumbodhu": [", when you finish tap", ", முடியும்போது", ", අවසන් කරන විට"],
    "tap pannunga. Hours automatic-a save aagum.": ["Hours are saved automatically.", "தட்டவும். மணிநேரம் தானாகச் சேமிக்கப்படும்.", "ඔබන්න. පැය ස්වයංක්‍රීයව සුරැකේ."],
    "Work time load aagitu irukku…": ["Loading work time…", "வேலை நேரம் ஏற்றப்படுகிறது…", "වැඩ කරන වේලාව පූරණය වෙමින්…"],
    "Promotion / thundu velai-ku pona,": ["For promotion / leaflet work, tap", "விளம்பர / துண்டு வேலைக்குச் சென்றால்,", "ප්‍රවර්ධන / අත් පත්‍රිකා වැඩ සඳහා,"],
    "tap pannunga. Phone": ["The phone will ask", "தட்டவும். தொலைபேசி", "ඔබන්න. දුරකථනය"],
    "ketkum — allow pannunga. Indha page open-la irukkura varaikkum location Raji-ku pogum. Velai mudinja": ["— please allow it. Your location goes to Raji only while this page stays open. When work ends, tap", "கேட்கும் — அனுமதிக்கவும். இந்தப் பக்கம் திறந்திருக்கும் வரை மட்டுமே உங்கள் இடம் ராஜிக்குச் செல்லும். வேலை முடிந்தால்", "අසනු ඇත — කරුණාකර අවසර දෙන්න. මෙම පිටුව විවෘතව ඇති තාක් පමණක් ඔබේ ස්ථානය රාජිට යයි. වැඩ අවසන් වූ විට"],
    "pannunga.": [".", "தட்டவும்.", "ඔබන්න."],
    "Location start pannala.": ["Location not started.", "இடம் தொடங்கப்படவில்லை.", "ස්ථානය ආරම්භ කර නැත."],
    "Indha maasam": ["This month", "இந்த மாதம்", "මෙම මාසයේ"],
    "unga salary mattum": ["only your salary", "உங்கள் சம்பளம் மட்டும்", "ඔබේ වැටුප පමණක්"],
    "inga theriyum. Matha employee salary, bank details theriyaadhu.": ["is shown here. Other employees' salary and bank details are not shown.", "இங்கே தெரியும். மற்ற ஊழியர்களின் சம்பளமும் வங்கி விவரங்களும் தெரியாது.", "මෙහි පෙනේ. අනෙක් සේවකයින්ගේ වැටුප් සහ බැංකු විස්තර නොපෙනේ."],
    "Salary load aagitu irukku…": ["Loading salary…", "சம்பளம் ஏற்றப்படுகிறது…", "වැටුප පූරණය වෙමින්…"],
    "Unga": ["Your", "உங்கள்", "ඔබේ"],
    "inga ready aagum. Photo upload pannunga — phone-laye chinna size (about": ["is ready here. Upload your photo — it becomes small on the phone (about", "இங்கே தயாராகும். புகைப்படத்தைப் பதிவேற்றவும் — தொலைபேசியிலேயே சிறிய அளவாகும் (சுமார்", "මෙහි සූදානම් වේ. ඔබේ ඡායාරූපය උඩුගත කරන්න — දුරකථනයේදීම කුඩා වේ (ආසන්න වශයෙන්"],
    ") aagi": [") and is saved", ") ஆகி", ") වී"],
    "-a save aagum, customer-ku theriyaadhu. Card-a": ["— customers cannot see it. You can", "ஆகச் சேமிக்கப்படும், வாடிக்கையாளர்களுக்குத் தெரியாது. அட்டையை", "ලෙස සුරැකේ, පාරිභෝගිකයින්ට නොපෙනේ. කාඩ්පත"],
    "panni phone-la vechukalam, print shop-la print-um pannalam.": ["and keep it on your phone, or print it at a print shop.", "செய்து தொலைபேசியில் வைத்துக்கொள்ளலாம், அச்சுக் கடையில் அச்சிடவும் செய்யலாம்.", "කර දුරකථනයේ තබාගත හැක, මුද්‍රණ සාප්පුවක මුද්‍රණය කළ හැක."],
    "ID card load aagitu irukku…": ["Loading ID card…", "அடையாள அட்டை ஏற்றப்படுகிறது…", "හැඳුනුම් කාඩ්පත පූරණය වෙමින්…"],
    "Unga photo upload pannunga": ["Upload your photo", "உங்கள் புகைப்படத்தைப் பதிவேற்றவும்", "ඔබේ ඡායාරූපය උඩුගත කරන්න"],
    "Photo select panna": ["When you select a photo, a", "புகைப்படத்தைத் தேர்ந்தெடுத்தால்", "ඡායාරූපයක් තෝරාගත් විට"],
    "varum — finger-la": ["appears —", "வரும் — விரலால்", "එයි — ඇඟිල්ලෙන්"],
    "panni face-a sari pannunga,": ["to move your face into place,", "செய்து முகத்தைச் சரிசெய்யவும்,", "කර මුහුණ නිවැරදි තැනට ගෙන එන්න,"],
    "-la zoom pannunga. Apram": ["to zoom. Then tap", "மூலம் பெரிதாக்கவும். பின்னர்", "වලින් විශාල කරන්න. පසුව"],
    "tap pannunga.": ["tap.", "தட்டவும்.", "ඔබන්න."],
    "Naalaikku / vera naal velai-ku vara mudiyaati,": ["If you cannot come to work tomorrow / another day, enter the", "நாளை / வேறு நாள் வேலைக்கு வர முடியாவிட்டால்,", "හෙට / වෙනත් දිනක වැඩට ඒමට නොහැකි නම්,"],
    "inga podunga. Raji paathu": ["here. Raji will", "இங்கே உள்ளிடவும். ராஜி பார்த்து", "මෙහි ඇතුළත් කරන්න. රාජි බලා"],
    "pannuvaaru — inga status theriyum. Approve aana leave-ku monthly salary-la irundhu oru naal salary (monthly salary ÷ 30) kazhiyum.": ["— the status shows here. Approved leave deducts one day's salary (monthly salary ÷ 30).", "செய்வார் — நிலை இங்கே தெரியும். ஒப்புதல் பெற்ற விடுப்புக்கு ஒரு நாள் சம்பளம் (மாதச் சம்பளம் ÷ 30) கழிக்கப்படும்.", "කරනු ඇත — තත්ත්වය මෙහි පෙනේ. අනුමත නිවාඩුවට එක් දිනක වැටුප (මාසික වැටුප ÷ 30) අඩු වේ."],
    "e.g. Udampu sari illa": ["e.g. Not feeling well", "எ.கா. உடம்பு சரியில்லை", "උදා. අසනීපයි"],
    "Leave request anuppunga": ["Send leave request", "விடுப்பு கோரிக்கையை அனுப்பவும்", "නිවාඩු ඉල්ලීම යවන්න"],
    "Leave load aagitu irukku…": ["Loading leave…", "விடுப்பு ஏற்றப்படுகிறது…", "නිවාඩු පූරණය වෙමින්…"],
    "Neenga shopping pannumbodhu: shop cart-la": ["When you shop: in the shop cart tap", "நீங்கள் வாங்கும்போது: கடைக் கூடையில்", "ඔබ මිලදී ගන්නා විට: සාප්පු කරත්තයේ"],
    "tap panni indha login email + password podunga, apram keezha irukkura code apply pannunga. Code vera yaarukkum solladhinga — login illama andha code work aagaadhu.": ["enter this login email + password, then apply the code below. Do not tell the code to anyone — it does not work without login.", "தட்டி இந்த உள்நுழைவு மின்னஞ்சல் + கடவுச்சொல்லை உள்ளிடவும், பின்னர் கீழே உள்ள கோடைப் பயன்படுத்தவும். கோடை யாரிடமும் சொல்லாதீர்கள் — உள்நுழைவு இல்லாமல் அது வேலை செய்யாது.", "ඔබා මෙම ඇතුළු වීමේ විද්‍යුත් තැපෑල + මුරපදය ඇතුළත් කරන්න, පසුව පහත කේතය යොදන්න. කේතය කිසිවෙකුට නොකියන්න — ඇතුළු වීමකින් තොරව එය ක්‍රියා නොකරයි."],
    "Discount load aagitu irukku…": ["Loading discount…", "தள்ளுபடி ஏற்றப்படுகிறது…", "වට්ටම පූරණය වෙමින්…"],
    "Mela tab tap panna andha section mattum theriyum. Ulla": ["Tap a tab above to see only that section. Inside, tap a", "மேலே உள்ள தாவலைத் தட்டினால் அந்தப் பகுதி மட்டும் தெரியும். உள்ளே", "ඉහත ටැබ් එකක් ඔබා එම කොටස පමණක් බලන්න. ඇතුළත"],
    "tap panna open / close aagum — neenda page scroll panna venaam.": ["to open / close it — no long scrolling.", "தட்டினால் திறக்கும் / மூடும் — நீண்ட பக்கத்தை உருட்ட வேண்டாம்.", "ඔබා එය විවෘත / වසන්න — දිගු පිටුවක් අනුචලනය කළ යුතු නැත."],
    "Ovvoru category-kum": ["Each category has its own", "ஒவ்வொரு பிரிவுக்கும்", "සෑම කාණ්ඩයකටම"],
    ": Men's Wear, Women's Wear, Groceries, Kids Wear, Electronics, Shoes. Folder open panni": [": Men's Wear, Women's Wear, Groceries, Kids Wear, Electronics, Shoes. Open a folder and tap", ": Men's Wear, Women's Wear, Groceries, Kids Wear, Electronics, Shoes. கோப்புறையைத் திறந்து", ": Men's Wear, Women's Wear, Groceries, Kids Wear, Electronics, Shoes. ෆෝල්ඩරයක් විවෘත කර"],
    "tap panna andha category automatic-a select aagum. Edit-la category maathina product pudhu folder-ku maaridum.": ["— that category is selected automatically. Changing category in Edit moves the product to the new folder.", "தட்டினால் அந்தப் பிரிவு தானாகத் தேர்ந்தெடுக்கப்படும். Edit-இல் பிரிவை மாற்றினால் பொருள் புதிய கோப்புறைக்கு மாறும்.", "ඔබන්න — එම කාණ්ඩය ස්වයංක්‍රීයව තෝරාගැනේ. Edit හි කාණ්ඩය වෙනස් කළ විට භාණ්ඩය නව ෆෝල්ඩරයට යයි."],
    "Photo crop pannunga ✂️": ["Crop photo ✂️", "புகைப்படத்தை வெட்டவும் ✂️", "ඡායාරූපය කපන්න ✂️"],
    "Photo-va": ["", "புகைப்படத்தை", "ඡායාරූපය"],
    "panni face-a box-kulla veinga.": ["your photo to put your face inside the box.", "செய்து முகத்தைப் பெட்டிக்குள் வைக்கவும்.", "කර මුහුණ කොටුව තුළ තබන්න."],
    "illa": ["or", "அல்லது", "හෝ"],
    "button-la zoom pannunga.": ["buttons to zoom.", "பொத்தான்களால் பெரிதாக்கவும்.", "බොත්තම්වලින් විශාල කරන්න."],
    "✓ Photo use pannunga": ["✓ Use photo", "✓ புகைப்படத்தைப் பயன்படுத்தவும்", "✓ ඡායාරූපය භාවිත කරන්න"],
    "WhatsApp order vandha, customer peru + number podunga, product select pannunga,": ["When a WhatsApp order comes, enter the customer name + number, select products, tap", "WhatsApp ஆர்டர் வந்தால், வாடிக்கையாளர் பெயர் + எண்ணை உள்ளிடவும், பொருட்களைத் தேர்ந்தெடுக்கவும்,", "WhatsApp ඇණවුමක් ආ විට, පාරිභෝගික නම + අංකය ඇතුළත් කරන්න, භාණ්ඩ තෝරන්න,"],
    "07x number podunga, naanga +94 sethu correct panniduvom.": ["Enter an 07x number; +94 is added automatically.", "07x எண்ணை உள்ளிடவும்; +94 தானாகச் சேர்க்கப்படும்.", "07x අංකයක් ඇතුළත් කරන්න; +94 ස්වයංක්‍රීයව එක් වේ."],
    "Free delivery-na 0 podunga.": ["Enter 0 for free delivery.", "இலவச டெலிவரிக்கு 0 உள்ளிடவும்.", "නොමිලේ බෙදාහැරීමට 0 ඇතුළත් කරන්න."],
    "Coupon discount irundha inga podunga.": ["Enter coupon discount here if any.", "கூப்பன் தள்ளுபடி இருந்தால் இங்கே உள்ளிடவும்.", "කූපන් වට්ටමක් ඇත්නම් මෙහි ඇතුළත් කරන්න."],
    "Customer launch code use panna, code inga podunga. Bill save panna andha code": ["If the customer uses a launch code, enter it here. Saving the bill marks that code", "வாடிக்கையாளர் தொடக்கக் கோடைப் பயன்படுத்தினால், இங்கே உள்ளிடவும். பில்லைச் சேமித்தால் அந்தக் கோடு", "පාරිභෝගිකයා ආරම්භක කේතයක් භාවිත කරන්නේ නම්, එය මෙහි ඇතුළත් කරන්න. බිල සුරැකීමෙන් එම කේතය"],
    "aagum — marupadiyum work aagaadhu (oru thadavai mattum). Normal cou": ["— it will not work again (one time only). Normal coupons", "ஆகும் — மீண்டும் வேலை செய்யாது (ஒரு முறை மட்டும்). சாதாரண கூப்பன்கள்", "වේ — එය නැවත ක්‍රියා නොකරයි (එක් වරක් පමණි). සාමාන්‍ය කූපන්"],
    "Bills load aagitu irukku…": ["Loading bills…", "பில்கள் ஏற்றப்படுகின்றன…", "බිල්පත් පූරණය වෙමින්…"],
    "Bill ready panna order inga varum. Order mudinja alavukku": ["Billed orders appear here. As work progresses, change the", "பில் தயாரித்த ஆர்டர்கள் இங்கே வரும். வேலை முன்னேறும்போது", "බිල් කළ ඇණවුම් මෙහි පෙනේ. වැඩ ඉදිරියට යන විට"],
    "maathunga: New → Packed → Sent → Delivered. Cancel aana": [": New → Packed → Sent → Delivered. If cancelled, set", "மாற்றவும்: New → Packed → Sent → Delivered. ரத்து செய்தால்", "වෙනස් කරන්න: New → Packed → Sent → Delivered. අවලංගු කළහොත්"],
    "Sales load aagitu irukku…": ["Loading sales…", "விற்பனை ஏற்றப்படுகிறது…", "විකුණුම් පූරණය වෙමින්…"],
    "Orders load aagitu irukku…": ["Loading orders…", "ஆர்டர்கள் ஏற்றப்படுகின்றன…", "ඇණවුම් පූරණය වෙමින්…"],
    "Customer website-la help form-la message anupina inga varum. Unga email veliya theriyaadhu.": ["Customer help-form messages from the website appear here. Your email is not shown outside.", "வலைத்தள உதவிப் படிவத்தில் வாடிக்கையாளர் செய்திகள் இங்கே வரும். உங்கள் மின்னஞ்சல் வெளியே தெரியாது.", "වෙබ් අඩවියේ උපකාර පෝරමයෙන් පාරිභෝගික පණිවිඩ මෙහි පෙනේ. ඔබේ විද්‍යුත් තැපෑල පිටතට නොපෙනේ."],
    "tap panna andha customer chat open aagum. Padicha": ["opens that customer's chat. After reading, tap", "தட்டினால் அந்த வாடிக்கையாளரின் அரட்டை திறக்கும். படித்த பிறகு", "ඔබන්න, එම පාරිභෝගිකයාගේ කතාබහ විවෘත වේ. කියවූ පසු"],
    "Messages load aagitu irukku…": ["Loading messages…", "செய்திகள் ஏற்றப்படுகின்றன…", "පණිවිඩ පූරණය වෙමින්…"],
    "New — pudhu order": ["New order", "புதிய ஆர்டர்", "නව ඇණවුම"],
    "Packed — pack panniyachu": ["Packed", "பேக் செய்யப்பட்டது", "ඇසුරුම් කර ඇත"],
    "Sent — anuppiyachu": ["Sent", "அனுப்பப்பட்டது", "යවා ඇත"],
    "Delivered — customer-ku poachu": ["Delivered", "டெலிவரி செய்யப்பட்டது", "බෙදාහැර ඇත"],
    "Cancelled — cancel panniyachu": ["Cancelled", "ரத்து செய்யப்பட்டது", "අවලංගු කර ඇත"],
    "Shop-la irukku": ["In shop", "கடையில் உள்ளது", "සාප්පුවේ ඇත"],
    "Shop-la theriyaadhu": ["Hidden from shop", "கடையில் தெரியாது", "සාප්පුවේ නොපෙනේ"],
    "permission illa": ["no permission", "அனுமதி இல்லை", "අවසර නැත"],
    "Unga peru": ["Your name", "உங்கள் பெயர்", "ඔබේ නම"],
    "ID card innum set aagala. Raji kitta sollunga.": ["ID card is not set up yet. Please tell Raji.", "அடையாள அட்டை இன்னும் அமைக்கப்படவில்லை. ராஜியிடம் சொல்லுங்கள்.", "හැඳුනුම් කාඩ්පත තවම සකසා නැත. රාජිට කියන්න."],
    "Unga employee details innum indha login-oda link aagala. Raji kitta sollunga — employee form-la unga login email podanum. Apram unga ID card inga varum.": ["Your employee details are not linked to this login yet. Please tell Raji — your login email must be entered in the employee form. Then your ID card will appear here.", "உங்கள் ஊழியர் விவரங்கள் இன்னும் இந்த உள்நுழைவுடன் இணைக்கப்படவில்லை. ராஜியிடம் சொல்லுங்கள் — ஊழியர் படிவத்தில் உங்கள் மின்னஞ்சலை உள்ளிட வேண்டும். பின்னர் உங்கள் அடையாள அட்டை இங்கே வரும்.", "ඔබේ සේවක විස්තර තවම මෙම ඇතුළු වීමට සම්බන්ධ කර නැත. රාජිට කියන්න — සේවක පෝරමයේ ඔබේ විද්‍යුත් තැපෑල ඇතුළත් කළ යුතුය. පසුව ඔබේ හැඳුනුම් කාඩ්පත මෙහි පෙනෙනු ඇත."],
    "Mudhal-la Raji unga login email-a employee form-la link pannanum.": ["First, Raji must link your login email in the employee form.", "முதலில் ராஜி ஊழியர் படிவத்தில் உங்கள் மின்னஞ்சலை இணைக்க வேண்டும்.", "පළමුව රාජි සේවක පෝරමයේ ඔබේ විද්‍යුත් තැපෑල සම්බන්ධ කළ යුතුය."],
    "Photo save aayiduchu 🪪 Pudhu ID card paarunga — Download PNG pannalam.": ["Photo saved 🪪 See your new ID card — you can Download PNG.", "புகைப்படம் சேமிக்கப்பட்டது 🪪 புதிய அடையாள அட்டையைப் பாருங்கள் — PNG பதிவிறக்கலாம்.", "ඡායාරූපය සුරැකිණි 🪪 නව හැඳුනුම් කාඩ්පත බලන්න — PNG බාගත කළ හැක."],
    "ID card PNG download aayiduchu 🪪 Phone-la save aagum, print pannalam.": ["ID card PNG downloaded 🪪 Saved on your phone; you can print it.", "அடையாள அட்டை PNG பதிவிறக்கப்பட்டது 🪪 தொலைபேசியில் சேமிக்கப்பட்டது; அச்சிடலாம்.", "හැඳුනුම් කාඩ්පත් PNG බාගත විය 🪪 දුරකථනයේ සුරැකිණි; මුද්‍රණය කළ හැක."],
    "Indha email-ku permission illa. Raji kitta sollunga — Employees tab-la unga login email add pannanum.": ["This email has no permission. Please tell Raji — your login email must be added in the Employees tab.", "இந்த மின்னஞ்சலுக்கு அனுமதி இல்லை. ராஜியிடம் சொல்லுங்கள் — Employees பகுதியில் உங்கள் மின்னஞ்சலைச் சேர்க்க வேண்டும்.", "මෙම විද්‍යුත් තැපෑලට අවසර නැත. රාජිට කියන්න — Employees කොටසේ ඔබේ විද්‍යුත් තැපෑල එක් කළ යුතුය."],
    "Indha link expired aayiduchu. Muse kitta pudhu email anupa sollunga.": ["This link has expired. Please ask for a new email.", "இந்த இணைப்பு காலாவதியானது. புதிய மின்னஞ்சல் கேட்கவும்.", "මෙම සබැඳිය කල් ඉකුත් වී ඇත. නව විද්‍යුත් තැපෑලක් ඉල්ලන්න."],
    "Indha link work aagala. Muse kitta pudhu email anupa sollunga.": ["This link does not work. Please ask for a new email.", "இந்த இணைப்பு வேலை செய்யவில்லை. புதிய மின்னஞ்சல் கேட்கவும்.", "මෙම සබැඳිය ක්‍රියා නොකරයි. නව විද්‍යුත් තැපෑලක් ඉල්ලන්න."],
    "Email anupiyachu! Gmail check pannunga — password set panna link varum. Spam folder-um paarunga.": ["Email sent! Check Gmail — the set-password link will arrive. Check Spam too.", "மின்னஞ்சல் அனுப்பப்பட்டது! Gmail-ஐப் பாருங்கள் — கடவுச்சொல் அமைக்கும் இணைப்பு வரும். Spam-ஐயும் பாருங்கள்.", "විද්‍යුත් තැපෑල යවන ලදී! Gmail බලන්න — මුරපද සැකසීමේ සබැඳිය එනු ඇත. Spam ද බලන්න."],
    "Mudhal-la unga admin email type pannunga, apram Forgot password tap pannunga.": ["First type your email, then tap Forgot password.", "முதலில் உங்கள் மின்னஞ்சலை உள்ளிடவும், பின்னர் Forgot password தட்டவும்.", "පළමුව ඔබේ විද්‍යුත් තැපෑල ලියන්න, පසුව Forgot password ඔබන්න."],
    "Rendu password-um onnu illa. Marubadiyum check panni podunga.": ["The two passwords do not match. Please check and enter again.", "இரண்டு கடவுச்சொற்களும் ஒன்றல்ல. சரிபார்த்து மீண்டும் உள்ளிடவும்.", "මුරපද දෙක නොගැලපේ. පරීක්ෂා කර නැවත ඇතුළත් කරන්න."],
    "Logout aayiduchu.": ["Logged out.", "வெளியேறிவிட்டீர்கள்.", "ඉවත් වී ඇත."],
    "inga paakalam.": ["is shown here.", "இங்கே பார்க்கலாம்.", "මෙහි පෙනේ."],
    "Email/password check pannunga.": ["Check your email/password.", "மின்னஞ்சல்/கடவுச்சொல்லைச் சரிபார்க்கவும்.", "විද්‍යුත් තැපෑල/මුරපදය පරීක්ෂා කරන්න."],
    "Konja neram kalichu marubadiyum try pannunga, illa Muse kitta sollunga.": ["Please try again after a little while.", "சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.", "ටික වේලාවකින් නැවත උත්සාහ කරන්න."],
    "refresh aayiduchu.": ["refreshed.", "புதுப்பிக்கப்பட்டது.", "නැවත පූරණය විය."],
    "Leave request poayiduchu 🏖️ Raji approve panna inga theriyum.": ["Leave request sent 🏖️ It will show here when Raji approves.", "விடுப்பு கோரிக்கை அனுப்பப்பட்டது 🏖️ ராஜி ஒப்புதல் அளித்ததும் இங்கே தெரியும்.", "නිවාඩු ඉල්ලීම යවන ලදී 🏖️ රාජි අනුමත කළ විට මෙහි පෙනෙනු ඇත."],
    "Work start aayiduchu ⏰ Mudiyumbodhu Work stop tap pannunga.": ["Work started ⏰ Tap Work stop when you finish.", "வேலை தொடங்கியது ⏰ முடிந்ததும் Work stop தட்டவும்.", "වැඩ ආරම්භ විය ⏰ අවසන් වූ විට Work stop ඔබන්න."],
    "Work stop aayiduchu ✅ Indhaiku total:": ["Work stopped ✅ Today's total:", "வேலை நிறுத்தப்பட்டது ✅ இன்றைய மொத்தம்:", "වැඩ නතර විය ✅ අද එකතුව:"],
    "Photo open panna mudiyala — vera photo try pannunga.": ["Photo could not be opened — please try another photo.", "புகைப்படத்தைத் திறக்க முடியவில்லை — வேறு புகைப்படத்தை முயற்சிக்கவும்.", "ඡායාරූපය විවෘත කළ නොහැක — වෙනත් ඡායාරූපයක් උත්සාහ කරන්න."],
    "Bill text copy aayiduchu! WhatsApp chat-la paste pannunga.": ["Bill text copied! Paste it in the WhatsApp chat.", "பில் உரை நகலெடுக்கப்பட்டது! WhatsApp அரட்டையில் ஒட்டவும்.", "බිල්පත් පෙළ පිටපත් විය! WhatsApp කතාබහේ අලවන්න."],
    "Copy panna mudiyala. WhatsApp button use pannunga.": ["Copy failed. Please use the WhatsApp button.", "நகலெடுக்க முடியவில்லை. WhatsApp பொத்தானைப் பயன்படுத்தவும்.", "පිටපත් කළ නොහැක. WhatsApp බොත්තම භාවිත කරන්න."],
    "Save aayiduchu!": ["Saved!", "சேமிக்கப்பட்டது!", "සුරැකිණි!"],
    "folder-la product irukku. Shop refresh panna theriyum.": ["folder has the product. Refresh the shop to see it.", "கோப்புறையில் பொருள் உள்ளது. பார்க்க கடையைப் புதுப்பிக்கவும்.", "ෆෝල්ඩරයේ භාණ්ඩය ඇත. බැලීමට සාප්පුව නැවත පූරණය කරන්න."],
    "Email link ok! Pudhu admin password set pannunga.": ["Email link ok! Set your new password.", "மின்னஞ்சல் இணைப்பு சரி! புதிய கடவுச்சொல்லை அமைக்கவும்.", "විද්‍යුත් තැපැල් සබැඳිය හරි! නව මුරපදය සකසන්න."],
    "mudiyala:": ["failed:", "முடியவில்லை:", "අසාර්ථකයි:"],
    "check pannunga.": ["please check.", "சரிபார்க்கவும்.", "පරීක්ෂා කරන්න."],
    "delete pannalama? Deleted list-ku pogum, shop-la theriyaadhu.": ["delete it? It goes to the Deleted list and will not show in the shop.", "நீக்கலாமா? Deleted பட்டியலுக்குச் செல்லும், கடையில் தெரியாது.", "මකන්නද? Deleted ලැයිස්තුවට යයි, සාප්පුවේ නොපෙනේ."],
    "Product delete panniyachu. Deleted list-la irukku — Raji restore panna mudiyum.": ["Product deleted. It is in the Deleted list — Raji can restore it.", "பொருள் நீக்கப்பட்டது. Deleted பட்டியலில் உள்ளது — ராஜி மீட்டெடுக்கலாம்.", "භාණ්ඩය මකා ඇත. Deleted ලැයිස්තුවේ ඇත — රාජිට නැවත ගත හැක."],
    "Location niruthiyachu. Marubadiyum venumna Start pannunga.": ["Location stopped. Tap Start if you need it again.", "இடம் நிறுத்தப்பட்டது. மீண்டும் தேவைப்பட்டால் Start தட்டவும்.", "ස්ථානය නතර විය. නැවත අවශ්‍ය නම් Start ඔබන්න."],
    "My sales 📊": ["My sales 📊", "எனது விற்பனை 📊", "මගේ විකුණුම් 📊"],
    "Unga product vithadhu mattum inga theriyum. Cancel aana order serkaadhu.": ["Only sales of your products are shown here. Cancelled orders are not included.", "உங்கள் பொருட்களின் விற்பனை மட்டுமே இங்கே தெரியும். ரத்து செய்யப்பட்ட ஆர்டர்கள் சேர்க்கப்படாது.", "ඔබේ භාණ්ඩ විකුණුම් පමණක් මෙහි පෙනේ. අවලංගු කළ ඇණවුම් ඇතුළත් නොවේ."],
    "Refresh sales": ["Refresh sales", "விற்பனையைப் புதுப்பிக்கவும்", "විකුණුම් නැවත පූරණය කරන්න"],
    "Sales load aagitu irukku…": ["Loading sales…", "விற்பனை ஏற்றப்படுகிறது…", "විකුණුම් පූරණය වෙමින්…"],
    "Sales summary": ["Sales summary", "விற்பனைச் சுருக்கம்", "විකුණුම් සාරාංශය"],
    "Recent sales": ["Recent sales", "சமீபத்திய விற்பனை", "මෑත විකුණුම්"],
    "Innakku": ["Today", "இன்று", "අද"],
    "Indha vaaram": ["This week", "இந்த வாரம்", "මෙම සතිය"],
    "Ellaame": ["All time", "எல்லாம்", "සියල්ල"],
    "order": ["order", "ஆர்டர்", "ඇණවුම"],
    "piece": ["piece", "துண்டு", "කෑල්ල"],
    "Innum sales illa. Product vithaa inga theriyum.": ["No sales yet. Sold products will appear here.", "இன்னும் விற்பனை இல்லை. விற்ற பொருட்கள் இங்கே தெரியும்.", "තවම විකුණුම් නැත. විකුණු භාණ්ඩ මෙහි පෙනෙනු ඇත."],
    "Sales innum set aagala. Raji kitta sollunga.": ["Sales are not set up yet. Please tell Raji.", "விற்பனை இன்னும் அமைக்கப்படவில்லை. ராஜியிடம் சொல்லுங்கள்.", "විකුණුම් තවම සකසා නැත. රාජිට කියන්න."],
    "Login ok! Unga product + unga sales mattum inga paakalam.": ["Login ok! Only your products and your sales are shown here.", "உள்நுழைவு சரி! உங்கள் பொருட்களும் உங்கள் விற்பனையும் மட்டுமே இங்கே தெரியும்.", "ඇතුළු වීම හරි! ඔබේ භාණ්ඩ සහ ඔබේ විකුණුම් පමණක් මෙහි පෙනේ."],
    "Password set aayiduchu! Login ok — unga product + unga sales mattum inga paakalam.": ["Password set! Login ok — only your products and your sales are shown here.", "கடவுச்சொல் அமைக்கப்பட்டது! உள்நுழைவு சரி — உங்கள் பொருட்களும் உங்கள் விற்பனையும் மட்டுமே இங்கே தெரியும்.", "මුරපදය සැකසුවා! ඇතුළු වීම හරි — ඔබේ භාණ්ඩ සහ ඔබේ විකුණුම් පමණක් මෙහි පෙනේ."],
    "Indha folder-la innum product illa. Mela": ["No product in this folder yet. Tap", "இந்தக் கோப்புறையில் இன்னும் பொருள் இல்லை. மேலே", "මෙම ෆෝල්ඩරයේ තවම භාණ්ඩ නැත. ඉහත"],
    "tap panni add pannunga — category automatic-a": ["to add — the category is automatically", "தட்டி சேர்க்கவும் — வகை தானாக", "ඔබා එක් කරන්න — වර්ගය ස්වයංක්‍රීයව"],
    "select aagum.": ["selected.", "தேர்ந்தெடுக்கப்படும்.", "තෝරාගනු ලැබේ."],
    "Shop-la irukku": ["In shop", "கடையில் உள்ளது", "සාප්පුවේ ඇත"],
    "mattum": ["only", "மட்டும்", "පමණි"],
    "Product hide panniyachu. Shop-la theriyaadhu.": ["Product hidden. It will not show in the shop.", "பொருள் மறைக்கப்பட்டது. கடையில் தெரியாது.", "භාණ්ඩය සඟවා ඇත. සාප්පුවේ නොපෙනේ."],
    "Product shop-la kaattiyachu.": ["Product is now shown in the shop.", "பொருள் இப்போது கடையில் தெரியும்.", "භාණ්ඩය දැන් සාප්පුවේ පෙනේ."],
    "Shop QR 📷": ["Shop QR 📷", "கடை QR 📷", "සාප්පු QR 📷"],
    "Shop QR permission illa. Raji kitta sollunga.": ["You do not have Shop QR permission. Please tell Raji.", "உங்களுக்கு கடை QR அனுமதி இல்லை. ராஜியிடம் சொல்லுங்கள்.", "ඔබට සාප්පු QR අවසර නැත. රාජිට කියන්න."],
    "Chinna shop-la JAARA QR poster otta: shop details + bank details podunga,": ["To stick a JAARA QR poster in a small shop: enter the shop details + bank details,", "சிறிய கடையில் JAARA QR போஸ்டர் ஒட்ட: கடை விவரங்கள் + வங்கி விவரங்களை உள்ளிடவும்,", "කුඩා සාප්පුවක JAARA QR පෝස්ටරය ඇලවීමට: සාප්පු විස්තර + බැංකු විස්තර ඇතුළත් කරන්න,"],
    "tap pannunga — thani QR poster ready aagum, download panni print panni ottunga. Customer scan panni order panna andha shop-ku commission varum.": ["— a unique QR poster will be ready; download, print and stick it. When a customer scans and orders, that shop earns commission.", "தட்டவும் — தனி QR போஸ்டர் தயாராகும்; பதிவிறக்கி, அச்சிட்டு ஒட்டவும். வாடிக்கையாளர் scan செய்து ஆர்டர் செய்தால் அந்தக் கடைக்கு கமிஷன் வரும்.", "ඔබන්න — වෙනම QR පෝස්ටරයක් සූදානම් වේ; බාගත කර, මුද්‍රණය කර අලවන්න. පාරිභෝගිකයා scan කර ඇණවුම් කළ විට එම සාප්පුවට කොමිස් ලැබේ."],
    "Commission % Raji admin-la mattum theriyum.": ["The commission % is shown only in Raji's admin.", "கமிஷன் % ராஜியின் admin-ல் மட்டுமே தெரியும்.", "කොමිස් % පෙනෙන්නේ රාජිගේ admin තුළ පමණි."],
    "Shop login = phone number + password, email thevai illa.": ["Shop login = phone number + password, no email needed.", "கடை login = தொலைபேசி எண் + கடவுச்சொல், மின்னஞ்சல் தேவையில்லை.", "සාප්පු login = දුරකථන අංකය + මුරපදය, විද්‍යුත් තැපෑල අවශ්‍ය නැත."],
    "Shop add / edit pannunga": ["Add / edit shop", "கடையைச் சேர் / மாற்று", "සාප්පුව එක් කරන්න / වෙනස් කරන්න"],
    "Shop name *": ["Shop name *", "கடை பெயர் *", "සාප්පු නම *"],
    "Shop phone number *": ["Shop phone number *", "கடை தொலைபேசி எண் *", "සාප්පු දුරකථන අංකය *"],
    "Bank name": ["Bank name", "வங்கி பெயர்", "බැංකු නම"],
    "Branch": ["Branch", "கிளை", "ශාඛාව"],
    "Account name": ["Account name", "கணக்கு பெயர்", "ගිණුම් නම"],
    "Account number": ["Account number", "கணக்கு எண்", "ගිණුම් අංකය"],
    "Shop login password": ["Shop login password", "கடை login கடவுச்சொல்", "සාප්පු login මුරපදය"],
    "Shop owner kitta solli podunga": ["Ask the shop owner and enter it", "கடை உரிமையாளரிடம் கேட்டு உள்ளிடவும்", "සාප්පු හිමියාගෙන් අසා ඇතුළත් කරන්න"],
    "Shop owner indha password + avanga phone number vechu login pannuvanga. Edit-la empty vitta pazhaya password apdiye irukkum.": ["The shop owner logs in with this password + their phone number. Leave empty when editing to keep the old password.", "கடை உரிமையாளர் இந்தக் கடவுச்சொல் + தொலைபேசி எண்ணால் login செய்வார். Edit-ல் காலியாக விட்டால் பழைய கடவுச்சொல் அப்படியே இருக்கும்.", "සාප්පු හිමියා මෙම මුරපදය + දුරකථන අංකයෙන් login වේ. වෙනස් කිරීමේදී හිස්ව තැබුවොත් පැරණි මුරපදය එලෙසම පවතී."],
    "Ippo active shop": ["Active shop now", "இப்போது active கடை", "දැන් active සාප්පුව"],
    "Save shop + QR ready pannunga": ["Save shop + make QR ready", "கடையைச் சேமித்து QR தயார் செய்யவும்", "සාප්පුව සුරකා QR සූදානම් කරන්න"],
    "QR poster download pannunga": ["Download QR poster", "QR போஸ்டரைப் பதிவிறக்கவும்", "QR පෝස්ටරය බාගත කරන්න"],
    "Shop list": ["Shop list", "கடை பட்டியல்", "සාප්පු ලැයිස්තුව"],
    "Refresh shops": ["Refresh shops", "கடைகளைப் புதுப்பிக்கவும்", "සාප්පු නැවත පූරණය කරන්න"],
    "Shop list load aagitu irukku…": ["Loading shop list…", "கடை பட்டியல் ஏற்றப்படுகிறது…", "සාප්පු ලැයිස්තුව පූරණය වෙමින්…"],
    "My commission 💰": ["My commission 💰", "எனது கமிஷன் 💰", "මගේ කොමිස් 💰"],
    "Commission load aagitu irukku…": ["Loading commission…", "கமிஷன் ஏற்றப்படுகிறது…", "කොමිස් පූරණය වෙමින්…"],
    "Email / Phone number": ["Email / Phone number", "மின்னஞ்சல் / தொலைபேசி எண்", "විද්‍යුත් තැපෑල / දුරකථන අංකය"],
    "Email illa phone number (07x)": ["Email or phone number (07x)", "மின்னஞ்சல் அல்லது தொலைபேசி எண் (07x)", "විද්‍යුත් තැපෑල හෝ දුරකථන අංකය (07x)"],
    "Raji full admin. Employee / seller / shop phone number + password vechum login pannalam; email login-um apdiye work aagum. Employee-ku kodutha permission mattum theriyum.": ["Log in with your phone number + password, or your email + password. Employees see only the sections Raji has allowed.", "உங்கள் தொலைபேசி எண் + கடவுச்சொல் அல்லது மின்னஞ்சல் + கடவுச்சொல்லுடன் உள்நுழையவும். ஊழியர்கள் ராஜி அனுமதித்த பகுதிகளை மட்டுமே பார்க்கலாம்.", "ඔබගේ දුරකථන අංකය + මුරපදය හෝ විද්‍යුත් තැපෑල + මුරපදය සමඟ පිවිසෙන්න. සේවකයින්ට රාජි අවසර දුන් කොටස් පමණක් පෙනේ."],
    "Login ok! Unga shop commission mattum inga paakalam.": ["Login ok! Only your shop commission is shown here.", "உள்நுழைவு சரி! உங்கள் கடை கமிஷன் மட்டுமே இங்கே தெரியும்.", "ඇතුළු වීම හරි! ඔබේ සාප්පු කොමිස් පමණක් මෙහි පෙනේ."],
    "Shop QR code (optional)": ["Shop QR code (optional)", "கடை QR கோடு (விருப்பம்)", "සාප්පු QR කේතය (විකල්ප)"],
    "Customer shop QR scan panni order panna, WhatsApp order-la": ["If the customer scanned a shop QR and ordered, the WhatsApp order shows", "வாடிக்கையாளர் கடை QR scan செய்து ஆர்டர் செய்தால், WhatsApp ஆர்டரில்", "පාරිභෝගිකයා සාප්පු QR scan කර ඇණවුම් කළේ නම්, WhatsApp ඇණවුමේ"],
    "varum — adha inga podunga. Shop commission automatic-a calculate aagum.": ["— enter it here. The shop commission is calculated automatically.", "வரும் — அதை இங்கே உள்ளிடவும். கடை கமிஷன் தானாகக் கணக்கிடப்படும்.", "එයි — එය මෙහි ඇතුළත් කරන්න. සාප්පු කොමිස් ස්වයංක්‍රීයව ගණනය වේ."]
  };
  const EMP_KEYS = Object.keys(EMP_TEXT).sort((a, b) => b.length - a.length);
  const empT = (text) => {
    let out = String(text == null ? "" : text);
    if (userRole === "admin") return out;
    const idx = empLang === "ta" ? 1 : empLang === "si" ? 2 : 0;
    EMP_KEYS.forEach((k) => { if (out.includes(k)) out = out.split(k).join(EMP_TEXT[k][idx]); });
    return out;
  };
  const empOriginals = new WeakMap();
  let empTranslating = false;
  function applyEmployeeLanguage() {
    const bar = $("#employee-lang-bar");
    if (bar) {
      bar.hidden = userRole === "admin";
      bar.querySelectorAll("[data-employee-lang]").forEach((b) => {
        const on = b.dataset.employeeLang === empLang;
        b.classList.toggle("primary", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }
    const sel = $("#id-card-lang"); if (sel) sel.value = empLang;
    if (empTranslating || typeof document === "undefined") return;
    empTranslating = true;
    try {
      const roots = [document.querySelector("header"), $("#login-card"),
        $("#set-password-card"), $("#admin-area"), $("#photo-crop-modal")].filter(Boolean);
      roots.forEach((root) => {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const nodes = []; let n;
        while ((n = walker.nextNode())) nodes.push(n);
        nodes.forEach((node) => {
          if (!empOriginals.has(node)) empOriginals.set(node, node.nodeValue);
          const orig = empOriginals.get(node);
          const next = userRole === "admin" ? orig : empT(orig);
          if (node.nodeValue !== next) node.nodeValue = next;
        });
        root.querySelectorAll("[placeholder]").forEach((el) => {
          if (!el.dataset.empPlaceholder) el.dataset.empPlaceholder = el.placeholder;
          el.placeholder = userRole === "admin" ? el.dataset.empPlaceholder
            : empT(el.dataset.empPlaceholder);
        });
      });
    } finally { empTranslating = false; }
  }
  function setEmployeeLanguage(lang) {
    empLang = cleanEmpLang(lang);
    try { localStorage.setItem(EMP_LANG_KEY, empLang); } catch (e) {}
    applyEmployeeLanguage();
    if (userRole === "employee") { renderMyIdCard(); }
    if (userRole === "admin") { renderAdminIdCard(); }
  }
  if (typeof window !== "undefined")
    window.JAARA_EMPLOYEE_LANG = { cleanEmpLang, empT, EMP_TEXT, EMP_LANG_KEY,
      getLang: () => empLang };

  function showMsg(text, ok) {
    const el = $("#msg");
    el.textContent = empT(text);
    el.className = "msg " + (ok ? "ok" : "bad");
    el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  const clearMsg = () => { $("#msg").className = "msg"; $("#msg").textContent = ""; };

  // ---------- admin folders (collapsible long sections) ----------
  // Raji: admin page romba neelam, folder maadhiri venum; future
  // update-um folder-la dhaan varanum. Pattern: add the new long
  // section's heading/anchor to ADMIN_FOLDER_GROUPS below (or wrap
  // it in <details class="admin-folder"> in admin.html) — never
  // leave a long section flat. Wrapping only MOVES existing nodes,
  // so every id, form and listener is preserved. First folder in
  // each tab starts open; opening one closes its tab-mates.
  const ADMIN_FOLDER_GROUPS = [
    // Products card: category folders are rendered by renderList()
    // (Men's / Women's / Groceries / Kids / Electronics / Shoes),
    // so no outer "Product list" folder here.
    { card: "#reviews-card", folders: [
      { title: "Review list", start: "#refresh-reviews-btn", up: 1 } ] },
    { card: "#coupons-card", folders: [
      { title: "Coupon create pannunga", start: "#coupon-form" },
      { title: "Coupon list", start: "#refresh-coupons-btn", up: 1 } ] },
    { card: "#bills-card", folders: [
      { title: "Pudhu bill ready pannunga", start: "#bill-form" },
      { title: "Bill preview + pazhaya bills", start: "#bill-preview" } ] },
    { card: "#orders-card", folders: [
      { title: "Sales report 📊", start: "#sales-report",
        end: 'label[for="order-filter"]' },
      { title: "Order list", start: 'label[for="order-filter"]' } ] },
    { card: "#help-card", folders: [
      { title: "Help message list", start: "#refresh-help-btn", up: 1 } ] },
    { card: "#employees-card", folders: [
      // Raji: Add employee form-um employee list-um serndhu
      // theriyudhu, pirichu folder venum. Salary total folder-ku
      // veliya, eppovum theriyum. List dhaan first open; Edit
      // tap panna Add folder open aagum (editEmployee), save
      // panna list folder marubadi open aagum (saveEmployee).
      { title: "Add employee ➕", start: "#employee-form", open: false },
      { title: "Employee list 👥", start: "#refresh-employees-btn",
        up: 1, endHeading: "Employee ID card", open: true },
      { heading: "Employee ID card" },
      { heading: "Leave requests" },
      { heading: "Work time report" },
      { heading: "Employee GPS" },
      { heading: "Employee login" } ] },
    { card: "#seller-sales-card", folders: [
      { title: "Sales summary", start: "#seller-sales-body" } ] },
    { card: "#sellers-card", folders: [
      { title: "Seller add / edit pannunga", start: "#seller-form" },
      { title: "Seller list", start: "#refresh-sellers-btn", up: 1 } ] },
    { card: "#tools-card", folders: [
      { heading: "Visitor count" },
      { heading: "Customer list" },
      { heading: "Profit calculator" },
      { heading: "Expenses" },
      { heading: "Offer poster maker" },
      { heading: "Stock report" } ] },
    { card: "#settings-card", folders: [
      { title: "Delivery + order settings ⚙️",
        start: 'label[for="s-delivery-fee"]',
        end: 'label[for="s-festival-dates"]' },
      { title: "Festival dates 🎉", start: 'label[for="s-festival-dates"]',
        endHeading: "Design" },
      { heading: "Design", end: "#coming-soon-section" },
      { title: "Coming Soon mode 🎉", start: "#coming-soon-section",
        end: "#settings-save-btn" },
      { heading: "Coming Soon signup list" } ] },
    { card: "#form-card", folders: [
      { title: "Product details", start: 'label[for="f-name"]',
        endHeading: "Extra photos" },
      { heading: "Extra photos", endHeading: "Colours" },
      { heading: "Colours", end: 'label[for="f-keywords"]' },
      { title: "Search words + badge", start: 'label[for="f-keywords"]',
        end: "#save-btn" } ] }
  ];
  function folderHeading(root, text) {
    if (!root) return null;
    return [...root.querySelectorAll("h2, h3")].find((h) =>
      !h.closest(".admin-folder") &&
      h.textContent.trim().startsWith(text)) || null;
  }
  function wrapAdminFolder(start, end, title, open) {
    if (!start || !start.parentNode || start.closest(".admin-folder"))
      return null;
    const details = document.createElement("details");
    details.className = "admin-folder";
    if (open) details.open = true;
    const summary = document.createElement("summary");
    const label = document.createElement("span");
    label.textContent = "📁 " + title;
    summary.appendChild(label);
    // Keep count pills (and their ids) visible on the folder bar.
    if (/^H[23]$/.test(start.tagName))
      start.querySelectorAll(".pill").forEach((p) => summary.appendChild(p));
    const body = document.createElement("div");
    body.className = "admin-folder-body";
    details.appendChild(summary);
    details.appendChild(body);
    start.parentNode.insertBefore(details, start);
    let node = start;
    while (node && node !== end) {
      const next = node.nextSibling;
      if (!(node === start && /^H[23]$/.test(node.tagName)))
        body.appendChild(node);
      else node.remove();
      node = next;
    }
    details.addEventListener("toggle", () => {
      if (!details.open) return;
      const card = details.closest("[data-tab-panel]") || details.parentNode;
      if (card) card.querySelectorAll(":scope .admin-folder[open]")
        .forEach((other) => { if (other !== details) other.open = false; });
    });
    return details;
  }
  function setupAdminFolders() {
    ADMIN_FOLDER_GROUPS.forEach((group) => {
      const card = $(group.card);
      if (!card) return;
      const specs = group.folders.map((f) => {
        let start = f.heading ? folderHeading(card, f.heading)
          : card.querySelector(f.start);
        if (start && f.up) start = start.parentNode;
        const end = f.endHeading ? folderHeading(card, f.endHeading)
          : (f.end ? card.querySelector(f.end) : null);
        return { start, end, open: f.open, title: f.title ||
          (start ? start.textContent.trim().replace(/\s+/g, " ") : "") };
      }).filter((s) => s.start);
      // Default end = next folder's start (same parent only).
      specs.forEach((s, i) => {
        if (!s.end && specs[i + 1] &&
            specs[i + 1].start.parentNode === s.start.parentNode)
          s.end = specs[i + 1].start;
      });
      // Wrap last-first so earlier ranges stay untouched. A wrapped
      // heading is replaced by its folder bar, so the previous
      // folder must stop at that bar, not the removed heading.
      let next = null;
      specs.slice().reverse().forEach((s) => {
        if (next && next.details &&
            (s.end === next.spec.start ||
             (!s.end && next.spec.start.parentNode === s.start.parentNode)))
          s.end = next.details;
        const details = wrapAdminFolder(s.start, s.end, s.title,
          s.open !== undefined ? s.open : s === specs[0]);
        next = { spec: s, details };
      });
    });
  }
  // Edit/preview actions open the folder they jump to.
  function openAdminFolderFor(el) {
    const folder = el && el.closest ? el.closest(".admin-folder") : null;
    if (folder) folder.open = true;
    return folder;
  }
  window.JAARA_ADMIN_FOLDERS = { ADMIN_FOLDER_GROUPS, openAdminFolderFor };

  // Employee login cards are folders too (Raji: employee-kum
  // thani thani folder type venum; future update-um apdiye
  // varanum). FUTURE RULE: every new employee "My ..." card
  // MUST be added to EMPLOYEE_FOLDER_CARDS below — the test
  // suite fails if a my-*-card in admin.html is not listed,
  // so a new employee section can never ship flat/long.
  // Wrapping only moves nodes inside the card, so ids, forms,
  // listeners and EN/TA/SI translation are preserved; the
  // card's hidden flag still controls visibility (work/GPS
  // only for employees who have them).
  const EMPLOYEE_FOLDER_CARDS = ["#my-work-card", "#my-gps-card",
    "#my-salary-card", "#my-id-card", "#my-leave-card",
    "#my-discount-card"];
  function setupEmployeeFolders() {
    EMPLOYEE_FOLDER_CARDS.forEach((sel) => {
      const card = $(sel);
      if (!card || card.querySelector(":scope > .employee-folder")) return;
      const heading = card.querySelector(":scope > h2");
      const details = document.createElement("details");
      details.className = "admin-folder employee-folder";
      const summary = document.createElement("summary");
      const label = document.createElement("span");
      label.textContent = "📁 " + (heading
        ? heading.textContent.trim().replace(/\s+/g, " ") : sel);
      summary.appendChild(label);
      const body = document.createElement("div");
      body.className = "admin-folder-body";
      details.appendChild(summary);
      details.appendChild(body);
      [...card.childNodes].forEach((node) => {
        if (node !== heading) body.appendChild(node);
      });
      if (heading) heading.remove();
      card.appendChild(details);
      card.classList.add("employee-folder-card");
      details.addEventListener("toggle", () => {
        if (!details.open) return;
        document.querySelectorAll(".employee-folder[open]")
          .forEach((other) => { if (other !== details) other.open = false; });
      });
    });
  }
  // First visible employee folder starts open (e.g. salary for
  // permanent staff whose work/GPS cards stay hidden).
  function updateEmployeeFolders() {
    const visible = EMPLOYEE_FOLDER_CARDS.map((sel) => $(sel))
      .filter((card) => card && !card.hidden)
      .map((card) => card.querySelector(":scope > .employee-folder"))
      .filter(Boolean);
    if (visible.length && !visible.some((f) => f.open))
      visible[0].open = true;
  }
  window.JAARA_EMPLOYEE_FOLDERS = { EMPLOYEE_FOLDER_CARDS,
    setupEmployeeFolders, updateEmployeeFolders };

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
      throw new Error("Permission illa. Unga email-ku admin / employee permission irukka-nu check pannunga.");
    }
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
    if (!res.ok) throw new Error((data && (data.message || data.hint)) || ("Error " + res.status));
    return data;
  }
  // Deleted list: trashed rows come back only for Raji (RLS
  // hides them from employees + shop). Split them out so every
  // live list (categories, bills, tools, stock) stays clean.
  const isDeletedRow = (row) => !!(row && row.deleted_at);
  const splitDeleted = (rows, role) => ({
    live: (rows || []).filter((r) => !isDeletedRow(r)),
    deleted: role === "admin"
      ? (rows || []).filter(isDeletedRow)
          .sort((a, b) => String(b.deleted_at).localeCompare(String(a.deleted_at)))
      : []
  });
  async function fetchProducts() {
    const rows = await api("/rest/v1/products?select=*&order=sort_order.asc,created_at.asc");
    const split = splitDeleted(rows, userRole);
    deletedProducts = split.deleted;
    return split.live;
  }
  if (typeof window !== "undefined")
    window.JAARA_DELETED = { isDeletedRow, splitDeleted };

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

  // ---------- photo azhagu (enhance, on-device only) ----------
  // Honest scope: brightness/contrast/colour + centre square crop +
  // cream frame padding + JPEG compress, all in the browser canvas.
  // No AI, no API key, no cost, and NO background removal — the
  // background stays, only the light improves.
  const ENHANCE_CREAM = "#fff8ee";
  const clampNum = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  function squareCropRect(w, h) {
    const size = Math.max(1, Math.min(w, h));
    return { x: Math.round((w - size) / 2), y: Math.round((h - size) / 2), size };
  }
  function enhanceOutputSize(w, h, max) {
    return clampNum(Math.round(Math.max(w, h)), 1, max || 1200);
  }
  // mean/low/high luminance 0-255 -> bounded adjustments, so a dark
  // photo brightens, a bright photo is left mostly alone, and a flat
  // photo gets more contrast. Never extreme.
  function photoEnhanceAdjustments(mean, low, high) {
    const m = clampNum(Number(mean) || 140, 1, 255);
    const spread = clampNum((Number(high) || 255) - (Number(low) || 0), 0, 255);
    return {
      brightness: clampNum(140 / m, 0.88, 1.35),
      contrast: spread < 110 ? 1.18 : spread < 175 ? 1.1 : 1.04,
      saturation: 1.12
    };
  }
  function applyEnhanceToPixels(data, adj) {
    for (let i = 0; i + 2 < data.length; i += 4) {
      let r = data[i] * adj.brightness, g = data[i + 1] * adj.brightness, b = data[i + 2] * adj.brightness;
      r = (r - 128) * adj.contrast + 128;
      g = (g - 128) * adj.contrast + 128;
      b = (b - 128) * adj.contrast + 128;
      const grey = 0.299 * r + 0.587 * g + 0.114 * b;
      data[i] = clampNum(grey + (r - grey) * adj.saturation, 0, 255);
      data[i + 1] = clampNum(grey + (g - grey) * adj.saturation, 0, 255);
      data[i + 2] = clampNum(grey + (b - grey) * adj.saturation, 0, 255);
    }
    return data;
  }
  function luminanceStats(data) {
    let sum = 0, n = 0; const hist = new Array(256).fill(0);
    for (let i = 0; i + 2 < data.length; i += 16) { // sample every 4th pixel
      const lum = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
      hist[clampNum(lum, 0, 255)]++; sum += lum; n++;
    }
    if (!n) return { mean: 140, low: 0, high: 255 };
    const at = (frac) => { let c = 0; for (let v = 0; v < 256; v++) { c += hist[v]; if (c >= n * frac) return v; } return 255; };
    return { mean: sum / n, low: at(0.02), high: at(0.98) };
  }
  async function enhancePhotoFile(file) {
    const bitmap = await createImageBitmap(file);
    const crop = squareCropRect(bitmap.width, bitmap.height);
    const out = enhanceOutputSize(bitmap.width, bitmap.height, 1200);
    const pad = Math.round(out * 0.04);
    const inner = out - pad * 2;
    const canvas = document.createElement("canvas");
    canvas.width = out; canvas.height = out;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = ENHANCE_CREAM;
    ctx.fillRect(0, 0, out, out);
    ctx.drawImage(bitmap, crop.x, crop.y, crop.size, crop.size, pad, pad, inner, inner);
    const img = ctx.getImageData(pad, pad, inner, inner);
    const stats = luminanceStats(img.data);
    applyEnhanceToPixels(img.data, photoEnhanceAdjustments(stats.mean, stats.low, stats.high));
    ctx.putImageData(img, pad, pad);
    const blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    if (!blob) throw new Error("Photo azhagu panna mudiyala — original photo use pannunga.");
    return blob;
  }
  if (typeof window !== "undefined") {
    window.JAARA_PHOTO_ENHANCE = { squareCropRect, enhanceOutputSize, photoEnhanceAdjustments, applyEnhanceToPixels, luminanceStats, ENHANCE_CREAM };
  }
  // Wire a "Photo azhagu" button + before/after choice under a file
  // input. The chosen version (enhanced blob or original file) is what
  // chosenPhotoFile() hands to uploadPhoto() on save.
  function attachPhotoEnhance(input, previewImg, mount) {
    if (!input || !mount || input.dataset.enhanceWired) return;
    input.dataset.enhanceWired = "1";
    const wrap = document.createElement("div");
    wrap.innerHTML =
      '<button type="button" class="small enhance-btn" disabled>✨ Photo azhagu</button>' +
      '<div class="enhance-box" hidden>' +
      '<div class="enhance-compare">' +
      '<figure><img class="enh-before" alt=""><figcaption>Original</figcaption></figure>' +
      '<figure><img class="enh-after" alt=""><figcaption>Azhagu (light + frame)</figcaption></figure>' +
      "</div>" +
      '<div class="enhance-choice">' +
      '<button type="button" class="small enh-use-enhanced">Azhagu photo use pannunga</button>' +
      '<button type="button" class="small enh-use-original">Original use pannunga</button>' +
      "</div>" +
      '<p class="hint">Background maaradhu — light, colour, square cream frame mattum. Pudikalana Original choose pannunga.</p>' +
      "</div>";
    mount.appendChild(wrap);
    const btn = wrap.querySelector(".enhance-btn");
    const box = wrap.querySelector(".enhance-box");
    const useEnhancedBtn = wrap.querySelector(".enh-use-enhanced");
    const useOriginalBtn = wrap.querySelector(".enh-use-original");
    const markChoice = () => {
      useEnhancedBtn.classList.toggle("chosen", !!input._useEnhanced);
      useOriginalBtn.classList.toggle("chosen", !input._useEnhanced);
    };
    input.addEventListener("change", () => {
      input._enhancedBlob = null;
      input._useEnhanced = false;
      box.hidden = true;
      btn.disabled = !input.files[0];
      btn.textContent = "✨ Photo azhagu";
      const f = input.files[0];
      if (f && previewImg && window.URL && URL.createObjectURL) previewImg.src = URL.createObjectURL(f);
    });
    btn.addEventListener("click", async () => {
      const f = input.files[0];
      if (!f) return;
      btn.disabled = true;
      btn.textContent = "Azhagu pannuren…";
      try {
        input._enhancedBlob = await enhancePhotoFile(f);
        input._useEnhanced = true;
        if (window.URL && URL.createObjectURL) {
          wrap.querySelector(".enh-before").src = URL.createObjectURL(f);
          const afterUrl = URL.createObjectURL(input._enhancedBlob);
          wrap.querySelector(".enh-after").src = afterUrl;
          if (previewImg) previewImg.src = afterUrl;
        }
        box.hidden = false;
        markChoice();
        btn.textContent = "✨ Photo azhagu ✓";
      } catch (e) {
        input._enhancedBlob = null;
        input._useEnhanced = false;
        btn.textContent = "✨ Photo azhagu";
        showMsg(e.message || "Photo azhagu panna mudiyala — original photo use pannunga.", false);
      } finally { btn.disabled = false; }
    });
    useEnhancedBtn.addEventListener("click", () => {
      if (!input._enhancedBlob) return;
      input._useEnhanced = true; markChoice();
      if (previewImg && window.URL && URL.createObjectURL) previewImg.src = URL.createObjectURL(input._enhancedBlob);
    });
    useOriginalBtn.addEventListener("click", () => {
      input._useEnhanced = false; markChoice();
      const f = input.files[0];
      if (f && previewImg && window.URL && URL.createObjectURL) previewImg.src = URL.createObjectURL(f);
    });
    input._resetEnhance = () => {
      input._enhancedBlob = null; input._useEnhanced = false;
      box.hidden = true; btn.disabled = true; btn.textContent = "✨ Photo azhagu";
    };
  }
  const chosenPhotoFile = (input) =>
    (input && input._useEnhanced && input._enhancedBlob) ? input._enhancedBlob
      : (input && input.files ? input.files[0] : null);

  // ---------- views ----------
  function showLogin() {
    applyEmployeeLanguage();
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
    const roleLabel = userRole === "admin" ? " (full admin)"
      : userRole === "seller" ? " (seller" + (mySeller && mySeller.name ? " — " + mySeller.name : "") + ")"
      : userRole === "shop" ? " (shop" + (myReferralShop && myReferralShop.name ? " — " + myReferralShop.name : "") + ")"
      : userRole === "employee"
        ? " (employee — " + (staffPermLabel(myPerms) || "permission illa") + ")" : "";
    $("#who").textContent = session && session.email
      ? "Login: " + loginDisplay(session.email) + roleLabel : "";
    applyRoleUI();
    applyEmployeeLanguage();
    restoreAdminTab();
    updateTabBadges();
  }
  // Role comes from the database (is_admin / is_staff), never from
  // anything the browser can fake. Unknown role = no tabs at all.
  async function determineRole() {
    myPerms = { products: false, orders: true, help: true, bills: false, deleteProducts: false, gps: false, shopQr: true };
    try {
      if ((await api("/rest/v1/rpc/is_admin", { method: "POST", body: "{}" })) === true)
        return "admin";
    } catch (e) { /* fall through to seller/staff check */ }
    mySeller = null;
    try {
      const own = await api("/rest/v1/rpc/my_seller", { method: "POST", body: "{}" });
      if (own && own.id) { mySeller = own; return "seller"; }
    } catch (e) { /* seller login not migrated yet */ }
    myReferralShop = null;
    try {
      const ownShop = await api("/rest/v1/rpc/my_referral_shop", { method: "POST", body: "{}" });
      if (ownShop && ownShop.id) { myReferralShop = ownShop; return "shop"; }
    } catch (e) { /* shop QR not migrated yet */ }
    try {
      if ((await api("/rest/v1/rpc/is_staff", { method: "POST", body: "{}" })) === true) {
        // Per-employee switches (admin-controlled). Missing
        // RPC/columns (pre-migration) = defaults Orders+Help.
        try {
          let rows;
          try {
            rows = await api("/rest/v1/staff_users?select=can_products,can_orders,can_help,can_bills,can_delete_products,can_gps,can_shop_qr&limit=1");
          } catch (e0) {
          try {
            rows = await api("/rest/v1/staff_users?select=can_products,can_orders,can_help,can_bills,can_delete_products,can_gps&limit=1");
          } catch (e) {
            try {
              rows = await api("/rest/v1/staff_users?select=can_products,can_orders,can_help,can_bills,can_delete_products&limit=1");
            } catch (e2) {
              rows = await api("/rest/v1/staff_users?select=can_products,can_orders,can_help,can_bills&limit=1");
            }
          }
          }
          if (Array.isArray(rows) && rows.length) myPerms = cleanPerms(rows[0]);
        } catch (e) { /* defaults stay */ }
        return "employee";
      }
    } catch (e) { /* staff table/function not migrated yet */ }
    try {
      const own = await api("/rest/v1/staff_users?select=email,role&limit=1");
      if (Array.isArray(own) && own.length && own[0].role === "employee")
        return "employee";
    } catch (e) { /* no staff access */ }
    return null;
  }
  async function enterAdmin() {
    deletedProducts = []; sellerSales = null; referralShops = []; myReferralSales = null;
    userRole = await determineRole();
    showAdmin();
    if (!userRole) {
      showMsg("Indha email-ku permission illa. Raji kitta sollunga — Employees tab-la unga login email add pannanum.", false);
      return false;
    }
    await refreshList();
    return true;
  }

  // ---------- admin tabs ----------
  // One section at a time so the phone page stays short. All data
  // still loads on login regardless of the selected tab.
  const ADMIN_TABS = ["products", "reviews", "coupons", "bills", "orders", "help", "employees", "sellers", "referral", "tools", "settings"];
  const SELLER_TABS = ["products", "seller-sales"];
  const TAB_KEY = "jaara-admin-tab";
  let currentTab = "products";
  let formOpen = false;
  const cleanAdminTab = (t) => ADMIN_TABS.includes(String(t || "")) ? String(t) : "products";
  // Employee tabs follow per-login permissions (Products/Bills/
  // Orders/Help). Salary/sales/coupons/reviews/employees/
  // sellers/settings never show; RLS enforces the same.
  const EMPLOYEE_TABS = ["orders", "help"];
  const EMPLOYEE_PRODUCT_TABS = ["products", "orders", "help"];
  const PERM_DEFS = [
    { key: "products", col: "can_products", label: "Products", tab: "products" },
    { key: "bills", col: "can_bills", label: "Bills", tab: "bills" },
    { key: "orders", col: "can_orders", label: "Orders", tab: "orders" },
    { key: "help", col: "can_help", label: "Help", tab: "help" },
    { key: "shopQr", col: "can_shop_qr", label: "Shop QR \u{1F4F7}", tab: "referral" },
    { key: "deleteProducts", col: "can_delete_products", label: "Product Delete" },
    { key: "gps", col: "can_gps", label: "GPS \u{1F4CD}" }
  ];
  const cleanPerms = (row) => ({
    products: !!(row && (row.can_products === true || row.products === true)),
    orders: !(row && (row.can_orders === false || row.orders === false)),
    help: !(row && (row.can_help === false || row.help === false)),
    bills: !!(row && (row.can_bills === true || row.bills === true)),
    deleteProducts: !!(row && (row.can_delete_products === true || row.deleteProducts === true)),
    gps: !!(row && (row.can_gps === true || row.gps === true)),
    shopQr: !(row && (row.can_shop_qr === false || row.shopQr === false))
  });
  const staffPermLabel = (row) => {
    const perms = cleanPerms(row);
    return PERM_DEFS.filter((d) => perms[d.key]).map((d) => d.label).join(" + ");
  };
  const SHOP_TABS = ["referral"];
  const tabsForRole = (role, perms) => role === "admin" ? ADMIN_TABS.slice()
    : role === "seller" ? SELLER_TABS.slice()
    : role === "shop" ? SHOP_TABS.slice()
    : role === "employee"
      ? PERM_DEFS.filter((d) => d.tab && cleanPerms(perms === true ? { can_products: true } : perms)[d.key])
          .map((d) => d.tab) : [];
  function cleanTabForRole(tab, role, perms) {
    const allowed = tabsForRole(role, perms);
    if (!allowed.length) return "";
    return allowed.includes(String(tab || "")) ? String(tab) : allowed[0];
  }
  function tabBadges(reviewRows, helpRows, billRows) {
    return {
      reviews: (Array.isArray(reviewRows) ? reviewRows : []).filter((r) => r && !r.approved).length,
      help: (Array.isArray(helpRows) ? helpRows : []).filter((m) => m && !m.is_read).length,
      orders: (Array.isArray(billRows) ? billRows : []).filter((b) => b && cleanOrderStatus(b.status) === "new").length
    };
  }
  window.JAARA_ADMIN_TABS = { ADMIN_TABS, SELLER_TABS, SHOP_TABS, EMPLOYEE_TABS, EMPLOYEE_PRODUCT_TABS, cleanAdminTab,
    tabsForRole, cleanTabForRole, tabBadges, TAB_KEY, PERM_DEFS, cleanPerms, staffPermLabel };
  function updateTabBadges() {
    const counts = tabBadges(reviews, helpMessages, typeof bills !== "undefined" ? bills : []);
    [["reviews", counts.reviews], ["orders", counts.orders], ["help", counts.help]].forEach(([name, n]) => {
      const el = $("#tab-badge-" + name);
      if (!el) return;
      el.textContent = n ? String(n) : "";
      el.classList.toggle("show", n > 0);
    });
  }
  function selectAdminTab(tab, save) {
    currentTab = cleanTabForRole(tab, userRole, myPerms);
    document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      const active = btn.dataset.adminTab === currentTab;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll("[data-tab-panel]").forEach((panel) => {
      if (!currentTab) { panel.hidden = true; return; }
      if (panel.id === "form-card") {
        panel.hidden = !(currentTab === "products" && formOpen);
      } else {
        panel.hidden = panel.dataset.tabPanel !== currentTab;
      }
    });
    if (save !== false) {
      try { localStorage.setItem(TAB_KEY, currentTab); } catch (e) { /* private mode */ }
    }
  }
  function restoreAdminTab() {
    let saved = null;
    try { saved = localStorage.getItem(TAB_KEY); } catch (e) { /* private mode */ }
    selectAdminTab(cleanTabForRole(saved, userRole, myPerms), false);
  }
  // Hide every tab/panel the role may not use. This is only the
  // visible half — RLS + triggers enforce the same limits in the
  // database even if someone calls the API directly.
  function applyRoleUI() {
    const allowed = tabsForRole(userRole, myPerms);
    document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      btn.hidden = !allowed.includes(btn.dataset.adminTab);
    });
    $("#admin-tabs").hidden = !allowed.length;
    $("#no-access-card").hidden = allowed.length > 0;
    const employee = userRole === "employee";
    const seller = userRole === "seller";
    $("#my-work-card").hidden = !(employee && myWorktimeEnabled);
    $("#my-salary-card").hidden = !employee;
    $("#my-id-card").hidden = !employee;
    $("#my-leave-card").hidden = !employee;
    $("#my-discount-card").hidden = !employee;
    $("#sales-report").hidden = employee || seller;
    $("#top-products").hidden = employee || seller;
    $("#orders-title").textContent = employee ? "Orders 📦" : "Orders & sales 📊";
    // Seller/commission is Raji-only: hide the seller picker from
    // employees (DB trigger also blocks seller_id changes).
    ["#f-seller-label", "#f-seller", "#f-seller-hint"].forEach((sel) => {
      const el = $(sel); if (el) el.hidden = employee || seller;
    });
    const shop = userRole === "shop";
    if ($("#referral-form-folder")) $("#referral-form-folder").hidden = shop;
    if ($("#referral-list-folder")) $("#referral-list-folder").hidden = shop;
    if ($("#referral-my-folder")) {
      $("#referral-my-folder").hidden = !shop;
      if (shop) $("#referral-my-folder").open = true;
    }
    if ($("#ref-commission-wrap"))
      $("#ref-commission-wrap").hidden = userRole !== "admin";
    updateEmployeeFolders();
  }
  function clearHashFromUrl() {
    try { history.replaceState(null, "", location.pathname + location.search); }
    catch (e) { /* older browser: hash stays, harmless */ }
  }
  // Low stock: tracked stock 1-5 (0 = out, empty = unlimited).
  const LOW_STOCK_MAX = 5;
  function isLowStock(stock) {
    return stock !== null && stock !== undefined &&
      Number.isFinite(Number(stock)) && Number(stock) >= 1 && Number(stock) <= LOW_STOCK_MAX;
  }
  function lowStockCount(list) {
    return (list || []).filter((row) => {
      const p = DB.mapRow(row);
      return p && isLowStock(p.stock);
    }).length;
  }
  if (typeof window !== "undefined")
    window.JAARA_LOW_STOCK = { LOW_STOCK_MAX, isLowStock };
  // ---------- product category folders ----------
  // Raji: Men's upload Men's folder, Women's upload Women's
  // folder — thani thani folder, easy + seera irukkum. Folder
  // ulla "+ Add product" tap panna andha category form-la
  // preselect aagum. Edit-la category maathina product pudhu
  // folder-ku maaridum (save apram andha folder open aagum).
  const PRODUCT_CATEGORY_FOLDERS = ["Men's Wear", "Women's Wear",
    "Groceries", "Kids Wear", "Electronics", "Shoes"];
  let openCategoryFolder = null; // null = first folder with products
  function categoryFolderFor(row) {
    const p = DB.mapRow(row);
    const raw = String((p && p.category && p.category.en) || "").trim();
    const known = PRODUCT_CATEGORY_FOLDERS.find((c) =>
      c.toLowerCase() === raw.toLowerCase());
    if (known) return known;
    const dbKnown = (DB.CATEGORIES || []).find((c) =>
      c.en.toLowerCase() === raw.toLowerCase());
    return dbKnown ? dbKnown.en : (raw || "Other");
  }
  function groupProductsByCategory(list) {
    const groups = new Map(PRODUCT_CATEGORY_FOLDERS.map((c) => [c, []]));
    (list || []).forEach((row) => {
      const cat = categoryFolderFor(row);
      if (!groups.has(cat)) groups.set(cat, []);
      groups.get(cat).push(row);
    });
    return [...groups.entries()].map(([category, rows]) =>
      ({ category, rows, count: rows.length }));
  }
  if (typeof window !== "undefined")
    window.JAARA_CATEGORY_FOLDERS = { PRODUCT_CATEGORY_FOLDERS,
      categoryFolderFor, groupProductsByCategory };
  // ---------- product seller folders (Raji admin ONLY) ----------
  // Raji: oru seller 5 product potta avanga name folder-la 5,
  // innoru seller 4 potta avanga folder-la 4 — thani thani.
  // Admin Products: seller folder (JAARA own mela, apram ovvoru
  // seller name) + ulla category folder appadiye irukkum.
  // Employee / seller login-la seller folder varadhu: avangaluku
  // pazhaya category folder dhaan, seller name theriyaadhu
  // (seller-ku avanga own product mattum RLS-la varum).
  let openSellerFolder = null; // null = first folder with products
  let openSellerCategoryFolder = null; // "sellerKey|category"
  function sellerFolderKeyFor(row) {
    const sid = DB.cleanSellerId ? DB.cleanSellerId(row && row.seller_id) : null;
    return sid || "__jaara__";
  }
  function groupProductsBySeller(list, sellerList) {
    const groups = new Map();
    const add = (key, sellerId, name, active, known) => {
      if (!groups.has(key))
        groups.set(key, { key, sellerId, name, active, known, rows: [] });
      return groups.get(key);
    };
    add("__jaara__", null, "JAARA own", true, true);
    sortSellers(sellerList).forEach((seller) => {
      const sid = DB.cleanSellerId ? DB.cleanSellerId(seller && seller.id) : null;
      if (!sid) return;
      add(sid, sid, String(seller.name || "Seller").trim() || "Seller",
        seller.active !== false, true);
    });
    (list || []).forEach((row) => {
      const key = sellerFolderKeyFor(row);
      // Product-la seller_id irukku, aana Sellers list-la andha
      // seller illa-na JAARA own-oda kalanthu vidaama thani
      // folder-la kaatuvom, product maraika padadhu.
      const g = groups.get(key) ||
        add(key, key, "Seller \u2014 name theriyala", true, false);
      g.rows.push(row);
    });
    return [...groups.values()].map((g) => ({
      ...g, count: g.rows.length,
      categories: groupProductsByCategory(g.rows).filter((c) => c.count > 0)
    }));
  }
  if (typeof window !== "undefined")
    window.JAARA_SELLER_FOLDERS = { sellerFolderKeyFor, groupProductsBySeller };
  function productCardHtml(row) {
    const p = DB.mapRow(row) || { name: { en: row.id }, price: row.price, image: row.image, category: { en: "" } };
    return `<div class="product">
        <img src="${esc(p.image || "./assets/icon-192.png")}" alt="" loading="lazy">
        <div class="grow">
          <strong>${esc(p.name.en)}</strong>
          <small>${esc(p.category.en)} \u2022 ${money(p.price)} \u2022 sort ${esc(row.sort_order)}</small><br>
          <span class="pill${row.active ? "" : " off"}">${row.active ? "Shop-la irukku" : "Hidden"}</span>
          ${row.is_new ? '<span class="pill">NEW</span>' : ""}
          ${p.stock === 0 ? '<span class="pill out">Out of stock</span>'
            : isLowStock(p.stock) ? `<span class="pill low">\u26a0\ufe0f Low stock: ${esc(p.stock)} mattum</span>`
            : p.stock !== null && p.stock !== undefined ? `<span class="pill stock">Stock: ${esc(p.stock)}</span>` : ""}
          ${DB.discountPercent && DB.discountPercent(p) ? `<span class="pill discount">-${DB.discountPercent(p)}% (${money(p.oldPrice)})</span>` : ""}
          ${userRole === "admin" && sellerNameFor(row.seller_id) ? `<span class="pill">\ud83c\udfea ${esc(sellerNameFor(row.seller_id))}</span>` : ""}
        </div>
        <div class="product-actions">
          <button type="button" class="small" data-edit="${esc(row.id)}">Edit</button>
          <button type="button" class="small" data-toggle="${esc(row.id)}">${row.active ? "Hide" : "Show"}</button>
          ${userRole === "admin" || userRole === "seller" || (myPerms.products && myPerms.deleteProducts) ? `<button type="button" class="small danger" data-delete="${esc(row.id)}">Delete</button>` : ""}
        </div>
      </div>`;
  }
  function renderList() {
    $("#product-count").textContent = products.length + " products";
    const lowN = lowStockCount(products);
    const lowEl = $("#low-stock-warning");
    if (lowEl) {
      lowEl.hidden = lowN === 0;
      lowEl.textContent = lowN
        ? `\u26a0\ufe0f Low stock: ${lowN} product${lowN === 1 ? "" : "s"}-la stock ${LOW_STOCK_MAX} illa kammi irukku \u2014 keezha red pill paarunga, stock add pannunga.`
        : "";
    }
    const list = $("#product-list");
    if (userRole === "admin") {
      // Seller folders: JAARA own + ovvoru seller name folder,
      // ulla category folders. Add tap panna seller + category
      // rendu-me form-la preselect aagum.
      const sellerGroups = groupProductsBySeller(products, sellers);
      if (!openSellerFolder ||
          !sellerGroups.some((g) => g.key === openSellerFolder)) {
        const first = sellerGroups.find((g) => g.count > 0) || sellerGroups[0];
        openSellerFolder = first ? first.key : null;
      }
      list.innerHTML =
        `<p class="hint">\ud83c\udfea Ovvoru seller-kum thani \ud83d\udcc1 folder \u2014 seller product potta avanga name folder-la count-oda varum. Ulla category folder appadiye irukkum. Indha seller folder unga admin-la mattum; employee-kum seller-kum theriyaadhu.</p>` +
        sellerGroups.map((g) =>
        `<details class="admin-folder seller-folder" data-seller-folder="${esc(g.key)}"${g.key === openSellerFolder ? " open" : ""}>
          <summary><span>\ud83d\udcc1 ${g.key === "__jaara__" ? "\ud83c\udfea " : ""}${esc(g.name)}${g.active === false ? " (inactive)" : ""}</span><span class="pill">${g.count} product${g.count === 1 ? "" : "s"}</span></summary>
          <div class="admin-folder-body">
            ${g.known ? `<div class="top-actions"><button type="button" class="small" data-add-seller="${esc(g.key)}">+ Add product \u2014 ${esc(g.name)}</button></div>`
              : `<p class="hint">Indha product-oda seller Sellers list-la illa. Sellers tab-la check pannunga.</p>`}
            ${g.categories.length ? g.categories.map((c) =>
            `<details class="admin-folder category-folder" data-category="${esc(c.category)}" data-seller-category="${esc(g.key + "|" + c.category)}"${g.key + "|" + c.category === openSellerCategoryFolder ? " open" : ""}>
              <summary><span>\ud83d\udcc1 ${esc(c.category)}</span><span class="pill">${c.count} product${c.count === 1 ? "" : "s"}</span></summary>
              <div class="admin-folder-body">
                ${g.known ? `<div class="top-actions"><button type="button" class="small" data-add-seller-category="${esc(g.key)}" data-category="${esc(c.category)}">+ Add product \u2014 ${esc(c.category)}</button></div>` : ""}
                ${c.rows.map(productCardHtml).join("")}
              </div>
            </details>`).join("")
            : `<p class="hint">Indha folder-la innum product illa.${g.known ? " Mela <strong>+ Add product</strong> tap panni add pannunga \u2014 seller automatic-a select aagum." : ""}</p>`}
          </div>
        </details>`).join("");
      list.querySelectorAll(".seller-folder").forEach((folder) =>
        folder.addEventListener("toggle", () => {
          if (!folder.open) return;
          openSellerFolder = folder.dataset.sellerFolder;
          list.querySelectorAll(".seller-folder[open]").forEach((other) => {
            if (other !== folder) other.open = false;
          });
        }));
      list.querySelectorAll(".category-folder").forEach((folder) =>
        folder.addEventListener("toggle", () => {
          if (!folder.open) return;
          openSellerCategoryFolder = folder.dataset.sellerCategory;
          const parent = folder.closest(".seller-folder");
          if (parent) parent.querySelectorAll(".category-folder[open]")
            .forEach((other) => { if (other !== folder) other.open = false; });
        }));
      list.querySelectorAll("[data-add-seller]").forEach((b) =>
        b.addEventListener("click", () =>
          openForm(null, null, b.dataset.addSeller === "__jaara__" ? "" : b.dataset.addSeller)));
      list.querySelectorAll("[data-add-seller-category]").forEach((b) =>
        b.addEventListener("click", () =>
          openForm(null, b.dataset.category,
            b.dataset.addSellerCategory === "__jaara__" ? "" : b.dataset.addSellerCategory)));
    } else {
      // Employee / seller: category folder dhaan, seller name illa.
      const groups = groupProductsByCategory(products);
      if (!openCategoryFolder ||
          !groups.some((g) => g.category === openCategoryFolder)) {
        const first = groups.find((g) => g.count > 0) || groups[0];
        openCategoryFolder = first ? first.category : null;
      }
      list.innerHTML = groups.map((g) =>
        `<details class="admin-folder category-folder" data-category="${esc(g.category)}"${g.category === openCategoryFolder ? " open" : ""}>
          <summary><span>\ud83d\udcc1 ${esc(g.category)}</span><span class="pill">${g.count} product${g.count === 1 ? "" : "s"}</span></summary>
          <div class="admin-folder-body">
            <div class="top-actions"><button type="button" class="small" data-add-category="${esc(g.category)}">+ Add product \u2014 ${esc(g.category)}</button></div>
            ${g.rows.length ? g.rows.map(productCardHtml).join("")
              : `<p class="hint">Indha folder-la innum product illa. Mela <strong>+ Add product</strong> tap panni add pannunga \u2014 category automatic-a ${esc(g.category)} select aagum.</p>`}
          </div>
        </details>`).join("");
      list.querySelectorAll(".category-folder").forEach((folder) =>
        folder.addEventListener("toggle", () => {
          if (!folder.open) return;
          openCategoryFolder = folder.dataset.category;
          list.querySelectorAll(".category-folder[open]").forEach((other) => {
            if (other !== folder) other.open = false;
          });
        }));
      list.querySelectorAll("[data-add-category]").forEach((b) =>
        b.addEventListener("click", () => openForm(null, b.dataset.addCategory)));
    }
    list.querySelectorAll("[data-edit]").forEach((b) =>
      b.addEventListener("click", () => openForm(b.dataset.edit)));
    list.querySelectorAll("[data-toggle]").forEach((b) =>
      b.addEventListener("click", () => toggleActive(b.dataset.toggle)));
    list.querySelectorAll("[data-delete]").forEach((b) =>
      b.addEventListener("click", () => deleteProduct(b.dataset.delete)));
    renderDeletedList();
    if (userRole === "admin") { syncToolProductOptions(); renderStockReport(); }
  }
  // ---------- Deleted list (Raji admin ONLY) ----------
  // Employee delete pannalum product inga dhaan varum, yaar /
  // eppo delete pannanga-nu theriyum. Employee-ku indha folder
  // theriyaadhu (RLS-um deleted row-a employee-ku kaatadhu).
  // Restore / permanent delete Raji mattum dhaan.
  function deletedWhenText(iso) {
    const d = new Date(iso || "");
    if (isNaN(d)) return "";
    try {
      return d.toLocaleString("en-GB", { timeZone: "Asia/Colombo",
        day: "2-digit", month: "short", year: "numeric",
        hour: "numeric", minute: "2-digit", hour12: true });
    } catch (e) { return d.toLocaleString(); }
  }
  function renderDeletedList() {
    const box = $("#deleted-list");
    if (!box) return;
    if (userRole !== "admin") { box.innerHTML = ""; box.hidden = true; return; }
    box.hidden = false;
    const rows = deletedProducts;
    box.innerHTML =
      `<details class="admin-folder deleted-folder">
        <summary><span>\ud83d\udcc1 Deleted list \ud83d\udd91\ufe0f</span><span class="pill${rows.length ? " out" : ""}">${rows.length} deleted</span></summary>
        <div class="admin-folder-body">
          <p class="hint">Delete panna product ellaame inga dhaan varum — <strong>employee delete pannalum inga dhaan</strong>, yaar / eppo delete pannanga-nu theriyum. Indha list <strong>unga admin-la mattum</strong> theriyum; employee-kum shop customer-kum theriyaadhu. <strong>Restore</strong> panna product marubadiyum category folder-ku varum. <strong>Permanent delete</strong> panna product-um photo-vum muzhusa poayidum, marubadiyum varaadhu.</p>
          ${rows.length ? rows.map((row) => {
            const p = DB.mapRow(row) || { name: { en: row.id }, price: row.price, image: row.image, category: { en: "" } };
            return `<div class="product">
              <img src="${esc(p.image || "./assets/icon-192.png")}" alt="" loading="lazy">
              <div class="grow">
                <strong>${esc(p.name.en)}</strong>
                <small>${esc(p.category.en)} \u2022 ${money(p.price)}</small><br>
                <span class="pill out">Deleted</span><br>
                <small>Delete pannadhu: <strong>${esc(row.deleted_by || "theriyala")}</strong>${row.deleted_at ? " \u2022 " + esc(deletedWhenText(row.deleted_at)) : ""}</small>
              </div>
              <div class="product-actions">
                <button type="button" class="small" data-restore="${esc(row.id)}">\u21a9\ufe0f Restore</button>
                <button type="button" class="small danger" data-permanent-delete="${esc(row.id)}">\ud83d\uddd1\ufe0f Permanent delete</button>
              </div>
            </div>`;
          }).join("") : `<p class="hint">Deleted list empty. Delete panna product inga varum.</p>`}
        </div>
      </details>`;
    box.querySelectorAll("[data-restore]").forEach((b) =>
      b.addEventListener("click", () => restoreProduct(b.dataset.restore)));
    box.querySelectorAll("[data-permanent-delete]").forEach((b) =>
      b.addEventListener("click", () => permanentDeleteProduct(b.dataset.permanentDelete)));
  }
  async function restoreProduct(id) {
    if (userRole !== "admin") return;
    const row = deletedProducts.find((r) => r.id === id);
    const name = row ? DB.localized(row.name).en : id;
    if (!window.confirm('"' + name + '" restore pannalama? Product marubadiyum category folder-ku varum.')) return;
    try {
      await api("/rest/v1/products?id=eq." + encodeURIComponent(id), {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ deleted_at: null, deleted_by: null })
      });
      await refreshList();
      showMsg("Product restore panniyachu. Category folder-la paarunga.", true);
    } catch (e) { showMsg(e.message, false); }
  }
  async function permanentDeleteProduct(id) {
    if (userRole !== "admin") return;
    const row = deletedProducts.find((r) => r.id === id);
    const name = row ? DB.localized(row.name).en : id;
    if (!window.confirm('"' + name + '" PERMANENT-a delete pannalama? Product-um photo-vum muzhusa poayidum. Idhu marubadiyum varaadhu.')) return;
    try {
      await api("/rest/v1/products?id=eq." + encodeURIComponent(id), { method: "DELETE" });
      await deleteProductPhotos(row);
      await refreshList();
      showMsg("Product permanent-a delete panniyachu.", true);
    } catch (e) { showMsg(e.message, false); }
  }
  async function refreshList() {
    if (userRole === "seller") {
      try { products = await fetchProducts(); } catch (e) { products = []; }
      renderList();
      await refreshSellerSales();
      return;
    }
    if (userRole === "shop") { await refreshMyReferral(); return; }
    if (userRole === "employee") {
      // Only permitted sections + own work time + own discount.
      // Never fetch salary/sales/coupons/etc. for an employee.
      if (myPerms.products || myPerms.bills) {
        try { products = await fetchProducts(); } catch (e) { products = []; }
        if (myPerms.products) renderList();
        syncBillProductOptions();
      }
      await refreshMyWork();
      renderMyGps();
      await refreshMySalary();
      await refreshMyIdCard();
      await refreshMyLeave();
      await refreshMyDiscount();
      if (myPerms.orders || myPerms.bills) await refreshBills();
      if (myPerms.help) await refreshHelp();
      if (myPerms.shopQr) await refreshReferralShops();
      return;
    }
    if (userRole !== "admin") return;
    products = await fetchProducts();
    renderList();
    await refreshReviews();
    await refreshCoupons();
    syncBillProductOptions();
    await refreshBills();
    await refreshHelp();
    await refreshSellers();
    await refreshReferralShops();
    await refreshEmployees();
    await refreshGpsLocations();
    await refreshExpenses();
    await refreshVisitors();
    renderTools();
    await refreshSettings();
    await refreshLaunchList();
  }


  // ---------- shop settings (admin only) ----------
  let shopSettings = null;
  function renderSettings() {
    const v = shopSettings || (DB.DEFAULT_SHOP_SETTINGS || { deliveryFee: 450, freeDeliveryThreshold: 5000, minOrder: 1500, festivalDates: {} });
    $("#s-delivery-fee").value = v.deliveryFee;
    $("#s-free-threshold").value = v.freeDeliveryThreshold;
    $("#s-min-order").value = v.minOrder;
    const festBox = $("#s-festival-dates");
    if (festBox) festBox.value = DB.festivalDatesToText ? DB.festivalDatesToText(v.festivalDates) : "";
    const design = DB.cleanDesign ? DB.cleanDesign(v.design) : { theme: "plum", welcome: "", offers: ["", "", ""] };
    if ($("#s-theme")) $("#s-theme").value = design.theme;
    if ($("#s-welcome")) $("#s-welcome").value = design.welcome;
    design.offers.forEach((text, i) => { const el = $("#s-offer-" + (i + 1)); if (el) el.value = text; });
    const cs = DB.cleanComingSoon ? DB.cleanComingSoon(v.comingSoon) : { enabled: false, discountPercent: 10, message: "" };
    if ($("#s-coming-soon")) $("#s-coming-soon").checked = cs.enabled;
    if ($("#s-coming-discount")) $("#s-coming-discount").value = cs.discountPercent;
    if ($("#s-coming-message")) $("#s-coming-message").value = cs.message;
    const csSection = $("#coming-soon-section");
    if (csSection) {
      csSection.hidden = cs.removed === true;
      const csFolder = csSection.closest(".admin-folder");
      if (csFolder) csFolder.hidden = cs.removed === true;
    }
    const billDelivery = $("#b-delivery");
    if (billDelivery && shopSettings) billDelivery.value = v.deliveryFee;
    $("#settings-status").textContent = shopSettings
      ? `Ippo shop-la: delivery ${money(v.deliveryFee)}, FREE delivery ${money(v.freeDeliveryThreshold)}+, minimum order ${money(v.minOrder)}.`
      : "Settings table innum ready illa — shop ippo pazhaya values (450 / 5,000 / 1,500) use pannum.";
  }
  async function refreshSettings() {
    if (userRole !== "admin") return;
    try {
      const rows = await api("/rest/v1/shop_settings?select=*&id=eq.1");
      shopSettings = Array.isArray(rows) && rows.length ? DB.cleanShopSettings(rows[0]) : null;
    } catch (e) { shopSettings = null; }
    renderSettings();
  }

  // Coming Soon signup list (admin only, RLS). WhatsApp notify is
  // manual: tap WhatsApp, message opens ready, Raji presses Send.
  let launchSignups = [];
  const launchWaLink = (row) => {
    const digits = String(row.phone || "").replace(/\D/g, "").replace(/^0/, "94");
    const text = `Hello ${row.name}!\nJAARA shop is now OPEN 🎉 https://jaara.lk\nEnglish: Use your special code ${row.code} in the cart for your discount. Cash on Delivery, islandwide delivery!\nதமிழ்: உங்கள் சிறப்புக் கோடு ${row.code} ஐ கூடையில் பயன்படுத்தினால் தள்ளுபடி கிடைக்கும். பொருள் கிடைத்ததும் பணம், இலங்கை முழுவதும் டெலிவரி!\nසිංහල: ඔබගේ විශේෂ කේතය ${row.code} කරත්තයේ භාවිත කළ විට වට්ටම ලැබේ. භාණ්ඩ ලැබුණු පසු ගෙවීම, දිවයින පුරා බෙදාහැරීම!`;
    return "https://wa.me/" + digits + "?text=" + encodeURIComponent(text);
  };
  // Launch codes are one-use: used_at is set by the database when
  // a bill with that code is saved. Admin can reset a used code.
  const launchCodeUsed = (row) => !!(row && row.used_at);
  const launchResetPatch = () => ({ used_at: null, used_bill_id: null });
  function renderLaunchList() {
    const box = $("#launch-list"); if (!box) return;
    const pending = launchSignups.filter((r) => !r.notified_at).length;
    const used = launchSignups.filter(launchCodeUsed).length;
    const count = $("#launch-count");
    if (count) count.textContent = launchSignups.length ? `${launchSignups.length} signup • ${pending} notify pannanum • ${used} code used` : "";
    box.innerHTML = launchSignups.length ? launchSignups.map((r) => `
      <div class="review">
        <strong>${esc(r.name)}</strong> <span class="pill ${r.notified_at ? "live" : "pending"}">${r.notified_at ? "Notified ✓" : "Notify pannanum"}</span>
        <span class="pill ${launchCodeUsed(r) ? "off" : "live"}">${launchCodeUsed(r) ? "Code used ✓ " + esc(String(r.used_at).slice(0, 10)) : "Code use pannala"}</span><br>
        <small>${esc(r.phone)}${r.email ? " • " + esc(r.email) : ""} • Code <strong>${esc(r.code)}</strong> • ${esc(String(r.created_at || "").slice(0, 10))}</small>
        <div class="top-actions">
          <a class="small" href="${esc(launchWaLink(r))}" target="_blank" rel="noopener">WhatsApp 💬</a>
          ${r.notified_at ? "" : `<button type="button" class="small" data-launch-notified="${esc(r.id)}">Notified ✓</button>`}
          ${launchCodeUsed(r) ? `<button type="button" class="small" data-launch-reset="${esc(r.code)}">Reset code ↩️</button>` : ""}
          <button type="button" class="small danger" data-launch-delete="${esc(r.id)}">Delete</button>
        </div>
      </div>`).join("")
      : '<p class="hint">Innum signup varala. Coming Soon mode ON panni link share pannunga.</p>';
    box.querySelectorAll("[data-launch-notified]").forEach((b) =>
      b.addEventListener("click", () => markLaunchNotified(b.dataset.launchNotified)));
    box.querySelectorAll("[data-launch-reset]").forEach((b) =>
      b.addEventListener("click", () => resetLaunchCode(b.dataset.launchReset)));
    box.querySelectorAll("[data-launch-delete]").forEach((b) =>
      b.addEventListener("click", () => deleteLaunchSignup(b.dataset.launchDelete)));
  }
  async function resetLaunchCode(code) {
    if (!confirm("Code " + code + " reset pannalama? Apram customer marupadiyum oru thadavai use panna mudiyum.")) return;
    try {
      await api("/rest/v1/coupons?code=eq." + encodeURIComponent(code), {
        method: "PATCH", headers: { Prefer: "return=minimal" },
        body: JSON.stringify(launchResetPatch())
      });
      await refreshLaunchList();
      showMsg("Code " + code + " reset aachu ✅ Marupadiyum oru thadavai work aagum.", true);
    } catch (e) { showMsg("Reset mudiyala: " + e.message, false); }
  }
  async function refreshLaunchList() {
    if (userRole !== "admin") return;
    try {
      launchSignups = await api("/rest/v1/launch_signups?select=*&order=created_at.desc&limit=1000");
      // Merge one-use state from coupons (pre-migration: skip).
      try {
        const rows = await api("/rest/v1/coupons?select=code,used_at,used_bill_id&launch_only=eq.true&limit=1000");
        const byCode = {};
        (Array.isArray(rows) ? rows : []).forEach((c) => { byCode[c.code] = c; });
        launchSignups = launchSignups.map((r) => ({ ...r,
          used_at: byCode[r.code] ? byCode[r.code].used_at : null,
          used_bill_id: byCode[r.code] ? byCode[r.code].used_bill_id : null }));
      } catch (e) { /* used state not set up yet */ }
    } catch (e) { launchSignups = []; }
    renderLaunchList();
  }
  async function markLaunchNotified(id) {
    try {
      await api("/rest/v1/launch_signups?id=eq." + encodeURIComponent(id), {
        method: "PATCH", headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ notified_at: new Date().toISOString() })
      });
      await refreshLaunchList();
    } catch (e) { showMsg("Save mudiyala: " + e.message, false); }
  }
  async function deleteLaunchSignup(id) {
    if (!confirm("Indha signup delete pannalama? Avanga code-um work aagaadhu.")) return;
    try {
      const row = launchSignups.find((r) => String(r.id) === String(id));
      await api("/rest/v1/launch_signups?id=eq." + encodeURIComponent(id), { method: "DELETE" });
      if (row) await api("/rest/v1/coupons?code=eq." + encodeURIComponent(row.code), { method: "DELETE" }).catch(() => {});
      await refreshLaunchList();
    } catch (e) { showMsg("Delete mudiyala: " + e.message, false); }
  }
  window.JAARA_ADMIN_LAUNCH = { launchWaLink, launchCodeUsed, launchResetPatch };

  // Phone login (SW v92): employee / seller / shop ellaarum
  // phone number + password vechu login pannalam, email
  // thevai illa. Inside synthetic login email use aagum,
  // veliya theriyaadhu. Ovvoru role-kum thani synthetic
  // domain, so orae phone number employee + seller + shop
  // moonu login-layum irukalam; login page password sariya
  // irukkura candidate-a try pannum. Email login pazhaya
  // maadhiri apdiye work aagum (preserve).
  const localPhoneNumber = (raw) => {
    const d = String(raw || "").replace(/[^0-9]/g, "");
    const local = d.startsWith("0094") && d.length === 13 ? "0" + d.slice(4)
      : d.startsWith("94") && d.length === 11 ? "0" + d.slice(2)
      : d.length === 9 && d.startsWith("7") ? "0" + d : d;
    return /^07[0-9]{8}$/.test(local) ? local : "";
  };
  const PHONE_LOGIN_DOMAINS = { employee: "employee.jaara.lk",
    seller: "seller.jaara.lk", shop: "shop.jaara.lk" };
  const phoneLoginEmail = (kind, raw) => {
    const local = localPhoneNumber(raw);
    const domain = PHONE_LOGIN_DOMAINS[kind];
    return local && domain ? "94" + local.slice(1) + "@" + domain : "";
  };
  const isSyntheticLoginEmail = (email) =>
    /^94[0-9]{9}@(employee|seller|shop)\.jaara\.lk$/.test(
      String(email || "").trim().toLowerCase());
  // Synthetic login email -> phone number for display; real
  // email apdiye. Synthetic email veliya kaata venaam.
  const loginDisplay = (email) => {
    const m = String(email || "").trim().toLowerCase()
      .match(/^94(7[0-9]{8})@(employee|seller|shop)\.jaara\.lk$/);
    return m ? "0" + m[1] : String(email || "");
  };
  const employeeLoginEmails = (e) => [e && e.login_email,
    e && e.phone_login_email]
    .map((x) => String(x || "").trim().toLowerCase()).filter(Boolean);
  const sellerLoginEmails = (row) => [row && row.login_email,
    row && row.phone_login_email]
    .map((x) => String(x || "").trim().toLowerCase()).filter(Boolean);
  const employeeForLoginEmail = (email) => {
    const who = String(email || "").trim().toLowerCase();
    return employees.find((x) => employeeLoginEmails(x).includes(who)) || null;
  };

  // WhatsApp + SMS login link (SW v89/v90, message v92):
  // employee / seller / shop list-la phone irundha rendu
  // button varum. Tap panna andha app open aagum,
  // jaara.lk/admin.html link ready message-oda; Raji/employee
  // Send tap pannanum. Password message-la pogadhu.
  // Message: Hello + English + Tamil + Sinhala ellaame
  // (Raji ketta maadhiri).
  const ADMIN_LOGIN_URL = "https://jaara.lk/admin.html";
  const loginLinkText = (row, kind) => {
    const name = String((row && row.name) || "").trim().slice(0, 80);
    const label = kind === "seller" ? "seller"
      : kind === "shop" ? "shop" : "employee";
    const rawEmail = String((row && row.login_email) || "").trim().slice(0, 120);
    const email = rawEmail && !isSyntheticLoginEmail(rawEmail) ? rawEmail : "";
    const hasPhoneLogin = kind === "shop" ||
      !!(row && row.phone_login_email) || isSyntheticLoginEmail(rawEmail);
    const en = hasPhoneLogin
      ? "English: Login with your phone number and your password." +
        (email ? " Or login with your email (" + email + ") and your password." : "")
      : "English: Login with your email" + (email ? " (" + email + ")" : "") +
        " and your password.";
    const ta = hasPhoneLogin
      ? "தமிழ்: உங்கள் தொலைபேசி எண் மற்றும் கடவுச்சொல்லுடன் உள்நுழையவும்." +
        (email ? " அல்லது உங்கள் மின்னஞ்சல் (" + email + ") மற்றும் கடவுச்சொல்லுடன் உள்நுழையவும்." : "")
      : "தமிழ்: உங்கள் மின்னஞ்சல்" + (email ? " (" + email + ")" : "") +
        " மற்றும் கடவுச்சொல்லுடன் உள்நுழையவும்.";
    const si = hasPhoneLogin
      ? "සිංහල: ඔබගේ දුරකථන අංකය සහ මුරපදය සමඟ පිවිසෙන්න." +
        (email ? " නැතහොත් ඔබගේ විද්‍යුත් තැපෑල (" + email + ") සහ මුරපදය සමඟ පිවිසෙන්න." : "")
      : "සිංහල: ඔබගේ විද්‍යුත් තැපෑල" + (email ? " (" + email + ")" : "") +
        " සහ මුරපදය සමඟ පිවිසෙන්න.";
    return "Hello" + (name ? " " + name : "") + "!\n" +
      "Your JAARA " + label + " login: " + ADMIN_LOGIN_URL + "\n" +
      en + "\n" + ta + "\n" + si + "\n" +
      "Save this link on your phone home screen for easy opening. " +
      "இந்த இணைப்பை உங்கள் தொலைபேசி முகப்புத் திரையில் சேமிக்கவும். " +
      "මෙම සබැඳිය ඔබගේ දුරකථනයේ මුල් තිරයේ සුරකින්න.";
  };
  const waLoginLink = (row, kind) => {
    const phone = normalizePhone(row && row.phone);
    if (!phone) return "";
    return "https://wa.me/" + phone + "?text=" +
      encodeURIComponent(loginLinkText(row, kind));
  };
  const smsLoginLink = (row, kind) => {
    const phone = normalizePhone(row && row.phone);
    if (!phone) return "";
    // ?&body= works on both iPhone and Android SMS apps.
    return "sms:+" + phone + "?&body=" +
      encodeURIComponent(loginLinkText(row, kind));
  };
  window.JAARA_WA_LOGIN = { waLoginLink, smsLoginLink, loginLinkText,
    ADMIN_LOGIN_URL, localPhoneNumber, phoneLoginEmail,
    isSyntheticLoginEmail, loginDisplay, employeeLoginEmails,
    sellerLoginEmails };

  // Delete Coming Soon mode after launch: permanent OFF +
  // section hidden. Signup list + launch coupons preserved
  // (codes keep working: validate_coupon needs mode OFF).
  const comingSoonRemovedPayload = (cs) => {
    const clean = DB.cleanComingSoon ? DB.cleanComingSoon(cs) : { discountPercent: 10, message: "" };
    return { enabled: false, discountPercent: clean.discountPercent, message: clean.message, removed: true };
  };
  async function deleteComingSoon() {
    if (userRole !== "admin") return;
    if (!confirm("Coming Soon delete pannalama? Indha section marupadiyum varadhu, shop normal-a open aagum. Signup list-um avanga discount code-um delete aagaadhu.")) return;
    const btn = $("#delete-coming-soon-btn"); if (btn) btn.disabled = true;
    try {
      const payload = comingSoonRemovedPayload(shopSettings && shopSettings.comingSoon);
      await api("/rest/v1/shop_settings?id=eq.1", {
        method: "PATCH", headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ coming_soon: payload })
      });
      if (shopSettings) shopSettings.comingSoon = payload;
      renderSettings();
      showMsg("Coming Soon delete aachu ✅ Shop normal-a open aagum. Signup code ellaame work aagum.", true);
    } catch (e) {
      showMsg("Delete mudiyala: " + e.message, false);
      if (btn) btn.disabled = false;
    }
  }
  window.JAARA_ADMIN_COMING_SOON = { comingSoonRemovedPayload, deleteComingSoon };

  async function saveSettings(event) {
    event.preventDefault();
    const clean = DB.cleanShopSettingsInput({
      deliveryFee: $("#s-delivery-fee").value,
      freeDeliveryThreshold: $("#s-free-threshold").value,
      minOrder: $("#s-min-order").value,
      festivalDates: $("#s-festival-dates") ? $("#s-festival-dates").value : "",
      design: {
        theme: $("#s-theme") ? $("#s-theme").value : "plum",
        welcome: $("#s-welcome") ? $("#s-welcome").value : "",
        offers: [1, 2, 3].map((n) => { const el = $("#s-offer-" + n); return el ? el.value : ""; })
      },
      comingSoon: {
        enabled: $("#s-coming-soon") ? $("#s-coming-soon").checked : false,
        discountPercent: $("#s-coming-discount") ? $("#s-coming-discount").value : 10,
        message: $("#s-coming-message") ? $("#s-coming-message").value : "",
        removed: !!(shopSettings && shopSettings.comingSoon && shopSettings.comingSoon.removed)
      }
    });
    if (!clean) { showMsg("Settings sariya podunga: number ellaame 0 illa adhuku mela whole number venum. Festival date line ipdi venum: eid-ul-fitr 2028-02-28", false); return; }
    const btn = $("#settings-save-btn"); btn.disabled = true;
    try {
      await api("/rest/v1/shop_settings?id=eq.1", {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({ delivery_fee: clean.deliveryFee, free_delivery_threshold: clean.freeDeliveryThreshold, min_order: clean.minOrder, festival_dates: clean.festivalDates, design: clean.design, coming_soon: clean.comingSoon })
      });
      shopSettings = clean;
      renderSettings();
      showMsg(clean.comingSoon.enabled ? "Coming Soon mode ON ✅ Customer-ku Coming Soon page theriyum." : "Settings save aachu ✅ Shop refresh panna pudhu values theriyum.", true);
    } catch (e) {
      showMsg("Settings save mudiyala: " + e.message, false);
    } finally { btn.disabled = false; }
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
    updateTabBadges();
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
      updateTabBadges();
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
  // Minimum order (Settings) is checked before the coupon, free
  // delivery threshold (Settings) after the coupon discount.
  const couponLabel = (c) => c.discount_type === "percent"
    ? c.discount_value + "% off" : money(c.discount_value) + " off";
  const couponPatch = (active) => ({ active: active === true });
  const isStaffCoupon = (c) => !!(c && (c.staff_only === true || c.staffOnly === true));
  // Offer dates: empty = always works. Status by Asia/Colombo date.
  const couponDates = (c) => {
    const s = (c && (c.starts_on || c.startsOn)) || "";
    const e = (c && (c.ends_on || c.endsOn)) || "";
    if (!s && !e) return "";
    return " • offer " + (s || "ippove") + " – " + (e || "mudiyaadhu");
  };
  const couponDatePill = (c) => {
    if (!c || (!c.starts_on && !c.ends_on && !c.startsOn && !c.endsOn)) return "";
    const status = DB.couponDateStatus ? DB.couponDateStatus(c) : "active";
    return status === "upcoming" ? ' <span class="pill pending">Innum start aagala</span>'
      : status === "expired" ? ' <span class="pill off">Offer mudinjiduchu</span>'
      : ' <span class="pill live">Offer ippo irukku</span>';
  };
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
    const starts = DB.cleanCouponDate ? DB.cleanCouponDate(v.starts_on) : null;
    const ends = DB.cleanCouponDate ? DB.cleanCouponDate(v.ends_on) : null;
    if (starts === undefined || ends === undefined)
      return "Offer date sariya podunga.";
    if (starts && ends && ends < starts)
      return "End date start date-ku apram irukkanum.";
    return "";
  }
  window.JAARA_ADMIN_COUPONS = { couponLabel, couponPatch, couponError, isStaffCoupon, couponDates, couponDatePill };
  function renderCoupons() {
    const on = coupons.filter((c) => c.active).length;
    $("#coupon-count").textContent = coupons.length
      ? on + " ON / " + coupons.length + " codes" : "code illa";
    $("#coupon-list").innerHTML = coupons.length ? coupons.map((c) => `
      <div class="coupon">
        <code>${esc(c.code)}</code>
        <span class="pill ${c.active ? "live" : "off"}">${c.active ? "ON — shop-la work aagum" : "OFF"}</span>${isStaffCoupon(c) ? ' <span class="pill pending">Employee only 🎁</span>' : ""}${c.launch_only ? ' <span class="pill pending">Launch code 🎉 oru thadavai</span>' : ""}${c.launch_only && c.used_at ? ' <span class="pill off">Used ✓ ' + esc(String(c.used_at).slice(0, 10)) + "</span>" : ""}${couponDatePill(c)}<br>
        <small>${esc(couponLabel(c))}${Number(c.min_subtotal) > 0
          ? " • minimum order " + esc(money(c.min_subtotal)) : " • minimum illa"}${esc(couponDates(c))}</small>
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
      active: $("#c-active").checked,
      staff_only: $("#c-staff-only").checked,
      starts_on: $("#c-starts").value,
      ends_on: $("#c-ends").value
    };
    const error = couponError(input);
    if (error) { showMsg(error, false); return; }
    if (!confirmWarnings(couponDateWarning(input))) {
      showMsg(couponDateWarning(input).join(" "), false); return;
    }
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
      $("#c-active").checked = true; $("#c-staff-only").checked = false;
      $("#c-starts").value = ""; $("#c-ends").value = "";
      await refreshCoupons();
      showMsg(row.staff_only
        ? "Employee coupon " + row.code + " create aayiduchu! Employee login panna mattum discount varum."
        : "Coupon " + row.code + " create aayiduchu! Customer cart-la use pannalam.", true);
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


  // Employee view: own discount codes. RLS lets staff read active
  // staff-only coupons; customers/anon never see them.
  function renderMyDiscount() {
    $("#my-discount-list").innerHTML = myStaffCoupons.length
      ? myStaffCoupons.map((c) => `
      <div class="coupon">
        <code>${esc(c.code)}</code>
        <span class="pill pending">Employee only 🎁</span>${couponDatePill(c)}<br>
        <small>${esc(couponLabel(c))}${Number(c.min_subtotal) > 0
          ? " • minimum order " + esc(money(c.min_subtotal)) : " • minimum illa"}${esc(couponDates(c))}</small>
      </div>`).join("")
      : '<p class="hint">Innum employee discount set pannala. Raji kitta kelunga.</p>';
  }
  async function refreshMyDiscount() {
    try {
      const rows = await api("/rest/v1/coupons?select=*&active=eq.true&staff_only=eq.true&order=created_at.asc");
      myStaffCoupons = Array.isArray(rows) ? rows.filter(isStaffCoupon) : [];
    } catch (e) {
      // Migration not run yet: card shows the empty hint, rest works.
      myStaffCoupons = [];
    }
    renderMyDiscount();
  }

  // ---------- help messages inbox ----------
  // Customer help-form messages land here only; Raji's email is
  // never shown on the shop. Reply on WhatsApp or call.
  const helpTopicLabel = (t) => ({
    delivery: "Delivery", order: "Order", payment: "Payment",
    return: "Return", other: "Other"
  }[String(t || "other").toLowerCase()] || "Other");
  const helpPatch = (isRead) => ({ is_read: isRead === true });
  const sortHelp = (list) => [...(Array.isArray(list) ? list : [])].sort((a, b) => {
    if (!!a.is_read !== !!b.is_read) return a.is_read ? 1 : -1;
    return String(b.created_at || "").localeCompare(String(a.created_at || ""));
  });
  window.JAARA_ADMIN_HELP = { helpTopicLabel, helpPatch, sortHelp };
  function renderHelp() {
    const unread = helpMessages.filter((m) => !m.is_read).length;
    $("#help-unread-count").textContent = unread ? unread + " padikkala" : "ellam padichachu";
    updateTabBadges();
    $("#help-list").innerHTML = helpMessages.length ? sortHelp(helpMessages).map((m) => {
      const phone = normalizePhone(m.customer_phone);
      return `
      <div class="review">
        <strong>${esc(m.customer_name)}</strong>
        <span class="pill ${m.is_read ? "live" : "pending"}">${m.is_read ? "Padichachu" : "Pudhu message"}</span>
        <span class="pill">${esc(helpTopicLabel(m.topic))}</span><br>
        <small>${esc(m.customer_phone)} • ${esc(String(m.created_at || "").slice(0, 10))}</small>
        <p>${esc(m.message)}</p>
        <div class="top-actions">
          ${phone ? `<a class="small" href="https://wa.me/${esc(phone)}" target="_blank" rel="noopener">WhatsApp reply</a>
          <a class="small" href="tel:+${esc(phone)}">Call</a>` : ""}
          <button type="button" class="small" data-help-toggle="${esc(m.id)}">${m.is_read ? "Unread mark" : "Read mark ✓"}</button>
          ${userRole === "admin" ? `<button type="button" class="small danger" data-help-delete="${esc(m.id)}">Delete</button>` : ""}
        </div>
      </div>`;
    }).join("")
      : '<p class="hint">Innum help message varala. Customer website-la form-la anupina inga varum.</p>';
    $("#help-list").querySelectorAll("[data-help-toggle]").forEach((b) =>
      b.addEventListener("click", () => toggleHelpRead(b.dataset.helpToggle)));
    $("#help-list").querySelectorAll("[data-help-delete]").forEach((b) =>
      b.addEventListener("click", () => deleteHelp(b.dataset.helpDelete)));
  }
  async function refreshHelp() {
    try {
      helpMessages = await api("/rest/v1/help_messages?select=*&order=created_at.desc&limit=500");
      renderHelp();
    } catch (e) {
      helpMessages = [];
      updateTabBadges();
      $("#help-unread-count").textContent = "";
      $("#help-list").innerHTML =
        '<p class="hint">Help messages innum set aagala. Muse kitta sollunga — oru SQL step pannanum.</p>';
    }
  }
  async function toggleHelpRead(id) {
    const row = helpMessages.find((m) => String(m.id) === String(id));
    try {
      await api("/rest/v1/help_messages?id=eq." + encodeURIComponent(id), {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify(helpPatch(!(row && row.is_read)))
      });
      await refreshHelp();
    } catch (e) { showMsg(e.message, false); }
  }
  async function deleteHelp(id) {
    if (!window.confirm("Indha message delete pannalama? Marubadiyum varaadhu.")) return;
    try {
      await api("/rest/v1/help_messages?id=eq." + encodeURIComponent(id), { method: "DELETE" });
      await refreshHelp();
      showMsg("Message delete panniyachu.", true);
    } catch (e) { showMsg(e.message, false); }
  }


  // ---------- sellers / marketplace (private, admin only) ----------
  // Other shops' products sold on JAARA for a commission. The
  // sellers table has no anon/staff access; customers never see a
  // seller (shop mapRow strips seller_id, bill text has no seller).
  // A bill item snapshots seller name + commission % at bill time,
  // so later seller edits/deletes never rewrite past commission.
  function cleanCommissionPercent(value) {
    if (value === null || value === undefined || value === "") return null;
    const n = Number(value);
    if (!Number.isFinite(n) || n < 0 || n > 100) return null;
    return Math.round(n * 100) / 100;
  }
  function cleanSellerInput(input) {
    const v = input || {};
    const pct = cleanCommissionPercent(v.commission_percent);
    return {
      name: String(v.name || "").trim().slice(0, 80),
      phone: String(v.phone || "").trim().slice(0, 20),
      commission_percent: pct === null ? 0 : pct,
      login_email: String(v.login_email || "").trim().toLowerCase().slice(0, 120) || null,
      active: v.active !== false,
      notes: String(v.notes || "").trim().slice(0, 500)
    };
  }
  function sellerError(input) {
    const v = input || {};
    if (!String(v.name || "").trim()) return "Seller / shop name podunga.";
    const phone = String(v.phone || "").trim();
    if (phone && !normalizePhone(phone))
      return "Phone number sariya podunga (e.g. 0771234567), illa empty vidunga.";
    const raw = String(v.commission_percent == null ? "" : v.commission_percent).trim();
    if (raw !== "" && cleanCommissionPercent(raw) === null)
      return "Commission % 0–100 kulla podunga (e.g. 10), illa empty vidunga.";
    const loginEmail = String(v.login_email || "").trim().toLowerCase();
    if (loginEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginEmail))
      return "Seller login email sariya podunga, illa empty vidunga.";
    return "";
  }
  const sortSellers = (list) => [...(Array.isArray(list) ? list : [])].sort((a, b) => {
    if ((a.active !== false) !== (b.active !== false)) return a.active !== false ? -1 : 1;
    return String(a.name || "").localeCompare(String(b.name || ""));
  });
  function sellerById(id, list) {
    const sid = DB.cleanSellerId ? DB.cleanSellerId(id) : null;
    if (!sid) return null;
    return (Array.isArray(list) ? list : sellers)
      .find((s) => s && String(s.id).toLowerCase() === sid) || null;
  }
  function sellerNameFor(id) {
    const s = sellerById(id);
    return s ? String(s.name || "") : "";
  }
  // Snapshot for a bill item picked from a product row, or null
  // for JAARA's own product / unknown seller.
  function sellerSnapshotForProduct(row, list) {
    const s = row ? sellerById(row.seller_id, list) : null;
    if (!s) return null;
    return {
      seller_id: String(s.id).toLowerCase(),
      seller_name: String(s.name || "").trim().slice(0, 80),
      commission_percent: cleanCommissionPercent(s.commission_percent) || 0
    };
  }
  const commissionFor = (amount, percent) =>
    Math.round(Math.max(0, Number(amount) || 0) *
      (cleanCommissionPercent(percent) || 0) / 100);
  // Group one bill's items by seller (JAARA own = no seller).
  // Commission is on item subtotal only: discount/delivery are
  // not allocated to sellers.
  function sellerGroupsForItems(items) {
    const byKey = new Map();
    cleanBillItems(items).forEach((it) => {
      const own = !it.seller_name;
      const key = own ? "__jaara__" : (it.seller_id || it.seller_name.toLowerCase());
      const g = byKey.get(key) || {
        sellerId: own ? null : (it.seller_id || null),
        sellerName: own ? "JAARA own" : it.seller_name,
        commissionPercent: own ? 0 : (it.commission_percent || 0),
        qty: 0, subtotal: 0, commissionDue: 0
      };
      const line = it.qty * it.price;
      g.qty += it.qty;
      g.subtotal += line;
      g.commissionDue += commissionFor(line, it.commission_percent);
      byKey.set(key, g);
    });
    return [...byKey.values()]
      .sort((a, b) => (a.sellerName === "JAARA own") - (b.sellerName === "JAARA own") ||
        b.subtotal - a.subtotal || a.sellerName.localeCompare(b.sellerName));
  }
  // All-bills seller totals (cancelled excluded, latest bills as
  // fetched). Orders = distinct bills containing that seller.
  function sellerBillSummary(list) {
    const byKey = new Map();
    (Array.isArray(list) ? list : []).forEach((b) => {
      if (!b || cleanOrderStatus(b.status) === "cancelled") return;
      sellerGroupsForItems(b.items).forEach((g) => {
        if (g.sellerName === "JAARA own") return;
        const key = g.sellerId || g.sellerName.toLowerCase();
        const row = byKey.get(key) || {
          sellerId: g.sellerId, sellerName: g.sellerName,
          orders: 0, qty: 0, subtotal: 0, commissionDue: 0
        };
        row.orders += 1;
        row.qty += g.qty;
        row.subtotal += g.subtotal;
        row.commissionDue += g.commissionDue;
        byKey.set(key, row);
      });
    });
    return [...byKey.values()]
      .sort((a, b) => b.commissionDue - a.commissionDue ||
        b.subtotal - a.subtotal || a.sellerName.localeCompare(b.sellerName));
  }
  const sellerGroupLine = (g) =>
    "🏪 " + g.sellerName + ": " + money(g.subtotal) +
    (g.sellerName === "JAARA own" ? "" :
      " • commission " + (g.commissionPercent || 0) + "% = " + money(g.commissionDue));
  window.JAARA_ADMIN_SELLERS = { cleanCommissionPercent, cleanSellerInput,
    sellerError, sortSellers, sellerById, sellerSnapshotForProduct,
    commissionFor, sellerGroupsForItems, sellerBillSummary };
  // Seller own sales: RPC returns qty + item subtotal only.
  // Commission and customer details never reach this page.
  const cleanSellerSales = (v) => {
    const one = (x) => ({ orders: Math.max(0, Math.round(Number(x && x.orders) || 0)),
      qty: Math.max(0, Math.round(Number(x && x.qty) || 0)),
      total: Math.max(0, Math.round(Number(x && x.total) || 0)) });
    return { today: one(v && v.today), week: one(v && v.week),
      month: one(v && v.month), all: one(v && v.all),
      recent: (Array.isArray(v && v.recent) ? v.recent : []).slice(0, 50).map((r) => ({
        billNo: String((r && r.bill_no) || "").slice(0, 40),
        status: cleanOrderStatus(r && r.status),
        createdAt: String((r && r.created_at) || ""),
        name: String((r && r.name) || "Product").slice(0, 120),
        qty: Math.max(1, Math.round(Number(r && r.qty) || 1)),
        price: Math.max(0, Math.round(Number(r && r.price) || 0)),
        lineTotal: Math.max(0, Math.round(Number(r && r.line_total) || 0)) })) };
  };
  function renderSellerSales() {
    const box = $("#seller-sales-body"); if (!box) return;
    if (userRole !== "seller") { box.innerHTML = ""; return; }
    if (!sellerSales) {
      box.innerHTML = '<p class="hint">Sales innum set aagala. Raji kitta sollunga.</p>';
      return;
    }
    const v = cleanSellerSales(sellerSales);
    const line = (label, x) =>
      `<p class="hint" style="font-size:16px;color:var(--ink)"><strong>${esc(label)}:</strong> ${esc(money(x.total))} • ${x.orders} order • ${x.qty} piece</p>`;
    box.innerHTML =
      `<details class="admin-folder" open><summary><span>📁 Sales summary</span><span class="pill">${esc(money(v.all.total))}</span></summary>
        <div class="admin-folder-body">
          ${line("Innakku", v.today)}${line("Indha vaaram", v.week)}
          ${line("Indha maasam", v.month)}${line("Ellaame", v.all)}
        </div></details>
       <details class="admin-folder"><summary><span>📁 Recent sales</span><span class="pill">${v.recent.length}</span></summary>
        <div class="admin-folder-body">
          ${v.recent.length ? v.recent.map((r) =>
            `<div class="review"><strong>${esc(r.name)}</strong><br>
             <small>${esc(r.billNo)}${r.createdAt ? " • " + esc(deletedWhenText(r.createdAt)) : ""} • ${esc(r.status)}</small><br>
             <small>${r.qty} × ${esc(money(r.price))} = <strong>${esc(money(r.lineTotal))}</strong></small></div>`).join("")
            : '<p class="hint">Innum sales illa. Product vithaa inga theriyum.</p>'}
        </div></details>`;
    box.querySelectorAll(".admin-folder").forEach((folder) =>
      folder.addEventListener("toggle", () => {
        if (!folder.open) return;
        box.querySelectorAll(".admin-folder[open]").forEach((other) => {
          if (other !== folder) other.open = false;
        });
      }));
    applyEmployeeLanguage();
  }
  async function refreshSellerSales() {
    if (userRole !== "seller") return;
    try {
      sellerSales = await api("/rest/v1/rpc/my_seller_sales", { method: "POST", body: "{}" });
    } catch (e) { sellerSales = null; }
    renderSellerSales();
  }
  window.JAARA_SELLER_SALES = { cleanSellerSales };
  function syncSellerOptions(selectedId) {
    const sel = $("#f-seller");
    if (!sel) return;
    const keep = selectedId !== undefined ? String(selectedId || "") : sel.value;
    const opts = ['<option value="">JAARA own product — seller illa</option>']
      .concat(sortSellers(sellers).map((s) =>
        `<option value="${esc(s.id)}">${esc(s.name)} — commission ${esc(cleanCommissionPercent(s.commission_percent) || 0)}%${s.active === false ? " (inactive)" : ""}</option>`));
    sel.innerHTML = opts.join("");
    sel.value = sellers.some((s) => String(s.id) === keep) ? keep : "";
  }
  function renderSellers() {
    const countEl = $("#seller-count"), listEl = $("#seller-list");
    if (!countEl || !listEl) return;
    const active = sellers.filter((s) => s.active !== false).length;
    countEl.textContent = sellers.length
      ? active + " active / " + sellers.length + " total" : "";
    const summary = sellerBillSummary(typeof bills !== "undefined" ? bills : []);
    const dueByKey = new Map(summary.map((r) =>
      [r.sellerId || r.sellerName.toLowerCase(), r]));
    listEl.innerHTML = sellers.length ? sortSellers(sellers).map((s) => {
      const phone = normalizePhone(s.phone);
      const productCount = products.filter((row) =>
        row && String(row.seller_id || "").toLowerCase() === String(s.id).toLowerCase()).length;
      const due = dueByKey.get(String(s.id).toLowerCase());
      return `
      <div class="review">
        <strong>${esc(s.name)}</strong>
        <span class="pill ${s.active !== false ? "live" : "off"}">${s.active !== false ? "Active" : "Inactive"}</span>
        <span class="pill">Commission ${esc(cleanCommissionPercent(s.commission_percent) || 0)}%</span>
        ${s.phone_login_email ? `<span class="pill live">Phone login: ${esc(loginDisplay(s.phone_login_email))}</span>` : ""}${s.login_email && !isSyntheticLoginEmail(s.login_email) ? `<span class="pill live">Login: ${esc(s.login_email)}</span>` : ""}${!s.phone_login_email && !s.login_email ? '<span class="pill off">Login illa</span>' : ""}<br>
        <small>${esc(s.phone || "")}${s.phone ? " • " : ""}${productCount} product${productCount === 1 ? "" : "s"}${due ? " • Vithadhu " + money(due.subtotal) + " • JAARA commission " + money(due.commissionDue) + " (" + due.orders + " order" + (due.orders === 1 ? "" : "s") + ", cancelled illa)" : ""}</small>
        ${s.notes ? `<p>${esc(s.notes)}</p>` : ""}
        <div class="top-actions">
          ${phone ? `<a class="small" href="https://wa.me/${esc(phone)}" target="_blank" rel="noopener">WhatsApp</a>
          <a class="small" href="${esc(waLoginLink(s, "seller"))}" target="_blank" rel="noopener">💬 WhatsApp login link</a>
          <a class="small" href="${esc(smsLoginLink(s, "seller"))}">📩 SMS login link</a>
          <a class="small" href="tel:+${esc(phone)}">Call</a>` : ""}
          <button type="button" class="small" data-seller-invite="${esc(s.id)}">Invite seller login</button>
          ${(s.login_email || s.phone_login_email) ? `<button type="button" class="small danger" data-seller-remove-login="${esc(s.id)}">Remove login</button>` : ""}
          <button type="button" class="small" data-seller-edit="${esc(s.id)}">Edit</button>
          <button type="button" class="small" data-seller-toggle="${esc(s.id)}">${s.active !== false ? "Inactive mark" : "Active mark"}</button>
          <button type="button" class="small danger" data-seller-delete="${esc(s.id)}">Delete</button>
        </div>
      </div>`;
    }).join("")
      : '<p class="hint">Innum seller add pannala. Vera shop product vikka, mela form-la seller name + commission % podunga, Save seller tap pannunga.</p>';
    listEl.querySelectorAll("[data-seller-invite]").forEach((b) =>
      b.addEventListener("click", () => inviteSellerLogin(b.dataset.sellerInvite)));
    listEl.querySelectorAll("[data-seller-remove-login]").forEach((b) =>
      b.addEventListener("click", () => removeSellerLogin(b.dataset.sellerRemoveLogin)));
    listEl.querySelectorAll("[data-seller-edit]").forEach((b) =>
      b.addEventListener("click", () => editSeller(b.dataset.sellerEdit)));
    listEl.querySelectorAll("[data-seller-toggle]").forEach((b) =>
      b.addEventListener("click", () => toggleSeller(b.dataset.sellerToggle)));
    listEl.querySelectorAll("[data-seller-delete]").forEach((b) =>
      b.addEventListener("click", () => deleteSeller(b.dataset.sellerDelete)));
    syncSellerOptions();
  }
  async function refreshSellers() {
    if (userRole !== "admin") return;
    try {
      sellers = await api("/rest/v1/sellers?select=*&order=created_at.desc&limit=1000");
      if (!Array.isArray(sellers)) sellers = [];
      renderSellers();
      renderList();
    } catch (e) {
      sellers = [];
      const countEl = $("#seller-count"), listEl = $("#seller-list");
      if (countEl) countEl.textContent = "";
      if (listEl) listEl.innerHTML =
        '<p class="hint">Sellers innum set aagala. Muse kitta sollunga — oru SQL step pannanum.</p>';
      syncSellerOptions("");
    }
  }
  function resetSellerForm() {
    editingSellerId = null;
    ["#seller-name", "#seller-phone", "#seller-commission", "#seller-login-email", "#seller-phone-password", "#seller-notes"]
      .forEach((sel) => { $(sel).value = ""; });
    $("#seller-active").checked = true;
    $("#seller-save-btn").textContent = "Save seller";
    $("#seller-cancel-btn").hidden = true;
  }
  function editSeller(id) {
    const s = sellers.find((x) => String(x.id) === String(id));
    if (!s) return;
    editingSellerId = s.id;
    $("#seller-name").value = s.name || "";
    $("#seller-phone").value = s.phone || "";
    $("#seller-commission").value =
      s.commission_percent == null ? "" : s.commission_percent;
    $("#seller-login-email").value =
      s.login_email && !isSyntheticLoginEmail(s.login_email) ? s.login_email : "";
    $("#seller-phone-password").value = "";
    $("#seller-notes").value = s.notes || "";
    $("#seller-active").checked = s.active !== false;
    $("#seller-save-btn").textContent = "Update seller";
    $("#seller-cancel-btn").hidden = false;
    openAdminFolderFor($("#seller-form"));
    $("#seller-form").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  async function saveSeller() {
    const phonePassword = $("#seller-phone-password").value;
    const input = {
      name: $("#seller-name").value, phone: $("#seller-phone").value,
      commission_percent: $("#seller-commission").value,
      login_email: $("#seller-login-email").value,
      notes: $("#seller-notes").value, active: $("#seller-active").checked
    };
    const error = sellerError(input);
    if (error) { showMsg(error, false); return; }
    if (phonePassword && phonePassword.length < 6) {
      showMsg("Phone login password kurainjadhu 6 letters/numbers venum.", false); return;
    }
    if (phonePassword && !localPhoneNumber(input.phone)) {
      showMsg("Phone login-ku seller phone number sariya podunga (07x).", false); return;
    }
    if (!confirmEmailTypo(input.login_email)) {
      showMsg(emailTypoWarning(input.login_email), false); return;
    }
    if (!confirmWarnings([phoneWarning(input.phone)])) {
      showMsg(phoneWarning(input.phone), false); return;
    }
    const row = cleanSellerInput(input);
    try {
      let sellerId = editingSellerId;
      if (editingSellerId) {
        await api("/rest/v1/sellers?id=eq." + encodeURIComponent(editingSellerId), {
          method: "PATCH", headers: { Prefer: "return=minimal" },
          body: JSON.stringify(row)
        });
      } else {
        const created = await api("/rest/v1/sellers", {
          method: "POST", headers: { Prefer: "return=representation" },
          body: JSON.stringify(row)
        });
        sellerId = Array.isArray(created) && created[0] ? created[0].id : null;
      }
      let loginMsg = "";
      if (phonePassword && sellerId) {
        try {
          if (!(await ensureFreshSession()))
            throw new Error("Session mudinjiduchu — marubadiyum login pannunga.");
          const res = await fetch(DB.baseUrl() + "/functions/v1/invite-employee", {
            method: "POST",
            headers: { apikey: cfg.anonKey,
              Authorization: "Bearer " + session.access_token,
              "Content-Type": "application/json" },
            body: JSON.stringify({ kind: "seller-phone", seller_id: sellerId,
              phone: localPhoneNumber(input.phone), password: phonePassword })
          });
          const data = await res.json().catch(() => null);
          if (!res.ok || !data || data.ok !== true)
            throw new Error((data && data.error) || ("status " + res.status));
          loginMsg = " Phone login ready — seller phone number + password vechu login pannuvanga.";
        } catch (loginErr) {
          loginMsg = " Aana phone login ready aagala (" + loginErr.message +
            "). Muse kitta sollunga.";
        }
      }
      resetSellerForm();
      await refreshSellers();
      showMsg(row.name + " save aayiduchu! Product add/edit panna Seller select pannunga." + loginMsg,
        !loginMsg.includes("ready aagala"));
    } catch (e) { showMsg(e.message, false); }
  }
  async function toggleSeller(id) {
    const s = sellers.find((x) => String(x.id) === String(id));
    if (!s) return;
    try {
      await api("/rest/v1/sellers?id=eq." + encodeURIComponent(id), {
        method: "PATCH", headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ active: s.active === false })
      });
      await refreshSellers();
      showMsg(s.active !== false
        ? s.name + " inactive mark panniyachu."
        : s.name + " active mark panniyachu.", true);
    } catch (err) { showMsg(err.message, false); }
  }
  async function inviteSellerLogin(id) {
    const s = sellers.find((x) => String(x.id) === String(id));
    if (!s) return;
    const email = String(s.login_email || "").trim().toLowerCase();
    if (!email) {
      showMsg("Mudhal-la seller Edit panni login email podunga, Save seller pannunga. Apram Invite seller login tap pannunga.", false);
      editSeller(id); return;
    }
    if (s.active === false) {
      showMsg("Seller inactive irukku. Mudhal-la Active mark pannunga, apram invite pannunga.", false); return;
    }
    if (!confirmEmailTypo(email)) { showMsg(emailTypoWarning(email), false); return; }
    try {
      if (!(await ensureFreshSession())) throw new Error("Session mudinjiduchu — marubadiyum login pannunga.");
      const res = await fetch(DB.baseUrl() + "/functions/v1/invite-employee", {
        method: "POST",
        headers: { apikey: cfg.anonKey,
          Authorization: "Bearer " + session.access_token,
          "Content-Type": "application/json" },
        body: JSON.stringify({ email, kind: "seller", seller_id: s.id })
      });
      const data = await res.json().catch(() => null);
      const outcome = inviteOutcome(res.status, data, email);
      if (outcome.kind === "fallback")
        throw new Error("Seller invitation innum set aagala. Muse kitta sollunga — Edge Function update pannanum.");
      await refreshSellers();
      showMsg(outcome.kind === "error" ? outcome.message
        : s.name + " seller login ready! Invitation email poayiduchu — seller password set panni login pannuvanga. Commission seller-ku theriyaadhu.",
        outcome.kind !== "error");
    } catch (err) { showMsg(err.message, false); }
  }
  async function removeSellerLogin(id) {
    const s = sellers.find((x) => String(x.id) === String(id));
    if (!s || !window.confirm(s.name + " seller login remove pannalama? Avanga marubadiyum login panna mudiyaadhu. Products apdiye irukkum.")) return;
    try {
      try {
        await api("/rest/v1/sellers?id=eq." + encodeURIComponent(id), {
          method: "PATCH", headers: { Prefer: "return=minimal" },
          body: JSON.stringify({ login_email: null, phone_login_email: null })
        });
      } catch (e0) {
        if (!/phone_login_email/.test(e0.message)) throw e0;
        await api("/rest/v1/sellers?id=eq." + encodeURIComponent(id), {
          method: "PATCH", headers: { Prefer: "return=minimal" },
          body: JSON.stringify({ login_email: null })
        });
      }
      await refreshSellers();
      showMsg(s.name + " seller login remove panniyachu.", true);
    } catch (err) { showMsg(err.message, false); }
  }
  async function deleteSeller(id) {
    const s = sellers.find((x) => String(x.id) === String(id));
    if (!window.confirm((s ? s.name + " " : "") +
      "seller delete pannalama? Avanga products JAARA own aayidum, pazhaya bill commission history apdiye irukkum.")) return;
    try {
      await api("/rest/v1/sellers?id=eq." + encodeURIComponent(id), { method: "DELETE" });
      if (String(editingSellerId) === String(id)) resetSellerForm();
      await refreshSellers();
      showMsg("Seller delete panniyachu.", true);
    } catch (err) { showMsg(err.message, false); }
  }

  // ---------- employees (private, admin only) ----------
  // Staff details: name, phone, role, salary, joined date, notes.
  // The employees table has no anon access at all.
  const EMPLOYEE_ROLES = ["packing", "delivery", "help", "other"];
  const employeeRoleLabel = (r) => ({
    packing: "Packing", delivery: "Delivery", help: "Help", other: "Other"
  }[String(r || "").trim().toLowerCase()] || String(r || "Other"));
  function cleanEmployeeInput(input) {
    const v = input || {};
    const name = String(v.name || "").trim().slice(0, 80);
    const phone = String(v.phone || "").trim().slice(0, 20);
    const roleText = String(v.role_text || "").trim().slice(0, 40);
    const roleSel = String(v.role || "other").trim().toLowerCase();
    const role = roleText || (EMPLOYEE_ROLES.includes(roleSel) ? roleSel : "other");
    const salaryRaw = String(v.monthly_salary == null ? "" : v.monthly_salary).trim();
    const salary = salaryRaw === "" ? null : Math.round(Number(salaryRaw));
    const joined = String(v.joined_date || "").trim();
    const rateRaw = String(v.hourly_rate == null ? "" : v.hourly_rate).trim();
    const loginEmail = String(v.login_email || "").trim().toLowerCase().slice(0, 120);
    // Bank details: admin-only (employees table RLS), for salary
    // payment. Never shown to employee/customer/shop.
    const bankName = String(v.bank_name || "").trim().slice(0, 80);
    const bankBranch = String(v.bank_branch || "").trim().slice(0, 80);
    const bankAccountName = String(v.bank_account_name || "").trim().slice(0, 100);
    const bankAccountNumber = String(v.bank_account_number || "").trim().slice(0, 34);
    return {
      name, phone, role,
      monthly_salary: salary,
      hourly_rate: rateRaw === "" ? null : Math.round(Number(rateRaw)),
      login_email: loginEmail || null,
      bank_name: bankName, bank_branch: bankBranch,
      bank_account_name: bankAccountName,
      bank_account_number: bankAccountNumber,
      joined_date: /^\d{4}-\d{2}-\d{2}$/.test(joined) ? joined : null,
      active: v.active !== false,
      notes: String(v.notes || "").trim().slice(0, 500)
    };
  }
  function employeeError(input) {
    const v = input || {};
    if (!String(v.name || "").trim()) return "Employee name podunga.";
    const phone = String(v.phone || "").trim();
    if (phone && !normalizePhone(phone))
      return "Phone number sariya podunga (e.g. 0771234567), illa empty vidunga.";
    const salaryRaw = String(v.monthly_salary == null ? "" : v.monthly_salary).trim();
    if (salaryRaw !== "" && (!Number.isFinite(Number(salaryRaw)) || Number(salaryRaw) < 0))
      return "Salary LKR amount sariya podunga, illa empty vidunga.";
    const joined = String(v.joined_date || "").trim();
    if (joined && !/^\d{4}-\d{2}-\d{2}$/.test(joined))
      return "Join panna date sariya podunga, illa empty vidunga.";
    const rateRaw = String(v.hourly_rate == null ? "" : v.hourly_rate).trim();
    if (rateRaw !== "" && (!Number.isFinite(Number(rateRaw)) || Number(rateRaw) < 0))
      return "Hourly salary LKR amount sariya podunga, illa empty vidunga.";
    const loginEmail = String(v.login_email || "").trim();
    if (loginEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginEmail))
      return "Login email sariya podunga (e.g. kumar@example.com), illa empty vidunga.";
    const bankAccountNumber = String(v.bank_account_number || "").trim();
    if (bankAccountNumber &&
        (!/^[0-9][0-9 -]*$/.test(bankAccountNumber) ||
         bankAccountNumber.replace(/\D/g, "").length < 4))
      return "Bank account number sariya podunga (numbers mattum), illa empty vidunga.";
    return "";
  }
  // Monthly salary bill: active employees only, missing salary = 0.
  function salaryTotal(list) {
    return (Array.isArray(list) ? list : [])
      .filter((e) => e && e.active !== false)
      .reduce((sum, e) => sum + Math.max(0, Math.round(Number(e.monthly_salary) || 0)), 0);
  }
  // ---------- leave + salary deduction ----------
  // Employee requests leave (date + reason) from own login; admin
  // approves/rejects. Approved leave days in the current month
  // deduct monthly_salary / 30 per day from a monthly-salary
  // employee. Part-time hourly pay is unchanged (hours x rate).
  const LEAVE_STATUSES = ["pending", "approved", "rejected"];
  const cleanLeaveStatus = (s) =>
    LEAVE_STATUSES.includes(String(s || "").trim().toLowerCase())
      ? String(s).trim().toLowerCase() : "pending";
  function cleanLeaveInput(input) {
    const v = input || {};
    const date = String(v.leave_date || "").trim();
    return {
      leave_date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "",
      reason: String(v.reason || "").trim().slice(0, 300)
    };
  }
  function leaveError(input) {
    const v = cleanLeaveInput(input);
    if (!v.leave_date) return "Leave date select pannunga.";
    if (!v.reason) return "Leave reason podunga.";
    return "";
  }
  // Approved leave days for one login email in a given month
  // (default: current local month). leave_date is YYYY-MM-DD.
  function approvedLeaveDays(rows, email, nowMs) {
    const now = new Date(Number.isFinite(nowMs) ? nowMs : Date.now());
    const prefix = now.getFullYear() + "-" +
      String(now.getMonth() + 1).padStart(2, "0") + "-";
    const whoList = (Array.isArray(email) ? email : [email])
      .map((x) => String(x || "").trim().toLowerCase()).filter(Boolean);
    if (!whoList.length) return 0;
    return (Array.isArray(rows) ? rows : []).filter((r) => r &&
      whoList.includes(String(r.employee_email || "").trim().toLowerCase()) &&
      cleanLeaveStatus(r.status) === "approved" &&
      String(r.leave_date || "").startsWith(prefix)).length;
  }
  // Monthly pay after approved-leave deduction. No monthly salary
  // (part-time hourly) = null here; hourly report stays as before.
  function monthlyPayDue(employee, rows, nowMs) {
    const e = employee || {};
    if (e.monthly_salary == null) return null;
    const salary = Math.max(0, Math.round(Number(e.monthly_salary) || 0));
    const days = approvedLeaveDays(rows, employeeLoginEmails(e), nowMs);
    const deduction = Math.min(salary, Math.round(salary / 30 * days));
    return { salary, days, deduction, payDue: salary - deduction };
  }
  // Own salary (my_salary RPC row): monthly + leave deduction,
  // and/or part-time hours x rate. RPC returns ONLY the caller's
  // linked record (login_email = JWT email) — no bank, no others.
  function cleanMySalary(row) {
    const r = Array.isArray(row) ? row[0] : row;
    if (!r || typeof r !== "object") return null;
    const num = (x) => x == null || !Number.isFinite(Number(x)) ? null
      : Math.max(0, Number(x));
    const monthly = num(r.monthly_salary) == null ? null : Math.round(num(r.monthly_salary));
    const rate = num(r.hourly_rate) == null ? null : Math.round(num(r.hourly_rate));
    const days = Math.max(0, Math.round(num(r.approved_leave_days) || 0));
    const hours = Math.round((num(r.work_hours_month) || 0) * 100) / 100;
    const deduction = monthly == null ? null
      : Math.min(monthly, Math.round(monthly / 30 * days));
    return { linked: r.linked === true, monthlySalary: monthly,
      hourlyRate: rate, leaveDays: days, deduction,
      payDue: monthly == null ? null : monthly - deduction,
      hours, hourlyPay: rate == null ? null : Math.round(hours * rate) };
  }
  const sortEmployees = (list) => [...(Array.isArray(list) ? list : [])].sort((a, b) => {
    if ((a.active !== false) !== (b.active !== false)) return a.active !== false ? -1 : 1;
    return String(a.name || "").localeCompare(String(b.name || ""));
  });
  window.JAARA_ADMIN_EMPLOYEES = { EMPLOYEE_ROLES, employeeRoleLabel,
    cleanEmployeeInput, employeeError, salaryTotal, sortEmployees,
    LEAVE_STATUSES, cleanLeaveStatus, cleanLeaveInput, leaveError,
    approvedLeaveDays, monthlyPayDue, cleanMySalary,
    emailTypoSuggestion, emailTypoWarning };
  // ---------- employee ID card ----------
  // Raji demo paarhtu approve pannina design real admin-la:
  // employee photo (private bucket, compressed ~100 KB) + name /
  // role / ID number / phone / joined date -> plum-gold card
  // front + back preview, Download PNG (phone-la save / print).
  // Card canvas phone-laye ready aagum — server storage illa.
  // Photo path deterministic: <employee-id>.jpg in the PRIVATE
  // employee-photos bucket. RLS: admin ellaame; employee own
  // photo mattum (my_employee_photo_name). Customer/anon: illa.
  const ID_PHOTO_BUCKET = "employee-photos";
  const ID_PHOTO_MAX_BYTES = 110 * 1024; // about 100 KB
  const employeePhotoPath = (id) =>
    /^[0-9a-f-]{36}$/i.test(String(id || "")) ? String(id).toLowerCase() + ".jpg" : "";
  const employeeIdCode = (id) => {
    const clean = String(id || "").replace(/[^0-9a-z]/gi, "").slice(0, 6).toUpperCase();
    return clean ? "JR-" + clean : "JR-EMPLOYEE";
  };
  const employeeInitials = (name) =>
    String(name || "?").trim().split(/\s+/).slice(0, 2)
      .map((w) => w.charAt(0).toUpperCase()).join("") || "?";
  function idCardData(emp) {
    const e = emp || {};
    return {
      id: e.id || "", name: String(e.name || "Employee").trim() || "Employee",
      role: employeeRoleLabel(e.role), phone: String(e.phone || "").trim(),
      joined: String(e.joined_date || "").trim(),
      active: e.active !== false,
      code: employeeIdCode(e.id),
      photoPath: String(e.photo_path || "").trim() || employeePhotoPath(e.id)
    };
  }
  // Own ID card (my_id_card RPC row): ONLY the caller's linked
  // record — name/role/phone/joined/photo, no salary, no bank.
  function cleanMyIdCard(row) {
    const r = Array.isArray(row) ? row[0] : row;
    if (!r || typeof r !== "object") return null;
    return { linked: r.linked === true, ...idCardData(r) };
  }
  if (typeof window !== "undefined")
    window.JAARA_ID_CARD = { ID_PHOTO_BUCKET, ID_PHOTO_MAX_BYTES,
      employeePhotoPath, employeeIdCode, employeeInitials,
      idCardData, cleanMyIdCard };
  // Centre square crop, max 600px, JPEG quality step-down until
  // about 100 KB — phone photo (3-8 MB) storage sapdaadhu.
  async function compressIdPhoto(file) {
    const bitmap = await createImageBitmap(file);
    const crop = squareCropRect(bitmap.width, bitmap.height);
    const out = Math.min(600, crop.size);
    const canvas = document.createElement("canvas");
    canvas.width = out; canvas.height = out;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, out, out);
    ctx.drawImage(bitmap, crop.x, crop.y, crop.size, crop.size, 0, 0, out, out);
    return canvasToIdBlob(canvas);
  }
  async function uploadEmployeePhoto(file, employeeId, alreadyCropped) {
    const path = employeePhotoPath(employeeId);
    if (!path) throw new Error("Employee save aanadhum photo upload pannunga.");
    if (!(await ensureFreshSession()))
      throw new Error("Session mudinjiduchu — marubadiyum login pannunga.");
    const blob = alreadyCropped ? file : await compressIdPhoto(file);
    const res = await fetch(DB.baseUrl() + "/storage/v1/object/" +
      ID_PHOTO_BUCKET + "/" + path, {
      method: "POST",
      headers: {
        apikey: cfg.anonKey,
        Authorization: "Bearer " + session.access_token,
        "Content-Type": "image/jpeg", "x-upsert": "true"
      },
      body: blob
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error("Photo upload fail: " + (data.message || res.status) +
        " — ID card SQL step run aayirukka-nu check pannunga.");
    }
    return path;
  }
  // ---------- employee photo crop (drag + pinch/buttons) ----------
  // Raji ketta maadhiri: photo select panna crop box varum.
  // Finger drag = move, pinch / + - button = zoom. Confirm
  // panna 600x600 JPEG, about 100 KB. Admin + employee rendu
  // upload-um indha oru box dhaan use pannum.
  const CROP_VIEW = 320;
  function cropInitial(w, h, view) {
    const scale = Math.max(view / w, view / h);
    return { w, h, view, scale, minScale: scale,
      x: (view - w * scale) / 2, y: (view - h * scale) / 2 };
  }
  function cropClamp(s) {
    const maxScale = s.minScale * 5;
    s.scale = Math.min(maxScale, Math.max(s.minScale, s.scale));
    s.x = Math.min(0, Math.max(s.view - s.w * s.scale, s.x));
    s.y = Math.min(0, Math.max(s.view - s.h * s.scale, s.y));
    return s;
  }
  function cropZoomAt(s, factor, cx, cy) {
    const old = s.scale;
    const next = Math.min(s.minScale * 5, Math.max(s.minScale, old * factor));
    const k = next / old;
    s.x = cx - (cx - s.x) * k;
    s.y = cy - (cy - s.y) * k;
    s.scale = next;
    return cropClamp(s);
  }
  function cropSourceRect(s) {
    const size = s.view / s.scale;
    return { x: Math.max(0, -s.x / s.scale),
      y: Math.max(0, -s.y / s.scale), size };
  }
  if (typeof window !== "undefined")
    window.JAARA_PHOTO_CROP = { CROP_VIEW, cropInitial, cropClamp,
      cropZoomAt, cropSourceRect };
  async function canvasToIdBlob(canvas) {
    let blob = null;
    for (const q of [0.82, 0.72, 0.62, 0.52, 0.42]) {
      blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", q));
      if (blob && blob.size <= ID_PHOTO_MAX_BYTES) break;
    }
    if (!blob) throw new Error("Photo ready panna mudiyala — vera photo try pannunga.");
    return blob;
  }
  let cropState = null, cropResolve = null, cropUrl = "";
  function renderCrop() {
    if (!cropState) return;
    const img = $("#photo-crop-img");
    img.style.width = (cropState.w * cropState.scale) + "px";
    img.style.height = (cropState.h * cropState.scale) + "px";
    img.style.left = cropState.x + "px";
    img.style.top = cropState.y + "px";
  }
  function closePhotoCrop(result) {
    $("#photo-crop-modal").hidden = true;
    if (cropUrl && window.URL && URL.revokeObjectURL) URL.revokeObjectURL(cropUrl);
    cropUrl = ""; cropState = null;
    const done = cropResolve; cropResolve = null;
    if (done) done(result || null);
  }
  function openPhotoCrop(file) {
    if (!file) return Promise.resolve(null);
    return new Promise((resolve) => {
      cropResolve = resolve;
      cropUrl = URL.createObjectURL(file);
      const img = $("#photo-crop-img");
      img.onload = () => {
        const stage = $("#photo-crop-stage");
        const view = stage.clientWidth || CROP_VIEW;
        cropState = cropInitial(img.naturalWidth, img.naturalHeight, view);
        $("#photo-crop-modal").hidden = false;
        // Stage size modal open aanadhum dhaan theriyum.
        cropState.view = stage.clientWidth || view;
        cropState = cropInitial(img.naturalWidth, img.naturalHeight, cropState.view);
        renderCrop();
      };
      img.onerror = () => { showMsg("Photo open panna mudiyala — vera photo try pannunga.", false); closePhotoCrop(null); };
      img.src = cropUrl;
    });
  }
  async function confirmPhotoCrop() {
    if (!cropState) { closePhotoCrop(null); return; }
    try {
      const rect = cropSourceRect(cropState);
      const out = 600;
      const canvas = document.createElement("canvas");
      canvas.width = out; canvas.height = out;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, out, out);
      ctx.drawImage($("#photo-crop-img"), rect.x, rect.y, rect.size, rect.size, 0, 0, out, out);
      closePhotoCrop(await canvasToIdBlob(canvas));
    } catch (e) { showMsg(e.message, false); closePhotoCrop(null); }
  }
  function setupPhotoCrop() {
    const stage = $("#photo-crop-stage");
    if (!stage) return;
    const pointers = new Map();
    let lastDist = 0;
    stage.addEventListener("pointerdown", (e) => {
      stage.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      lastDist = 0;
    });
    stage.addEventListener("pointermove", (e) => {
      if (!cropState || !pointers.has(e.pointerId)) return;
      const prev = pointers.get(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        cropState.x += e.clientX - prev.x;
        cropState.y += e.clientY - prev.y;
        cropClamp(cropState);
      } else if (pointers.size === 2) {
        const pts = [...pointers.values()];
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        const box = stage.getBoundingClientRect();
        const cx = (pts[0].x + pts[1].x) / 2 - box.left;
        const cy = (pts[0].y + pts[1].y) / 2 - box.top;
        if (lastDist > 0 && dist > 0) cropZoomAt(cropState, dist / lastDist, cx, cy);
        lastDist = dist;
      }
      renderCrop();
    });
    const endPointer = (e) => { pointers.delete(e.pointerId); lastDist = 0; };
    stage.addEventListener("pointerup", endPointer);
    stage.addEventListener("pointercancel", endPointer);
    stage.addEventListener("wheel", (e) => {
      if (!cropState) return;
      e.preventDefault();
      const box = stage.getBoundingClientRect();
      cropZoomAt(cropState, e.deltaY < 0 ? 1.1 : 0.9,
        e.clientX - box.left, e.clientY - box.top);
      renderCrop();
    }, { passive: false });
    $("#photo-crop-zoom-in").addEventListener("click", () => {
      if (cropState) { cropZoomAt(cropState, 1.25, cropState.view / 2, cropState.view / 2); renderCrop(); }
    });
    $("#photo-crop-zoom-out").addEventListener("click", () => {
      if (cropState) { cropZoomAt(cropState, 0.8, cropState.view / 2, cropState.view / 2); renderCrop(); }
    });
    $("#photo-crop-reset").addEventListener("click", () => {
      if (cropState) {
        cropState = cropInitial(cropState.w, cropState.h, cropState.view);
        renderCrop();
      }
    });
    $("#photo-crop-cancel").addEventListener("click", () => closePhotoCrop(null));
    $("#photo-crop-use").addEventListener("click", confirmPhotoCrop);
  }
  async function deleteEmployeePhoto(employeeId) {
    const path = employeePhotoPath(employeeId);
    if (!path || !(await ensureFreshSession())) return;
    await fetch(DB.baseUrl() + "/storage/v1/object/" +
      ID_PHOTO_BUCKET + "/" + path, {
      method: "DELETE",
      headers: { apikey: cfg.anonKey,
        Authorization: "Bearer " + session.access_token }
    }).catch(() => {});
  }
  // Private bucket: short signed link mattum, public URL illa.
  async function signedEmployeePhotoUrl(path) {
    if (!path || !(await ensureFreshSession())) return "";
    try {
      const res = await fetch(DB.baseUrl() + "/storage/v1/object/sign/" +
        ID_PHOTO_BUCKET + "/" + path, {
        method: "POST",
        headers: { apikey: cfg.anonKey,
          Authorization: "Bearer " + session.access_token,
          "Content-Type": "application/json" },
        body: JSON.stringify({ expiresIn: 3600 })
      });
      if (!res.ok) return "";
      const data = await res.json().catch(() => ({}));
      const signed = data.signedURL || data.signedUrl || "";
      return signed ? DB.baseUrl() + "/storage/v1" + signed : "";
    } catch (e) { return ""; }
  }
  const loadCardImage = (src) => new Promise((resolve) => {
    if (!src) { resolve(null); return; }
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
  let idLogoImg = null;
  async function idCardImages(data) {
    if (!idLogoImg) idLogoImg = await loadCardImage("./assets/icon-192.png");
    const url = data && data.photoPath
      ? await signedEmployeePhotoUrl(data.photoPath) : "";
    return { logo: idLogoImg, photo: await loadCardImage(url) };
  }
  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function drawIdCard(canvas, data, side, images) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, "#5e123d"); grad.addColorStop(1, "#8a1c5c");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#c9a24b"; ctx.lineWidth = 6;
    roundRectPath(ctx, 18, 18, W - 36, H - 36, 36); ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.textAlign = "left";
    const logo = images && images.logo;
    if (logo) {
      ctx.save();
      roundRectPath(ctx, 56, 48, 104, 104, 24); ctx.clip();
      ctx.drawImage(logo, 56, 48, 104, 104);
      ctx.restore();
    }
    ctx.font = "800 64px system-ui, sans-serif";
    ctx.fillText("JAARA", 184, 108);
    ctx.fillStyle = "#e8c87a"; ctx.font = "600 30px system-ui, sans-serif";
    ctx.fillText("Online Shopping Sri Lanka", 186, 148);
    const ID_L = {
      en: { title: "Employee ID Card", name: "Name", phone: "Phone", joined: "Joined",
        back1: "This card is for JAARA employees only.",
        back2: "If found, please contact jaara.lk.", active: "● ACTIVE", inactive: "● INACTIVE" },
      ta: { title: "ஊழியர் அடையாள அட்டை", name: "பெயர்", phone: "தொலைபேசி", joined: "சேர்ந்த தேதி",
        back1: "இந்த அட்டை JAARA ஊழியர்களுக்கு மட்டும்.",
        back2: "கிடைத்தால் jaara.lk-இல் தெரிவிக்கவும்.", active: "● பணியில் உள்ளார்", inactive: "● பணியில் இல்லை" },
      si: { title: "සේවක හැඳුනුම් කාඩ්පත", name: "නම", phone: "දුරකථනය", joined: "එක් වූ දිනය",
        back1: "මෙම කාඩ්පත JAARA සේවකයින් සඳහා පමණි.",
        back2: "හමු වුවහොත් jaara.lk වෙත දන්වන්න.", active: "● සේවයේ සිටී", inactive: "● සේවයේ නැත" }
    }[empLang] || {};
    if (side === "back") {
      ctx.fillStyle = "#ffffff"; ctx.font = "800 44px system-ui, sans-serif";
      ctx.fillText(ID_L.title, 56, 252);
      ctx.font = "400 34px system-ui, sans-serif";
      const lines = [
        ID_L.name + ": " + data.name,
        "ID: " + data.code,
        data.phone ? ID_L.phone + ": " + data.phone : "",
        data.joined ? ID_L.joined + ": " + data.joined : "",
        "",
        ID_L.back1,
        ID_L.back2
      ].filter((l, i) => l || i === 4);
      lines.forEach((line, i) => ctx.fillText(line, 56, 322 + i * 50));
      ctx.fillStyle = "#e8c87a"; ctx.font = "800 40px system-ui, sans-serif";
      ctx.fillText("jaara.lk", 56, H - 64);
      return;
    }
    // Front: photo left, details right.
    const px = 56, py = 196, ps = 340;
    ctx.save();
    roundRectPath(ctx, px, py, ps, ps, 28); ctx.clip();
    const photo = images && images.photo;
    if (photo) ctx.drawImage(photo, px, py, ps, ps);
    else {
      ctx.fillStyle = "#fdf7ee"; ctx.fillRect(px, py, ps, ps);
      ctx.fillStyle = "#5e123d"; ctx.textAlign = "center";
      ctx.font = "800 150px system-ui, sans-serif";
      ctx.fillText(employeeInitials(data.name), px + ps / 2, py + ps / 2 + 54);
      ctx.textAlign = "left";
    }
    ctx.restore();
    ctx.strokeStyle = "#c9a24b"; ctx.lineWidth = 5;
    roundRectPath(ctx, px, py, ps, ps, 28); ctx.stroke();
    const tx = 448;
    ctx.fillStyle = "#ffffff"; ctx.font = "800 58px system-ui, sans-serif";
    ctx.fillText(data.name.slice(0, 22), tx, 268);
    ctx.fillStyle = "#e8c87a"; ctx.font = "700 40px system-ui, sans-serif";
    ctx.fillText(data.role.slice(0, 26), tx, 330);
    ctx.fillStyle = "#ffffff"; ctx.font = "400 36px system-ui, sans-serif";
    ctx.fillText("ID: " + data.code, tx, 404);
    if (data.phone) ctx.fillText(data.phone, tx, 462);
    if (data.joined) ctx.fillText(ID_L.joined + ": " + data.joined, tx, 520);
    ctx.fillStyle = data.active ? "#7be2a8" : "#ffb3ab";
    ctx.font = "800 34px system-ui, sans-serif";
    ctx.fillText(data.active ? ID_L.active : ID_L.inactive, tx, 578);
  }
  async function renderIdCardPair(frontSel, backSel, data) {
    const images = await idCardImages(data);
    drawIdCard($(frontSel), data, "front", images);
    drawIdCard($(backSel), data, "back", images);
  }
  function downloadIdCard(canvasSel, filename) {
    const canvas = $(canvasSel);
    if (!canvas) return;
    const done = (url) => {
      const a = document.createElement("a");
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      showMsg("ID card PNG download aayiduchu 🪪 Phone-la save aagum, print pannalam.", true);
    };
    if (canvas.toBlob) canvas.toBlob((blob) => {
      if (blob && window.URL && URL.createObjectURL)
        done(URL.createObjectURL(blob));
      else done(canvas.toDataURL("image/png"));
    }, "image/png");
    else done(canvas.toDataURL("image/png"));
  }
  function syncIdCardSelect() {
    const sel = $("#id-card-employee");
    if (!sel) return;
    const keep = sel.value;
    sel.innerHTML = employees.length
      ? sortEmployees(employees).map((e) =>
          `<option value="${esc(e.id)}">${esc(e.name)} — ${esc(employeeRoleLabel(e.role))}</option>`).join("")
      : '<option value="">Innum employee illa</option>';
    if (keep && employees.some((e) => String(e.id) === keep)) sel.value = keep;
  }
  async function renderAdminIdCard() {
    syncIdCardSelect();
    const sel = $("#id-card-employee");
    const emp = employees.find((e) => String(e.id) === String(sel && sel.value))
      || sortEmployees(employees)[0] || null;
    await renderIdCardPair("#id-card-front", "#id-card-back",
      idCardData(emp || { name: "Employee name" }));
  }
  async function renderMyIdCard() {
    const body = $("#my-id-body");
    if (!body) return;
    if (!myIdCard) {
      body.innerHTML = '<p class="hint">ID card innum set aagala. Raji kitta sollunga.</p>';
      return;
    }
    if (!myIdCard.linked) {
      body.innerHTML = '<p class="hint">Unga employee details innum indha login-oda link aagala. Raji kitta sollunga — employee form-la unga login email podanum. Apram unga ID card inga varum.</p>';
      await renderIdCardPair("#my-id-front", "#my-id-back",
        idCardData({ name: empT("Unga peru") }));
      return;
    }
    body.innerHTML = `<p class="hint" style="font-size:16px"><strong>${esc(myIdCard.name)}</strong> • ${esc(myIdCard.role)} • ID: ${esc(myIdCard.code)}</p>`;
    await renderIdCardPair("#my-id-front", "#my-id-back", myIdCard);
  }
  async function refreshMyIdCard() {
    if (userRole !== "employee") return;
    try {
      myIdCard = cleanMyIdCard(await api("/rest/v1/rpc/my_id_card",
        { method: "POST", body: "{}" }));
    } catch (e) { myIdCard = null; }
    await renderMyIdCard();
  }
  async function uploadMyIdPhoto(file) {
    if (!file) return;
    if (!myIdCard || !myIdCard.linked) {
      showMsg("Mudhal-la Raji unga login email-a employee form-la link pannanum.", false);
      return;
    }
    try {
      const cropped = await openPhotoCrop(file);
      $("#my-id-photo-file").value = "";
      if (!cropped) return;
      await uploadEmployeePhoto(cropped, myIdCard.id, true);
      showMsg("Photo save aayiduchu 🪪 Pudhu ID card paarunga — Download PNG pannalam.", true);
      await refreshMyIdCard();
    } catch (e) { showMsg(e.message, false); }
  }
  function renderEmployees() {
    const active = employees.filter((e) => e.active !== false).length;
    $("#employee-count").textContent = employees.length
      ? active + " active / " + employees.length + " total" : "";
    const payDueTotal = employees.filter((e) => e.active !== false)
      .reduce((sum, e) => {
        const p = monthlyPayDue(e, leaveRequests);
        return sum + (p ? p.payDue : 0);
      }, 0);
    $("#salary-total").textContent = employees.length
      ? "Maasa salary total (active mattum): " + money(salaryTotal(employees)) +
        " • Leave kazhinju koduka vendiyadhu: " + money(payDueTotal) : "";
    $("#employee-list").innerHTML = employees.length ? sortEmployees(employees).map((e) => {
      const phone = normalizePhone(e.phone);
      const pay = monthlyPayDue(e, leaveRequests);
      const bankLine = [e.bank_name, e.bank_branch, e.bank_account_name,
        e.bank_account_number].filter((x) => String(x || "").trim()).join(" • ");
      return `
      <div class="review">
        <strong>${esc(e.name)}</strong>
        <span class="pill ${e.active !== false ? "live" : "off"}">${e.active !== false ? "Active" : "Inactive"}</span>
        <span class="pill">${esc(employeeRoleLabel(e.role))}</span><br>
        <small>${esc(e.phone || "")}${e.monthly_salary != null ? " • Salary " + money(e.monthly_salary) + " / maasam" : ""}${e.hourly_rate != null ? " • " + money(e.hourly_rate) + " / hour" : ""}${e.phone_login_email ? " • Phone login: " + esc(loginDisplay(e.phone_login_email)) : ""}${e.login_email && !isSyntheticLoginEmail(e.login_email) ? " • Login: " + esc(e.login_email) : ""}${e.joined_date ? " • Join: " + esc(e.joined_date) : ""}</small>
        ${bankLine ? `<br><small>🏦 Bank: ${esc(bankLine)}</small>` : ""}
        ${pay ? `<br><small>🏖️ Indha maasam approved leave: ${pay.days} naal${pay.deduction ? " • Kazhivu " + money(pay.deduction) : ""} • <strong>Pay due: ${money(pay.payDue)}</strong></small>` : ""}
        ${e.notes ? `<p>${esc(e.notes)}</p>` : ""}
        <div class="top-actions">
          ${phone ? `<a class="small" href="https://wa.me/${esc(phone)}" target="_blank" rel="noopener">WhatsApp</a>
          <a class="small" href="${esc(waLoginLink(e, "employee"))}" target="_blank" rel="noopener">💬 WhatsApp login link</a>
          <a class="small" href="${esc(smsLoginLink(e, "employee"))}">📩 SMS login link</a>
          <a class="small" href="tel:+${esc(phone)}">Call</a>` : ""}
          <button type="button" class="small" data-employee-idcard="${esc(e.id)}">🪪 ID card</button>
          <button type="button" class="small" data-employee-edit="${esc(e.id)}">Edit</button>
          <button type="button" class="small" data-employee-toggle="${esc(e.id)}">${e.active !== false ? "Inactive mark" : "Active mark"}</button>
          <button type="button" class="small danger" data-employee-delete="${esc(e.id)}">Delete</button>
        </div>
      </div>`;
    }).join("")
      : '<p class="hint">Innum employee add pannala. Mela form-la name podunga, Save employee tap pannunga.</p>';
    $("#employee-list").querySelectorAll("[data-employee-edit]").forEach((b) =>
      b.addEventListener("click", () => editEmployee(b.dataset.employeeEdit)));
    $("#employee-list").querySelectorAll("[data-employee-idcard]").forEach((b) =>
      b.addEventListener("click", async () => {
        const sel = $("#id-card-employee");
        if (sel) sel.value = b.dataset.employeeIdcard;
        await renderAdminIdCard();
        openAdminFolderFor($("#id-card-employee"));
        $("#id-card-employee").scrollIntoView({ behavior: "smooth", block: "start" });
      }));
    renderAdminIdCard();
    $("#employee-list").querySelectorAll("[data-employee-toggle]").forEach((b) =>
      b.addEventListener("click", () => toggleEmployee(b.dataset.employeeToggle)));
    $("#employee-list").querySelectorAll("[data-employee-delete]").forEach((b) =>
      b.addEventListener("click", () => deleteEmployee(b.dataset.employeeDelete)));
  }
  async function refreshEmployees() {
    try {
      employees = await api("/rest/v1/employees?select=*&order=created_at.desc&limit=500");
      await refreshLeaveRequests();
      renderEmployees();
      await refreshWorkSessions();
      await refreshStaffLogins();
    } catch (e) {
      employees = [];
      $("#employee-count").textContent = "";
      $("#salary-total").textContent = "";
      $("#employee-list").innerHTML =
        '<p class="hint">Employees innum set aagala. Muse kitta sollunga — oru SQL step pannanum.</p>';
    }
  }
  function resetEmployeeForm() {
    editingEmployeeId = null;
    ["#e-name", "#e-phone", "#e-role-text", "#e-salary", "#e-hourly-rate", "#e-login-email", "#e-phone-password", "#e-joined", "#e-notes", "#e-bank-name", "#e-bank-branch", "#e-bank-account-name", "#e-bank-account-number"]
      .forEach((sel) => { $(sel).value = ""; });
    $("#e-role").value = "packing";
    $("#e-active").checked = true;
    $("#e-photo-file").value = "";
    pendingEmployeePhotoBlob = null;
    $("#e-photo-remove").checked = false;
    $("#e-photo-preview").hidden = true;
    $("#e-photo-preview").removeAttribute("src");
    $("#employee-save-btn").textContent = "Save employee";
    $("#employee-cancel-btn").hidden = true;
  }
  function editEmployee(id) {
    const e = employees.find((x) => String(x.id) === String(id));
    if (!e) return;
    editingEmployeeId = e.id;
    $("#e-name").value = e.name || "";
    $("#e-phone").value = e.phone || "";
    const role = String(e.role || "other").toLowerCase();
    if (EMPLOYEE_ROLES.includes(role)) { $("#e-role").value = role; $("#e-role-text").value = ""; }
    else { $("#e-role").value = "other"; $("#e-role-text").value = e.role || ""; }
    $("#e-salary").value = e.monthly_salary == null ? "" : e.monthly_salary;
    $("#e-hourly-rate").value = e.hourly_rate == null ? "" : e.hourly_rate;
    $("#e-login-email").value =
      e.login_email && !isSyntheticLoginEmail(e.login_email) ? e.login_email : "";
    $("#e-phone-password").value = "";
    $("#e-bank-name").value = e.bank_name || "";
    $("#e-bank-branch").value = e.bank_branch || "";
    $("#e-bank-account-name").value = e.bank_account_name || "";
    $("#e-bank-account-number").value = e.bank_account_number || "";
    $("#e-joined").value = e.joined_date || "";
    $("#e-notes").value = e.notes || "";
    $("#e-active").checked = e.active !== false;
    $("#e-photo-file").value = "";
    pendingEmployeePhotoBlob = null;
    $("#e-photo-remove").checked = false;
    $("#e-photo-preview").hidden = true;
    signedEmployeePhotoUrl(idCardData(e).photoPath).then((url) => {
      if (url && String(editingEmployeeId) === String(e.id)) {
        $("#e-photo-preview").src = url;
        $("#e-photo-preview").hidden = false;
      }
    });
    $("#employee-save-btn").textContent = "Update employee";
    $("#employee-cancel-btn").hidden = false;
    openAdminFolderFor($("#employee-form"));
    $("#employee-form").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  async function saveEmployee() {
    const input = {
      name: $("#e-name").value, phone: $("#e-phone").value,
      role: $("#e-role").value, role_text: $("#e-role-text").value,
      monthly_salary: $("#e-salary").value, hourly_rate: $("#e-hourly-rate").value,
      login_email: $("#e-login-email").value, joined_date: $("#e-joined").value,
      bank_name: $("#e-bank-name").value, bank_branch: $("#e-bank-branch").value,
      bank_account_name: $("#e-bank-account-name").value,
      bank_account_number: $("#e-bank-account-number").value,
      notes: $("#e-notes").value, active: $("#e-active").checked
    };
    const phonePassword = $("#e-phone-password").value;
    const error = employeeError(input);
    if (error) { showMsg(error, false); return; }
    if (phonePassword && phonePassword.length < 6) {
      showMsg("Phone login password kurainjadhu 6 letters/numbers venum.", false); return;
    }
    if (phonePassword && !localPhoneNumber(input.phone)) {
      showMsg("Phone login-ku employee phone number sariya podunga (07x).", false); return;
    }
    if (!confirmEmailTypo(input.login_email)) {
      showMsg(emailTypoWarning(input.login_email), false); return;
    }
    const empWarnings = [phoneWarning(input.phone)].concat(bankWarning(input));
    if (!confirmWarnings(empWarnings)) {
      showMsg(empWarnings.filter(Boolean).join(" "), false); return;
    }
    const row = cleanEmployeeInput(input);
    const photoFile = pendingEmployeePhotoBlob || $("#e-photo-file").files[0] || null;
    const removePhoto = $("#e-photo-remove").checked;
    try {
      let employeeId = editingEmployeeId;
      if (editingEmployeeId) {
        await api("/rest/v1/employees?id=eq." + encodeURIComponent(editingEmployeeId), {
          method: "PATCH", headers: { Prefer: "return=minimal" },
          body: JSON.stringify(row)
        });
      } else {
        const created = await api("/rest/v1/employees", {
          method: "POST", headers: { Prefer: "return=representation" },
          body: JSON.stringify(row)
        });
        employeeId = Array.isArray(created) && created[0] ? created[0].id : null;
      }
      // ID card photo: compressed ~100 KB, private bucket.
      let photoMsg = "";
      try {
        if (removePhoto && employeeId) {
          await deleteEmployeePhoto(employeeId);
          await api("/rest/v1/employees?id=eq." + encodeURIComponent(employeeId), {
            method: "PATCH", headers: { Prefer: "return=minimal" },
            body: JSON.stringify({ photo_path: null })
          });
          photoMsg = " Photo remove panniyachu.";
        } else if (photoFile && employeeId) {
          const path = await uploadEmployeePhoto(photoFile, employeeId, !!pendingEmployeePhotoBlob);
          await api("/rest/v1/employees?id=eq." + encodeURIComponent(employeeId), {
            method: "PATCH", headers: { Prefer: "return=minimal" },
            body: JSON.stringify({ photo_path: path })
          });
          photoMsg = " Photo save aayiduchu 🪪 ID card folder-la paarunga.";
        }
      } catch (photoErr) {
        photoMsg = " Aana photo save aagala: " + photoErr.message;
      }
      let loginMsg = "";
      if (phonePassword && employeeId) {
        try {
          if (!(await ensureFreshSession()))
            throw new Error("Session mudinjiduchu — marubadiyum login pannunga.");
          const res = await fetch(DB.baseUrl() + "/functions/v1/invite-employee", {
            method: "POST",
            headers: { apikey: cfg.anonKey,
              Authorization: "Bearer " + session.access_token,
              "Content-Type": "application/json" },
            body: JSON.stringify({ kind: "employee-phone",
              employee_id: employeeId,
              phone: localPhoneNumber(input.phone), password: phonePassword })
          });
          const data = await res.json().catch(() => null);
          if (!res.ok || !data || data.ok !== true)
            throw new Error((data && data.error) || ("status " + res.status));
          loginMsg = " Phone login ready — employee phone number + password vechu login pannuvanga.";
        } catch (loginErr) {
          loginMsg = " Aana phone login ready aagala (" + loginErr.message +
            "). Muse kitta sollunga.";
        }
      }
      resetEmployeeForm();
      await refreshEmployees();
      openAdminFolderFor($("#employee-list"));
      showMsg(row.name + " save aayiduchu! Employees list-la paarunga." + photoMsg + loginMsg,
        !photoMsg.includes("save aagala") && !loginMsg.includes("ready aagala"));
    } catch (e) { showMsg(e.message, false); }
  }
  async function toggleEmployee(id) {
    const e = employees.find((x) => String(x.id) === String(id));
    if (!e) return;
    try {
      await api("/rest/v1/employees?id=eq." + encodeURIComponent(id), {
        method: "PATCH", headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ active: e.active === false })
      });
      await refreshEmployees();
      showMsg(e.active !== false
        ? e.name + " inactive mark panniyachu. Salary total-la varaadhu."
        : e.name + " active mark panniyachu.", true);
    } catch (err) { showMsg(err.message, false); }
  }
  async function deleteEmployee(id) {
    const e = employees.find((x) => String(x.id) === String(id));
    if (!window.confirm((e ? e.name + " " : "") + "details delete pannalama? Marubadiyum varaadhu.")) return;
    try {
      await api("/rest/v1/employees?id=eq." + encodeURIComponent(id), { method: "DELETE" });
      await deleteEmployeePhoto(id);
      if (String(editingEmployeeId) === String(id)) resetEmployeeForm();
      await refreshEmployees();
      showMsg("Employee delete panniyachu.", true);
    } catch (err) { showMsg(err.message, false); }
  }

  function renderMySalary() {
    const s = mySalary;
    if (!s) { $("#my-salary-body").innerHTML =
      '<p class="hint">Salary innum set aagala. Raji kitta sollunga.</p>'; return; }
    if (!s.linked) { $("#my-salary-body").innerHTML =
      '<p class="hint">Unga employee details innum indha login-oda link aagala. Raji kitta sollunga — employee form-la unga login email podanum.</p>'; return; }
    const lines = [];
    if (s.monthlySalary != null) lines.push(
      `<p class="hint" style="font-size:16px">Monthly salary: <strong>${money(s.monthlySalary)}</strong><br>` +
      `🏖️ Approved leave: ${s.leaveDays} naal${s.deduction ? " • Kazhivu " + money(s.deduction) : ""}<br>` +
      `<strong style="color:var(--plum);font-size:18px">Pay due: ${money(s.payDue)}</strong></p>`);
    if (s.hourlyRate != null) lines.push(
      `<p class="hint" style="font-size:16px">Indha maasam work: <strong>${formatHours(s.hours)}</strong> × ${money(s.hourlyRate)}/hour<br>` +
      `<strong style="color:var(--plum);font-size:18px">Hourly pay due: ${money(s.hourlyPay)}</strong></p>`);
    $("#my-salary-body").innerHTML = lines.length ? lines.join("") :
      '<p class="hint">Salary innum set pannala. Raji kitta sollunga.</p>';
  }
  async function refreshMySalary() {
    if (userRole !== "employee") return;
    try {
      mySalary = cleanMySalary(await api("/rest/v1/rpc/my_salary",
        { method: "POST", body: "{}" }));
    } catch (e) { mySalary = null; }
    renderMySalary();
  }

  // ---------- leave requests ----------
  // Employee: own rows only (RLS: insert pending for own email,
  // read own, delete own pending; cannot approve own leave).
  // Admin: sees all, approve/reject; approved days deduct from
  // monthly salary in renderEmployees (monthlyPayDue).
  const leaveStatusPill = (status) => {
    const st = cleanLeaveStatus(status);
    return st === "approved" ? '<span class="pill live">Approved ✅</span>'
      : st === "rejected" ? '<span class="pill out">Rejected ❌</span>'
      : '<span class="pill pending">Pending — Raji paakanum</span>';
  };
  function renderMyLeave() {
    $("#my-leave-list").innerHTML = myLeave.length ? myLeave.map((r) => `
      <div class="review">
        <strong>${esc(r.leave_date)}</strong> ${leaveStatusPill(r.status)}<br>
        <small>${esc(r.reason || "")}</small>
        ${cleanLeaveStatus(r.status) === "pending" ? `<div class="top-actions">
          <button type="button" class="small danger" data-leave-cancel="${esc(r.id)}">Cancel request</button>
        </div>` : ""}
      </div>`).join("")
      : '<p class="hint">Innum leave request illa.</p>';
    $("#my-leave-list").querySelectorAll("[data-leave-cancel]").forEach((b) =>
      b.addEventListener("click", () => cancelMyLeave(b.dataset.leaveCancel)));
  }
  async function refreshMyLeave() {
    if (userRole !== "employee") return;
    try {
      myLeave = await api(
        "/rest/v1/leave_requests?select=*&order=leave_date.desc&limit=100");
    } catch (e) {
      myLeave = [];
      $("#my-leave-list").innerHTML =
        '<p class="hint">Leave innum set aagala. Raji kitta sollunga.</p>';
      return;
    }
    renderMyLeave();
  }
  async function submitLeave(event) {
    event.preventDefault();
    const input = { leave_date: $("#leave-date").value,
      reason: $("#leave-reason").value };
    const error = leaveError(input);
    if (error) { showMsg(error, false); return; }
    const row = cleanLeaveInput(input);
    const btn = $("#leave-submit-btn");
    btn.disabled = true;
    try {
      await api("/rest/v1/leave_requests", {
        method: "POST", headers: { Prefer: "return=minimal" },
        body: JSON.stringify({
          employee_email: String(session.email || "").toLowerCase(),
          leave_date: row.leave_date, reason: row.reason,
          status: "pending"
        })
      });
      $("#leave-date").value = "";
      $("#leave-reason").value = "";
      await refreshMyLeave();
      showMsg("Leave request poayiduchu 🏖️ Raji approve panna inga theriyum.", true);
    } catch (e) {
      showMsg("Leave request pogala. Andha date-ku already request irukkalam — list paarunga.", false);
    } finally { btn.disabled = false; }
  }
  async function cancelMyLeave(id) {
    if (!window.confirm("Indha leave request cancel pannalama?")) return;
    try {
      await api("/rest/v1/leave_requests?id=eq." + encodeURIComponent(id),
        { method: "DELETE" });
      await refreshMyLeave();
      showMsg("Leave request cancel panniyachu.", true);
    } catch (e) { showMsg(e.message, false); }
  }
  function renderLeaveRequests() {
    const pending = leaveRequests.filter(
      (r) => cleanLeaveStatus(r.status) === "pending").length;
    $("#leave-pending-count").textContent = pending
      ? pending + " pending" : "";
    const nameFor = (email) => {
      const e = employeeForLoginEmail(email);
      return e ? e.name : loginDisplay(email);
    };
    $("#leave-list").innerHTML = leaveRequests.length
      ? leaveRequests.map((r) => `
      <div class="review">
        <strong>${esc(nameFor(r.employee_email))}</strong>
        ${leaveStatusPill(r.status)}<br>
        <small>${esc(r.leave_date)} • ${esc(loginDisplay(r.employee_email))}</small>
        <p>${esc(r.reason || "")}</p>
        <div class="top-actions">
          ${cleanLeaveStatus(r.status) !== "approved" ? `<button type="button" class="small" data-leave-approve="${esc(r.id)}">Approve ✅</button>` : ""}
          ${cleanLeaveStatus(r.status) !== "rejected" ? `<button type="button" class="small danger" data-leave-reject="${esc(r.id)}">Reject ❌</button>` : ""}
        </div>
      </div>`).join("")
      : '<p class="hint">Innum leave request varala. Employee avanga login-la My leave-la anuppuvaanga.</p>';
    $("#leave-list").querySelectorAll("[data-leave-approve]").forEach((b) =>
      b.addEventListener("click", () => decideLeave(b.dataset.leaveApprove, "approved")));
    $("#leave-list").querySelectorAll("[data-leave-reject]").forEach((b) =>
      b.addEventListener("click", () => decideLeave(b.dataset.leaveReject, "rejected")));
  }
  async function refreshLeaveRequests() {
    if (userRole !== "admin") return;
    try {
      leaveRequests = await api(
        "/rest/v1/leave_requests?select=*&order=leave_date.desc,created_at.desc&limit=500");
    } catch (e) {
      leaveRequests = [];
      $("#leave-pending-count").textContent = "";
      $("#leave-list").innerHTML =
        '<p class="hint">Leave innum set aagala. Muse kitta sollunga — oru SQL step pannanum.</p>';
      return;
    }
    renderLeaveRequests();
  }
  async function decideLeave(id, status) {
    try {
      await api("/rest/v1/leave_requests?id=eq." + encodeURIComponent(id), {
        method: "PATCH", headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ status })
      });
      await refreshLeaveRequests();
      renderEmployees();
      showMsg(status === "approved"
        ? "Leave approve panniyachu ✅ Salary-la irundhu oru naal kazhiyum."
        : "Leave reject panniyachu. Salary kazhiyaadhu.", true);
    } catch (e) { showMsg(e.message, false); }
  }

  // ---------- employee logins (staff_users, admin manages) ----------
  // Adding an email calls the invite-employee Edge Function: it
  // saves the staff_users row and emails the employee an
  // invitation link automatically (no Supabase dashboard visit).
  // If the function is not deployed yet, we fall back to saving
  // the staff row only and tell Raji the manual invite steps.
  // Removing the email revokes access immediately.
  const cleanStaffEmail = (raw) => String(raw || "").trim().toLowerCase().slice(0, 120);
  function staffEmailError(raw) {
    const email = cleanStaffEmail(raw);
    if (!email) return "Employee login email podunga.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return "Email sariya podunga (e.g. kumar@example.com).";
    return "";
  }
  // Map the invite-employee function reply to a Tanglish message.
  // kind: "invited" | "already" | "invite-failed" | "fallback" | "error"
  function inviteOutcome(status, data, email) {
    if (status === 404 || status === 0 || !data)
      return { kind: "fallback", message: "" };
    if (data.ok && data.invited)
      return { kind: "invited", message: email + " ku invitation email poayiduchu! Avanga email link-la password set panni login pannuvanga." };
    if (data.ok && data.alreadyExists)
      return { kind: "already", message: email + " ku already login irukku. Ippo Orders + Help paakalam — avanga normal-a login pannalam, password marandha admin page-la Forgot password use pannalam." };
    if (data.ok && data.inviteFailed)
      return { kind: "invite-failed", message: email + " employee login add aayiduchu, aana invitation email pogala. Konjam neram kalichu marubadiyum try pannunga, illa Muse kitta sollunga." };
    if (data.error === "not-admin")
      return { kind: "error", message: "Permission illa. Admin login-la dhaan employee invite panna mudiyum." };
    if (data.error === "own-email")
      return { kind: "error", message: "Idhu unga admin email. Employee email vera podunga." };
    if (data.error === "bad-email")
      return { kind: "error", message: "Email sariya podunga (e.g. kumar@example.com)." };
    // Function replied but with a server error (server-config,
    // admin-check, staff-save, bad-login...). Do NOT mask this as
    // "not deployed" fallback — show the code so it can be fixed.
    return { kind: "error", message: "Invitation pogala (" + (data.error || ("status " + status)) + "). Muse kitta indha message sollunga." };
  }
  const staffProductLabel = (row) => staffPermLabel(row) || "Permission illa";
  window.JAARA_ADMIN_STAFF = { cleanStaffEmail, staffEmailError, emailTypoSuggestion, emailTypoWarning, inviteOutcome, staffProductLabel, staffPermLabel, cleanPerms, PERM_DEFS };
  function renderStaffLogins() {
    $("#staff-login-list").innerHTML = staffLogins.length ? staffLogins.map((row) => `
      <div class="review">
        <strong>${esc(loginDisplay(row.email))}${isSyntheticLoginEmail(row.email) ? " (phone login)" : ""}</strong>
        <span class="pill live">Employee — ${esc(staffProductLabel(row))}</span>
        <div class="top-actions">
          ${PERM_DEFS.map((d) => `<button type="button" class="small" data-staff-perm="${esc(d.key)}" data-staff-email="${esc(row.email)}">${d.label}: ${cleanPerms(row)[d.key] ? "ON ✓" : "OFF"}</button>`).join("")}
          <button type="button" class="small danger" data-staff-delete="${esc(row.email)}">Remove login</button>
        </div>
        <p class="hint">Permission tap panna ON/OFF maarum. Employee refresh / marubadi login panna dhaan theriyum.</p>
      </div>`).join("")
      : '<p class="hint">Innum employee login illa. Mela email add pannunga — invitation email thanaaga pogum.</p>';
    $("#staff-login-list").querySelectorAll("[data-staff-delete]").forEach((b) =>
      b.addEventListener("click", () => deleteStaffLogin(b.dataset.staffDelete)));
    $("#staff-login-list").querySelectorAll("[data-staff-perm]").forEach((b) =>
      b.addEventListener("click", () => toggleStaffPerm(b.dataset.staffEmail, b.dataset.staffPerm)));
  }
  async function refreshStaffLogins() {
    try {
      try {
        staffLogins = await api("/rest/v1/staff_users?select=email,role,can_products,can_orders,can_help,can_bills,can_delete_products,can_gps,can_shop_qr,created_at&order=created_at.asc&limit=100");
      } catch (e0) {
      try {
        staffLogins = await api("/rest/v1/staff_users?select=email,role,can_products,can_orders,can_help,can_bills,can_delete_products,can_gps,created_at&order=created_at.asc&limit=100");
      } catch (e) {
        try {
          staffLogins = await api("/rest/v1/staff_users?select=email,role,can_products,can_orders,can_help,can_bills,can_delete_products,created_at&order=created_at.asc&limit=100");
        } catch (e2) {
          try {
          staffLogins = await api("/rest/v1/staff_users?select=email,role,can_products,can_orders,can_help,can_bills,created_at&order=created_at.asc&limit=100");
          } catch (e3) {
          // Pre-migration database: permission columns illa yet.
          staffLogins = await api("/rest/v1/staff_users?select=email,role,created_at&order=created_at.asc&limit=100");
          }
        }
      }
      }
      renderStaffLogins();
    } catch (e) {
      staffLogins = [];
      $("#staff-login-list").innerHTML =
        '<p class="hint">Employee login innum set aagala. Muse kitta sollunga — oru SQL step pannanum.</p>';
    }
  }
  async function addStaffLogin() {
    const email = cleanStaffEmail($("#staff-email").value);
    const error = staffEmailError(email);
    if (error) { showMsg(error, false); return; }
    if (!confirmEmailTypo(email)) {
      showMsg(emailTypoWarning(email), false); return;
    }
    const alreadyListed = staffLogins.some((row) => cleanStaffEmail(row.email) === email);
    const btn = $("#staff-add-btn");
    if (btn) btn.disabled = true;
    try {
      if (!(await ensureFreshSession())) throw new Error("Session mudinjiduchu — marubadiyum login pannunga.");
      // Auto-invite via Edge Function (saves staff row + sends email).
      let status = 0, data = null;
      try {
        const res = await fetch(DB.baseUrl() + "/functions/v1/invite-employee", {
          method: "POST",
          headers: {
            apikey: cfg.anonKey,
            Authorization: "Bearer " + session.access_token,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ email })
        });
        status = res.status;
        data = await res.json().catch(() => null);
      } catch (e) { status = 0; data = null; }
      const outcome = inviteOutcome(status, data, email);
      if (outcome.kind !== "fallback") {
        if (outcome.kind !== "error") $("#staff-email").value = "";
        await refreshStaffLogins();
        showMsg(outcome.message, outcome.kind !== "error");
        return;
      }
      // Fallback: function not deployed yet. Save the staff row
      // only; invitation must be sent manually from Supabase.
      if (alreadyListed) {
        showMsg("Indha email already employee login-la irukku.", false);
        return;
      }
      await api("/rest/v1/staff_users", {
        method: "POST", headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ email, role: "employee" })
      });
      $("#staff-email").value = "";
      await refreshStaffLogins();
      showMsg(email + " employee login add aayiduchu! Invitation innum auto-a pogala — Muse kitta indha email sollunga, invite anuppuven.", true);
    } catch (e) { showMsg(e.message, false); }
    finally { if (btn) btn.disabled = false; }
  }
  // Raji-only switches: per-employee Products/Bills/Orders/Help/
  // Shop QR/Product Delete/GPS. Defaults Orders+Help+Shop QR ON
  // (Shop QR ON preserves access every employee already had;
  // Raji turns it OFF for staff who should not add shops).
  // Employee cannot
  // toggle own row (admin-only update policy in database).
  async function toggleStaffPerm(email, key) {
    const def = PERM_DEFS.find((d) => d.key === key);
    if (!def) return;
    const row = staffLogins.find((r) => cleanStaffEmail(r.email) === cleanStaffEmail(email));
    const next = !cleanPerms(row)[key];
    try {
      await api("/rest/v1/staff_users?email=eq." + encodeURIComponent(email), {
        method: "PATCH", headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ [def.col]: next })
      });
      await refreshStaffLogins();
      showMsg(loginDisplay(email) + " — " + def.label + " permission " + (next ? "ON ✓" : "OFF") +
        ". Avanga refresh / marubadi login panna theriyum.", true);
    } catch (e) { showMsg(e.message, false); }
  }
  async function deleteStaffLogin(email) {
    if (!window.confirm(loginDisplay(email) + " login remove pannalama? Avanga udane Orders/Help paaka mudiyaadhu.")) return;
    try {
      await api("/rest/v1/staff_users?email=eq." + encodeURIComponent(email),
        { method: "DELETE" });
      // Phone login remove panna employee record link-um clear.
      if (isSyntheticLoginEmail(email)) {
        try {
          await api("/rest/v1/employees?phone_login_email=eq." +
            encodeURIComponent(email), {
            method: "PATCH", headers: { Prefer: "return=minimal" },
            body: JSON.stringify({ phone_login_email: null })
          });
        } catch (e0) { /* pre-migration: link column illa */ }
      }
      await refreshStaffLogins();
      showMsg("Employee login remove panniyachu.", true);
    } catch (e) { showMsg(e.message, false); }
  }

  // ---------- work time + hourly salary ----------
  // Employee clocks in/out from "My work time" (own rows only,
  // RLS + guard trigger: no back-dating, no deleting, a finished
  // session cannot reopen). Admin sees the month report in the
  // Employees tab: hours x hourly_rate = pay due, matched by
  // employees.login_email. A session counts in the month it
  // started; an open session counts up to now.
  const sessionStartMs = (w) => Date.parse((w && w.started_at) || "");
  const isOpenSession = (w) => !!(w && !w.ended_at && Number.isFinite(sessionStartMs(w)));
  function sessionHours(w, nowMs) {
    const start = sessionStartMs(w);
    if (!Number.isFinite(start)) return 0;
    const end = w.ended_at ? Date.parse(w.ended_at)
      : (Number.isFinite(nowMs) ? nowMs : Date.now());
    if (!Number.isFinite(end) || end <= start) return 0;
    return (end - start) / 3600000;
  }
  const formatHours = (h) => {
    const mins = Math.round(Math.max(0, Number(h) || 0) * 60);
    return Math.floor(mins / 60) + "h " + String(mins % 60).padStart(2, "0") + "m";
  };
  const sameLocalDay = (ms, now) => {
    const d = new Date(ms);
    return d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
  };
  function todayHours(sessions, nowMs) {
    const now = new Date(Number.isFinite(nowMs) ? nowMs : Date.now());
    return (Array.isArray(sessions) ? sessions : [])
      .filter((w) => Number.isFinite(sessionStartMs(w)) && sameLocalDay(sessionStartMs(w), now))
      .reduce((sum, w) => sum + sessionHours(w, now.getTime()), 0);
  }
  // Month report rows: one per employee (by login_email) plus any
  // session email not linked to an employee record yet (rate/pay
  // unknown until Raji links it in the employee form).
  function monthWorkReport(employeeRows, sessions, nowMs) {
    const now = new Date(Number.isFinite(nowMs) ? nowMs : Date.now());
    const rows = new Map();
    const aliasToKey = new Map();
    (Array.isArray(employeeRows) ? employeeRows : []).forEach((e) => {
      const emails = employeeLoginEmails(e);
      if (!emails.length) return;
      const key = emails[0];
      rows.set(key, { name: e.name || loginDisplay(key), email: key,
        rate: e.hourly_rate == null ? null : Math.max(0, Math.round(Number(e.hourly_rate) || 0)),
        hours: 0, pay: null, open: false, linked: true });
      emails.forEach((em) => aliasToKey.set(em, key));
    });
    (Array.isArray(sessions) ? sessions : []).forEach((w) => {
      const start = sessionStartMs(w);
      if (!Number.isFinite(start)) return;
      const d = new Date(start);
      if (d.getFullYear() !== now.getFullYear() || d.getMonth() !== now.getMonth()) return;
      const rawEmail = String((w && w.employee_email) || "").trim().toLowerCase();
      if (!rawEmail) return;
      const email = aliasToKey.get(rawEmail) || rawEmail;
      if (!rows.has(email))
        rows.set(email, { name: loginDisplay(email), email, rate: null, hours: 0,
          pay: null, open: false, linked: false });
      const row = rows.get(email);
      row.hours += sessionHours(w, now.getTime());
      if (isOpenSession(w)) row.open = true;
    });
    const out = [...rows.values()];
    out.forEach((r) => { r.pay = r.rate == null ? null : Math.round(r.hours * r.rate); });
    return out.sort((a, b) => b.hours - a.hours || String(a.name).localeCompare(String(b.name)));
  }
  // Work-time card shows ONLY for part-time employees (hourly_rate
  // set, checked by the my_worktime_enabled RPC). Permanent
  // (monthly salary) employees never see it.
  const worktimeVisible = (role, enabled) => role === "employee" && enabled === true;
  window.JAARA_ADMIN_WORKTIME = { sessionHours, formatHours, isOpenSession,
    todayHours, monthWorkReport, worktimeVisible };

  const fmtSessionTime = (iso) => {
    const d = new Date(iso || "");
    return Number.isFinite(d.getTime())
      ? d.toLocaleString("en-LK", { day: "numeric", month: "short",
          hour: "numeric", minute: "2-digit" }) : "";
  };
  function renderMyWork() {
    const open = myWorkSessions.find(isOpenSession) || null;
    $("#work-start-btn").hidden = !!open;
    $("#work-stop-btn").hidden = !open;
    $("#my-work-status").textContent = open
      ? "▶ Velai nadakkudhu — start: " + fmtSessionTime(open.started_at) +
        " (" + formatHours(sessionHours(open)) + ")"
      : "Velai start pannala. Start pannumbodhu Work start tap pannunga.";
    $("#my-work-today").textContent =
      "Indhaiku total: " + formatHours(todayHours(myWorkSessions));
    if (workTimer) { clearInterval(workTimer); workTimer = null; }
    if (open) workTimer = setInterval(() => {
      const el = $("#my-work-status");
      if (el && userRole === "employee")
        el.textContent = "▶ Velai nadakkudhu — start: " + fmtSessionTime(open.started_at) +
          " (" + formatHours(sessionHours(open)) + ")";
    }, 30000);
  }
  async function refreshMyWork() {
    // Permanent or unknown: hide the card completely, no message.
    // The RPC returns only true/false (no salary data). If the
    // migration has not run yet it errors -> also hidden; run the
    // migration before publishing so part-time staff keep the card.
    try {
      myWorktimeEnabled =
        (await api("/rest/v1/rpc/my_worktime_enabled",
          { method: "POST", body: "{}" })) === true;
    } catch (e) { myWorktimeEnabled = false; }
    $("#my-work-card").hidden = !worktimeVisible(userRole, myWorktimeEnabled);
    updateEmployeeFolders();
    if (!myWorktimeEnabled) {
      myWorkSessions = [];
      if (workTimer) { clearInterval(workTimer); workTimer = null; }
      return;
    }
    try {
      myWorkSessions = await api(
        "/rest/v1/work_sessions?select=*&order=started_at.desc&limit=100");
    } catch (e) {
      myWorkSessions = [];
      $("#my-work-status").textContent =
        "Work time innum set aagala. Raji kitta sollunga.";
      $("#work-start-btn").hidden = true;
      $("#work-stop-btn").hidden = true;
      return;
    }
    renderMyWork();
  }
  async function startWork() {
    const btn = $("#work-start-btn");
    btn.disabled = true;
    try {
      await api("/rest/v1/work_sessions", {
        method: "POST", headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ employee_email: String(session.email || "").toLowerCase() })
      });
      await refreshMyWork();
      await refreshMySalary();
      showMsg("Work start aayiduchu ⏰ Mudiyumbodhu Work stop tap pannunga.", true);
    } catch (e) {
      await refreshMyWork();
      showMsg(e.message, false);
    } finally { btn.disabled = false; }
  }
  async function stopWork() {
    const open = myWorkSessions.find(isOpenSession);
    if (!open) { await refreshMyWork(); return; }
    const btn = $("#work-stop-btn");
    btn.disabled = true;
    try {
      await api("/rest/v1/work_sessions?id=eq." + encodeURIComponent(open.id), {
        method: "PATCH", headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ ended_at: new Date().toISOString() })
      });
      await refreshMyWork();
      await refreshMySalary();
      showMsg("Work stop aayiduchu ✅ Indhaiku total: " +
        formatHours(todayHours(myWorkSessions)) + ".", true);
    } catch (e) { showMsg(e.message, false); }
    finally { btn.disabled = false; }
  }
  function renderWorkReport() {
    const rows = monthWorkReport(employees, workSessions);
    const totalPay = rows.reduce((sum, r) => sum + (r.pay || 0), 0);
    $("#work-report").innerHTML = rows.length ? `
      <p class="hint" style="font-size:16px;color:var(--plum);font-weight:700">Indha maasam koduka vendiya hourly salary total: ${money(totalPay)}</p>
      ${rows.map((r) => `
      <div class="review">
        <strong>${esc(r.name)}</strong>
        ${r.open ? '<span class="pill live">▶ Ippo velaiyila</span>' : ""}
        ${r.linked ? "" : '<span class="pill pending">Employee form-la login email link pannunga</span>'}<br>
        <small>${esc(loginDisplay(r.email))} • Indha maasam: <strong>${formatHours(r.hours)}</strong>${r.rate != null ? " × " + money(r.rate) + "/hour = <strong>" + money(r.pay) + "</strong>" : " • Hourly salary set pannala"}</small>
      </div>`).join("")}`
      : '<p class="hint">Indha maasam work time innum illa. Employee login-la Work start panna inga varum.</p>';
    const nameFor = (email) => {
      const e = employeeForLoginEmail(email);
      return e ? e.name : loginDisplay(email);
    };
    $("#work-session-list").innerHTML = workSessions.length
      ? '<p class="hint"><strong>Recent sessions</strong></p>' +
        workSessions.slice(0, 20).map((w) => `
      <div class="review">
        <strong>${esc(nameFor(w.employee_email))}</strong>
        ${isOpenSession(w) ? '<span class="pill live">▶ Open</span>' : ""}<br>
        <small>${esc(fmtSessionTime(w.started_at))} → ${w.ended_at ? esc(fmtSessionTime(w.ended_at)) : "innum mudiyala"} • ${formatHours(sessionHours(w))}</small>
        <div class="top-actions">
          ${isOpenSession(w) ? `<button type="button" class="small" data-work-end="${esc(w.id)}">End now</button>` : ""}
          <button type="button" class="small danger" data-work-delete="${esc(w.id)}">Delete</button>
        </div>
      </div>`).join("")
      : "";
    $("#work-session-list").querySelectorAll("[data-work-end]").forEach((b) =>
      b.addEventListener("click", () => endWorkSession(b.dataset.workEnd)));
    $("#work-session-list").querySelectorAll("[data-work-delete]").forEach((b) =>
      b.addEventListener("click", () => deleteWorkSession(b.dataset.workDelete)));
  }
  async function refreshWorkSessions() {
    try {
      workSessions = await api(
        "/rest/v1/work_sessions?select=*&order=started_at.desc&limit=500");
      renderWorkReport();
    } catch (e) {
      workSessions = [];
      $("#work-report").innerHTML =
        '<p class="hint">Work time innum set aagala. Muse kitta sollunga — oru SQL step pannanum.</p>';
      $("#work-session-list").innerHTML = "";
    }
  }
  async function endWorkSession(id) {
    if (!window.confirm("Indha session ippove mudikkalama? (Employee Work stop panna marandhirundha use pannunga.)")) return;
    try {
      await api("/rest/v1/work_sessions?id=eq." + encodeURIComponent(id), {
        method: "PATCH", headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ ended_at: new Date().toISOString() })
      });
      await refreshWorkSessions();
      showMsg("Session mudichachu.", true);
    } catch (e) { showMsg(e.message, false); }
  }
  async function deleteWorkSession(id) {
    if (!window.confirm("Indha work session delete pannalama? Hours report-la irundhu poayidum.")) return;
    try {
      await api("/rest/v1/work_sessions?id=eq." + encodeURIComponent(id),
        { method: "DELETE" });
      await refreshWorkSessions();
      showMsg("Work session delete panniyachu.", true);
    } catch (e) { showMsg(e.message, false); }
  }


  // ---------- employee GPS (per-employee ON/OFF) ----------
  // Raji turns GPS ON only for promotion/leaflet staff (staff_users
  // .can_gps, default OFF). Employee sees "My location" card, taps
  // Start, phone asks Allow location (consent), then a small ping
  // saves every 60 seconds WHILE THIS PAGE IS OPEN. Stop / logout /
  // page close = no more pings (browser limit, no background GPS).
  // Admin reads last location per employee in Employees tab.
  // RLS: staff insert own rows only + can_gps; admin read/delete.
  const GPS_PING_MS = 60000;
  let gpsWatchId = null;
  let gpsLastPingMs = 0;
  let gpsLocations = [];
  const cleanLocation = (lat, lng, accuracy) => {
    const la = Number(lat), ln = Number(lng);
    if (!Number.isFinite(la) || !Number.isFinite(ln) ||
        la < -90 || la > 90 || ln < -180 || ln > 180) return null;
    const acc = Math.round(Number(accuracy));
    return { lat: Math.round(la * 1e6) / 1e6, lng: Math.round(ln * 1e6) / 1e6,
      accuracy: Number.isFinite(acc) && acc > 0 ? Math.min(acc, 100000) : null };
  };
  const gpsVisible = (role, perms) => role === "employee" && !!(perms && perms.gps);
  const gpsMapUrl = (lat, lng) => {
    const loc = cleanLocation(lat, lng, null);
    return loc ? "https://www.google.com/maps?q=" + loc.lat + "," + loc.lng : "";
  };
  // Latest ping per employee email (rows newest first or any order).
  function latestLocations(rows) {
    const byEmail = new Map();
    (Array.isArray(rows) ? rows : []).forEach((r) => {
      const email = String((r && r.employee_email) || "").trim().toLowerCase();
      const loc = cleanLocation(r && r.lat, r && r.lng, r && r.accuracy);
      if (!email || !loc) return;
      const at = Date.parse((r && r.recorded_at) || "") || 0;
      if (!byEmail.has(email) || at > byEmail.get(email).at)
        byEmail.set(email, { email, ...loc, at, recorded_at: r.recorded_at || "" });
    });
    return [...byEmail.values()].sort((a, b) => b.at - a.at);
  }
  window.JAARA_ADMIN_GPS = { cleanLocation, gpsVisible, gpsMapUrl, latestLocations, GPS_PING_MS };
  function renderMyGps() {
    const card = $("#my-gps-card");
    if (!card) return;
    card.hidden = !gpsVisible(userRole, myPerms);
    updateEmployeeFolders();
    $("#gps-start-btn").hidden = gpsWatchId !== null;
    $("#gps-stop-btn").hidden = gpsWatchId === null;
  }
  async function sendGpsPing(pos) {
    const loc = cleanLocation(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy);
    if (!loc) return;
    const now = Date.now();
    if (now - gpsLastPingMs < GPS_PING_MS) return;
    gpsLastPingMs = now;
    try {
      await api("/rest/v1/employee_locations", {
        method: "POST", headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ employee_email: String(session.email || "").toLowerCase(), ...loc })
      });
      $("#my-gps-status").textContent =
        "📍 Location anuppiyachu — " + new Date().toLocaleTimeString("en-LK",
          { hour: "numeric", minute: "2-digit" }) +
        ". Indha page open-la vechirunga; Stop panna niruthidum.";
    } catch (e) {
      gpsLastPingMs = 0;
      $("#my-gps-status").textContent = "Location save aagala: " + e.message;
    }
  }
  function startGps() {
    if (!navigator.geolocation) {
      showMsg("Indha phone browser-la location illa.", false); return;
    }
    if (gpsWatchId !== null) return;
    gpsLastPingMs = 0;
    $("#my-gps-status").textContent = "Location permission ketkum — Allow location tap pannunga…";
    gpsWatchId = navigator.geolocation.watchPosition(sendGpsPing, (err) => {
      $("#my-gps-status").textContent = err && err.code === 1
        ? "Location permission kodukala. Phone settings-la Allow location panni marubadiyum Start pannunga."
        : "Location kidaikala. Veliya / signal irukkura edathula marubadiyum try pannunga.";
      stopGps();
    }, { enableHighAccuracy: true, maximumAge: 30000, timeout: 20000 });
    renderMyGps();
  }
  function stopGps() {
    if (gpsWatchId !== null && navigator.geolocation)
      navigator.geolocation.clearWatch(gpsWatchId);
    gpsWatchId = null;
    renderMyGps();
  }
  function renderGpsLocations() {
    const box = $("#gps-location-list");
    if (!box) return;
    const latest = latestLocations(gpsLocations);
    const nameFor = (email) => {
      const e = employeeForLoginEmail(email);
      return e ? e.name : loginDisplay(email);
    };
    box.innerHTML = latest.length ? latest.map((r) => `
      <div class="review">
        <strong>${esc(nameFor(r.email))}</strong>
        <span class="pill live">📍 Last location</span><br>
        <small>${esc(loginDisplay(r.email))} • ${esc(fmtSessionTime(r.recorded_at))}${r.accuracy ? " • ±" + r.accuracy + "m" : ""}</small>
        <div class="top-actions">
          <a class="small" href="${esc(gpsMapUrl(r.lat, r.lng))}" target="_blank" rel="noopener" style="text-decoration:none">🗺️ Map-la paarunga</a>
          <button type="button" class="small danger" data-gps-delete="${esc(r.email)}">Delete locations</button>
        </div>
      </div>`).join("")
      : '<p class="hint">Innum location varala. GPS ON panna employee avanga login-la <strong>My location → Start</strong> panna inga varum.</p>';
    box.querySelectorAll("[data-gps-delete]").forEach((b) =>
      b.addEventListener("click", () => deleteGpsLocations(b.dataset.gpsDelete)));
  }
  async function refreshGpsLocations() {
    try {
      gpsLocations = await api(
        "/rest/v1/employee_locations?select=*&order=recorded_at.desc&limit=200");
      renderGpsLocations();
    } catch (e) {
      gpsLocations = [];
      const box = $("#gps-location-list");
      if (box) box.innerHTML =
        '<p class="hint">GPS innum set aagala. Muse kitta sollunga — oru SQL step pannanum.</p>';
    }
  }
  async function deleteGpsLocations(email) {
    if (!window.confirm(email + " location ellaam delete pannalama?")) return;
    try {
      await api("/rest/v1/employee_locations?employee_email=eq." +
        encodeURIComponent(email), { method: "DELETE" });
      await refreshGpsLocations();
      showMsg("Location delete panniyachu.", true);
    } catch (e) { showMsg(e.message, false); }
  }

  // ---------- bills / invoices ----------
  // One bill per WhatsApp order. Customer details are private:
  // the bills table is admin-only (no anon access). The WhatsApp
  // button only opens the customer's chat with the bill text
  // pre-filled; Raji still taps Send himself.
  let bills = [];
  let currentBill = null;
  // Sri Lanka number -> wa.me digits (94 + 9 digits), or "".
  function normalizePhone(raw) {
    let d = String(raw || "").replace(/\D/g, "");
    if (d.startsWith("0094")) d = d.slice(2);
    if (/^0\d{9}$/.test(d)) d = "94" + d.slice(1);
    else if (/^7\d{8}$/.test(d)) d = "94" + d;
    return /^94\d{9}$/.test(d) ? d : "";
  }
  function cleanBillItems(items) {
    return (Array.isArray(items) ? items : []).map((it) => {
      const sellerName = String((it && it.seller_name) || "").trim().slice(0, 80);
      const out = {
        name: String((it && it.name) || "").trim().slice(0, 120),
        size: String((it && it.size) || "").trim().slice(0, 30),
        colour: String((it && it.colour) || "").trim().slice(0, 40),
        qty: Math.max(1, Math.round(Number(it && it.qty) || 1)),
        price: Math.max(0, Math.round(Number(it && it.price) || 0))
      };
      // Seller snapshot (admin only): only when a seller name was
      // captured from the product picker. Customer bill text and
      // preview never print these fields.
      if (sellerName) {
        out.seller_id = DB.cleanSellerId ? DB.cleanSellerId(it.seller_id) : null;
        out.seller_name = sellerName;
        out.commission_percent = cleanCommissionPercent(it.commission_percent) || 0;
      }
      return out;
    }).filter((it) => it.name);
  }
  function billTotals(items, discount, deliveryFee) {
    const clean = cleanBillItems(items);
    const subtotal = clean.reduce((sum, it) => sum + it.qty * it.price, 0);
    const disc = Math.min(subtotal, Math.max(0, Math.round(Number(discount) || 0)));
    const delivery = Math.max(0, Math.round(Number(deliveryFee) || 0));
    return { subtotal, discount: disc, deliveryFee: delivery,
             total: Math.max(0, subtotal - disc + delivery) };
  }
  function makeBillNo(date, rand) {
    const d = date instanceof Date ? date : new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const stamp = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
    const suffix = String(rand || Math.random().toString(36).slice(2, 6))
      .toUpperCase().replace(/[^A-Z0-9]/g, "").padEnd(4, "0").slice(0, 4);
    return "JR-" + stamp + "-" + suffix;
  }
  const billDate = (bill) => String((bill && bill.created_at) || new Date().toISOString()).slice(0, 10);
  function billText(bill) {
    const items = cleanBillItems(bill.items);
    const t = billTotals(items, bill.discount, bill.delivery_fee);
    const lines = [
      "🧾 JAARA — Bill",
      "Bill No: " + bill.bill_no,
      "Date: " + billDate(bill),
      "Customer: " + bill.customer_name
    ];
    if (bill.customer_address) lines.push("Address: " + bill.customer_address);
    lines.push("");
    items.forEach((it) => {
      const variant = [it.size, it.colour].filter(Boolean).join(" / ");
      lines.push("• " + it.name + (variant ? " (" + variant + ")" : "") +
        " x" + it.qty + " — " + money(it.qty * it.price));
    });
    lines.push("");
    lines.push("Subtotal: " + money(t.subtotal));
    if (t.discount > 0) lines.push("Discount: -" + money(t.discount));
    if (bill.coupon_code) lines.push("Coupon: " + bill.coupon_code);
    lines.push("Delivery: " + (t.deliveryFee === 0 ? "FREE" : money(t.deliveryFee)));
    lines.push("Total: " + money(t.total));
    lines.push("Payment: " + (bill.payment_method || "Cash on Delivery"));
    lines.push("Prices include tax. Exchange only within 5 days of delivery — no refunds. Keep your bill and an unboxing photo/video.");
    lines.push("");
    lines.push("Thank you for shopping with JAARA! 🛍️");
    lines.push("jaara.lk");
    return lines.join("\n");
  }
  function whatsappBillUrl(bill) {
    const phone = normalizePhone(bill && bill.customer_phone);
    if (!phone) return "";
    return "https://wa.me/" + phone + "?text=" + encodeURIComponent(billText(bill));
  }
  // Optional coupon code on a bill. A launch (Coming Soon) code
  // entered here is marked used by the database on save and can
  // never be used again; normal coupons stay reusable.
  const cleanBillCoupon = (raw) => {
    const code = DB.normalizeCouponCode ? DB.normalizeCouponCode(raw)
      : String(raw || "").trim().toUpperCase().replace(/[\s-]/g, "");
    return code || null;
  };
  function billError(input) {
    const v = input || {};
    if (!String(v.customer_name || "").trim()) return "Customer name podunga.";
    if (!normalizePhone(v.customer_phone))
      return "Customer WhatsApp number sariya podunga (e.g. 0771234567).";
    if (!cleanBillItems(v.items).length) return "Kurainjadhu oru item add pannunga.";
    const code = cleanBillCoupon(v.coupon_code);
    if (code && !/^[A-Z0-9]{3,20}$/.test(code))
      return "Coupon code sariya podunga (3-20 letters/numbers), illa empty vidunga.";
    return "";
  }
  window.JAARA_ADMIN_BILLS = { normalizePhone, cleanBillItems, billTotals,
    makeBillNo, billText, whatsappBillUrl, billError, cleanBillCoupon };

  // ---------- orders & sales (bills are the orders) ----------
  const ORDER_STATUSES = [
    { value: "new", label: "New — pudhu order" },
    { value: "packed", label: "Packed — pack panniyachu" },
    { value: "sent", label: "Sent — anuppiyachu" },
    { value: "delivered", label: "Delivered — customer-ku poachu" },
    { value: "cancelled", label: "Cancelled — cancel panniyachu" }
  ];
  // Missing/unknown status (column not migrated yet) reads as "new".
  function cleanOrderStatus(status) {
    const s = String(status || "").trim().toLowerCase();
    return ORDER_STATUSES.some((o) => o.value === s) ? s : "new";
  }
  function orderStatusLabel(status) {
    const found = ORDER_STATUSES.find((o) => o.value === cleanOrderStatus(status));
    return found ? found.label : ORDER_STATUSES[0].label;
  }
  function orderStatusPatch(status) {
    const s = String(status || "").trim().toLowerCase();
    return ORDER_STATUSES.some((o) => o.value === s) ? { status: s } : null;
  }
  function filterOrders(list, filter) {
    const rows = Array.isArray(list) ? list : [];
    const f = String(filter || "all").trim().toLowerCase();
    if (f === "all") return rows.slice();
    if (!ORDER_STATUSES.some((o) => o.value === f)) return [];
    return rows.filter((b) => cleanOrderStatus(b && b.status) === f);
  }
  // Sales by local calendar period (week starts Monday). Cancelled
  // orders never count. Boundaries: start inclusive, end exclusive.
  function salesReport(list, now) {
    const ref = now instanceof Date && !isNaN(now) ? now : new Date();
    const day = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate());
    const monday = new Date(day); monday.setDate(day.getDate() - ((day.getDay() + 6) % 7));
    const month = new Date(ref.getFullYear(), ref.getMonth(), 1);
    const ranges = {
      today: [day, new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1)],
      week: [monday, new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 7)],
      month: [month, new Date(month.getFullYear(), month.getMonth() + 1, 1)],
      all: null
    };
    const out = {};
    Object.keys(ranges).forEach((key) => {
      const range = ranges[key];
      const rows = (Array.isArray(list) ? list : []).filter((b) => {
        if (!b || cleanOrderStatus(b.status) === "cancelled") return false;
        if (!range) return true;
        const d = new Date(b.created_at);
        return !isNaN(d) && d >= range[0] && d < range[1];
      });
      out[key] = { count: rows.length,
        total: rows.reduce((sum, b) => sum + Math.max(0, Math.round(Number(b.total) || 0)), 0) };
    });
    return out;
  }
  function topProducts(list, limit) {
    const byName = new Map();
    (Array.isArray(list) ? list : []).forEach((b) => {
      if (!b || cleanOrderStatus(b.status) === "cancelled") return;
      cleanBillItems(b.items).forEach((it) => {
        const key = it.name.toLowerCase();
        const row = byName.get(key) || { name: it.name, qty: 0, amount: 0 };
        row.qty += it.qty; row.amount += it.qty * it.price;
        byName.set(key, row);
      });
    });
    return [...byName.values()]
      .sort((a, b) => b.qty - a.qty || b.amount - a.amount || a.name.localeCompare(b.name))
      .slice(0, Math.max(1, Math.round(Number(limit) || 5)));
  }
  window.JAARA_ADMIN_ORDERS = { ORDER_STATUSES, cleanOrderStatus,
    orderStatusLabel, orderStatusPatch, filterOrders, salesReport, topProducts };

  // ---------- tools (admin only): customers / profit / expenses /
  // poster / stock report. Employee never sees the Tools tab and
  // expenses RLS is admin-only in the database too.
  let expenses = [];       // raw expense rows (private, admin only)
  let editingExpenseId = null;
  let visitorStats = null; // {today,week,month,all} unique visitors
  // Visitor totals come from visitor_stats() RPC (admin only in
  // DB; non-admin gets null). Week = Monday..today, month =
  // 1st..today, all = distinct visitors in kept 400 days.
  function cleanVisitorStats(input) {
    if (DB && DB.cleanVisitorStats) return DB.cleanVisitorStats(input);
    const v = input && typeof input === "object" && !Array.isArray(input) ? input : null;
    if (!v) return null;
    const n = (x) => {
      const num = Math.round(Number(x));
      return Number.isFinite(num) && num >= 0 ? num : 0;
    };
    return { today: n(v.today), week: n(v.week), month: n(v.month), all: n(v.all) };
  }
  window.JAARA_ADMIN_VISITORS = { cleanVisitorStats };
  function renderVisitors() {
    const el = $("#visitor-stats"); if (!el || userRole !== "admin") return;
    if (!visitorStats) {
      el.innerHTML = '<p class="hint">Visitor count innum set aagala. Muse kitta sollunga — oru SQL step pannanum.</p>';
      return;
    }
    const card = (label, value) => `<div class="sales-card"><small>${label}</small><strong>${esc(value)}</strong></div>`;
    el.innerHTML = '<div class="sales-grid">' +
      card("Innakku visitors", visitorStats.today) +
      card("Indha vaaram (Monday-la irundhu)", visitorStats.week) +
      card("Indha maasam", visitorStats.month) +
      card("Ellaame (count start aanadhula irundhu)", visitorStats.all) +
      "</div>";
  }
  async function refreshVisitors() {
    if (userRole !== "admin") return;
    try {
      visitorStats = cleanVisitorStats(
        await api("/rest/v1/rpc/visitor_stats", { method: "POST", body: "{}" }));
    } catch (e) {
      visitorStats = null;
    }
    renderVisitors();
  }
  // Customers grouped from bills by phone (fallback name).
  // Cancelled bills never count in orders/total.
  function customerSummary(list) {
    const byKey = new Map();
    (Array.isArray(list) ? list : []).slice()
      .sort((a, b) => String(b && b.created_at || "").localeCompare(String(a && a.created_at || "")))
      .forEach((b) => {
        if (!b) return;
        const phone = normalizePhone(b.customer_phone);
        const name = String(b.customer_name || "").trim();
        const key = phone || ("name:" + name.toLowerCase());
        if (!phone && !name) return;
        const row = byKey.get(key) || {
          name, phone, address: String(b.customer_address || "").trim(),
          orders: 0, total: 0, lastDate: billDate(b)
        };
        if (!row.name) row.name = name;
        if (!row.address) row.address = String(b.customer_address || "").trim();
        if (cleanOrderStatus(b.status) !== "cancelled") {
          row.orders += 1;
          row.total += Math.max(0, Math.round(Number(b.total) || 0));
        }
        byKey.set(key, row);
      });
    return [...byKey.values()]
      .sort((a, b) => b.total - a.total || b.orders - a.orders ||
        String(b.lastDate).localeCompare(String(a.lastDate)));
  }
  function profitCalc(input) {
    const v = input || {};
    const cost = Math.max(0, Math.round(Number(v.cost) || 0));
    const sell = Math.max(0, Math.round(Number(v.sell) || 0));
    const qty = Math.max(1, Math.round(Number(v.qty) || 1));
    const other = Math.max(0, Math.round(Number(v.other) || 0));
    const profitPer = sell - cost;
    return {
      cost, sell, qty, other, profitPer,
      revenue: sell * qty,
      totalProfit: profitPer * qty - other,
      marginPercent: sell > 0 ? Math.round(profitPer / sell * 1000) / 10 : 0
    };
  }
  const EXPENSE_CATEGORIES = ["Delivery", "Packing", "Salary",
    "Stock purchase", "Transport", "Phone / Internet", "Other"];
  function cleanExpenseInput(input) {
    const v = input || {};
    const category = String(v.category || "").trim();
    return {
      expense_date: String(v.expense_date || "").trim(),
      category: EXPENSE_CATEGORIES.includes(category) ? category : "Other",
      amount: Math.round(Number(v.amount) || 0),
      note: String(v.note || "").trim().slice(0, 200)
    };
  }
  function expenseError(input) {
    const v = cleanExpenseInput(input);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v.expense_date)) return "Expense date podunga.";
    if (!(v.amount > 0)) return "Expense amount sariya podunga (LKR).";
    return "";
  }
  function expenseTotals(list, today) {
    const now = today || new Date().toLocaleDateString("en-CA",
      { timeZone: "Asia/Colombo" });
    const out = { today: 0, month: 0, all: 0, count: 0 };
    (Array.isArray(list) ? list : []).forEach((x) => {
      if (!x) return;
      const amount = Math.max(0, Math.round(Number(x.amount) || 0));
      const date = String(x.expense_date || "").slice(0, 10);
      out.all += amount; out.count += 1;
      if (date === now) out.today += amount;
      if (date.slice(0, 7) === now.slice(0, 7)) out.month += amount;
    });
    return out;
  }
  function stockReport(rows) {
    const items = (Array.isArray(rows) ? rows : []).map((row) => {
      const p = (DB && DB.mapRow && DB.mapRow(row)) ||
        { name: { en: String((row && row.name && row.name.en) || (row && row.name) || (row && row.id) || "") },
          price: Number(row && row.price) || 0,
          stock: row && row.stock,
          category: { en: String((row && row.category && row.category.en) || (row && row.category) || "") } };
      const stock = p.stock === null || p.stock === undefined ? null : Number(p.stock);
      return {
        name: p.name.en, category: p.category.en || "",
        price: Math.max(0, Math.round(Number(p.price) || 0)),
        stock: Number.isFinite(stock) ? stock : null,
        active: !row || row.active !== false
      };
    });
    const rank = (it) => it.stock === 0 ? 0 : isLowStock(it.stock) ? 1
      : it.stock !== null ? 2 : 3;
    items.sort((a, b) => rank(a) - rank(b) ||
      (a.stock === null ? 999999 : a.stock) - (b.stock === null ? 999999 : b.stock) ||
      a.name.localeCompare(b.name));
    return {
      items,
      total: items.length,
      active: items.filter((i) => i.active).length,
      hidden: items.filter((i) => !i.active).length,
      out: items.filter((i) => i.stock === 0).length,
      low: items.filter((i) => isLowStock(i.stock)).length,
      unlimited: items.filter((i) => i.stock === null).length,
      trackedUnits: items.reduce((s, i) => s + (i.stock === null ? 0 : i.stock), 0),
      stockValue: items.reduce((s, i) =>
        s + (i.stock === null ? 0 : i.stock * i.price), 0)
    };
  }
  function posterLines(input) {
    const v = input || {};
    return {
      title: String(v.title || "").trim().slice(0, 60) || "Special Offer!",
      offer: String(v.offer || "").trim().slice(0, 60),
      price: String(v.price || "").trim().slice(0, 40),
      subtitle: String(v.subtitle || "").trim().slice(0, 70) ||
        "Cash on Delivery • Islandwide delivery"
    };
  }
  window.JAARA_ADMIN_TOOLS = { customerSummary, profitCalc,
    EXPENSE_CATEGORIES, cleanExpenseInput, expenseError,
    expenseTotals, stockReport, posterLines };

  function renderCustomers() {
    const listEl = $("#customer-list"); if (!listEl || userRole !== "admin") return;
    const q = String(($("#customer-search") || {}).value || "").trim().toLowerCase();
    const all = customerSummary(bills);
    const rows = q ? all.filter((c) =>
      c.name.toLowerCase().includes(q) || c.phone.includes(q.replace(/\D/g, "") || q)) : all;
    $("#customer-count").textContent = all.length ? all.length + " customers" : "";
    listEl.innerHTML = rows.length ? rows.map((c) => `
      <div class="tool-row">
        <strong>${esc(c.name || "Customer")}</strong>
        <span class="pill live">${esc(money(c.total))}</span><br>
        <small>${c.orders} order${c.orders === 1 ? "" : "s"} • Last order: ${esc(c.lastDate)}${c.address ? " • " + esc(c.address) : ""}</small>
        ${c.phone ? `<div class="top-actions">
          <a class="small" href="https://wa.me/${esc(c.phone)}" target="_blank" rel="noopener">WhatsApp</a>
          <a class="small" href="tel:+${esc(c.phone)}">Call</a></div>` : ""}
      </div>`).join("")
      : '<p class="hint">' + (all.length
          ? "Indha search-la customer illa."
          : "Innum customer illa. Bill ready panna customer inga varuvaanga.") + "</p>";
  }
  function renderProfit() {
    const el = $("#profit-result"); if (!el) return;
    const r = profitCalc({
      cost: ($("#profit-cost") || {}).value, sell: ($("#profit-sell") || {}).value,
      qty: ($("#profit-qty") || {}).value, other: ($("#profit-other") || {}).value
    });
    if (!r.cost && !r.sell) { el.textContent = "Cost + sell price podunga."; return; }
    el.innerHTML =
      "Oru piece profit: <strong>" + esc(money(r.profitPer)) + "</strong> (" +
      esc(r.marginPercent) + "% margin)<br>" +
      esc(r.qty) + " piece vithaa: revenue " + esc(money(r.revenue)) +
      " • <strong>Total profit: " + esc(money(r.totalProfit)) + "</strong>" +
      (r.totalProfit < 0 ? "<br>⚠️ Loss varudhu — sell price adhigam pannunga illa cost kammi pannunga." : "");
  }
  function syncToolProductOptions() {
    ["#profit-product", "#poster-product"].forEach((sel) => {
      const el = $(sel); if (!el) return;
      const keep = el.value;
      el.innerHTML = '<option value="">— Product select pannunga —</option>' +
        products.map((row) => {
          const p = DB.mapRow(row);
          return p ? `<option value="${esc(row.id)}">${esc(p.name.en)} — ${esc(money(p.price))}</option>` : "";
        }).join("");
      el.value = keep;
    });
  }
  function renderExpenses() {
    const listEl = $("#expense-list"); if (!listEl || userRole !== "admin") return;
    const t = expenseTotals(expenses);
    $("#expense-count").textContent = t.count ? t.count + " expenses" : "";
    $("#expense-totals").textContent = t.count
      ? "Innakku: " + money(t.today) + " • Indha maasam: " + money(t.month) +
        " • Ellaame: " + money(t.all)
      : "";
    listEl.innerHTML = expenses.length ? expenses.map((x) => `
      <div class="tool-row">
        <strong>${esc(x.category)}</strong>
        <span class="pill out">${esc(money(x.amount))}</span><br>
        <small>${esc(String(x.expense_date || "").slice(0, 10))}${x.note ? " • " + esc(x.note) : ""}</small>
        <div class="top-actions">
          <button type="button" class="small" data-expense-edit="${esc(x.id)}">Edit</button>
          <button type="button" class="small danger" data-expense-delete="${esc(x.id)}">Delete</button>
        </div>
      </div>`).join("")
      : '<p class="hint">Innum expense podala. Mela form-la first selavu podunga.</p>';
    listEl.querySelectorAll("[data-expense-edit]").forEach((b) =>
      b.addEventListener("click", () => editExpense(b.dataset.expenseEdit)));
    listEl.querySelectorAll("[data-expense-delete]").forEach((b) =>
      b.addEventListener("click", () => deleteExpense(b.dataset.expenseDelete)));
  }
  async function refreshExpenses() {
    if (userRole !== "admin") return;
    try {
      expenses = await api("/rest/v1/expenses?select=*&order=expense_date.desc,created_at.desc&limit=500");
      if (!Array.isArray(expenses)) expenses = [];
    } catch (e) {
      expenses = [];
      const listEl = $("#expense-list");
      if (listEl) listEl.innerHTML =
        '<p class="hint">Expenses innum set aagala. Muse kitta sollunga — oru SQL step pannanum.</p>';
      return;
    }
    renderExpenses();
  }
  function resetExpenseForm() {
    editingExpenseId = null;
    $("#x-date").value = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
    $("#x-category").value = "Delivery";
    $("#x-amount").value = ""; $("#x-note").value = "";
    $("#expense-save-btn").textContent = "Save expense";
    $("#expense-cancel-btn").hidden = true;
  }
  function editExpense(id) {
    const x = expenses.find((r) => String(r.id) === String(id));
    if (!x) return;
    editingExpenseId = x.id;
    $("#x-date").value = String(x.expense_date || "").slice(0, 10);
    $("#x-category").value = EXPENSE_CATEGORIES.includes(x.category) ? x.category : "Other";
    $("#x-amount").value = x.amount; $("#x-note").value = x.note || "";
    $("#expense-save-btn").textContent = "Update expense";
    $("#expense-cancel-btn").hidden = false;
    openAdminFolderFor($("#expense-form"));
    $("#expense-form").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  async function saveExpense() {
    const input = cleanExpenseInput({
      expense_date: $("#x-date").value, category: $("#x-category").value,
      amount: $("#x-amount").value, note: $("#x-note").value
    });
    const error = expenseError(input);
    if (error) { showMsg(error, false); return; }
    $("#expense-save-btn").disabled = true;
    try {
      if (editingExpenseId) {
        await api("/rest/v1/expenses?id=eq." + encodeURIComponent(editingExpenseId), {
          method: "PATCH", headers: { Prefer: "return=minimal" },
          body: JSON.stringify(input)
        });
      } else {
        await api("/rest/v1/expenses", {
          method: "POST", headers: { Prefer: "return=minimal" },
          body: JSON.stringify(input)
        });
      }
      resetExpenseForm();
      await refreshExpenses();
      showMsg("Expense save aayiduchu.", true);
    } catch (e) { showMsg(e.message, false); }
    finally { $("#expense-save-btn").disabled = false; }
  }
  async function deleteExpense(id) {
    if (!window.confirm("Indha expense delete pannalama? Marubadiyum varaadhu.")) return;
    try {
      await api("/rest/v1/expenses?id=eq." + encodeURIComponent(id), { method: "DELETE" });
      if (String(editingExpenseId) === String(id)) resetExpenseForm();
      await refreshExpenses();
      showMsg("Expense delete panniyachu.", true);
    } catch (e) { showMsg(e.message, false); }
  }
  function wrapPosterText(ctx, text, maxWidth) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    const lines = []; let line = "";
    words.forEach((w) => {
      const next = line ? line + " " + w : w;
      if (ctx.measureText(next).width > maxWidth && line) { lines.push(line); line = w; }
      else line = next;
    });
    if (line) lines.push(line);
    return lines.slice(0, 3);
  }
  function drawPoster() {
    const canvas = $("#poster-canvas"); if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const lines = posterLines({
      title: ($("#poster-title") || {}).value, offer: ($("#poster-offer") || {}).value,
      price: ($("#poster-price") || {}).value, subtitle: ($("#poster-subtitle") || {}).value
    });
    const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
    grad.addColorStop(0, "#5e123d"); grad.addColorStop(1, "#b83a6e");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 1080, 1080);
    ctx.strokeStyle = "#c9a24b"; ctx.lineWidth = 10;
    ctx.strokeRect(36, 36, 1008, 1008);
    ctx.textAlign = "center"; ctx.fillStyle = "#fff";
    ctx.font = "800 84px system-ui, sans-serif";
    ctx.fillText("JAARA", 540, 300);
    ctx.fillStyle = "#f3d98b"; ctx.font = "600 40px system-ui, sans-serif";
    ctx.fillText("Online Shopping Sri Lanka", 540, 356);
    ctx.fillStyle = "#fff"; ctx.font = "800 76px system-ui, sans-serif";
    let y = 500;
    wrapPosterText(ctx, lines.title, 900).forEach((l) => { ctx.fillText(l, 540, y); y += 88; });
    if (lines.offer) {
      ctx.fillStyle = "#f3d98b"; ctx.font = "800 64px system-ui, sans-serif";
      wrapPosterText(ctx, lines.offer, 900).forEach((l) => { ctx.fillText(l, 540, y + 20); y += 76; });
    }
    if (lines.price) {
      ctx.fillStyle = "#fff"; ctx.font = "800 72px system-ui, sans-serif";
      ctx.fillText(lines.price, 540, y + 60); y += 84;
    }
    ctx.fillStyle = "#ffe9f2"; ctx.font = "600 40px system-ui, sans-serif";
    wrapPosterText(ctx, lines.subtitle, 900).forEach((l) => { ctx.fillText(l, 540, 920); });
    ctx.fillStyle = "#f3d98b"; ctx.font = "800 52px system-ui, sans-serif";
    ctx.fillText("jaara.lk", 540, 1000);
    const img = new Image();
    img.onload = () => {
      ctx.save();
      ctx.beginPath(); ctx.arc(540, 150, 82, 0, Math.PI * 2); ctx.closePath(); ctx.clip();
      ctx.drawImage(img, 458, 68, 164, 164);
      ctx.restore();
    };
    img.src = "./assets/logo.png";
  }
  function downloadPoster() {
    drawPoster();
    const canvas = $("#poster-canvas"); if (!canvas) return;
    const done = (href) => {
      const a = document.createElement("a");
      a.href = href; a.download = "jaara-offer-poster.png";
      document.body.appendChild(a); a.click(); a.remove();
      showMsg("Poster download aagudhu. WhatsApp / Facebook-la share pannunga.", true);
    };
    if (canvas.toBlob) canvas.toBlob((blob) => {
      if (blob) done(URL.createObjectURL(blob));
      else done(canvas.toDataURL("image/png"));
    }, "image/png");
    else done(canvas.toDataURL("image/png"));
  }
  function renderStockReport() {
    const el = $("#stock-report"); if (!el || userRole !== "admin") return;
    const r = stockReport(products);
    const card = (label, value) => `<div class="sales-card"><small>${label}</small><strong>${esc(value)}</strong></div>`;
    el.innerHTML =
      '<div class="sales-grid">' +
      card("Products ellaame", r.total) + card("Shop-la irukku", r.active) +
      card("Hidden", r.hidden) + card("Out of stock", r.out) +
      card("Low stock (1–5)", r.low) + card("Unlimited stock", r.unlimited) +
      card("Tracked pieces", r.trackedUnits) +
      card("Stock value", money(r.stockValue)) + "</div>" +
      (r.items.length ? r.items.map((i) => `
        <div class="tool-row">
          <strong>${esc(i.name)}</strong>
          ${i.stock === 0 ? '<span class="pill out">Out of stock</span>'
            : isLowStock(i.stock) ? `<span class="pill low">⚠️ Low stock: ${esc(i.stock)} mattum</span>`
            : i.stock !== null ? `<span class="pill stock">Stock: ${esc(i.stock)}</span>`
            : '<span class="pill">Unlimited</span>'}
          ${i.active ? "" : '<span class="pill off">Hidden</span>'}<br>
          <small>${esc(i.category)} • ${esc(money(i.price))}${i.stock !== null ? " • value " + esc(money(i.stock * i.price)) : ""}</small>
        </div>`).join("")
        : '<p class="hint">Products illa.</p>');
  }
  function renderTools() {
    if (userRole !== "admin") return;
    syncToolProductOptions();
    renderVisitors();
    renderCustomers();
    renderProfit();
    renderExpenses();
    renderStockReport();
    drawPoster();
  }

  function billItemRow(item = {}) {
    const div = document.createElement("div");
    div.className = "bill-item";
    const options = ['<option value="">— Product select pannunga —</option>']
      .concat(products.map((row) => {
        const p = DB.mapRow(row);
        return p ? `<option value="${esc(row.id)}">${esc(p.name.en)} — ${esc(money(p.price))}</option>` : "";
      })).join("");
    div.innerHTML = `
      <label>Product</label>
      <select class="bi-product">${options}</select>
      <label>Item name *</label>
      <input type="text" class="bi-name" maxlength="120" value="${esc(item.name || "")}" placeholder="e.g. Tshirt">
      <div class="row">
        <div><label>Size</label><input type="text" class="bi-size" maxlength="30" value="${esc(item.size || "")}" placeholder="M"></div>
        <div><label>Colour</label><input type="text" class="bi-colour" maxlength="40" value="${esc(item.colour || "")}" placeholder="Black"></div>
        <div><label>Qty</label><input type="number" class="bi-qty" min="1" step="1" value="${esc(item.qty || 1)}"></div>
        <div><label>Price (LKR)</label><input type="number" class="bi-price" min="0" step="1" value="${esc(item.price == null ? "" : item.price)}" placeholder="550"></div>
      </div>
      <p class="hint bi-line"></p>
      <button type="button" class="small danger" style="margin-top:6px">Remove item</button>`;
    const setSellerDataset = (snap) => {
      div.dataset.sellerId = snap ? snap.seller_id : "";
      div.dataset.sellerName = snap ? snap.seller_name : "";
      div.dataset.commissionPercent = snap ? String(snap.commission_percent) : "";
    };
    setSellerDataset(item && item.seller_name ? {
      seller_id: item.seller_id, seller_name: item.seller_name,
      commission_percent: item.commission_percent
    } : null);
    div.querySelector("button").addEventListener("click", () => { div.remove(); syncBillTotals(); });
    div.querySelector(".bi-product").addEventListener("change", (e) => {
      const row = products.find((r) => r.id === e.target.value);
      const p = row && DB.mapRow(row);
      if (p) {
        div.querySelector(".bi-name").value = p.name.en;
        div.querySelector(".bi-price").value = p.price;
        setSellerDataset(sellerSnapshotForProduct(row));
      } else {
        setSellerDataset(null);
      }
      syncBillTotals();
    });
    div.querySelectorAll("input").forEach((el) =>
      el.addEventListener("input", syncBillTotals));
    return div;
  }
  function collectBillItems() {
    return [...document.querySelectorAll(".bill-item")].map((div) => ({
      name: div.querySelector(".bi-name").value,
      size: div.querySelector(".bi-size").value,
      colour: div.querySelector(".bi-colour").value,
      qty: div.querySelector(".bi-qty").value,
      price: div.querySelector(".bi-price").value,
      seller_id: div.dataset.sellerId || null,
      seller_name: div.dataset.sellerName || "",
      commission_percent: div.dataset.commissionPercent || ""
    }));
  }
  function syncBillTotals() {
    document.querySelectorAll(".bill-item").forEach((div) => {
      const qty = Math.max(1, Math.round(Number(div.querySelector(".bi-qty").value) || 1));
      const price = Math.max(0, Math.round(Number(div.querySelector(".bi-price").value) || 0));
      div.querySelector(".bi-line").textContent = "Line total: " + money(qty * price) +
        (userRole === "admin" && div.dataset.sellerName
          ? " • 🏪 " + div.dataset.sellerName + " • commission " +
            (div.dataset.commissionPercent || 0) + "% = " +
            money(commissionFor(qty * price, div.dataset.commissionPercent))
          : "");
    });
    const t = billTotals(collectBillItems(), $("#b-discount").value, $("#b-delivery").value);
    $("#bill-totals").textContent =
      "Subtotal " + money(t.subtotal) +
      (t.discount ? " − discount " + money(t.discount) : "") +
      " + delivery " + (t.deliveryFee === 0 ? "FREE" : money(t.deliveryFee)) +
      " = Total " + money(t.total);
    return t;
  }
  function renderBillPreview(bill) {
    currentBill = bill;
    const items = cleanBillItems(bill.items);
    const t = billTotals(items, bill.discount, bill.delivery_fee);
    const wa = whatsappBillUrl(bill);
    const box = $("#bill-preview");
    box.className = "bill-preview";
    box.hidden = false;
    box.innerHTML = `
      <div class="bhead">
        <img src="./assets/icon-192.png" alt="">
        <strong>JAARA</strong>
        <small>Kinniya, Trincomalee, Sri Lanka • Open 24 hours • jaara.lk</small>
      </div>
      <p><strong>Bill No:</strong> ${esc(bill.bill_no)}<br>
      <strong>Date:</strong> ${esc(billDate(bill))}<br>
      <strong>Customer:</strong> ${esc(bill.customer_name)}${bill.customer_phone ? " • " + esc(bill.customer_phone) : ""}
      ${bill.customer_address ? "<br><strong>Address:</strong> " + esc(bill.customer_address) : ""}</p>
      <table>
        <tr><th>Item</th><th>Amount</th></tr>
        ${items.map((it) => `<tr><td>${esc(it.name)}${[it.size, it.colour].filter(Boolean).length
          ? " (" + esc([it.size, it.colour].filter(Boolean).join(" / ")) + ")" : ""} x${esc(it.qty)}</td>
          <td>${esc(money(it.qty * it.price))}</td></tr>`).join("")}
        <tr><td>Subtotal</td><td>${esc(money(t.subtotal))}</td></tr>
        ${t.discount ? `<tr><td>Discount</td><td>-${esc(money(t.discount))}</td></tr>` : ""}
        ${bill.coupon_code ? `<tr><td>Coupon</td><td>${esc(bill.coupon_code)}</td></tr>` : ""}
        <tr><td>Delivery</td><td>${t.deliveryFee === 0 ? "FREE" : esc(money(t.deliveryFee))}</td></tr>
        <tr class="btotal"><td>Total</td><td>${esc(money(t.total))}</td></tr>
      </table>
      <p class="hint">Payment: ${esc(bill.payment_method || "Cash on Delivery")} • Prices include tax • Exchange only within 5 days of delivery — no refunds. Keep your bill and an unboxing photo/video.</p>
      <div class="top-actions" id="bill-actions">
        ${wa ? `<a class="wa-btn" href="${esc(wa)}" target="_blank" rel="noopener">WhatsApp-la anupunga</a>` : ""}
        <button type="button" class="small" id="bill-copy-btn">Copy bill text</button>
        <button type="button" class="small" id="bill-print-btn">Print</button>
      </div>
      <p class="hint">WhatsApp button tap panna andha customer chat open aagum, bill ready-a irukkum. Neenga <strong>Send</strong> tap panna dhaan pogum.</p>`;
    box.querySelector("#bill-copy-btn").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(billText(currentBill));
        showMsg("Bill text copy aayiduchu! WhatsApp chat-la paste pannunga.", true);
      } catch (e) { showMsg("Copy panna mudiyala. WhatsApp button use pannunga.", false); }
    });
    box.querySelector("#bill-print-btn").addEventListener("click", () => window.print());
    selectAdminTab("bills");
    openAdminFolderFor(box);
    box.scrollIntoView({ behavior: "smooth" });
  }
  function syncBillProductOptions() {
    document.querySelectorAll(".bill-item .bi-product").forEach((sel) => {
      const keep = sel.value;
      sel.innerHTML = '<option value="">— Product select pannunga —</option>' +
        products.map((row) => {
          const prod = DB.mapRow(row);
          return prod ? `<option value="${esc(row.id)}">${esc(prod.name.en)} — ${esc(money(prod.price))}</option>` : "";
        }).join("");
      sel.value = keep;
    });
  }
  function renderBills() {
    if (userRole !== "admin" && !(userRole === "employee" && myPerms.bills)) return;
    $("#bill-count").textContent = bills.length ? bills.length + " bills" : "bill illa";
    $("#bill-list").innerHTML = bills.length ? bills.map((b) => `
      <div class="bill-row">
        <strong>${esc(b.bill_no)}</strong>
        <span class="pill live">${esc(money(b.total))}</span><br>
        <small>${esc(billDate(b))} • ${esc(b.customer_name)} • ${esc(b.payment_method || "")}${b.coupon_code ? " • Coupon " + esc(b.coupon_code) : ""}</small>
        ${userRole === "admin" && sellerGroupsForItems(b.items).some((g) => g.sellerName !== "JAARA own")
          ? `<br><small>${sellerGroupsForItems(b.items).map((g) => esc(sellerGroupLine(g))).join("<br>")}</small>` : ""}
        <div class="top-actions">
          <button type="button" class="small" data-bill-view="${esc(b.id)}">View / marubadiyum anupunga</button>
          ${userRole === "admin" ? `<button type="button" class="small danger" data-bill-delete="${esc(b.id)}">Delete</button>` : ""}
        </div>
      </div>`).join("")
      : '<p class="hint">Innum bill illa. Order vandha mela form-la first bill ready pannunga.</p>';
    $("#bill-list").querySelectorAll("[data-bill-view]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const b = bills.find((x) => String(x.id) === String(btn.dataset.billView));
        if (b) renderBillPreview(b);
      }));
    $("#bill-list").querySelectorAll("[data-bill-delete]").forEach((btn) =>
      btn.addEventListener("click", () => deleteBill(btn.dataset.billDelete)));
    renderCustomers();
  }
  function renderOrders() {
    const countEl = $("#order-count"), listEl = $("#order-list");
    if (!countEl || !listEl) return;
    const employee = userRole === "employee";
    const statusMissing = bills.length > 0 && bills.every((b) => !b || !("status" in b));
    $("#orders-hint").textContent = statusMissing
      ? "Order status innum set aagala — ellaame New-nu dhaan theriyum. Muse kitta sollunga, oru SQL step pannanum."
      : employee
        ? "Order pack / send panna status maathunga. Sales amount inga theriyaadhu."
        : "Sales total-la Cancelled order varadhu. Latest 200 bills vachu dhaan report varum.";
    // Sales cards + top products: admin only, never for employee.
    $("#sales-report").hidden = employee;
    $("#top-products").hidden = employee;
    const report = employee ? null : salesReport(bills);
    const card = (label, r) => `<div class="sales-card"><small>${label}</small>` +
      `<strong>${esc(money(r.total))}</strong><small>${r.count} order${r.count === 1 ? "" : "s"}</small></div>`;
    $("#sales-report").innerHTML = employee ? "" : '<div class="sales-grid">' +
      card("Today — innakku", report.today) + card("This week — indha vaaram", report.week) +
      card("This month — indha maasam", report.month) + card("All time — ellaame", report.all) + "</div>";
    const top = employee ? [] : topProducts(bills, 5);
    $("#top-products").innerHTML = top.length
      ? "<h2>Top products — adhigam vithadhu</h2>" + top.map((p, i) =>
          `<p class="hint" style="font-size:15px;color:var(--ink)">${i + 1}. <strong>${esc(p.name)}</strong> — ${p.qty} piece • ${esc(money(p.amount))}</p>`).join("")
      : "";
    const sellerSummaryEl = $("#seller-summary");
    if (sellerSummaryEl) {
      const sellerRows = employee ? [] : sellerBillSummary(bills);
      sellerSummaryEl.hidden = employee;
      sellerSummaryEl.innerHTML = sellerRows.length
        ? "<h2>Sellers — pirichu paarunga 🏪</h2>" +
          '<p class="hint">Cancelled order serkaadhu. Commission item price-la dhaan, discount / delivery serkaadhu. Latest 200 bills vachu dhaan.</p>' +
          sellerRows.map((r) =>
            `<p class="hint" style="font-size:15px;color:var(--ink)">🏪 <strong>${esc(r.sellerName)}</strong> — vithadhu ${esc(money(r.subtotal))} • JAARA commission <strong>${esc(money(r.commissionDue))}</strong> • seller-ku kodukalam ${esc(money(r.subtotal - r.commissionDue))} (${r.orders} order${r.orders === 1 ? "" : "s"})</p>`).join("")
        : "";
    }
    const filterEl = $("#order-filter");
    const rows = filterOrders(bills, filterEl ? filterEl.value : "all");
    countEl.textContent = bills.length ? bills.length + " orders" : "order illa";
    updateTabBadges();
    listEl.innerHTML = rows.length ? rows.map((b) => {
      const items = cleanBillItems(b.items);
      const phone = normalizePhone(b.customer_phone);
      return `
      <div class="order-row">
        <strong>${esc(b.bill_no)}</strong>
        ${employee ? "" : `<span class="pill ${cleanOrderStatus(b.status) === "cancelled" ? "out" : "live"}">${esc(money(b.total))}</span>`}<br>
        <small>${esc(billDate(b))} • ${esc(b.customer_name)} • ${esc(b.payment_method || "")}</small>
        ${!employee && sellerGroupsForItems(b.items).some((g) => g.sellerName !== "JAARA own")
          ? `<br><small>${sellerGroupsForItems(b.items).map((g) => esc(sellerGroupLine(g))).join("<br>")}</small>` : ""}
        ${employee ? `<p class="hint" style="font-size:15px;color:var(--ink)">${items.map((it) =>
          "• " + esc(it.name) + ([it.size, it.colour].filter(Boolean).length
            ? " (" + esc([it.size, it.colour].filter(Boolean).join(" / ")) + ")" : "") +
          " x" + esc(it.qty)).join("<br>")}</p>
        <small>${esc(b.customer_phone || "")}${b.customer_address ? " • " + esc(b.customer_address) : ""}</small>` : ""}
        <label>Status</label>
        <select data-order-status="${esc(b.id)}" ${statusMissing ? "disabled" : ""}>
          ${ORDER_STATUSES.map((o) => `<option value="${o.value}"${o.value === cleanOrderStatus(b.status) ? " selected" : ""}>${esc(o.label)}</option>`).join("")}
        </select>
        ${employee ? (phone ? `<div class="top-actions">
          <a class="small" href="https://wa.me/${esc(phone)}" target="_blank" rel="noopener">WhatsApp</a>
          <a class="small" href="tel:+${esc(phone)}">Call</a>
        </div>` : "") : `<div class="top-actions">
          <button type="button" class="small" data-order-view="${esc(b.id)}">Bill paarunga</button>
        </div>`}
      </div>`;
    }).join("")
      : '<p class="hint">' + (bills.length
          ? "Indha status-la order illa. Filter maathi paarunga."
          : "Innum order illa. Bill ready panna order inga varum.") + "</p>";
    listEl.querySelectorAll("[data-order-view]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const b = bills.find((x) => String(x.id) === String(btn.dataset.orderView));
        if (b) renderBillPreview(b);
      }));
    listEl.querySelectorAll("[data-order-status]").forEach((sel) =>
      sel.addEventListener("change", () => updateOrderStatus(sel.dataset.orderStatus, sel.value)));
  }
  async function updateOrderStatus(id, status) {
    const patch = orderStatusPatch(status);
    if (!patch) { showMsg("Status sari illa.", false); renderOrders(); return; }
    try {
      await api("/rest/v1/bills?id=eq." + encodeURIComponent(id),
        { method: "PATCH", body: JSON.stringify(patch) });
      const b = bills.find((x) => String(x.id) === String(id));
      if (b) b.status = patch.status;
      renderOrders();
      if (b && b.coupon_code) await refreshLaunchList();
      showMsg("Order status: " + orderStatusLabel(patch.status), true);
    } catch (e) { showMsg(e.message, false); await refreshBills(); }
  }
  async function refreshBills() {
    try {
      bills = await api("/rest/v1/bills?select=*&order=created_at.desc&limit=200");
      renderBills();
      renderOrders();
    } catch (e) {
      // Table not created yet (migration not run): rest of admin works.
      bills = [];
      $("#bill-count").textContent = "";
      $("#bill-list").innerHTML =
        '<p class="hint">Bills innum set aagala. Muse kitta sollunga — oru SQL step pannanum.</p>';
      renderOrders();
    }
  }
  async function saveBill() {
    const items = cleanBillItems(collectBillItems());
    const input = {
      customer_name: $("#b-name").value.trim(),
      customer_phone: $("#b-phone").value.trim(),
      customer_address: $("#b-address").value.trim(),
      items,
      coupon_code: cleanBillCoupon($("#b-coupon") ? $("#b-coupon").value : ""),
      referral_code: cleanRefCode($("#b-referral") ? $("#b-referral").value : ""),
      payment_method: $("#b-payment").value
    };
    const error = billError(input);
    if (error) { showMsg(error, false); return; }
    if (!confirmWarnings([phoneWarning(input.customer_phone)])) {
      showMsg(phoneWarning(input.customer_phone), false); return;
    }
    const t = billTotals(items, $("#b-discount").value, $("#b-delivery").value);
    $("#bill-save-btn").disabled = true;
    try {
      let saved = null, lastError = null;
      for (let attempt = 0; attempt < 3 && !saved; attempt++) {
        try {
          const rows = await api("/rest/v1/bills", {
            method: "POST",
            headers: { Prefer: "return=representation" },
            body: JSON.stringify({
              bill_no: makeBillNo(),
              customer_name: input.customer_name,
              customer_phone: normalizePhone(input.customer_phone),
              customer_address: input.customer_address,
              items,
              subtotal: t.subtotal,
              discount: t.discount,
              // Only sent when typed, so bills keep saving before
              // the one-use migration adds the column.
              ...(input.coupon_code ? { coupon_code: input.coupon_code } : {}),
              ...(input.referral_code ? { referral_code: input.referral_code } : {}),
              delivery_fee: t.deliveryFee,
              total: t.total,
              payment_method: input.payment_method
            })
          });
          saved = Array.isArray(rows) ? rows[0] : rows;
        } catch (e) {
          lastError = e;
          if (!/duplicate|unique/i.test(e.message)) throw e; // bill_no clash: retry new number
        }
      }
      if (!saved) throw lastError || new Error("Bill save panna mudiyala.");
      if ($("#b-coupon")) $("#b-coupon").value = "";
      if ($("#b-referral")) $("#b-referral").value = "";
      await refreshBills();
      if (input.coupon_code) await refreshLaunchList();
      renderBillPreview(saved);
      showMsg("Bill " + saved.bill_no + " ready! WhatsApp-la anupunga button tap pannunga.", true);
    } catch (e) { showMsg(e.message, false); }
    finally { $("#bill-save-btn").disabled = false; }
  }
  async function deleteBill(id) {
    const b = bills.find((x) => String(x.id) === String(id));
    if (!window.confirm((b ? b.bill_no + " " : "") + "bill delete pannalama? Marubadiyum varaadhu.")) return;
    try {
      await api("/rest/v1/bills?id=eq." + encodeURIComponent(id), { method: "DELETE" });
      if (currentBill && String(currentBill.id) === String(id)) {
        currentBill = null;
        $("#bill-preview").hidden = true;
      }
      await refreshBills();
      if (b && b.coupon_code) await refreshLaunchList();
      showMsg("Bill delete panniyachu.", true);
    } catch (e) { showMsg(e.message, false); }
  }

  // ---------- shop QR referral (shop poster commission) ----------
  // Employee adds a small shop + bank details; each shop gets a
  // unique QR poster (jaara.lk/?shop=JRQ-XXXXXX). Customer scan
  // -> WhatsApp order carries "Shop code:" -> typed on the bill
  // -> commission snapshot in admin-only referral_commissions.
  // Commission % is Raji-admin ONLY (RPC strips it for employee;
  // shop login sees own commission amount only). Shop login =
  // phone + password, no email / no SMS cost (synthetic login
  // email inside, never shown). Scan alone earns nothing.
  let referralShops = [];
  let referralSummary = {}; // shop_id -> admin totals
  let editingReferralId = null;
  let myReferralShop = null;
  let myReferralSales = null;
  let referralPosterShop = null;
  const cleanRefCode = (raw) => {
    const c = String(raw || "").trim().toUpperCase();
    return /^JRQ-[A-Z0-9]{6}$/.test(c) ? c : "";
  };
  const referralUrl = (code) => "https://jaara.lk/?shop=" + cleanRefCode(code);
  // Phone login: 0771234567 -> synthetic email (never shown).
  // Employee / seller / shop thani domain; orae phone moonu
  // role-layum irukalam. Login page candidates ellame try
  // pannum — password sariya irukkura role open aagum.
  // Email input apdiye (email login preserve).
  function shopLoginEmail(raw) { return phoneLoginEmail("shop", raw); }
  const loginCandidates = (raw) => {
    const v = String(raw || "").trim();
    if (v.includes("@")) return [v.toLowerCase()];
    const candidates = ["employee", "seller", "shop"]
      .map((kind) => phoneLoginEmail(kind, v)).filter(Boolean);
    return candidates.length ? candidates : [v];
  };
  const loginIdentifier = (raw) => loginCandidates(raw)[0] || String(raw || "").trim();

  // Minimal QR encoder (byte mode, ECC M, versions 1-6, mask 0):
  // enough for the short shop URL, generated on the phone, no
  // library / no cost. Verified by decoding in tests.
  function qrMatrix(text) {
    const ECC_PER_BLOCK = [0, 10, 16, 26, 18, 24, 16];
    const NUM_BLOCKS = [0, 1, 1, 1, 2, 2, 4];
    const ALIGN = [[], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34]];
    const bytes = [...new TextEncoder().encode(text)];
    const rawModules = (v) => {
      let r = (16 * v + 128) * v + 64;
      if (v >= 2) {
        const numAlign = Math.floor(v / 7) + 2;
        r -= (25 * numAlign - 10) * numAlign - 55;
        if (v >= 7) r -= 36;
      }
      return r;
    };
    const dataCodewords = (v) =>
      Math.floor(rawModules(v) / 8) - ECC_PER_BLOCK[v] * NUM_BLOCKS[v];
    let version = 0;
    for (let v = 1; v <= 6; v++)
      if (4 + 8 + bytes.length * 8 <= dataCodewords(v) * 8) { version = v; break; }
    if (!version) throw new Error("QR text too long");
    // Bit stream: mode 0100, length, data, terminator, pad.
    const bits = [];
    const push = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    push(0b0100, 4); push(bytes.length, 8);
    bytes.forEach((b) => push(b, 8));
    const cap = dataCodewords(version) * 8;
    push(0, Math.min(4, cap - bits.length));
    while (bits.length % 8) bits.push(0);
    for (let pad = 0xEC; bits.length < cap; pad ^= 0xEC ^ 0x11) push(pad, 8);
    const data = [];
    for (let i = 0; i < bits.length; i += 8)
      data.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
    // Reed-Solomon over GF(256), primitive 0x11D.
    const EXP = [], LOG = [];
    for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11D; }
    const gfMul = (a, b) => (a && b) ? EXP[(LOG[a] + LOG[b]) % 255] : 0;
    const rsDivisor = (deg) => {
      const result = new Array(deg).fill(0); result[deg - 1] = 1;
      let root = 1;
      for (let i = 0; i < deg; i++) {
        for (let j = 0; j < result.length; j++) {
          result[j] = gfMul(result[j], root);
          if (j + 1 < result.length) result[j] ^= result[j + 1];
        }
        root = gfMul(root, 0x02);
      }
      return result;
    };
    const rsRemainder = (dat, div) => {
      const result = new Array(div.length).fill(0);
      dat.forEach((b) => {
        const factor = b ^ result.shift(); result.push(0);
        div.forEach((coef, i) => { result[i] ^= gfMul(coef, factor); });
      });
      return result;
    };
    const numBlocks = NUM_BLOCKS[version], eccLen = ECC_PER_BLOCK[version];
    const shortBlockLen = Math.floor(dataCodewords(version) / numBlocks);
    const longBlocks = dataCodewords(version) % numBlocks;
    const blocks = []; let k = 0;
    const divisor = rsDivisor(eccLen);
    for (let i = 0; i < numBlocks; i++) {
      const len = shortBlockLen + (i >= numBlocks - longBlocks ? 1 : 0);
      const block = data.slice(k, k + len); k += len;
      blocks.push({ data: block, ecc: rsRemainder(block, divisor) });
    }
    const codewords = [];
    for (let i = 0; i < shortBlockLen + 1; i++)
      blocks.forEach((b) => { if (i < b.data.length) codewords.push(b.data[i]); });
    for (let i = 0; i < eccLen; i++)
      blocks.forEach((b) => codewords.push(b.ecc[i]));
    // Module placement.
    const size = version * 4 + 17;
    const mod = Array.from({ length: size }, () => new Array(size).fill(null));
    const set = (x, y, v) => { if (x >= 0 && x < size && y >= 0 && y < size) mod[y][x] = v; };
    for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const finder = (cx, cy) => {
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        set(cx + dx, cy + dy, d !== 2 && d !== 4);
      }
    };
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    const alignPos = ALIGN[version];
    alignPos.forEach((y) => alignPos.forEach((x) => {
      if (!((x === alignPos[0] && y === alignPos[0]) ||
            (x === alignPos[0] && y === alignPos[alignPos.length - 1]) ||
            (x === alignPos[alignPos.length - 1] && y === alignPos[0]))) {
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++)
          set(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }
    }));
    // Reserve format bits.
    for (let i = 0; i <= 5; i++) set(8, i, false);
    set(8, 7, false); set(8, 8, false); set(7, 8, false);
    for (let i = 9; i < 15; i++) set(14 - i, 8, false);
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, false);
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, false);
    set(8, size - 8, true); // dark module
    // Data bits zigzag, mask 0: (x + y) % 2 === 0 flips.
    const allBits = [];
    codewords.forEach((b) => { for (let i = 7; i >= 0; i--) allBits.push((b >>> i) & 1); });
    let bi = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) {
        for (let j = 0; j < 2; j++) {
          const x = right - j;
          const upward = ((right + 1) & 2) === 0;
          const y = upward ? size - 1 - vert : vert;
          if (mod[y][x] === null) {
            let bit = bi < allBits.length ? allBits[bi++] : 0;
            if ((x + y) % 2 === 0) bit ^= 1;
            mod[y][x] = bit === 1;
          }
        }
      }
    }
    // Format bits: ECC M = 00, mask 0.
    const fmtData = 0;
    let rem = fmtData;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ (((rem >>> 9) & 1) ? 0x537 : 0);
    const fmtBits = ((fmtData << 10) | rem) ^ 0x5412;
    const fmtBit = (i) => ((fmtBits >>> i) & 1) !== 0;
    for (let i = 0; i <= 5; i++) set(8, i, fmtBit(i));
    set(8, 7, fmtBit(6)); set(8, 8, fmtBit(7)); set(7, 8, fmtBit(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, fmtBit(i));
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, fmtBit(i));
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, fmtBit(i));
    set(8, size - 8, true);
    return mod;
  }
  if (typeof window !== "undefined")
    window.JAARA_REFERRAL_ADMIN = { cleanRefCode, referralUrl,
      shopLoginEmail, loginIdentifier, loginCandidates, qrMatrix };

  function drawReferralPoster(shop) {
    const canvas = $("#referral-poster-canvas");
    if (!canvas || !shop) return;
    referralPosterShop = shop;
    $("#referral-poster-wrap").hidden = false;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    ctx.fillStyle = "#5e123d"; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#d4af37"; ctx.lineWidth = 10;
    ctx.strokeRect(36, 36, W - 72, H - 72);
    ctx.textAlign = "center"; ctx.fillStyle = "#ffffff";
    ctx.font = "bold 120px sans-serif"; ctx.fillText("JAARA", W / 2, 190);
    ctx.fillStyle = "#f3d27a"; ctx.font = "bold 44px sans-serif";
    ctx.fillText("Online Shopping Sri Lanka", W / 2, 255);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 54px sans-serif";
    ctx.fillText("Scan pannunga, order pannunga!", W / 2, 345);
    ctx.font = "40px sans-serif";
    ctx.fillText("Scan செய்து ஆர்டர் செய்யுங்கள்!", W / 2, 405);
    ctx.fillText("Scan කර ඇණවුම් කරන්න!", W / 2, 460);
    const matrix = qrMatrix(referralUrl(shop.code));
    const n = matrix.length, qrSize = 620, cell = qrSize / n;
    const qx = (W - qrSize) / 2, qy = 500;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(qx - 28, qy - 28, qrSize + 56, qrSize + 56);
    ctx.fillStyle = "#000000";
    matrix.forEach((row, y) => row.forEach((on, x) => {
      if (on) ctx.fillRect(qx + x * cell, qy + y * cell,
        Math.ceil(cell), Math.ceil(cell));
    }));
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 46px sans-serif";
    ctx.fillText(String(shop.name || "").slice(0, 34), W / 2, qy + qrSize + 105);
    ctx.fillStyle = "#f3d27a"; ctx.font = "bold 52px sans-serif";
    ctx.fillText("jaara.lk  •  " + shop.code, W / 2, qy + qrSize + 175);
  }
  function downloadReferralPoster() {
    const canvas = $("#referral-poster-canvas");
    if (!canvas || !referralPosterShop) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "jaara-qr-" + referralPosterShop.code + ".png";
    a.click();
  }
  function renderReferralShops() {
    const list = $("#referral-list");
    if (!list) return;
    $("#referral-count").textContent = referralShops.length
      ? referralShops.length + " shop" : "";
    if (!referralShops.length) {
      list.innerHTML = '<p class="hint">Innum shop illa. Mela form-la shop add pannunga — QR poster ready aagum.</p>';
      return;
    }
    list.innerHTML = referralShops.map((s) => {
      const sum = referralSummary[s.id] || {};
      const bank = [s.bank_name, s.bank_branch, s.bank_account_name,
        s.bank_account_number].filter(Boolean).join(" • ");
      return `<div class="list-row"><div>
        <strong>${esc(s.name)}</strong>
        <span class="pill ${s.active === false ? "" : "live"}">${s.active === false ? "Inactive" : "Active"}</span>
        <br><small>${esc(s.code)} • ${esc(s.phone || "")}${bank ? "<br>🏦 " + esc(bank) : ""}
        ${userRole === "admin" ? `<br>Commission ${esc(s.commission_percent)}% • Orders ${esc(sum.orders || 0)} • Pay pannanum: ${money(sum.commission || 0)} (indha maasam ${money(sum.month_commission || 0)})` : ""}
        ${s.created_by ? "<br>Added: " + esc(s.created_by) : ""}</small></div>
        <div class="row-actions">
          ${normalizePhone(s.phone) ? `<a class="small" href="${esc(waLoginLink(s, "shop"))}" target="_blank" rel="noopener">💬 WhatsApp login link</a>
          <a class="small" href="${esc(smsLoginLink(s, "shop"))}">📩 SMS login link</a>` : ""}
          <button type="button" class="small" data-ref-poster="${esc(s.id)}">QR poster</button>
          <button type="button" class="small" data-ref-edit="${esc(s.id)}">Edit</button>
        </div></div>`;
    }).join("");
    list.querySelectorAll("[data-ref-poster]").forEach((b) =>
      b.addEventListener("click", () => {
        const shop = referralShops.find((x) => String(x.id) === b.dataset.refPoster);
        drawReferralPoster(shop);
        $("#referral-form-folder").open = true;
        $("#referral-poster-wrap").scrollIntoView({ behavior: "smooth" });
      }));
    list.querySelectorAll("[data-ref-edit]").forEach((b) =>
      b.addEventListener("click", () => editReferralShop(b.dataset.refEdit)));
  }
  async function refreshReferralShops() {
    if (userRole === "employee" && !myPerms.shopQr) {
      referralShops = []; referralSummary = {};
      renderReferralShops(); return;
    }
    try {
      const rows = await api("/rest/v1/rpc/list_referral_shops",
        { method: "POST", body: "{}" });
      referralShops = Array.isArray(rows) ? rows : [];
      referralSummary = {};
      if (userRole === "admin") {
        const sums = await api("/rest/v1/rpc/admin_referral_summary",
          { method: "POST", body: "{}" }).catch(() => []);
        (Array.isArray(sums) ? sums : []).forEach((r) => {
          referralSummary[r.shop_id] = r;
        });
      }
    } catch (e) { referralShops = []; }
    renderReferralShops();
  }
  function resetReferralForm() {
    editingReferralId = null;
    ["#ref-name", "#ref-phone", "#ref-bank-name", "#ref-bank-branch",
     "#ref-bank-account-name", "#ref-bank-account-number",
     "#ref-password"].forEach((sel) => { if ($(sel)) $(sel).value = ""; });
    if ($("#ref-commission")) $("#ref-commission").value = "2";
    if ($("#ref-active")) $("#ref-active").checked = true;
    $("#referral-cancel-btn").hidden = true;
  }
  function editReferralShop(id) {
    const s = referralShops.find((x) => String(x.id) === String(id));
    if (!s) return;
    editingReferralId = s.id;
    $("#ref-name").value = s.name || "";
    $("#ref-phone").value = s.phone || "";
    $("#ref-bank-name").value = s.bank_name || "";
    $("#ref-bank-branch").value = s.bank_branch || "";
    $("#ref-bank-account-name").value = s.bank_account_name || "";
    $("#ref-bank-account-number").value = s.bank_account_number || "";
    $("#ref-password").value = "";
    if (userRole === "admin" && $("#ref-commission"))
      $("#ref-commission").value = s.commission_percent ?? 2;
    $("#ref-active").checked = s.active !== false;
    $("#referral-cancel-btn").hidden = false;
    $("#referral-form-folder").open = true;
    $("#referral-form").scrollIntoView({ behavior: "smooth" });
  }
  async function saveReferralShop() {
    if (userRole === "employee" && !myPerms.shopQr) {
      showMsg("Shop QR permission illa. Raji kitta sollunga.", false);
      return;
    }
    const password = $("#ref-password").value;
    if (!editingReferralId && password.length < 6) {
      showMsg("Shop login password podunga (kurainjadhu 6 letters/numbers). Shop owner kitta solli podunga.", false);
      return;
    }
    if (password && password.length < 6) {
      showMsg("Password kurainjadhu 6 letters/numbers venum.", false); return;
    }
    $("#referral-save-btn").disabled = true;
    try {
      const shop = await api("/rest/v1/rpc/save_referral_shop", {
        method: "POST",
        body: JSON.stringify({
          p_id: editingReferralId,
          p_name: $("#ref-name").value.trim(),
          p_phone: $("#ref-phone").value.trim(),
          p_bank_name: $("#ref-bank-name").value.trim(),
          p_bank_branch: $("#ref-bank-branch").value.trim(),
          p_bank_account_name: $("#ref-bank-account-name").value.trim(),
          p_bank_account_number: $("#ref-bank-account-number").value.trim(),
          p_active: $("#ref-active").checked,
          p_commission: userRole === "admin"
            ? Number($("#ref-commission").value || 2) : null
        })
      });
      if (password) {
        if (!(await ensureFreshSession()))
          throw new Error("Session mudinjiduchu — marubadiyum login pannunga.");
        const res = await fetch(DB.baseUrl() + "/functions/v1/invite-employee", {
          method: "POST",
          headers: { apikey: cfg.anonKey,
            Authorization: "Bearer " + session.access_token,
            "Content-Type": "application/json" },
          body: JSON.stringify({ kind: "referral", shop_id: shop.id,
            phone: shop.phone, password })
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data || data.ok !== true)
          throw new Error("Shop save aayiduchu, aana login ready aagala (" +
            ((data && data.error) || res.status) + "). Muse kitta sollunga.");
      }
      await refreshReferralShops();
      drawReferralPoster(shop);
      resetReferralForm();
      showMsg(shop.name + " ready! QR poster download panni shop-la ottunga. Shop login: phone number + password.", true);
    } catch (err) { showMsg(err.message, false); }
    finally { $("#referral-save-btn").disabled = false; }
  }
  function renderMyReferral() {
    const body = $("#referral-my-body");
    if (!body) return;
    if (!myReferralShop) {
      body.innerHTML = '<p class="hint">Commission innum set aagala. Raji kitta sollunga.</p>';
      return;
    }
    const s = myReferralSales || {};
    const card = (label, v) => `<div class="list-row"><div><strong>${label}</strong>
      <br><small>${esc((v && v.orders) || 0)} order</small></div>
      <strong>${money((v && v.total) || 0)}</strong></div>`;
    body.innerHTML =
      `<p class="hint"><strong>${esc(myReferralShop.name)}</strong> • ${esc(myReferralShop.code)}<br>
       Customer unga shop QR scan panni order panna, commission inga theriyum. Raji month end bank / cash-la pay pannuvanga.</p>` +
      card("Innakku", s.today) + card("Indha maasam", s.month) +
      card("Ellaame", s.all) +
      ((s.recent || []).map((r) => `<div class="list-row"><div>
        <strong>${esc(r.bill_no)}</strong><br><small>${esc(String(r.created_at || "").slice(0, 10))} • ${esc(r.status || "")}</small></div>
        <strong>${money(r.commission || 0)}</strong></div>`).join("") ||
        '<p class="hint">Innum order illa. QR poster shop-la ottunga — customer scan panna order varum.</p>');
    drawReferralPoster(myReferralShop);
  }
  async function refreshMyReferral() {
    try {
      myReferralSales = await api("/rest/v1/rpc/my_referral_sales",
        { method: "POST", body: "{}" });
    } catch (e) { myReferralSales = null; }
    renderMyReferral();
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
          <div class="c-enhance"></div>
          <label>…illa photo link</label>
          <input type="text" class="c-image" value="${esc(colour.image || "")}" placeholder="assets/... illa https://...">
          <label>Colour price LKR (optional)</label>
          <input type="number" class="c-price" min="0" step="1" inputmode="numeric" value="${colour.price === null || colour.price === undefined ? "" : esc(colour.price)}" placeholder="Empty = normal price">
        </div>
      </div>
      <button type="button" class="small danger" style="margin-top:8px">Remove colour</button>`;
    div.querySelector("button").addEventListener("click", () => div.remove());
    div.querySelector(".c-image").addEventListener("input", (e) => {
      div.querySelector("img").src = e.target.value || "./assets/icon-192.png";
    });
    attachPhotoEnhance(div.querySelector(".c-file"), div.querySelector("img"), div.querySelector(".c-enhance"));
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
          <div class="g-enhance"></div>
          <label>…illa photo link</label>
          <input type="text" class="g-image" value="${esc(url || "")}" placeholder="assets/... illa https://...">
        </div>
      </div>
      <button type="button" class="small danger" style="margin-top:8px">Remove photo</button>`;
    div.querySelector("button").addEventListener("click", () => { div.remove(); syncGalleryButton(); });
    div.querySelector(".g-image").addEventListener("input", (e) => {
      div.querySelector("img").src = e.target.value || "./assets/icon-192.png";
    });
    attachPhotoEnhance(div.querySelector(".g-file"), div.querySelector("img"), div.querySelector(".g-enhance"));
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
  function openForm(id, presetCategory, presetSellerId) {
    clearMsg();
    editingId = id || null;
    const row = id ? products.find((r) => r.id === id) : null;
    const p = row ? DB.mapRow(row) : null;
    const presetSellerName = !row && userRole === "admin"
      ? sellerNameFor(presetSellerId) : "";
    $("#form-title").textContent = row ? "Edit product"
      : "New product" + (presetCategory ? " \u2014 " + presetCategory : "") +
        (presetSellerName ? " \u00b7 \ud83c\udfea " + presetSellerName : "");
    $("#f-name").value = p ? p.name.en : "";
    $("#f-name-ta").value = p && p.name.ta !== p.name.en ? p.name.ta : "";
    $("#f-name-si").value = p && p.name.si !== p.name.en ? p.name.si : "";
    $("#f-price").value = p ? p.price : "";
    $("#f-old-price").value = p && p.oldPrice ? p.oldPrice : "";
    $("#f-stock").value = p && p.stock !== null && p.stock !== undefined ? p.stock : "";
    $("#f-category").value = p ? p.category.en
      : (PRODUCT_CATEGORY_FOLDERS.includes(presetCategory) ||
         (DB.CATEGORIES || []).some((c) => c.en === presetCategory)
         ? presetCategory : "Women's Wear");
    syncSellerOptions(row ? (row.seller_id || "")
      : (userRole === "admin" ? (presetSellerId || "") : ""));
    $("#f-desc").value = p ? p.description.en : "";
    $("#f-desc-ta").value = p && p.description.ta !== p.description.en ? p.description.ta : "";
    $("#f-desc-si").value = p && p.description.si !== p.description.en ? p.description.si : "";
    $("#f-highlights").value = p ? (p.highlights || "") : "";
    $("#f-sizes").value = p ? p.sizes.join(", ") : "";
    renderSizePriceRows(p ? p.sizePrices : {});
    $("#f-image").value = p ? p.image : "";
    $("#f-image-preview").src = (p && p.image) || "./assets/icon-192.png";
    $("#f-image-file").value = "";
    if ($("#f-image-file")._resetEnhance) $("#f-image-file")._resetEnhance();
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
    formOpen = true;
    selectAdminTab("products");
    $("#form-card").hidden = false;
    openAdminFolderFor($("#f-name"));
    $("#form-card").scrollIntoView({ behavior: "smooth" });
  }
  const closeForm = () => { formOpen = false; $("#form-card").hidden = true; editingId = null; };
  // Per-size price inputs, one per size typed above. Empty = base price.
  function renderSizePriceRows(existing) {
    const box = $("#size-price-rows"); if (!box) return;
    const keep = existing || {};
    box.querySelectorAll(".sp-price").forEach((i) => { if (i.value.trim() !== "") keep[i.dataset.size] = i.value.trim(); });
    const sizes = $("#f-sizes").value.split(",").map((s) => s.trim()).filter(Boolean);
    box.innerHTML = sizes.map((s) =>
      `<div class="row"><div><label>Price — ${esc(s)} (LKR, optional)</label>` +
      `<input type="number" class="sp-price" data-size="${esc(s)}" min="0" step="1" placeholder="empty = base price" value="${esc(keep[s] == null ? "" : keep[s])}"></div></div>`).join("");
  }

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
    const variantPriceValues = [];
    document.querySelectorAll(".sp-price, .c-price").forEach((i) =>
      variantPriceValues.push(i.value.trim()));
    const prodWarnings = priceStockWarnings(price, stock, variantPriceValues);
    if (!confirmWarnings(prodWarnings))
      throw new Error(prodWarnings.join(" "));
    let image = $("#f-image").value.trim();
    const mainFile = chosenPhotoFile($("#f-image-file"));
    if (mainFile) image = await uploadPhoto(mainFile, nameEn);
    const colours = [];
    for (const div of document.querySelectorAll(".colour-row")) {
      const cname = div.querySelector(".c-name").value.trim();
      if (!cname) continue;
      let cimage = div.querySelector(".c-image").value.trim();
      const cfile = chosenPhotoFile(div.querySelector(".c-file"));
      if (cfile) cimage = await uploadPhoto(cfile, nameEn + "-" + cname);
      const cpriceRaw = div.querySelector(".c-price") ? div.querySelector(".c-price").value.trim() : "";
      const cprice = cpriceRaw === "" ? null : Number(cpriceRaw);
      if (cprice !== null && (!Number.isFinite(cprice) || cprice < 0))
        throw new Error("Colour price sariya podunga (" + cname + "). Empty = normal price.");
      colours.push({
        id: DB.slugify(cname),
        name: { en: cname, ta: div.dataset.ta || cname, si: div.dataset.si || cname },
        image: cimage || image,
        price: cprice === null ? null : Math.round(cprice)
      });
    }
    if (!image && colours.length) image = colours[0].image;
    const gallery = [];
    for (const div of document.querySelectorAll(".gallery-row")) {
      if (gallery.length >= MAX_GALLERY) break;
      let gimage = div.querySelector(".g-image").value.trim();
      const gfile = chosenPhotoFile(div.querySelector(".g-file"));
      if (gfile) gimage = await uploadPhoto(gfile, nameEn + "-gallery-" + (gallery.length + 1));
      if (gimage && gimage !== image && !gallery.includes(gimage)) gallery.push(gimage);
    }
    const existing = editingId ? products.find((r) => r.id === editingId) : null;
    return DB.toRow({
      id: editingId || DB.slugify(nameEn) + "-" + Date.now().toString(36),
      name: { en: nameEn, ta: $("#f-name-ta").value.trim() || nameEn, si: $("#f-name-si").value.trim() || nameEn },
      category: $("#f-category").value,
      // Employee never sets/changes seller: keep the existing one
      // (new employee product = JAARA own). DB trigger enforces.
      sellerId: userRole === "admin"
        ? ($("#f-seller") ? $("#f-seller").value : "")
        : userRole === "seller" ? (mySeller ? mySeller.id : "")
        : (existing ? (existing.seller_id || "") : ""),
      description: {
        en: $("#f-desc").value.trim(),
        ta: $("#f-desc-ta").value.trim() || $("#f-desc").value.trim(),
        si: $("#f-desc-si").value.trim() || $("#f-desc").value.trim()
      },
      highlights: $("#f-highlights") ? $("#f-highlights").value : "",
      price,
      stock,
      oldPrice,
      sizes: $("#f-sizes").value.split(",").map((s) => s.trim()).filter(Boolean),
      sizePrices: (() => { const out = {};
        document.querySelectorAll(".sp-price").forEach((i) => {
          const v = i.value.trim(); if (v === "") return;
          const n = Number(v);
          if (!Number.isFinite(n) || n < 0) throw new Error("Size price sariya podunga (" + i.dataset.size + ").");
          out[i.dataset.size] = Math.round(n);
        }); return out; })(),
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
  const productPhotoPaths = (row) => {
    const urls = [];
    const collect = (v) => {
      if (!v) return;
      if (typeof v === "string") urls.push(v);
      else if (Array.isArray(v)) v.forEach(collect);
      else if (typeof v === "object") Object.values(v).forEach(collect);
    };
    if (row) [row.image, row.gallery, row.colors, row.colours].forEach(collect);
    const marker = "/storage/v1/object/public/product-photos/";
    return [...new Set(urls.filter((u) => u.includes(marker))
      .map((u) => decodeURIComponent(u.split(marker)[1].split("?")[0])))];
  };
  async function deleteProductPhotos(row) {
    const paths = productPhotoPaths(row);
    if (!paths.length || !(await ensureFreshSession())) return;
    try {
      await fetch(DB.baseUrl() + "/storage/v1/object/product-photos", {
        method: "DELETE",
        headers: {
          apikey: cfg.anonKey,
          Authorization: "Bearer " + session.access_token,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ prefixes: paths })
      });
    } catch (e) { /* product row already gone; photo cleanup best-effort */ }
  }
  // Delete = Deleted list-ku anupuradhu (soft delete). Row-um
  // photo-vum apdiye irukkum; Raji admin-la mattum theriyum,
  // restore / permanent delete Raji mattum dhaan. Who/when
  // database trigger stamp pannum.
  async function deleteProduct(id) {
    const row = products.find((r) => r.id === id);
    const name = row ? DB.localized(row.name).en : id;
    if (!window.confirm(empT('"' + name + '" delete pannalama? Deleted list-ku pogum, shop-la theriyaadhu.'))) return;
    try {
      await api("/rest/v1/products?id=eq." + encodeURIComponent(id), {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ deleted_at: new Date().toISOString() })
      });
      if (editingId === id) closeForm();
      await refreshList();
      showMsg("Product delete panniyachu. Deleted list-la irukku — Raji restore panna mudiyum.", true);
    } catch (e) { showMsg(e.message, false); }
  }

  // ---------- wiring ----------
  function init() {
    setupAdminFolders();
    setupEmployeeFolders();
    setupPhotoCrop();
    document.querySelectorAll("[data-admin-tab]").forEach((btn) =>
      btn.addEventListener("click", () => {
        selectAdminTab(btn.dataset.adminTab);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }));
    restoreAdminTab();
    const select = $("#f-category");
    select.innerHTML = DB.CATEGORIES.map((c) =>
      `<option value="${esc(c.en)}">${esc(c.en)}</option>`).join("");
    $("#f-sizes").addEventListener("input", () => renderSizePriceRows());
    $("#f-image").addEventListener("input", (e) => {
      $("#f-image-preview").src = e.target.value || "./assets/icon-192.png";
    });
    attachPhotoEnhance($("#f-image-file"), $("#f-image-preview"), $("#main-enhance"));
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
    $("#settings-form").addEventListener("submit", saveSettings);
    { const b = $("#refresh-launch-btn"); if (b) b.addEventListener("click", refreshLaunchList); }
    { const b = $("#delete-coming-soon-btn"); if (b) b.addEventListener("click", deleteComingSoon); }
    $("#coupon-form").addEventListener("submit", (e) => {
      e.preventDefault();
      createCoupon();
    });
    $("#refresh-coupons-btn").addEventListener("click", async () => {
      await refreshCoupons();
      showMsg("Coupons refresh aayiduchu.", true);
    });
    $("#bill-items").appendChild(billItemRow());
    syncBillTotals();
    $("#add-bill-item-btn").addEventListener("click", () => {
      $("#bill-items").appendChild(billItemRow());
      syncBillTotals();
    });
    ["#b-delivery", "#b-discount"].forEach((sel) =>
      $(sel).addEventListener("input", syncBillTotals));
    $("#bill-form").addEventListener("submit", (e) => {
      e.preventDefault();
      saveBill();
    });
    $("#employee-form").addEventListener("submit", (e) => {
      e.preventDefault();
      saveEmployee();
    });
    $("#employee-cancel-btn").addEventListener("click", () => {
      resetEmployeeForm();
      openAdminFolderFor($("#employee-list"));
    });
    $("#e-photo-file").addEventListener("change", async (e) => {
      const f = e.target.files[0];
      e.target.value = "";
      if (!f) return;
      const cropped = await openPhotoCrop(f);
      if (!cropped) return;
      pendingEmployeePhotoBlob = cropped;
      $("#e-photo-preview").src = URL.createObjectURL(cropped);
      $("#e-photo-preview").hidden = false;
      $("#e-photo-remove").checked = false;
    });
    $("#id-card-employee").addEventListener("change", renderAdminIdCard);
    $("#id-download-front").addEventListener("click", () =>
      downloadIdCard("#id-card-front", "jaara-employee-id-front.png"));
    $("#id-download-back").addEventListener("click", () =>
      downloadIdCard("#id-card-back", "jaara-employee-id-back.png"));
    $("#my-id-photo-file").addEventListener("change", (e) =>
      uploadMyIdPhoto(e.target.files[0]));
    $("#my-id-download-front").addEventListener("click", () =>
      downloadIdCard("#my-id-front", "jaara-my-id-front.png"));
    $("#my-id-download-back").addEventListener("click", () =>
      downloadIdCard("#my-id-back", "jaara-my-id-back.png"));
    $("#seller-form").addEventListener("submit", (e) => {
      e.preventDefault();
      saveSeller();
    });
    $("#seller-cancel-btn").addEventListener("click", resetSellerForm);
    $("#refresh-sellers-btn").addEventListener("click", async () => {
    $("#referral-form").addEventListener("submit", (e) => { e.preventDefault(); saveReferralShop(); });
    $("#referral-cancel-btn").addEventListener("click", resetReferralForm);
    $("#refresh-referral-btn").addEventListener("click", refreshReferralShops);
    $("#referral-poster-download").addEventListener("click", downloadReferralPoster);
      await refreshSellers();
      showMsg("Sellers refresh aayiduchu.", true);
    });
    $("#staff-login-form").addEventListener("submit", (e) => {
      e.preventDefault();
      addStaffLogin();
    });
    $("#work-start-btn").addEventListener("click", startWork);
    $("#work-stop-btn").addEventListener("click", stopWork);
    $("#gps-start-btn").addEventListener("click", startGps);
    $("#gps-stop-btn").addEventListener("click", () => {
      stopGps();
      $("#my-gps-status").textContent = "Location niruthiyachu. Marubadiyum venumna Start pannunga.";
    });
    { const b = $("#refresh-gps-btn"); if (b) b.addEventListener("click", async () => {
      try { await refreshGpsLocations(); } catch (e) { showMsg(e.message, false); }
    }); }
    $("#refresh-work-btn").addEventListener("click", async () => {
      try { await refreshWorkSessions(); } catch (e) { showMsg(e.message, false); }
    });
    $("#leave-form").addEventListener("submit", submitLeave);
    $("#refresh-leave-btn").addEventListener("click", async () => {
      await refreshLeaveRequests();
      renderEmployees();
      showMsg("Leave refresh aayiduchu.", true);
    });
    $("#refresh-employees-btn").addEventListener("click", async () => {
      await refreshEmployees();
      showMsg("Employees refresh aayiduchu.", true);
    });
    $("#refresh-help-btn").addEventListener("click", async () => {
      await refreshHelp();
      showMsg("Messages refresh aayiduchu.", true);
    });
    $("#refresh-bills-btn").addEventListener("click", async () => {
      await refreshBills();
      showMsg("Bills refresh aayiduchu.", true);
    });
    $("#refresh-orders-btn").addEventListener("click", async () => {
      await refreshBills();
      showMsg("Orders refresh aayiduchu.", true);
    });
    $("#order-filter").addEventListener("change", renderOrders);
    $("#cancel-btn").addEventListener("click", closeForm);
    { const b = $("#refresh-seller-sales-btn");
      if (b) b.addEventListener("click", async () => {
        await refreshSellerSales(); showMsg("Sales refresh aayiduchu.", true);
      }); }
    $("#refresh-btn").addEventListener("click", async () => {
      try { await refreshList(); showMsg("List refresh aayiduchu.", true); }
      catch (e) { showMsg(e.message, false); }
    });

    $("#customer-search").addEventListener("input", renderCustomers);
    ["#profit-cost", "#profit-sell", "#profit-qty", "#profit-other"].forEach((sel) =>
      $(sel).addEventListener("input", renderProfit));
    $("#profit-product").addEventListener("change", (e) => {
      const row = products.find((r) => String(r.id) === String(e.target.value));
      const prod = row ? DB.mapRow(row) : null;
      if (prod) { $("#profit-sell").value = prod.price; renderProfit(); }
    });
    $("#expense-form").addEventListener("submit", (e) => {
      e.preventDefault(); saveExpense();
    });
    $("#expense-cancel-btn").addEventListener("click", resetExpenseForm);
    $("#refresh-visitors-btn").addEventListener("click", async () => {
      await refreshVisitors();
      showMsg("Visitor count refresh aayiduchu.", true);
    });
    $("#refresh-expenses-btn").addEventListener("click", async () => {
      await refreshExpenses();
      showMsg("Expenses refresh aayiduchu.", true);
    });
    resetExpenseForm();
    ["#poster-title", "#poster-offer", "#poster-price", "#poster-subtitle"].forEach((sel) =>
      $(sel).addEventListener("input", drawPoster));
    $("#poster-product").addEventListener("change", (e) => {
      const row = products.find((r) => String(r.id) === String(e.target.value));
      const prod = row ? DB.mapRow(row) : null;
      if (prod) {
        $("#poster-title").value = prod.name.en;
        $("#poster-price").value = money(prod.price) + " only";
        drawPoster();
      }
    });
    $("#poster-download-btn").addEventListener("click", downloadPoster);
    drawPoster();
    document.querySelectorAll("[data-employee-lang]").forEach((b) =>
      b.addEventListener("click", () => setEmployeeLanguage(b.dataset.employeeLang)));
    const idLangSel = $("#id-card-lang");
    if (idLangSel) idLangSel.addEventListener("change", () => setEmployeeLanguage(idLangSel.value));
    applyEmployeeLanguage();
    if (typeof MutationObserver !== "undefined") {
      let empTimer = null;
      new MutationObserver(() => {
        if (empTranslating || userRole === "admin") return;
        clearTimeout(empTimer);
        empTimer = setTimeout(applyEmployeeLanguage, 60);
      }).observe(document.body, { childList: true, subtree: true });
    }
    $("#logout-btn").addEventListener("click", async () => {
      stopGps();
      try { await authRequest("/auth/v1/logout", null, session && session.access_token); } catch (e) { /* already out */ }
      saveSession(null);
      userRole = null; mySeller = null; sellerSales = null;
      myPerms = { products: false, orders: true, help: true, bills: false, deleteProducts: false, gps: false, shopQr: true };
      myWorktimeEnabled = false;
      myStaffCoupons = [];
      expenses = []; editingExpenseId = null; visitorStats = null;
      products = []; deletedProducts = []; sellers = [];
      referralShops = []; referralSummary = {}; myReferralShop = null; myReferralSales = null;
      openSellerFolder = null; openSellerCategoryFolder = null;
      if ($("#product-list")) $("#product-list").innerHTML = "";
      renderDeletedList();
      closeForm();
      showLogin();
      showMsg("Logout aayiduchu.", true);
    });
    $("#login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      clearMsg();
      $("#login-btn").disabled = true;
      try {
        const candidates = loginCandidates($("#login-email").value);
        const password = $("#login-password").value;
        let data = null, email = "", lastErr = null;
        for (const candidate of candidates) {
          try {
            data = await authRequest("/auth/v1/token?grant_type=password",
              { email: candidate, password });
            email = candidate;
            break;
          } catch (err) { lastErr = err; }
        }
        if (!data) throw lastErr || new Error("Login failed");
        saveSession(sessionFrom(data, email));
        $("#login-password").value = "";
        if (await enterAdmin()) {
          showMsg(userRole === "shop"
            ? "Login ok! Unga shop commission mattum inga paakalam."
            : userRole === "seller"
            ? "Login ok! Unga product + unga sales mattum inga paakalam."
            : userRole === "employee"
            ? "Login ok! " + (staffPermLabel(myPerms) || "Permission illa") + " inga paakalam."
            : "Login ok! Products inga edit pannalam.", true);
        }
      } catch (err) {
        saveSession(null);
        showMsg(err.message + " Email/phone number + password check pannunga.", false);
      } finally { $("#login-btn").disabled = false; }
    });
    $("#forgot-btn").addEventListener("click", async () => {
      clearMsg();
      const email = $("#login-email").value.trim();
      if (!email || !email.includes("@")) {
        showMsg(localPhoneNumber(email)
          ? "Phone login password marandha Raji kitta sollunga — admin-la pudhu password set pannuvanga. Email login-na mela email type panni Forgot password tap pannunga."
          : "Mudhal-la unga admin email type pannunga, apram Forgot password tap pannunga.", false);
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
        try {
          if (await enterAdmin()) {
            showMsg(userRole === "seller"
              ? "Password set aayiduchu! Login ok — unga product + unga sales mattum inga paakalam."
              : userRole === "employee"
              ? "Password set aayiduchu! Login ok — " + (staffPermLabel(myPerms) || "Permission illa") + " inga paakalam."
              : "Password set aayiduchu! Login ok — products inga edit pannalam.", true);
          }
        } catch (err) { showMsg(err.message, false); return; }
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
        openCategoryFolder = $("#f-category").value;
        const savedSellerId = userRole === "seller"
          ? (mySeller ? mySeller.id : "")
          : ($("#f-seller") ? $("#f-seller").value : "");
        openSellerFolder = savedSellerId
          ? String(savedSellerId).toLowerCase() : "__jaara__";
        openSellerCategoryFolder = openSellerFolder + "|" + openCategoryFolder;
        closeForm();
        await refreshList();
        showMsg("Save aayiduchu! " + openCategoryFolder + " folder-la product irukku. Shop refresh panna theriyum.", true);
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
      try { await enterAdmin(); }
      catch (e) { showMsg(e.message, false); }
    });
  }
  if (typeof document !== "undefined") init();
})();
