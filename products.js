// JAARA product catalogue.
// To add a product: copy one block below, give it a unique id, set the
// name/category/description in English (en), Tamil (ta) and Sinhala (si),
// set price in LKR (numbers only, no commas), and put its photo in assets/
// with a simple lowercase filename, e.g. "assets/<product-name>.jpg".
//
// Ready-made category names (use exactly these so filters stay tidy):
//   Women's Wear : ta "பெண்கள் ஆடை"        si "කාන්තා ඇඳුම්"
//   Dresses      : ta "உடைகள்"             si "ඇඳුම්"
//   Shoes        : ta "காலணிகள்"           si "සපත්තු"
//   Electronics  : ta "மின்னணு பொருட்கள்"   si "ඉලෙක්ට්‍රොනික භාණ්ඩ"
//   Groceries    : ta "மளிகை பொருட்கள்"    si "සිල්ලර භාණ්ඩ"
// Only categories that have at least one product are shown in the shop,
// so adding the first Shoes/Electronics/Groceries product makes that
// filter appear automatically.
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
      en: "A beautiful floral dress for casual and festive occasions",
      ta: "அன்றாட மற்றும் விழா நிகழ்ச்சிகளுக்கான அழகான பூ மலர் உடை",
      si: "දෛනික සහ උත්සව අවස්ථා සඳහා සුන්දර මල් ඇඳුමක්"
    },
    price: 2500,
    symbol: "J",
    image: "assets/floral-dress.jpg"
  }
];
