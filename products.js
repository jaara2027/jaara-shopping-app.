// JAARA product catalogue — BUILT-IN FALLBACK list.
// Normal way to add/edit products: the admin page (admin.html) once
// Supabase is connected (see supabase-config.js + README). The shop
// loads active products from the database and uses this list only
// when the database is not configured, offline, or paused — so keep
// this list roughly in step with the real catalogue.
// To add a product here: copy one block below, give it a unique id, set the
// name/category/description in English (en), Tamil (ta) and Sinhala (si),
// set price in LKR (numbers only, no commas), and put its photo in assets/
// with a simple lowercase filename, e.g. "assets/<product-name>.jpg".
//
// Products with choices: add sizes: ["S", "M", "L"] and/or
// colours: [{ id: "navy-blue", name: { en, ta, si }, image: "assets/..." }].
// The colour selector switches the photo, and the chosen size/colour is
// saved with the cart line and sent in the WhatsApp order.
//
// Optional stock/discount: stock: 10 (omit or null = unlimited,
// 0 = out of stock), oldPrice: 1000 shows a struck-through old price
// + "-X%" badge when it is higher than price.
//
// Optional gallery: gallery: ["assets/a.jpg", ...] up to 3 extra
// photos (main + 3 = 4 total) shown as thumbnails on the detail page.
//
// Optional search field: keywords: "extra words customers may type"
// (Tanglish/Tamil/Sinhala synonyms, e.g. "frock aadai ஆடை"). Search also
// matches name/category/description/colour/size/price automatically.
//
// Optional design fields: isNew: true shows a "NEW" badge on the card.
// imagePosition (e.g. "50% 20%") sets which part of a tall photo stays
// in view in the card's 2:3 image area — lower % shows more of the top,
// higher % shows more of the bottom.
//
// Ready-made category names (use exactly these so filters stay tidy):
//   Women's Wear : ta "பெண்கள் ஆடை"        si "කාන්තා ඇඳුම්"
//   Men's Wear   : ta "ஆண்கள் ஆடை"         si "පිරිමි ඇඳුම්"
//   Kids Wear    : ta "குழந்தைகள் ஆடை"      si "ළමා ඇඳුම්"
//   Dresses      : ta "உடைகள்"             si "ඇඳුම්"
//   Shoes        : ta "காலணிகள்"           si "සපත්තු"
//   Electronics  : ta "மின்னணு பொருட்கள்"   si "ඉලෙක්ට්‍රොනික භාණ්ඩ"
//   Groceries    : ta "மளிகை பொருட்கள்"    si "සිල්ලර භාණ්ඩ"
// Only categories that have at least one product get a filter pill, so
// adding the first Kids/Shoes/Electronics/Groceries product makes that
// filter appear automatically. The "Shop by category" banner tiles
// also turn live automatically when an active product exists in that
// category (admin page or this file) — no app.js edit needed.
window.JAARA_PRODUCTS = [
  {
    id: "jaara-05",
    name: {
      en: "Floral Elegant Dress",
      ta: "பூ மலர் உடை",
      si: "මල් ඇඳුම"
    },
    category: {
      en: "Women's Wear",
      ta: "பெண்கள் ஆடை",
      si: "කාන්තා ඇඳුම්"
    },
    description: {
      en: "A beautiful floral dress for casual and festive occasions. Sizes S, M, L, XL, XXL.",
      ta: "அன்றாட மற்றும் விழா நிகழ்ச்சிகளுக்கான அழகான பூ மலர் உடை. அளவுகள் S, M, L, XL, XXL.",
      si: "දෛනික සහ උත්සව අවස්ථා සඳහා සුන්දර මල් ඇඳුමක්. ප්‍රමාණ S, M, L, XL, XXL."
    },
    price: 2500,
    stock: null,
    oldPrice: null,
    keywords: "dress frock gown aadai udai floral women woman ladies pen pengal ஆடை உடை பெண்கள் ඇඳුම ගවුම කාන්තා",
    symbol: "J",
    image: "assets/floral-dress.jpg",
    imagePosition: "50% 15%",
    gallery: [],
    sizes: ["S", "M", "L", "XL", "XXL"]
  },
  {
    id: "jaara-06",
    name: {
      en: "Men's Premium Track Pant",
      ta: "ஆண்கள் பிரீமியம் டிராக் பேன்ட்",
      si: "පිරිමි ප්‍රිමියම් ට්‍රැක් කලිසම"
    },
    category: {
      en: "Men's Wear",
      ta: "ஆண்கள் ஆடை",
      si: "පිරිමි ඇඳුම්"
    },
    description: {
      en: "Comfortable premium track pant with drawstring waist. Sizes S, M, L.",
      ta: "இழுக்கும் கயிறு இடுப்புடன் வசதியான பிரீமியம் டிராக் பேன்ட். அளவுகள் S, M, L.",
      si: "ඇදෙන ලණු ඉණ සහිත පහසු ප්‍රිමියම් ට්‍රැක් කලිසමකි. ප්‍රමාණ S, M, L."
    },
    price: 549,
    stock: null,
    oldPrice: null,
    keywords: "pant pants trouser trousers trackpant track kaalsattai kalisam men man gents aan aangal கால்சட்டை ஆண்கள் කලිසම පිරිමි",
    symbol: "J",
    isNew: true,
    image: "assets/track-pant-dark-grey.jpg",
    imagePosition: "50% 30%",
    gallery: [],
    sizes: ["S", "M", "L"],
    colours: [
      {
        id: "dark-grey",
        name: { en: "Dark Grey", ta: "அடர் சாம்பல்", si: "තද අළු" },
        image: "assets/track-pant-dark-grey.jpg"
      },
      {
        id: "navy-blue",
        name: { en: "Navy Blue", ta: "கடற்படை நீலம்", si: "තද නිල්" },
        image: "assets/track-pant-navy-blue.jpg"
      }
    ]
  },
  {
    id: "jaara-07",
    name: {
      en: "Men's Long Sleeve Polo Shirt",
      ta: "ஆண்கள் நீள கை போலோ சட்டை",
      si: "පිරිමි දිග අත් පෝලෝ කමිසය"
    },
    category: {
      en: "Men's Wear",
      ta: "ஆண்கள் ஆடை",
      si: "පිරිමි ඇඳුම්"
    },
    description: {
      en: "Stylish long sleeve polo shirt with contrast collar. Sizes S, M, L.",
      ta: "மாறுபட்ட காலருடன் ஸ்டைலான நீள கை போலோ சட்டை. அளவுகள் S, M, L.",
      si: "වෙනස් වර්ණ කොලරයක් සහිත විලාසිතාමය දිග අත් පෝලෝ කමිසයකි. ප්‍රමාණ S, M, L."
    },
    price: 549,
    stock: null,
    oldPrice: null,
    keywords: "shirt sattai polo collar men man gents aan aangal சட்டை ஆண்கள் කමිසය පිරිමි",
    symbol: "J",
    isNew: true,
    image: "assets/polo-shirt-pink.jpg",
    imagePosition: "50% 20%",
    gallery: [],
    sizes: ["S", "M", "L"],
    colours: [
      {
        id: "pink",
        name: { en: "Pink", ta: "இளஞ்சிவப்பு", si: "රෝස" },
        image: "assets/polo-shirt-pink.jpg"
      },
      {
        id: "navy-blue",
        name: { en: "Navy Blue", ta: "கடற்படை நீலம்", si: "තද නිල්" },
        image: "assets/polo-shirt-navy-blue.jpg"
      },
      {
        id: "grey",
        name: { en: "Grey", ta: "சாம்பல்", si: "අළු" },
        image: "assets/polo-shirt-grey.jpg"
      },
      {
        id: "blue",
        name: { en: "Blue", ta: "நீலம்", si: "නිල්" },
        image: "assets/polo-shirt-blue.jpg"
      },
      {
        id: "maroon",
        name: { en: "Maroon", ta: "மெரூன்", si: "මෙරූන්" },
        image: "assets/polo-shirt-maroon.jpg"
      }
    ]
  },
  {
    id: "jaara-08",
    name: {
      en: "Men's Pattern Half-Zip Shirt",
      ta: "ஆண்கள் வடிவமைப்பு ஹாஃப்-ஜிப் சட்டை",
      si: "පිරිමි රටා අර්ධ සිප් කමිසය"
    },
    category: {
      en: "Men's Wear",
      ta: "ஆண்கள் ஆடை",
      si: "පිරිමි ඇඳුම්"
    },
    description: {
      en: "Patterned long sleeve shirt with half-zip collar. Sizes S, M, L.",
      ta: "ஹாஃப்-ஜிப் காலருடன் வடிவமைப்பு நீள கை சட்டை. அளவுகள் S, M, L.",
      si: "අර්ධ සිප් කොලරයක් සහිත රටා දිග අත් කමිසයකි. ප්‍රමාණ S, M, L."
    },
    price: 549,
    stock: null,
    oldPrice: null,
    keywords: "shirt sattai zip halfzip half-zip pattern men man gents aan aangal சட்டை ஆண்கள் කමිසය පිරිමි",
    symbol: "J",
    isNew: true,
    image: "assets/pattern-zip-shirt-black-grey.jpg",
    imagePosition: "50% 20%",
    gallery: [],
    sizes: ["S", "M", "L"],
    colours: [
      {
        id: "black-grey",
        name: { en: "Black/Grey", ta: "கருப்பு/சாம்பல்", si: "කළු/අළු" },
        image: "assets/pattern-zip-shirt-black-grey.jpg"
      },
      {
        id: "red",
        name: { en: "Red", ta: "சிவப்பு", si: "රතු" },
        image: "assets/pattern-zip-shirt-red.jpg"
      },
      {
        id: "blue",
        name: { en: "Blue", ta: "நீலம்", si: "නිල්" },
        image: "assets/pattern-zip-shirt-blue.jpg"
      },
      {
        id: "beige",
        name: { en: "Beige", ta: "பீஜ்", si: "බීජ්" },
        image: "assets/pattern-zip-shirt-beige.jpg"
      }
    ]
  },
  {
    id: "jaara-09",
    name: {
      en: "Men's Premium Textured Long Sleeve T-Shirt",
      ta: "ஆண்கள் பிரீமியம் டெக்ஸ்சர் நீள கை டி-சட்டை",
      si: "පිරිමි ප්‍රිමියම් ටෙක්ස්චර් දිග අත් ටී-ෂර්ටය"
    },
    category: {
      en: "Men's Wear",
      ta: "ஆண்கள் ஆடை",
      si: "පිරිමි ඇඳුම්"
    },
    description: {
      en: "Premium textured long sleeve T-shirt with comfort fit. Sizes S, M, L.",
      ta: "வசதியான பொருத்தத்துடன் பிரீமியம் டெக்ஸ்சர் நீள கை டி-சட்டை. அளவுகள் S, M, L.",
      si: "පහසු ගැලපීමක් සහිත ප්‍රිමියම් ටෙක්ස්චර් දිග අත් ටී-ෂර්ටයකි. ප්‍රමාණ S, M, L."
    },
    price: 549,
    stock: null,
    oldPrice: null,
    keywords: "tshirt t-shirt tee shirt sattai textured men man gents aan aangal டி-சட்டை சட்டை ஆண்கள் ටී-ෂර්ටය කමිසය පිරිමි",
    symbol: "J",
    isNew: true,
    image: "assets/textured-tshirt-dark-grey.jpg",
    imagePosition: "50% 18%",
    gallery: [],
    sizes: ["S", "M", "L"],
    colours: [
      {
        id: "dark-grey",
        name: { en: "Dark Grey", ta: "அடர் சாம்பல்", si: "තද අළු" },
        image: "assets/textured-tshirt-dark-grey.jpg"
      }
    ]
  }
];
