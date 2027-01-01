(() => {
  const WHATSAPP_NUMBER = "94753915926"; // International format, digits only. Do not include +.
  // Shop settings (delivery fee / free-delivery threshold /
  // minimum order) are admin-editable in admin.html Settings tab
  // (shop_settings table). Defaults below are used until/if the
  // database answers — checkout never breaks offline.
  let shopSettings = { deliveryFee: 450, freeDeliveryThreshold: 5000, minOrder: 1500, festivalDates: {}, design: { theme: "plum", welcome: "", offers: ["", "", ""] }, comingSoon: { enabled: false, discountPercent: 10, message: "" } };
  const translations = {
    en:{welcome:"WELCOME TO JAARA",heroTitle:"Find something<br>you’ll love.",heroText:"Discover our collection and order simply through WhatsApp.",shopNow:"Shop now",curated:"CURATED FOR YOU",ourProducts:"Our products",search:"Search products",cart:"Cart",newNote:"New products are added regularly — message us on WhatsApp if you are looking for something specific.",easyOrder:"Easy WhatsApp ordering",localCurrency:"Prices in Sri Lankan Rupees",support:"Friendly customer support",footerText:"Thank you for shopping with us.",contactUs:"Contact us on WhatsApp",yourBag:"YOUR BAG",subtotal:"Subtotal",checkout:"Continue to checkout",deliveryNote:"Islandwide delivery (full Sri Lanka) in 4–7 days. Delivery fee {fee}, FREE on orders of {free} or more. Minimum order {min}.",almostThere:"ALMOST THERE",fullName:"Full name",phone:"Phone number",address:"Delivery address",payment:"Preferred payment",cod:"Cash on delivery",bank:"Bank transfer",notes:"Order notes (optional)",sendOrder:"Send order on WhatsApp",whatsappNotice:"Your order details will open in WhatsApp. Please press Send there to place your order.",all:"All",empty:"Your cart is empty.",noProducts:"No products found.",added:"Added to cart.",remove:"Remove",qty:"Quantity",size:"Size",colour:"Colour",add:"Add to cart",orderSummary:"Order summary",order:"JAARA ORDER",customer:"Customer",customerPhone:"Phone",delivery:"Delivery address",payMethod:"Payment method",items:"Items",total:"Total",extraNotes:"Notes",missing:"Please complete all required fields.",invalidPhone:"Please enter a valid Sri Lankan mobile number, e.g. 077 123 4567.",cartEmpty:"Please add a product first.",announce:"FREE delivery on orders of {free} or more • Islandwide delivery in 4–7 days • Cash on delivery & bank transfer",heroBadge:"New styles in store",sectionNote:"Choose your colour and size, add to cart, and send your order on WhatsApp.",codText:"Pay when your order arrives.",bankText:"Or pay by bank transfer — your choice at checkout.",whatsappText:"Your order opens ready to send in WhatsApp.",languages:"English • Tamil • Sinhala",languagesText:"Shop in the language you prefer.",newBadge:"NEW",categoriesEyebrow:"CATEGORIES",shopByCategory:"Shop by category",categoryBannerNote:"Tap a category to see its products. More categories are on the way.",comingSoon:"Coming soon",comingSoonMsg:"{category} is coming soon — new products will be added here. Message us on WhatsApp if you are looking for something specific.",productOne:"1 product",productMany:"{count} products",catWomens:"Women's Wear",catMens:"Men's Wear",catKids:"Kids Wear",catElectronics:"Electronics",catShoes:"Shoes",catGroceries:"Groceries",deliveryFee:"Delivery fee",islandwide:"Islandwide delivery",deliveryChip:"Islandwide delivery • 4–7 days",deliveryCardText:"Delivery across Sri Lanka in 4–7 days. Fee {fee}, FREE on orders of {free} or more. Minimum order {min}.",minimumOrder:"Minimum order is {min}. Add {amount} more to continue.",deliveryEstimate:"Delivery: 4–7 days, islandwide (full Sri Lanka)",helpEyebrow:"HELP & SHOP INFO",helpTitle:"Ordering & shop info",helpNote:"Everything you need to know before you order.",howToOrderTitle:"How to order",orderStep1:"Choose your product, colour and size.",orderStep2:"Add it to your cart and continue to checkout.",orderStep3:"Confirm your order by pressing Send in WhatsApp.",deliveryPaymentTitle:"Delivery & payment",deliveryPaymentText:"Islandwide delivery (full Sri Lanka) in 4–7 days. Delivery fee {fee}, FREE on orders of {free} or more. Minimum order {min}. Pay by Cash on Delivery or Bank Transfer.",returnsTitle:"Exchange policy",returnsText:"Exchange only within 5 days of delivery — no refunds. Show your bill and an unboxing photo/video; item must be unused with tags (torn/dirty items cannot be exchanged). You pay return + exchange delivery, unless we sent a wrong/damaged item. Message us on WhatsApp to arrange.",contactTitle:"Contact us",contactText:"Questions about a product or your order? Message us on WhatsApp.",visitShopTitle:"Visit our shop",shopAddress:"Kinniya, Trincomalee, Sri Lanka",shopHours:"Open 24 hours",footerShop:"Kinniya, Trincomalee, Sri Lanka • Open 24 hours",taxNote:"Prices include taxes.",termsLink:"Terms & Conditions",privacyLink:"Privacy Policy",refundsLink:"Exchange Policy",offerEyebrow:"SPECIAL OFFER",offerTitle:"FREE delivery on orders of {free} or more!",offerText:"When your products total {free} or more, delivery is free. Below that, the delivery fee is {fee}.",offerChip:"FREE delivery on {free}+ orders",freeDelivery:"FREE",freeDeliveryHint:"Add {amount} more for FREE delivery.",freeDeliveryReached:"Congratulations! Your order gets FREE delivery.",wishlist:"Wishlist",addToWishlist:"Add to wishlist",removeFromWishlist:"Remove from wishlist",wishlistEmpty:"Your wishlist is empty. Tap the heart on a product to save it here.",wishlistSaved:"Saved to wishlist.",wishlistRemoved:"Removed from wishlist.",viewDetails:"View details",close:"Close",back:"Back",relatedTitle:"You may also like",recentlyViewed:"Recently viewed",recentlyEyebrow:"JUST FOR YOU",sortBy:"Sort by",sortFeatured:"Featured",sortPriceLow:"Price: low to high",sortPriceHigh:"Price: high to low",sortName:"Name A–Z",priceFilter:"Price",priceAll:"All prices",priceUnder1000:"Under LKR 1,000",price1000to3000:"LKR 1,000 – 3,000",priceOver3000:"Over LKR 3,000",tapToZoom:"Tap photo to zoom",photoOf:"Photo {n} of {total}",detailDelivery:"Islandwide delivery in 4–7 days. Delivery fee {fee}, FREE on orders of {free} or more.",decreaseQty:"Decrease quantity",increaseQty:"Increase quantity",festivalFrom:"With love from the JAARA family",festivalDismiss:"Dismiss festival greeting",reviewsTitle:"Customer reviews",reviewOne:"1 review",reviewMany:"{count} reviews",noReviewsYet:"No reviews yet. Be the first to review this product.",writeReview:"Write a review",yourName:"Your name",yourRating:"Your rating",yourReview:"Your review",submitReview:"Send review",reviewThanks:"Thank you! Your review will appear after approval.",reviewAlready:"You already sent a review for this product today. Thank you!",reviewMissing:"Please add your name, star rating and review.",reviewFailed:"Review could not be sent. Please try again later.",starsLabel:"{average} out of 5 stars",outOfStock:"Out of stock",onlyLeft:"Only {count} left — order soon!",coupon:"Coupon",couponCode:"Coupon code",applyCoupon:"Apply",removeCoupon:"Remove",couponApplied:"Coupon {code} applied — you save {amount}.",couponInvalid:"This coupon code is not valid, or the offer has not started / has ended.",couponMin:"This coupon needs a minimum order of {amount}.",couponUnavailable:"Coupons are unavailable right now. Please try again later.",couponDiscount:"Coupon discount",employeeLogin:"Employee? Login for discount",employeeEmail:"Employee email / phone number",employeePassword:"Password",employeeLoginBtn:"Login",employeeLogout:"Logout",employeeLoggedIn:"Employee login: {email}",employeeLoginOk:"Login ok! Now apply your employee coupon code.",employeeLoginFailed:"Login failed. Check your employee email / phone number and password.",employeeCouponNeedsLogin:"This is an employee coupon. Please login above first.",helpFormTitle:"Send us a message",helpQuestion:"Question? Send us a message",helpFormText:"Delivery, order, payment or return question? Write here and we will contact you.",helpPhone:"Phone / WhatsApp number",helpTopic:"Topic",helpTopicDelivery:"Delivery",helpTopicOrder:"Order",helpTopicPayment:"Payment",helpTopicReturn:"Return",helpTopicOther:"Other",helpMessage:"Your message",helpSend:"Send message",helpThanks:"Thank you! Your message is sent. We will contact you soon.",helpMissing:"Please add your name, phone number and message.",helpAlready:"You already sent a message recently. We will contact you soon.",helpFailed:"Message could not be sent. Please message us on WhatsApp instead.",helpLink:"Help / Contact us",emailUs:"Or email us:",emailLabel:"Email:",scrollExplore:"Scroll to explore",priceFrom:"from",photoSearch:"Search by photo",photoResults:"Similar to your photo",photoClear:"Clear photo search",photoNoMatch:"No similar products found. Try another photo.",photoSearching:"Finding similar products…",photoFailed:"That photo could not be read. Please try another photo.",home:"Home",categories:"Categories",helpShort:"Help",offers:"Offers",province:"Province",district:"District",city:"City / Town",selectProvince:"Select province",selectDistrict:"Select district",selectCity:"Select city / town",otherCity:"Other (type my city)",typeCity:"Type your city / town",streetAddress:"House / street address",highlightsTitle:"Highlights",csEyebrow:"JAARA • ONLINE SHOPPING SRI LANKA",csTitle:"Coming Soon 🎉",csText:"Dresses, men's clothing, pure honey & more — opening very soon!",csOffer:"🎁 Opening offer: {percent}% OFF code — enter your name + phone and get your special code instantly!",csName:"Your name",csPhone:"Phone / WhatsApp number",csEmail:"Email (optional)",csNamePh:"e.g. Kumar",csPhonePh:"e.g. 077 123 4567",csEmailPh:"e.g. kumar@example.com",csSubmit:"Get my discount code 🎁",csThanks:"✅ Thank you! Your special code:",csCopy:"Copy code",csCopied:"Copied ✅",csNote:"We will message you on WhatsApp when the shop opens. Please save your code!",csWait:"Please wait a moment and try again.",csInvalid:"Please enter your name and a valid phone number (07x).",csClosed:"Sign-up is not open yet — please wait a little.",csFailed:"Could not send. Please check your internet and try again.",csDone:"When the shop opens, enter this code in your cart to get {percent}% discount (minimum order {min}).",csExisting:"You have already registered — this is your code.",csClose:"Close",csReopen:"🎁 Opening offer",csNotify:"We will let you know on WhatsApp when the shop opens!"},
    ta:{welcome:"JAARA-விற்கு வரவேற்கிறோம்",heroTitle:"உங்களுக்குப் பிடித்த<br>பொருளைக் கண்டறியுங்கள்.",heroText:"எங்கள் பொருட்களைப் பார்த்து WhatsApp மூலம் எளிதாக ஆர்டர் செய்யுங்கள்.",shopNow:"இப்போது வாங்குங்கள்",curated:"உங்களுக்காகத் தேர்ந்தெடுக்கப்பட்டது",ourProducts:"எங்கள் பொருட்கள்",search:"பொருட்களைத் தேடுங்கள்",cart:"கூடை",newNote:"புதிய பொருட்கள் தொடர்ந்து சேர்க்கப்படுகின்றன — குறிப்பிட்ட பொருள் தேவைப்பட்டால் WhatsApp-ல் எங்களைத் தொடர்புகொள்ளுங்கள்.",easyOrder:"WhatsApp மூலம் எளிய ஆர்டர்",localCurrency:"இலங்கை ரூபாயில் விலைகள்",support:"வாடிக்கையாளர் ஆதரவு",footerText:"எங்களிடம் வாங்கியதற்கு நன்றி.",contactUs:"WhatsApp-ல் தொடர்புகொள்ளுங்கள்",yourBag:"உங்கள் கூடை",subtotal:"மொத்த இடைநிலை",checkout:"செக்அவுட் தொடரவும்",deliveryNote:"இலங்கை முழுவதும் டெலிவரி, 4–7 நாட்கள். டெலிவரி கட்டணம் {fee}, {free} அல்லது அதற்கு மேல் ஆர்டர்களுக்கு இலவசம். குறைந்தபட்ச ஆர்டர் {min}.",almostThere:"இன்னும் ஒரு படி",fullName:"முழுப் பெயர்",phone:"தொலைபேசி எண்",address:"டெலிவரி முகவரி",payment:"விரும்பும் கட்டணம்",cod:"பொருள் கிடைத்ததும் பணம்",bank:"வங்கி பரிமாற்றம்",notes:"குறிப்புகள் (விருப்பம்)",sendOrder:"WhatsApp மூலம் ஆர்டர் அனுப்பவும்",whatsappNotice:"உங்கள் ஆர்டர் விவரங்கள் WhatsApp-ல் திறக்கும். ஆர்டர் செய்ய அங்கே Send அழுத்தவும்.",all:"அனைத்தும்",empty:"உங்கள் கூடை காலியாக உள்ளது.",noProducts:"பொருட்கள் கிடைக்கவில்லை.",added:"கூடையில் சேர்க்கப்பட்டது.",remove:"நீக்கு",qty:"அளவு",size:"அளவு",colour:"நிறம்",add:"கூடையில் சேர்",orderSummary:"ஆர்டர் சுருக்கம்",order:"JAARA ஆர்டர்",customer:"வாடிக்கையாளர்",customerPhone:"தொலைபேசி",delivery:"டெலிவரி முகவரி",payMethod:"கட்டண முறை",items:"பொருட்கள்",total:"மொத்தம்",extraNotes:"குறிப்புகள்",missing:"தேவையான விவரங்களை நிரப்பவும்.",invalidPhone:"சரியான இலங்கை மொபைல் எண்ணை உள்ளிடவும், எ.கா. 077 123 4567.",cartEmpty:"முதலில் ஒரு பொருளைச் சேர்க்கவும்.",announce:"{free} அல்லது அதற்கு மேல் ஆர்டர்களுக்கு இலவச டெலிவரி • இலங்கை முழுவதும் 4–7 நாட்களில் டெலிவரி • பொருள் கிடைத்ததும் பணம் மற்றும் வங்கி பரிமாற்றம்",heroBadge:"புதிய ஸ்டைல்கள் வந்துள்ளன",sectionNote:"நிறம் மற்றும் அளவைத் தேர்ந்தெடுத்து, கூடையில் சேர்த்து, WhatsApp-ல் ஆர்டர் அனுப்புங்கள்.",codText:"பொருள் வந்ததும் பணம் செலுத்துங்கள்.",bankText:"அல்லது வங்கி பரிமாற்றம் மூலம் செலுத்துங்கள் — செக்அவுட்டில் உங்கள் விருப்பம்.",whatsappText:"உங்கள் ஆர்டர் WhatsApp-ல் அனுப்பத் தயாராகத் திறக்கும்.",languages:"English • தமிழ் • සිංහල",languagesText:"உங்களுக்கு விருப்பமான மொழியில் வாங்குங்கள்.",newBadge:"புதியது",categoriesEyebrow:"பிரிவுகள்",shopByCategory:"பிரிவு வாரியாக வாங்குங்கள்",categoryBannerNote:"பொருட்களைப் பார்க்க ஒரு பிரிவைத் தட்டுங்கள். மேலும் பிரிவுகள் விரைவில் வருகின்றன.",comingSoon:"விரைவில் வருகிறது",comingSoonMsg:"{category} விரைவில் வருகிறது — புதிய பொருட்கள் இங்கே சேர்க்கப்படும். குறிப்பிட்ட பொருள் தேவைப்பட்டால் WhatsApp-ல் எங்களைத் தொடர்புகொள்ளுங்கள்.",productOne:"1 பொருள்",productMany:"{count} பொருட்கள்",catWomens:"பெண்கள் ஆடை",catMens:"ஆண்கள் ஆடை",catKids:"குழந்தைகள் ஆடை",catElectronics:"மின்னணு பொருட்கள்",catShoes:"காலணிகள்",catGroceries:"மளிகை பொருட்கள்",deliveryFee:"டெலிவரி கட்டணம்",islandwide:"இலங்கை முழுவதும் டெலிவரி",deliveryChip:"இலங்கை முழுவதும் டெலிவரி • 4–7 நாட்கள்",deliveryCardText:"இலங்கை முழுவதும் 4–7 நாட்களில் டெலிவரி. கட்டணம் {fee}, {free} அல்லது அதற்கு மேல் ஆர்டர்களுக்கு இலவசம். குறைந்தபட்ச ஆர்டர் {min}.",minimumOrder:"குறைந்தபட்ச ஆர்டர் {min}. தொடர மேலும் {amount} சேர்க்கவும்.",deliveryEstimate:"டெலிவரி: 4–7 நாட்கள், இலங்கை முழுவதும்",helpEyebrow:"உதவி மற்றும் கடை தகவல்",helpTitle:"ஆர்டர் மற்றும் கடை தகவல்",helpNote:"ஆர்டர் செய்வதற்கு முன் தெரிந்துகொள்ள வேண்டியவை.",howToOrderTitle:"எப்படி ஆர்டர் செய்வது",orderStep1:"உங்கள் பொருள், நிறம் மற்றும் அளவைத் தேர்ந்தெடுங்கள்.",orderStep2:"அதை கூடையில் சேர்த்து செக்அவுட்டிற்குச் செல்லுங்கள்.",orderStep3:"WhatsApp-ல் Send அழுத்தி உங்கள் ஆர்டரை உறுதிப்படுத்துங்கள்.",deliveryPaymentTitle:"டெலிவரி மற்றும் கட்டணம்",deliveryPaymentText:"இலங்கை முழுவதும் 4–7 நாட்களில் டெலிவரி. டெலிவரி கட்டணம் {fee}, {free} அல்லது அதற்கு மேல் ஆர்டர்களுக்கு இலவசம். குறைந்தபட்ச ஆர்டர் {min}. பொருள் கிடைத்ததும் பணம் அல்லது வங்கி பரிமாற்றம் மூலம் செலுத்துங்கள்.",returnsTitle:"மாற்றக் கொள்கை",returnsText:"Delivery ஆன 5 நாட்களுக்குள் மாற்றம் மட்டும் — பணம் திரும்ப இல்லை. Bill மற்றும் parcel திறக்கும் photo/video காட்டுங்கள்; பொருள் use செய்யாமல் tag-உடன் இருக்க வேண்டும் (கிழிந்த/அழுக்கு பொருள் மாற்ற முடியாது). Return + exchange delivery நீங்கள் கொடுக்க வேண்டும், நாங்கள் wrong/damage item அனுப்பினால் தவிர. WhatsApp-ல் தொடர்புகொள்ளுங்கள்.",contactTitle:"எங்களைத் தொடர்புகொள்ளுங்கள்",contactText:"பொருள் அல்லது உங்கள் ஆர்டர் பற்றி கேள்விகளா? WhatsApp-ல் எங்களைத் தொடர்புகொள்ளுங்கள்.",visitShopTitle:"எங்கள் கடைக்கு வாருங்கள்",shopAddress:"கிண்ணியா, திருகோணமலை, இலங்கை",shopHours:"24 மணி நேரமும் திறந்திருக்கும்",footerShop:"கிண்ணியா, திருகோணமலை, இலங்கை • 24 மணி நேரமும் திறந்திருக்கும்",taxNote:"விலைகளில் வரிகள் அடங்கும்.",termsLink:"விதிமுறைகள்",privacyLink:"தனியுரிமைக் கொள்கை",refundsLink:"மாற்றக் கொள்கை",offerEyebrow:"சிறப்பு சலுகை",offerTitle:"{free} அல்லது அதற்கு மேல் ஆர்டர்களுக்கு இலவச டெலிவரி!",offerText:"உங்கள் பொருட்களின் மொத்தம் {free} அல்லது அதற்கு மேல் இருந்தால் டெலிவரி இலவசம். அதற்குக் கீழ் டெலிவரி கட்டணம் {fee}.",offerChip:"{free}+ ஆர்டர்களுக்கு இலவச டெலிவரி",freeDelivery:"இலவசம்",freeDeliveryHint:"இலவச டெலிவரிக்கு மேலும் {amount} சேர்க்கவும்.",freeDeliveryReached:"வாழ்த்துகள்! உங்கள் ஆர்டருக்கு இலவச டெலிவரி கிடைத்துள்ளது.",wishlist:"விருப்பப் பட்டியல்",addToWishlist:"விருப்பப் பட்டியலில் சேர்",removeFromWishlist:"விருப்பப் பட்டியலில் இருந்து நீக்கு",wishlistEmpty:"உங்கள் விருப்பப் பட்டியல் காலியாக உள்ளது. ஒரு பொருளின் இதயக் குறியைத் தட்டி இங்கே சேமிக்கவும்.",wishlistSaved:"விருப்பப் பட்டியலில் சேமிக்கப்பட்டது.",wishlistRemoved:"விருப்பப் பட்டியலில் இருந்து நீக்கப்பட்டது.",viewDetails:"விவரங்களைப் பார்க்கவும்",close:"மூடு",back:"பின்செல்",relatedTitle:"உங்களுக்கு இவையும் பிடிக்கலாம்",recentlyViewed:"சமீபத்தில் பார்த்தவை",recentlyEyebrow:"உங்களுக்காக",sortBy:"வரிசைப்படுத்து",sortFeatured:"சிறப்பு",sortPriceLow:"விலை: குறைவில் இருந்து அதிகம்",sortPriceHigh:"விலை: அதிகத்தில் இருந்து குறைவு",sortName:"பெயர் A–Z",priceFilter:"விலை",priceAll:"எல்லா விலைகளும்",priceUnder1000:"LKR 1,000-க்குக் கீழ்",price1000to3000:"LKR 1,000 – 3,000",priceOver3000:"LKR 3,000-க்கு மேல்",tapToZoom:"பெரிதாக்க புகைப்படத்தைத் தட்டவும்",photoOf:"புகைப்படம் {n} / {total}",detailDelivery:"இலங்கை முழுவதும் 4–7 நாட்களில் டெலிவரி. டெலிவரி கட்டணம் {fee}, {free} அல்லது அதற்கு மேல் ஆர்டர்களுக்கு இலவசம்.",decreaseQty:"அளவைக் குறைக்கவும்",increaseQty:"அளவை அதிகரிக்கவும்",festivalFrom:"JAARA குடும்பத்தின் அன்புடன்",festivalDismiss:"வாழ்த்தை மூடு",reviewsTitle:"வாடிக்கையாளர் மதிப்புரைகள்",reviewOne:"1 மதிப்புரை",reviewMany:"{count} மதிப்புரைகள்",noReviewsYet:"இன்னும் மதிப்புரைகள் இல்லை. இந்தப் பொருளை முதலில் மதிப்பிடுங்கள்.",writeReview:"மதிப்புரை எழுதுங்கள்",yourName:"உங்கள் பெயர்",yourRating:"உங்கள் மதிப்பீடு",yourReview:"உங்கள் மதிப்புரை",submitReview:"மதிப்புரையை அனுப்பவும்",reviewThanks:"நன்றி! ஒப்புதலுக்குப் பிறகு உங்கள் மதிப்புரை தெரியும்.",reviewAlready:"இந்தப் பொருளுக்கு இன்று ஏற்கனவே மதிப்புரை அனுப்பிவிட்டீர்கள். நன்றி!",reviewMissing:"உங்கள் பெயர், நட்சத்திர மதிப்பீடு மற்றும் மதிப்புரையைச் சேர்க்கவும்.",reviewFailed:"மதிப்புரையை அனுப்ப முடியவில்லை. பிறகு மீண்டும் முயற்சிக்கவும்.",starsLabel:"5 நட்சத்திரங்களில் {average}",outOfStock:"பங்கு இல்லை (Out of stock)",onlyLeft:"இன்னும் {count} மட்டுமே உள்ளது — விரைவில் ஆர்டர் செய்யுங்கள்!",coupon:"கூப்பன்",couponCode:"கூப்பன் கோடு",applyCoupon:"பயன்படுத்து",removeCoupon:"நீக்கு",couponApplied:"கூப்பன் {code} பயன்படுத்தப்பட்டது — {amount} சேமிப்பு.",couponInvalid:"இந்த கூப்பன் கோடு சரியில்லை, அல்லது offer இன்னும் தொடங்கவில்லை / முடிந்துவிட்டது.",couponMin:"இந்த கூப்பனுக்கு குறைந்தபட்ச ஆர்டர் {amount} தேவை.",couponUnavailable:"கூப்பன்கள் இப்போது கிடைக்கவில்லை. பிறகு மீண்டும் முயற்சிக்கவும்.",couponDiscount:"கூப்பன் தள்ளுபடி",employeeLogin:"Employee-ஆ? Discount-க்கு login செய்யுங்கள்",employeeEmail:"ஊழியர் மின்னஞ்சல் / தொலைபேசி எண்",employeePassword:"கடவுச்சொல்",employeeLoginBtn:"உள்நுழைக",employeeLogout:"வெளியேறு",employeeLoggedIn:"ஊழியர் உள்நுழைவு: {email}",employeeLoginOk:"உள்நுழைவு சரி! இப்போது உங்கள் ஊழியர் கூப்பன் கோடைப் பயன்படுத்துங்கள்.",employeeLoginFailed:"உள்நுழைவு தோல்வி. ஊழியர் மின்னஞ்சல் / தொலைபேசி எண் மற்றும் கடவுச்சொல்லைச் சரிபார்க்கவும்.",employeeCouponNeedsLogin:"இது employee coupon. முதலில் மேலே login செய்யுங்கள்.",helpFormTitle:"எங்களுக்கு message அனுப்புங்கள்",helpQuestion:"கேள்வி இருக்கா? Message அனுப்புங்கள்",helpFormText:"டெலிவரி, ஆர்டர், கட்டணம் அல்லது திருப்பி அனுப்புதல் பற்றி கேள்வியா? இங்கே எழுதுங்கள், நாங்கள் தொடர்புகொள்வோம்.",helpPhone:"தொலைபேசி / WhatsApp எண்",helpTopic:"தலைப்பு",helpTopicDelivery:"டெலிவரி",helpTopicOrder:"ஆர்டர்",helpTopicPayment:"கட்டணம்",helpTopicReturn:"திருப்பி அனுப்புதல்",helpTopicOther:"மற்றவை",helpMessage:"உங்கள் message",helpSend:"Message அனுப்பவும்",helpThanks:"நன்றி! உங்கள் message அனுப்பப்பட்டது. விரைவில் தொடர்புகொள்வோம்.",helpMissing:"உங்கள் பெயர், தொலைபேசி எண் மற்றும் message சேர்க்கவும்.",helpAlready:"நீங்கள் ஏற்கனவே சமீபத்தில் message அனுப்பிவிட்டீர்கள். விரைவில் தொடர்புகொள்வோம்.",helpFailed:"Message அனுப்ப முடியவில்லை. WhatsApp-ல் எங்களைத் தொடர்புகொள்ளுங்கள்.",helpLink:"உதவி / தொடர்பு",emailUs:"அல்லது email அனுப்புங்கள்:",emailLabel:"Email:",scrollExplore:"பார்க்க கீழே செல்லுங்கள்",priceFrom:"முதல்",photoSearch:"Photo வைத்து தேடுங்கள்",photoResults:"உங்கள் photo போன்ற பொருட்கள்",photoClear:"Photo search நீக்கு",photoNoMatch:"இதே போன்ற பொருட்கள் இல்லை. வேறு photo முயற்சிக்கவும்.",photoSearching:"இதே போன்ற பொருட்கள் தேடுகிறது…",photoFailed:"இந்த photo படிக்க முடியவில்லை. வேறு photo முயற்சிக்கவும்.",home:"முகப்பு",categories:"பிரிவுகள்",helpShort:"உதவி",offers:"சலுகைகள்",province:"மாகாணம்",district:"மாவட்டம்",city:"நகரம் / ஊர்",selectProvince:"மாகாணம் தேர்ந்தெடுங்கள்",selectDistrict:"மாவட்டம் தேர்ந்தெடுங்கள்",selectCity:"நகரம் / ஊர் தேர்ந்தெடுங்கள்",otherCity:"மற்றது (என் ஊரை எழுதுவேன்)",typeCity:"உங்கள் நகரம் / ஊர் எழுதுங்கள்",streetAddress:"வீடு / தெரு முகவரி",highlightsTitle:"சிறப்பம்சங்கள்",csEyebrow:"JAARA • இலங்கை ஆன்லைன் ஷாப்பிங்",csTitle:"விரைவில் வருகிறது 🎉",csText:"ஆடைகள், ஆண்கள் உடைகள், சுத்தமான தேன் மற்றும் பல — விரைவில் திறக்கிறது!",csOffer:"🎁 திறப்பு சலுகை: {percent}% தள்ளுபடி கோடு — உங்கள் பெயர் + தொலைபேசி எண்ணை உள்ளிடுங்கள், உங்கள் சிறப்பு கோடு உடனே கிடைக்கும்!",csName:"உங்கள் பெயர்",csPhone:"தொலைபேசி / WhatsApp எண்",csEmail:"மின்னஞ்சல் (விருப்பம்)",csNamePh:"எ.கா. குமார்",csPhonePh:"எ.கா. 077 123 4567",csEmailPh:"எ.கா. kumar@example.com",csSubmit:"என் தள்ளுபடி கோடைப் பெறுங்கள் 🎁",csThanks:"✅ நன்றி! உங்கள் சிறப்பு கோடு:",csCopy:"கோடை நகலெடுக்கவும்",csCopied:"நகலெடுக்கப்பட்டது ✅",csNote:"கடை திறந்ததும் WhatsApp-ல் உங்களுக்கு தெரிவிப்போம். உங்கள் கோடை சேமித்து வைத்துக்கொள்ளுங்கள்!",csWait:"சிறிது நேரம் காத்திருந்து மீண்டும் முயற்சிக்கவும்.",csInvalid:"உங்கள் பெயர் மற்றும் சரியான தொலைபேசி எண்ணை (07x) உள்ளிடவும்.",csClosed:"பதிவு இன்னும் தொடங்கவில்லை — சிறிது காத்திருக்கவும்.",csFailed:"அனுப்ப முடியவில்லை. இணையத்தைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.",csDone:"கடை திறந்ததும், இந்த கோடை உங்கள் கூடையில் உள்ளிட்டால் {percent}% தள்ளுபடி கிடைக்கும் (குறைந்தபட்ச ஆர்டர் {min}).",csExisting:"நீங்கள் ஏற்கனவே பதிவு செய்துவிட்டீர்கள் — இதுவே உங்கள் கோடு.",csClose:"மூடு",csReopen:"🎁 திறப்பு சலுகை",csNotify:"கடை திறந்ததும் WhatsApp-ல் உங்களுக்கு தெரிவிப்போம்!"},
    si:{welcome:"JAARA වෙත සාදරයෙන් පිළිගනිමු",heroTitle:"ඔබ කැමති දෙයක්<br>සොයා ගන්න.",heroText:"අපගේ භාණ්ඩ බලන්න. WhatsApp හරහා පහසුවෙන් ඇණවුම් කරන්න.",shopNow:"දැන් මිලදී ගන්න",curated:"ඔබ වෙනුවෙන් තෝරාගත්",ourProducts:"අපගේ භාණ්ඩ",search:"භාණ්ඩ සොයන්න",cart:"කරත්තය",newNote:"නව භාණ්ඩ නිතර එක් කරනු ලැබේ — ඔබට අවශ්‍ය විශේෂ භාණ්ඩයක් ඇත්නම් WhatsApp හරහා අප අමතන්න.",easyOrder:"WhatsApp හරහා පහසු ඇණවුම්",localCurrency:"ශ්‍රී ලංකා රුපියල් වලින් මිල",support:"හිතවත් පාරිභෝගික සහාය",footerText:"අප සමඟ මිලදී ගැනීම ගැන ස්තුතියි.",contactUs:"WhatsApp හරහා අමතන්න",yourBag:"ඔබේ කරත්තය",subtotal:"උප එකතුව",checkout:"ගෙවීම වෙත යන්න",deliveryNote:"දිවයින පුරා (මුළු ශ්‍රී ලංකාවම) බෙදාහැරීම, දින 4–7. බෙදාහැරීමේ ගාස්තුව {fee}, {free} හෝ ඊට වැඩි ඇණවුම් සඳහා නොමිලේ. අවම ඇණවුම {min}.",almostThere:"තව එක් පියවරක්",fullName:"සම්පූර්ණ නම",phone:"දුරකථන අංකය",address:"බෙදාහැරීමේ ලිපිනය",payment:"කැමති ගෙවීම",cod:"භාණ්ඩ ලැබුණු පසු ගෙවීම",bank:"බැංකු මාරු කිරීම",notes:"සටහන් (විකල්ප)",sendOrder:"WhatsApp හරහා ඇණවුම යවන්න",whatsappNotice:"ඔබේ ඇණවුම් විස්තර WhatsApp තුළ විවෘත වේ. ඇණවුම යැවීමට එහි Send ඔබන්න.",all:"සියල්ල",empty:"ඔබේ කරත්තය හිස්ය.",noProducts:"භාණ්ඩ හමු නොවීය.",added:"කරත්තයට එක් කරන ලදී.",remove:"ඉවත් කරන්න",qty:"ප්‍රමාණය",size:"ප්‍රමාණය",colour:"වර්ණය",add:"කරත්තයට එක් කරන්න",orderSummary:"ඇණවුම් සාරාංශය",order:"JAARA ඇණවුම",customer:"පාරිභෝගිකයා",customerPhone:"දුරකථනය",delivery:"බෙදාහැරීමේ ලිපිනය",payMethod:"ගෙවීමේ ක්‍රමය",items:"භාණ්ඩ",total:"එකතුව",extraNotes:"සටහන්",missing:"අවශ්‍ය සියලු විස්තර පුරවන්න.",invalidPhone:"කරුණාකර නිවැරදි ශ්‍රී ලංකා ජංගම දුරකථන අංකයක් ඇතුළත් කරන්න, උදා. 077 123 4567.",cartEmpty:"පළමුව භාණ්ඩයක් එක් කරන්න.",announce:"{free} හෝ ඊට වැඩි ඇණවුම් සඳහා නොමිලේ බෙදාහැරීම • දිවයින පුරා දින 4–7 කින් බෙදාහැරීම • භාණ්ඩ ලැබුණු පසු ගෙවීම සහ බැංකු මාරු කිරීම",heroBadge:"නව විලාසිතා පැමිණ ඇත",sectionNote:"වර්ණය සහ ප්‍රමාණය තෝරා, කරත්තයට එක් කර, WhatsApp හරහා ඇණවුම යවන්න.",codText:"භාණ්ඩ ලැබුණු පසු ගෙවන්න.",bankText:"නැතහොත් බැංකු මාරු කිරීමෙන් ගෙවන්න — ගෙවීමේදී ඔබේ කැමැත්ත.",whatsappText:"ඔබේ ඇණවුම WhatsApp තුළ යැවීමට සූදානම්ව විවෘත වේ.",languages:"English • தமிழ் • සිංහල",languagesText:"ඔබ කැමති භාෂාවෙන් මිලදී ගන්න.",newBadge:"අලුත්",categoriesEyebrow:"කාණ්ඩ",shopByCategory:"කාණ්ඩය අනුව මිලදී ගන්න",categoryBannerNote:"භාණ්ඩ බැලීමට කාණ්ඩයක් ඔබන්න. තවත් කාණ්ඩ ඉක්මනින් එනවා.",comingSoon:"ඉක්මනින් එනවා",comingSoonMsg:"{category} ඉක්මනින් එනවා — නව භාණ්ඩ මෙහි එක් කරනු ලැබේ. ඔබට අවශ්‍ය විශේෂ භාණ්ඩයක් ඇත්නම් WhatsApp හරහා අප අමතන්න.",productOne:"භාණ්ඩ 1",productMany:"භාණ්ඩ {count}",catWomens:"කාන්තා ඇඳුම්",catMens:"පිරිමි ඇඳුම්",catKids:"ළමා ඇඳුම්",catElectronics:"ඉලෙක්ට්‍රොනික භාණ්ඩ",catShoes:"සපත්තු",catGroceries:"සිල්ලර භාණ්ඩ",deliveryFee:"බෙදාහැරීමේ ගාස්තුව",islandwide:"දිවයින පුරා බෙදාහැරීම",deliveryChip:"දිවයින පුරා බෙදාහැරීම • දින 4–7",deliveryCardText:"මුළු ශ්‍රී ලංකාවටම දින 4–7 කින් බෙදාහැරීම. ගාස්තුව {fee}, {free} හෝ ඊට වැඩි ඇණවුම් සඳහා නොමිලේ. අවම ඇණවුම {min}.",minimumOrder:"අවම ඇණවුම {min}. ඉදිරියට යාමට තවත් {amount} එක් කරන්න.",deliveryEstimate:"බෙදාහැරීම: දින 4–7, දිවයින පුරා",helpEyebrow:"උපකාර සහ සාප්පු තොරතුරු",helpTitle:"ඇණවුම් සහ සාප්පු තොරතුරු",helpNote:"ඇණවුම් කිරීමට පෙර ඔබ දැනගත යුතු සියල්ල.",howToOrderTitle:"ඇණවුම් කරන්නේ කෙසේද",orderStep1:"ඔබේ භාණ්ඩය, වර්ණය සහ ප්‍රමාණය තෝරන්න.",orderStep2:"එය කරත්තයට එක් කර ගෙවීම වෙත යන්න.",orderStep3:"WhatsApp තුළ Send ඔබා ඔබේ ඇණවුම තහවුරු කරන්න.",deliveryPaymentTitle:"බෙදාහැරීම සහ ගෙවීම",deliveryPaymentText:"දිවයින පුරා (මුළු ශ්‍රී ලංකාවම) දින 4–7 කින් බෙදාහැරීම. බෙදාහැරීමේ ගාස්තුව {fee}, {free} හෝ ඊට වැඩි ඇණවුම් සඳහා නොමිලේ. අවම ඇණවුම {min}. භාණ්ඩ ලැබුණු පසු ගෙවීමෙන් හෝ බැංකු මාරු කිරීමෙන් ගෙවන්න.",returnsTitle:"හුවමාරු ප්‍රතිපත්තිය",returnsText:"බෙදාහැරීමෙන් දින 5ක් ඇතුළත හුවමාරුව පමණි — මුදල් ආපසු ගෙවීම් නැත. ඔබේ බිල සහ පාර්සලය විවෘත කරන photo/video එක පෙන්වන්න; භාණ්ඩය භාවිතා නොකළ, tag සහිත විය යුතුය (ඉරුණු/අපිරිසිදු භාණ්ඩ හුවමාරු කළ නොහැක). අප වැරදි/හානි වූ භාණ්ඩයක් එවා නැත්නම්, ආපසු එවීමේ + හුවමාරු බෙදාහැරීමේ ගාස්තු ඔබ ගෙවිය යුතුය. සූදානම් කිරීමට WhatsApp හරහා අප අමතන්න.",contactTitle:"අප අමතන්න",contactText:"භාණ්ඩයක් හෝ ඔබේ ඇණවුම ගැන ප්‍රශ්න තිබේද? WhatsApp හරහා අප අමතන්න.",visitShopTitle:"අපගේ සාප්පුවට එන්න",shopAddress:"කින්නියා, ත්‍රිකුණාමලය, ශ්‍රී ලංකාව",shopHours:"පැය 24ම විවෘතයි",footerShop:"කින්නියා, ත්‍රිකුණාමලය, ශ්‍රී ලංකාව • පැය 24ම විවෘතයි",taxNote:"මිල ගණන්වලට බදු ඇතුළත් වේ.",termsLink:"නියම සහ කොන්දේසි",privacyLink:"රහස්‍යතා ප්‍රතිපත්තිය",refundsLink:"හුවමාරු ප්‍රතිපත්තිය",offerEyebrow:"විශේෂ දීමනාව",offerTitle:"{free} හෝ ඊට වැඩි ඇණවුම් සඳහා නොමිලේ බෙදාහැරීම!",offerText:"ඔබේ භාණ්ඩ එකතුව {free} හෝ ඊට වැඩි නම් බෙදාහැරීම නොමිලේය. ඊට අඩු නම් බෙදාහැරීමේ ගාස්තුව {fee} කි.",offerChip:"{free}+ ඇණවුම් සඳහා නොමිලේ බෙදාහැරීම",freeDelivery:"නොමිලේ",freeDeliveryHint:"නොමිලේ බෙදාහැරීම සඳහා තවත් {amount} එක් කරන්න.",freeDeliveryReached:"සුබ පැතුම්! ඔබේ ඇණවුමට නොමිලේ බෙදාහැරීම ලැබී ඇත.",wishlist:"අවශ්‍ය ලැයිස්තුව",addToWishlist:"අවශ්‍ය ලැයිස්තුවට එක් කරන්න",removeFromWishlist:"අවශ්‍ය ලැයිස්තුවෙන් ඉවත් කරන්න",wishlistEmpty:"ඔබේ අවශ්‍ය ලැයිස්තුව හිස්ය. භාණ්ඩයක හදවත ඔබා මෙහි සුරකින්න.",wishlistSaved:"අවශ්‍ය ලැයිස්තුවට සුරකින ලදී.",wishlistRemoved:"අවශ්‍ය ලැයිස්තුවෙන් ඉවත් කරන ලදී.",viewDetails:"විස්තර බලන්න",close:"වසන්න",back:"ආපසු",relatedTitle:"ඔබ මේවාටත් කැමති විය හැක",recentlyViewed:"මෑතකදී බැලූ භාණ්ඩ",recentlyEyebrow:"ඔබ වෙනුවෙන්",sortBy:"වර්ග කරන්න",sortFeatured:"විශේෂ",sortPriceLow:"මිල: අඩු සිට වැඩි දක්වා",sortPriceHigh:"මිල: වැඩි සිට අඩු දක්වා",sortName:"නම A–Z",priceFilter:"මිල",priceAll:"සියලු මිල ගණන්",priceUnder1000:"LKR 1,000 ට අඩු",price1000to3000:"LKR 1,000 – 3,000",priceOver3000:"LKR 3,000 ට වැඩි",tapToZoom:"විශාල කිරීමට ඡායාරූපය ඔබන්න",photoOf:"ඡායාරූපය {n} / {total}",detailDelivery:"දිවයින පුරා දින 4–7 කින් බෙදාහැරීම. බෙදාහැරීමේ ගාස්තුව {fee}, {free} හෝ ඊට වැඩි ඇණවුම් සඳහා නොමිලේ.",decreaseQty:"ප්‍රමාණය අඩු කරන්න",increaseQty:"ප්‍රමාණය වැඩි කරන්න",festivalFrom:"JAARA පවුලේ ආදරය සමඟ",festivalDismiss:"සුබ පැතුම වසන්න",reviewsTitle:"පාරිභෝගික සමාලෝචන",reviewOne:"සමාලෝචන 1",reviewMany:"සමාලෝචන {count}",noReviewsYet:"තවම සමාලෝචන නැත. මෙම භාණ්ඩය මුලින්ම සමාලෝචනය කරන්න.",writeReview:"සමාලෝචනයක් ලියන්න",yourName:"ඔබේ නම",yourRating:"ඔබේ ඇගයීම",yourReview:"ඔබේ සමාලෝචනය",submitReview:"සමාලෝචනය යවන්න",reviewThanks:"ස්තුතියි! අනුමැතියෙන් පසු ඔබේ සමාලෝචනය පෙනෙනු ඇත.",reviewAlready:"ඔබ අද මෙම භාණ්ඩය සඳහා සමාලෝචනයක් යවා ඇත. ස්තුතියි!",reviewMissing:"කරුණාකර ඔබේ නම, තරු ඇගයීම සහ සමාලෝචනය එක් කරන්න.",reviewFailed:"සමාලෝචනය යැවීමට නොහැකි විය. පසුව නැවත උත්සාහ කරන්න.",starsLabel:"තරු 5 න් {average}",outOfStock:"තොග අවසන් (Out of stock)",onlyLeft:"තව {count} ක් පමණයි — ඉක්මනින් ඇණවුම් කරන්න!",coupon:"කූපනය",couponCode:"කූපන් කේතය",applyCoupon:"යොදන්න",removeCoupon:"ඉවත් කරන්න",couponApplied:"කූපනය {code} යොදා ඇත — {amount} ඉතිරියි.",couponInvalid:"මෙම කූපන් කේතය වලංගු නැත, නැතහොත් දීමනාව තවම ආරම්භ වී නැත / අවසන් වී ඇත.",couponMin:"මෙම කූපනයට අවම ඇණවුම {amount} අවශ්‍යයි.",couponUnavailable:"කූපන් දැන් ලබාගත නොහැක. පසුව නැවත උත්සාහ කරන්න.",couponDiscount:"කූපන් වට්ටම",employeeLogin:"සේවකයෙක්ද? වට්ටම සඳහා login වන්න",employeeEmail:"සේවක විද්‍යුත් තැපෑල / දුරකථන අංකය",employeePassword:"Password",employeeLoginBtn:"Login",employeeLogout:"Logout",employeeLoggedIn:"සේවක login: {email}",employeeLoginOk:"Login ok! දැන් ඔබේ සේවක කූපන් කේතය යොදන්න.",employeeLoginFailed:"Login අසාර්ථකයි. සේවක email / දුරකථන අංකය සහ password පරීක්ෂා කරන්න.",employeeCouponNeedsLogin:"මෙය සේවක කූපනයකි. පළමුව ඉහතින් login වන්න.",helpFormTitle:"අපට පණිවිඩයක් යවන්න",helpQuestion:"ප්‍රශ්නයක් තිබේද? පණිවිඩයක් යවන්න",helpFormText:"බෙදාහැරීම, ඇණවුම, ගෙවීම හෝ ආපසු එවීම ගැන ප්‍රශ්නයක්ද? මෙහි ලියන්න, අප ඔබ අමතන්නෙමු.",helpPhone:"දුරකථන / WhatsApp අංකය",helpTopic:"මාතෘකාව",helpTopicDelivery:"බෙදාහැරීම",helpTopicOrder:"ඇණවුම",helpTopicPayment:"ගෙවීම",helpTopicReturn:"ආපසු එවීම",helpTopicOther:"වෙනත්",helpMessage:"ඔබේ පණිවිඩය",helpSend:"පණිවිඩය යවන්න",helpThanks:"ස්තුතියි! ඔබේ පණිවිඩය යවා ඇත. අප ඉක්මනින් ඔබ අමතන්නෙමු.",helpMissing:"කරුණාකර ඔබේ නම, දුරකථන අංකය සහ පණිවිඩය එක් කරන්න.",helpAlready:"ඔබ මෑතකදී පණිවිඩයක් යවා ඇත. අප ඉක්මනින් ඔබ අමතන්නෙමු.",helpFailed:"පණිවිඩය යැවීමට නොහැකි විය. WhatsApp හරහා අප අමතන්න.",helpLink:"උපකාර / අප අමතන්න",emailUs:"නැතහොත් email කරන්න:",emailLabel:"Email:",scrollExplore:"බැලීමට පහළට යන්න",priceFrom:"සිට",photoSearch:"ඡායාරූපයෙන් සොයන්න",photoResults:"ඔබේ ඡායාරූපයට සමාන භාණ්ඩ",photoClear:"ඡායාරූප සෙවුම ඉවත් කරන්න",photoNoMatch:"සමාන භාණ්ඩ හමු නොවීය. වෙනත් ඡායාරූපයක් උත්සාහ කරන්න.",photoSearching:"සමාන භාණ්ඩ සොයමින්…",photoFailed:"එම ඡායාරූපය කියවිය නොහැක. වෙනත් එකක් උත්සාහ කරන්න.",home:"මුල් පිටුව",categories:"කාණ්ඩ",helpShort:"උපකාර",offers:"දීමනා",province:"පළාත",district:"දිස්ත්‍රික්කය",city:"නගරය / ගම",selectProvince:"පළාත තෝරන්න",selectDistrict:"දිස්ත්‍රික්කය තෝරන්න",selectCity:"නගරය / ගම තෝරන්න",otherCity:"වෙනත් (මගේ නගරය ලියන්න)",typeCity:"ඔබේ නගරය / ගම ලියන්න",streetAddress:"නිවස / වීදිය ලිපිනය",highlightsTitle:"විශේෂාංග",csEyebrow:"JAARA • ශ්‍රී ලංකා ඔන්ලයින් සාප්පු",csTitle:"ඉක්මනින් එනවා 🎉",csText:"ඇඳුම්, පිරිමි ඇඳුම්, පිරිසිදු මී පැණි සහ තවත් දේ — ඉක්මනින් විවෘත වේ!",csOffer:"🎁 විවෘත කිරීමේ දීමනාව: {percent}% වට්ටම් කේතය — ඔබේ නම + දුරකථන අංකය ඇතුළත් කරන්න, ඔබේ විශේෂ කේතය වහාම ලැබෙනු ඇත!",csName:"ඔබේ නම",csPhone:"දුරකථන / WhatsApp අංකය",csEmail:"විද්‍යුත් තැපෑල (විකල්ප)",csNamePh:"උදා. කුමාර",csPhonePh:"උදා. 077 123 4567",csEmailPh:"උදා. kumar@example.com",csSubmit:"මගේ වට්ටම් කේතය ලබාගන්න 🎁",csThanks:"✅ ස්තුතියි! ඔබේ විශේෂ කේතය:",csCopy:"කේතය පිටපත් කරන්න",csCopied:"පිටපත් කරන ලදී ✅",csNote:"සාප්පුව විවෘත වූ විට WhatsApp හරහා අපි ඔබට දන්වන්නෙමු. කරුණාකර ඔබේ කේතය සුරකින්න!",csWait:"කරුණාකර මොහොතක් රැඳී නැවත උත්සාහ කරන්න.",csInvalid:"කරුණාකර ඔබේ නම සහ නිවැරදි දුරකථන අංකයක් (07x) ඇතුළත් කරන්න.",csClosed:"ලියාපදිංචිය තවම විවෘත නැත — කරුණාකර ටිකක් රැඳෙන්න.",csFailed:"යැවීමට නොහැකි විය. කරුණාකර අන්තර්ජාලය පරීක්ෂා කර නැවත උත්සාහ කරන්න.",csDone:"සාප්පුව විවෘත වූ විට, මෙම කේතය ඔබේ කරත්තයට ඇතුළත් කළ විට {percent}% වට්ටමක් ලැබෙනු ඇත (අවම ඇණවුම {min}).",csExisting:"ඔබ දැනටමත් ලියාපදිංචි වී ඇත — මෙය ඔබේ කේතයයි.",csClose:"වසන්න",csReopen:"🎁 විවෘත කිරීමේ දීමනාව",csNotify:"සාප්පුව විවෘත වූ විට WhatsApp හරහා අපි ඔබට දන්වන්නෙමු!"}
  };
  // Catalogue starts with the built-in products.js list so the shop
  // renders instantly and works offline. If Supabase is configured
  // (supabase-config.js), active database products replace this list
  // when they arrive; any failure keeps the built-in list, so the
  // shop never breaks or shows empty.
  const products = Array.isArray(window.JAARA_PRODUCTS) ? [...window.JAARA_PRODUCTS] : [];
  const $ = (s) => document.querySelector(s);
  const money = (n) => "LKR " + Number(n).toLocaleString("en-LK");
  const store = {
    get(key) { try { return window.localStorage.getItem(key); } catch (e) { return null; } },
    set(key, value) { try { window.localStorage.setItem(key, value); } catch (e) { /* private mode: cart still works for this visit */ } },
    remove(key) { try { window.localStorage.removeItem(key); } catch (e) { /* ignore */ } }
  };

  // Shop QR referral: shop poster QR = jaara.lk/?shop=JRQ-XXXXXX.
  // Code remembered 30 days on this phone; WhatsApp order carries
  // "Shop code:" so Raji types it on the bill and the shop gets
  // its commission. Scan alone earns nothing.
  const REF_KEY = "jaara-ref-shop";
  const REF_DAYS = 30;
  function cleanRefCode(raw) {
    const c = String(raw || "").trim().toUpperCase();
    return /^JRQ-[A-Z0-9]{6}$/.test(c) ? c : "";
  }
  function captureRefShop(search, now) {
    try {
      const code = cleanRefCode(new URLSearchParams(search || "").get("shop"));
      if (code) store.set(REF_KEY, JSON.stringify({ code, ts: now || Date.now() }));
      return code;
    } catch (e) { return ""; }
  }
  function currentRefShop(now) {
    try {
      const saved = JSON.parse(store.get(REF_KEY) || "null");
      if (!saved || !cleanRefCode(saved.code)) return "";
      if ((now || Date.now()) - Number(saved.ts || 0) > REF_DAYS * 864e5) return "";
      return saved.code;
    } catch (e) { return ""; }
  }
  captureRefShop(typeof location !== "undefined" ? location.search : "");
  if (typeof window !== "undefined")
    window.JAARA_REFERRAL = { REF_KEY, REF_DAYS, cleanRefCode, captureRefShop, currentRefShop };

  let lang = store.get("jaara-lang");
  if (!translations[lang]) lang = "en";
  let activeCategory = "all";
  let sortMode = "featured";
  let priceRange = "all";
  let photoSearch = null; // {ids:[ranked product ids]} while photo results show
  let detailId = null;
  let detailQty = 1;
  let detailPhoto = 0; // index into detail gallery photos
  // Approved customer reviews only (from Supabase). Empty until the
  // reviews table exists / loads — the shop works exactly as before.
  let approvedReviews = [];
  let reviewDraft = { name: "", text: "", rating: 0, msg: "", msgOk: false };
  // Coupon codes (active only, from Supabase). couponsLoaded=false
  // until a fetch succeeds; a missing table / offline shop simply
  // has no coupons and checkout works exactly as before.
  let activeCoupons = [];
  let couponsLoaded = false;
  let appliedCoupon = null; // mapped coupon the customer applied
  let couponMsg = { text: "", ok: false };
  // Employee discount login (same email/password as admin.html
  // employee login). Session kept separately from the admin page
  // session; only used to validate staff-only coupons via RPC.
  const STAFF_SESSION_KEY = "jaara-shop-staff-session";
  let staffSession = null; // { access_token, refresh_token, expires_at, email }
  let staffMsg = { text: "", ok: false };
  let lastOpener = null;
  // Cart lines keyed by product + size + colour, so the same product in
  // different sizes/colours stays on separate lines:
  // { "jaara-07|M|navy-blue": { id, size, colour, qty } }
  let cart = {};
  // Size/colour currently chosen on each product card.
  const selections = {};
  // Wishlist + recently viewed: product ids only, saved on this phone.
  function loadIdList(key) {
    try {
      const v = JSON.parse(store.get(key) || "[]");
      if (!Array.isArray(v)) return [];
      return [...new Set(v.filter((id) => products.some((p) => p.id === id)))];
    } catch (e) { return []; }
  }
  let wishlist = loadIdList("jaara-wishlist");
  let recentlyViewed = loadIdList("jaara-recent").slice(0, 8);
  const inWishlist = (id) => wishlist.includes(id);
  function saveWishlist() { store.set("jaara-wishlist", JSON.stringify(wishlist)); }
  function saveRecent() { store.set("jaara-recent", JSON.stringify(recentlyViewed)); }

  const money0 = (n) => "LKR " + Number(n || 0).toLocaleString("en-LK");
  const tr = (k) => String(translations[lang][k] || translations.en[k] || k)
    .replaceAll("{fee}", money0(shopSettings.deliveryFee))
    .replaceAll("{free}", money0(shopSettings.freeDeliveryThreshold))
    .replaceAll("{min}", money0(shopSettings.minOrder));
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

  // ---------- stock + discount (old) price ----------
  // stock null/undefined = not tracked (unlimited, original
  // behaviour); stock 0 = out of stock. oldPrice only counts when
  // it is higher than price. Both are absent before the migration,
  // so everything below simply does nothing then.
  const stockOf = (p) => {
    const db = window.JAARA_DB;
    if (db && db.cleanStock) return db.cleanStock(p && p.stock);
    const n = Number(p && p.stock);
    return p && p.stock !== null && p.stock !== undefined && Number.isFinite(n) && n >= 0
      ? Math.floor(n) : null;
  };
  const outOfStock = (p) => stockOf(p) === 0;
  const oldPriceOf = (p) => {
    const db = window.JAARA_DB;
    if (db && db.cleanOldPrice) return db.cleanOldPrice(p && p.oldPrice, p && p.price);
    const n = Number(p && p.oldPrice);
    return Number.isFinite(n) && n > Number(p && p.price) ? Math.round(n) : null;
  };
  const discountPct = (p) => {
    const old = oldPriceOf(p);
    return old ? Math.round((1 - Number(p.price) / old) * 100) : 0;
  };
  // Per-size + per-colour pricing. Precedence: colour price if set,
  // else size price, else base price.
  const sizePriceOf = (p, size) => {
    const db = window.JAARA_DB;
    if (db && db.priceForSize) return db.priceForSize(p, size);
    const sp = (p && p.sizePrices) || {};
    return size && Number.isFinite(Number(sp[size])) ? Math.round(Number(sp[size])) : Number(p && p.price) || 0;
  };
  const variantPriceOf = (p, size, colour) => {
    const db = window.JAARA_DB;
    if (db && db.priceForVariant) return db.priceForVariant(p, size, colour);
    const entry = colourOf(p, colour);
    const cp = entry && entry.price !== null && entry.price !== undefined && entry.price !== ""
      ? Number(entry.price) : NaN;
    return Number.isFinite(cp) && cp >= 0 ? Math.round(cp) : sizePriceOf(p, size);
  };
  const minPriceOf = (p) => {
    const db = window.JAARA_DB;
    if (db && db.minPrice) return db.minPrice(p);
    const sizes = productSizes(p).length ? productSizes(p) : [null];
    const colours = productColours(p).length ? productColours(p).map((c) => c.id) : [null];
    const vals = [];
    sizes.forEach((s) => colours.forEach((c) => vals.push(variantPriceOf(p, s, c))));
    return Math.min(...vals);
  };
  const varyingPrices = (p) => {
    const db = window.JAARA_DB;
    if (db && (db.hasVaryingPrices || db.hasVaryingSizePrices))
      return (db.hasVaryingPrices || db.hasVaryingSizePrices)(p);
    const sizes = productSizes(p).length ? productSizes(p) : [null];
    const colours = productColours(p).length ? productColours(p).map((c) => c.id) : [null];
    const vals = [];
    sizes.forEach((s) => colours.forEach((c) => vals.push(variantPriceOf(p, s, c))));
    return new Set(vals).size > 1;
  };
  // Price display. Varying size prices: card/list shows "from <lowest>";
  // detail (size given) shows that size's price. Old-price strikethrough
  // is hidden when size prices vary (it belongs to the base price only,
  // showing it against another size would be wrong).
  function priceHtml(p, cls, size, colour) {
    if (varyingPrices(p)) {
      if (size || colour) return `<span class="${cls}">${money(variantPriceOf(p, size, colour))}</span>`;
      return `<span class="${cls}">${escapeHtml(tr("priceFrom"))} ${money(minPriceOf(p))}</span>`;
    }
    const old = oldPriceOf(p);
    if (!old) return `<span class="${cls}">${money(p.price)}</span>`;
    return `<span class="${cls}">${money(p.price)}</span> <s class="old-price">${money(old)}</s> <span class="discount-badge">-${discountPct(p)}%</span>`;
  }
  const stockBadgeHtml = (p) => outOfStock(p)
    ? `<span class="stock-badge">${escapeHtml(tr("outOfStock"))}</span>` : "";
  const lowStockHtml = (p) => {
    const s = stockOf(p);
    return s !== null && s >= 1 && s <= 5
      ? `<p class="low-stock">${escapeHtml(tr("onlyLeft").replace("{count}", s))}</p>` : "";
  };
  // Total quantity of one product across all cart variant lines.
  const cartQtyFor = (id, exceptKey) => Object.entries(cart)
    .reduce((sum, [k, line]) => sum + (line.id === id && k !== exceptKey ? line.qty : 0), 0);
  // Most a customer may take of this product (99 when untracked).
  const maxQtyFor = (p) => {
    const s = stockOf(p);
    return s === null ? 99 : Math.min(99, s);
  };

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
        // Out-of-stock lines are dropped; tracked stock caps the total.
        const allowed = Math.min(existing + Math.floor(qty), 99,
          Math.max(0, maxQtyFor(p) - cartQtyFor(p.id, k)));
        if (allowed > 0) cart[k] = { id: p.id, size, colour, qty: allowed };
      });
    }
  } catch (e) { cart = {}; }


  // ---------- Automatic festival wishes ----------
  // Banner + decoration show ONLY on a festival day in Sri Lanka
  // (Asia/Colombo date, whatever timezone the visitor is in).
  // Fixed-date festivals repeat every year. Movable festivals
  // (Eid, Vesak/Poya, Deepavali, Easter, Chinese New Year, Pongal,
  // Sinhala & Tamil New Year...) are listed per year in
  // DATED_FESTIVALS through 2035 (calendar estimates; Sri Lanka
  // Gazette / moon sighting can shift Eid/Poya by ±1 day).
  // Raji can correct any date in Admin -> Settings -> Festival
  // dates (stored in shop_settings.festival_dates); those
  // overrides win over the built-in dates below, so no coding
  // or Muse is needed when an official date moves.
  // Preview any banner with ?festival=<id>, e.g. ?festival=vesak
  const FESTIVAL_WISH = {
    happy: { en: "Happy {name}!", ta: "{name} வாழ்த்துகள்!", si: "{name} සුබ පැතුම්!" },
    blessings: { en: "Wishing you a blessed {name}", ta: "ஆசீர்வதிக்கப்பட்ட {name} வாழ்த்துகள்", si: "ආශිර්වාද ලත් {name}ක් වේවා" },
    poya: { en: "Wishing you a peaceful {name}", ta: "அமைதியான {name} வாழ்த்துகள்", si: "සාමකාමී {name}ක් වේවා" },
    eid: { en: "Eid Mubarak! Wishing you a joyful {name}", ta: "ஈத் முபாரக்! மகிழ்ச்சியான {name} வாழ்த்துகள்", si: "ඊද් මුබාරක්! සතුටුදායක {name}ක් වේවා" },
    peace: { en: "Wishing you peace this {name}", ta: "இந்த {name} அமைதி நிறைந்ததாக அமைய வாழ்த்துகள்", si: "මෙම {name} සාමයෙන් පිරේවා" },
    love: { en: "Happy {name}! Share the love", ta: "{name} வாழ்த்துகள்! அன்பைப் பகிருங்கள்", si: "{name} සුබ පැතුම්! ආදරය බෙදාගන්න" },
    thanks: { en: "Happy {name}! Thank you for everything", ta: "{name} வாழ்த்துகள்! எல்லாவற்றிற்கும் நன்றி", si: "{name} සුබ පැතුම්! සියල්ලටම ස්තුතියි" }
  };
  // name: [English, Tamil, Sinhala]
  const FIXED_FESTIVALS = [
    { id: "new-year", month: 1, day: 1, emoji: "🎆", theme: "gold", priority: 90, kind: "happy", name: ["New Year", "புத்தாண்டு", "අලුත් අවුරුද්ද"] },
    { id: "independence-day", month: 2, day: 4, emoji: "🇱🇰", theme: "lanka", priority: 90, kind: "happy", name: ["Sri Lanka Independence Day", "இலங்கை சுதந்திர தினம்", "ශ්‍රී ලංකා නිදහස් දිනය"] },
    { id: "valentines-day", month: 2, day: 14, emoji: "💖", theme: "rose", priority: 60, kind: "love", name: ["Valentine's Day", "காதலர் தினம்", "ආදරවන්තයන්ගේ දිනය"] },
    { id: "womens-day", month: 3, day: 8, emoji: "🌸", theme: "rose", priority: 60, kind: "happy", name: ["International Women's Day", "சர்வதேச மகளிர் தினம்", "ජාත්‍යන්තර කාන්තා දිනය"] },
    { id: "earth-day", month: 4, day: 22, emoji: "🌍", theme: "green", priority: 50, kind: "happy", name: ["Earth Day", "பூமி தினம்", "පෘථිවි දිනය"] },
    { id: "may-day", month: 5, day: 1, emoji: "🌼", theme: "red", priority: 70, kind: "happy", name: ["May Day", "மே தினம்", "මැයි දිනය"] },
    { id: "halloween", month: 10, day: 31, emoji: "🎃", theme: "halloween", priority: 60, kind: "happy", name: ["Halloween", "ஹாலோவீன்", "හැලොවීන්"] },
    { id: "christmas-eve", month: 12, day: 24, emoji: "🎄", theme: "christmas", priority: 80, kind: "happy", name: ["Christmas Eve", "கிறிஸ்துமஸ் முன்தினம்", "නත්තල් පෙර දිනය"] },
    { id: "christmas", month: 12, day: 25, emoji: "🎄", theme: "christmas", priority: 100, kind: "blessings", name: ["Christmas", "கிறிஸ்துமஸ்", "නත්තල"] },
    { id: "new-years-eve", month: 12, day: 31, emoji: "✨", theme: "gold", priority: 80, kind: "happy", name: ["New Year's Eve", "புத்தாண்டு முன்தினம்", "අලුත් අවුරුදු පෙර දිනය"] }
  ];
  const DATED_FESTIVALS = {
    // Sri Lanka 2027 (Gazette-based) + world movable days.
    // Eid dates may shift ±1 day with moon sighting.
    2027: [
      { id: "thai-pongal", date: "2027-01-15", emoji: "🌾", theme: "harvest", priority: 90, kind: "happy", name: ["Thai Pongal", "தைப் பொங்கல்", "තෛපොංගල්"] },
      { id: "duruthu-poya", date: "2027-01-22", emoji: "🪷", theme: "poya", priority: 40, kind: "poya", name: ["Duruthu Full Moon Poya Day", "துருது பௌர்ணமி போயா தினம்", "දුරුතු පුන් පොහොය"] },
      { id: "chinese-new-year", date: "2027-02-06", emoji: "🧧", theme: "red", priority: 80, kind: "happy", name: ["Chinese New Year", "சீனப் புத்தாண்டு", "චීන අලුත් අවුරුද්ද"] },
      { id: "navam-poya", date: "2027-02-20", emoji: "🪷", theme: "poya", priority: 40, kind: "poya", name: ["Navam Full Moon Poya Day", "நவம் பௌர்ணமி போயா தினம்", "නවම් පුන් පොහොය"] },
      { id: "maha-shivaratri", date: "2027-03-06", emoji: "🪔", theme: "night", priority: 85, kind: "blessings", name: ["Maha Shivaratri", "மகா சிவராத்திரி", "මහා ශිවරාත්‍රිය"] },
      { id: "eid-ul-fitr", date: "2027-03-10", emoji: "🌙", theme: "eid", priority: 100, kind: "eid", name: ["Eid-ul-Fitr", "ஈதுல் பித்ர்", "ඊදුල් ෆිතර්"] },
      { id: "medin-poya", date: "2027-03-22", emoji: "🪷", theme: "poya", priority: 40, kind: "poya", name: ["Medin Full Moon Poya Day", "மெதின் பௌர்ணமி போயா தினம்", "මැදින් පුන් පොහොය"] },
      { id: "good-friday", date: "2027-03-26", emoji: "✝️", theme: "calm", priority: 70, kind: "peace", name: ["Good Friday", "புனித வெள்ளி", "මහ සිකුරාදා"] },
      { id: "easter", date: "2027-03-28", emoji: "🐣", theme: "spring", priority: 90, kind: "happy", name: ["Easter", "ஈஸ்டர்", "පාස්කු"] },
      { id: "sinhala-tamil-new-year", date: "2027-04-13", emoji: "🌞", theme: "newyear", priority: 100, kind: "happy", name: ["Sinhala & Tamil New Year", "சிங்கள மற்றும் தமிழ் புத்தாண்டு", "සිංහල හා දෙමළ අලුත් අවුරුද්ද"] },
      { id: "sinhala-tamil-new-year", date: "2027-04-14", emoji: "🌞", theme: "newyear", priority: 100, kind: "happy", name: ["Sinhala & Tamil New Year", "சிங்கள மற்றும் தமிழ் புத்தாண்டு", "සිංහල හා දෙමළ අලුත් අවුරුද්ද"] },
      { id: "bak-poya", date: "2027-04-20", emoji: "🪷", theme: "poya", priority: 40, kind: "poya", name: ["Bak Full Moon Poya Day", "பக் பௌர்ணமி போயா தினம்", "බක් පුන් පොහොය"] },
      { id: "eid-ul-adha", date: "2027-05-17", emoji: "🌙", theme: "eid", priority: 100, kind: "eid", name: ["Eid-ul-Adha", "ஈதுல் அத்ஹா", "ඊදුල් අල්හා"] },
      { id: "vesak", date: "2027-05-19", emoji: "🏮", theme: "vesak", priority: 100, kind: "blessings", name: ["Vesak", "வெசாக்", "වෙසක්"] },
      { id: "vesak", date: "2027-05-20", emoji: "🏮", theme: "vesak", priority: 100, kind: "blessings", name: ["Vesak", "வெசாக்", "වෙසක්"] },
      { id: "poson", date: "2027-06-18", emoji: "🪷", theme: "vesak", priority: 90, kind: "blessings", name: ["Poson", "போசன்", "පොසොන්"] },
      { id: "esala-poya", date: "2027-07-18", emoji: "🪷", theme: "poya", priority: 70, kind: "poya", name: ["Esala Full Moon Poya Day", "எசல பௌர்ணமி போயா தினம்", "ඇසළ පුන් පොහොය"] },
      { id: "milad-un-nabi", date: "2027-08-15", emoji: "🌙", theme: "eid", priority: 85, kind: "blessings", name: ["Milad-un-Nabi", "மீலாதுன் நபி", "මීලාදුන් නබි"] },
      { id: "nikini-poya", date: "2027-08-16", emoji: "🪷", theme: "poya", priority: 40, kind: "poya", name: ["Nikini Full Moon Poya Day", "நிகினி பௌர்ணமி போயா தினம்", "නිකිණි පුන් පොහොය"] },
      { id: "binara-poya", date: "2027-09-15", emoji: "🪷", theme: "poya", priority: 40, kind: "poya", name: ["Binara Full Moon Poya Day", "பினர பௌர்ணமி போயா தினம்", "බිනර පුන් පොහොය"] },
      { id: "vap-poya", date: "2027-10-15", emoji: "🪷", theme: "poya", priority: 40, kind: "poya", name: ["Vap Full Moon Poya Day", "வப் பௌர்ணமி போயா தினம்", "වප් පුන් පොහොය"] },
      { id: "deepavali", date: "2027-10-28", emoji: "🪔", theme: "deepavali", priority: 100, kind: "happy", name: ["Deepavali", "தீபாவளி", "දීපාවලී"] },
      { id: "il-poya", date: "2027-11-13", emoji: "🪷", theme: "poya", priority: 40, kind: "poya", name: ["Il Full Moon Poya Day", "இல் பௌர்ணமி போயா தினம்", "ඉල් පුන් පොහොය"] },
      { id: "unduvap-poya", date: "2027-12-13", emoji: "🪷", theme: "poya", priority: 40, kind: "poya", name: ["Unduvap Full Moon Poya Day", "உண்டுவப் பௌர்ணமி போயா தினம்", "උඳුවප් පුන් පොහොය"] }
    ]
  };
  // Movable dates 2028-2035 as [id, date] pairs; names/emoji/theme
  // are reused from the 2027 entries above. Estimates only:
  // Eid/Milad from the Umm al-Qura calendar +1 day for Sri Lanka
  // moon sighting, Poya from full moons, Deepavali/Shivaratri
  // from Hindu calendar tables, Easter computed. Official
  // Gazette / moon sighting may shift a date by ±1 day — fix it
  // in Admin Settings, no coding needed.
  const MOVABLE_FESTIVAL_DATES = {
    2028: [["duruthu-poya", "2028-01-11"], ["thai-pongal", "2028-01-15"], ["chinese-new-year", "2028-01-26"], ["navam-poya", "2028-02-10"], ["maha-shivaratri", "2028-02-26"], ["eid-ul-fitr", "2028-02-27"], ["medin-poya", "2028-03-10"], ["bak-poya", "2028-04-09"], ["sinhala-tamil-new-year", "2028-04-13"], ["good-friday", "2028-04-14"], ["sinhala-tamil-new-year", "2028-04-14"], ["easter", "2028-04-16"], ["eid-ul-adha", "2028-05-06"], ["vesak", "2028-05-09"], ["vesak", "2028-05-10"], ["poson", "2028-06-07"], ["esala-poya", "2028-07-06"], ["milad-un-nabi", "2028-08-03"], ["nikini-poya", "2028-08-05"], ["binara-poya", "2028-09-03"], ["vap-poya", "2028-10-03"], ["deepavali", "2028-10-17"], ["il-poya", "2028-11-02"], ["unduvap-poya", "2028-12-01"]],
    2029: [["thai-pongal", "2029-01-14"], ["duruthu-poya", "2029-01-29"], ["chinese-new-year", "2029-02-13"], ["maha-shivaratri", "2029-02-14"], ["eid-ul-fitr", "2029-02-15"], ["navam-poya", "2029-02-28"], ["medin-poya", "2029-03-29"], ["good-friday", "2029-03-30"], ["easter", "2029-04-01"], ["sinhala-tamil-new-year", "2029-04-13"], ["sinhala-tamil-new-year", "2029-04-14"], ["eid-ul-adha", "2029-04-25"], ["bak-poya", "2029-04-28"], ["vesak", "2029-05-27"], ["vesak", "2029-05-28"], ["poson", "2029-06-26"], ["milad-un-nabi", "2029-07-24"], ["esala-poya", "2029-07-25"], ["nikini-poya", "2029-08-24"], ["binara-poya", "2029-09-22"], ["vap-poya", "2029-10-22"], ["deepavali", "2029-11-05"], ["il-poya", "2029-11-20"], ["unduvap-poya", "2029-12-20"]],
    2030: [["thai-pongal", "2030-01-14"], ["duruthu-poya", "2030-01-19"], ["chinese-new-year", "2030-02-03"], ["eid-ul-fitr", "2030-02-05"], ["navam-poya", "2030-02-17"], ["maha-shivaratri", "2030-03-04"], ["medin-poya", "2030-03-19"], ["sinhala-tamil-new-year", "2030-04-13"], ["sinhala-tamil-new-year", "2030-04-14"], ["eid-ul-adha", "2030-04-14"], ["bak-poya", "2030-04-17"], ["good-friday", "2030-04-19"], ["easter", "2030-04-21"], ["vesak", "2030-05-17"], ["vesak", "2030-05-18"], ["poson", "2030-06-15"], ["milad-un-nabi", "2030-07-13"], ["esala-poya", "2030-07-15"], ["nikini-poya", "2030-08-13"], ["binara-poya", "2030-09-12"], ["vap-poya", "2030-10-11"], ["deepavali", "2030-10-26"], ["il-poya", "2030-11-10"], ["unduvap-poya", "2030-12-09"]],
    2031: [["duruthu-poya", "2031-01-08"], ["thai-pongal", "2031-01-14"], ["chinese-new-year", "2031-01-23"], ["eid-ul-fitr", "2031-01-25"], ["navam-poya", "2031-02-06"], ["maha-shivaratri", "2031-02-20"], ["medin-poya", "2031-03-08"], ["eid-ul-adha", "2031-04-03"], ["bak-poya", "2031-04-06"], ["good-friday", "2031-04-11"], ["easter", "2031-04-13"], ["sinhala-tamil-new-year", "2031-04-13"], ["sinhala-tamil-new-year", "2031-04-14"], ["vesak", "2031-05-06"], ["vesak", "2031-05-07"], ["poson", "2031-06-05"], ["milad-un-nabi", "2031-07-02"], ["esala-poya", "2031-07-04"], ["nikini-poya", "2031-08-03"], ["binara-poya", "2031-09-01"], ["vap-poya", "2031-10-01"], ["deepavali", "2031-11-14"], ["il-poya", "2031-11-29"], ["unduvap-poya", "2031-12-28"]],
    2032: [["thai-pongal", "2032-01-15"], ["eid-ul-fitr", "2032-01-15"], ["duruthu-poya", "2032-01-27"], ["chinese-new-year", "2032-02-11"], ["navam-poya", "2032-02-25"], ["maha-shivaratri", "2032-03-10"], ["eid-ul-adha", "2032-03-23"], ["medin-poya", "2032-03-26"], ["good-friday", "2032-03-26"], ["easter", "2032-03-28"], ["sinhala-tamil-new-year", "2032-04-13"], ["sinhala-tamil-new-year", "2032-04-14"], ["bak-poya", "2032-04-24"], ["vesak", "2032-05-24"], ["vesak", "2032-05-25"], ["milad-un-nabi", "2032-06-21"], ["poson", "2032-06-22"], ["esala-poya", "2032-07-22"], ["nikini-poya", "2032-08-20"], ["binara-poya", "2032-09-19"], ["vap-poya", "2032-10-19"], ["deepavali", "2032-11-02"], ["il-poya", "2032-11-17"], ["unduvap-poya", "2032-12-17"]],
    2033: [["eid-ul-fitr", "2033-01-03"], ["thai-pongal", "2033-01-14"], ["duruthu-poya", "2033-01-15"], ["chinese-new-year", "2033-01-31"], ["navam-poya", "2033-02-14"], ["maha-shivaratri", "2033-02-27"], ["eid-ul-adha", "2033-03-12"], ["medin-poya", "2033-03-15"], ["sinhala-tamil-new-year", "2033-04-13"], ["bak-poya", "2033-04-14"], ["sinhala-tamil-new-year", "2033-04-14"], ["good-friday", "2033-04-15"], ["easter", "2033-04-17"], ["vesak", "2033-05-13"], ["vesak", "2033-05-14"], ["milad-un-nabi", "2033-06-10"], ["poson", "2033-06-12"], ["esala-poya", "2033-07-11"], ["nikini-poya", "2033-08-10"], ["binara-poya", "2033-09-08"], ["vap-poya", "2033-10-08"], ["deepavali", "2033-10-22"], ["il-poya", "2033-11-06"], ["unduvap-poya", "2033-12-06"], ["eid-ul-fitr", "2033-12-24"]],
    2034: [["duruthu-poya", "2034-01-05"], ["thai-pongal", "2034-01-14"], ["navam-poya", "2034-02-03"], ["maha-shivaratri", "2034-02-17"], ["chinese-new-year", "2034-02-19"], ["eid-ul-adha", "2034-03-02"], ["medin-poya", "2034-03-05"], ["bak-poya", "2034-04-03"], ["good-friday", "2034-04-07"], ["easter", "2034-04-09"], ["sinhala-tamil-new-year", "2034-04-13"], ["sinhala-tamil-new-year", "2034-04-14"], ["vesak", "2034-05-03"], ["vesak", "2034-05-04"], ["milad-un-nabi", "2034-05-30"], ["poson", "2034-06-01"], ["esala-poya", "2034-07-01"], ["nikini-poya", "2034-08-29"], ["binara-poya", "2034-09-27"], ["vap-poya", "2034-10-27"], ["deepavali", "2034-11-10"], ["il-poya", "2034-11-25"], ["eid-ul-fitr", "2034-12-13"], ["unduvap-poya", "2034-12-25"]],
    2035: [["thai-pongal", "2035-01-14"], ["duruthu-poya", "2035-01-23"], ["chinese-new-year", "2035-02-08"], ["eid-ul-adha", "2035-02-19"], ["navam-poya", "2035-02-22"], ["maha-shivaratri", "2035-03-08"], ["medin-poya", "2035-03-23"], ["good-friday", "2035-03-23"], ["easter", "2035-03-25"], ["sinhala-tamil-new-year", "2035-04-13"], ["sinhala-tamil-new-year", "2035-04-14"], ["bak-poya", "2035-04-22"], ["milad-un-nabi", "2035-05-20"], ["vesak", "2035-05-22"], ["vesak", "2035-05-23"], ["poson", "2035-06-20"], ["esala-poya", "2035-07-20"], ["nikini-poya", "2035-08-18"], ["binara-poya", "2035-09-17"], ["vap-poya", "2035-10-16"], ["deepavali", "2035-10-30"], ["il-poya", "2035-11-15"], ["eid-ul-fitr", "2035-12-02"], ["unduvap-poya", "2035-12-14"]],
  };
  const FESTIVAL_DEFS = {};
  [...FIXED_FESTIVALS, ...DATED_FESTIVALS[2027]].forEach((f) => {
    if (!FESTIVAL_DEFS[f.id]) FESTIVAL_DEFS[f.id] = f;
  });
  Object.entries(MOVABLE_FESTIVAL_DATES).forEach(([year, pairs]) => {
    DATED_FESTIVALS[year] = pairs
      .filter(([id]) => FESTIVAL_DEFS[id])
      .map(([id, date]) => ({ ...FESTIVAL_DEFS[id], date }));
  });
  // Admin overrides: { "eid-ul-fitr": ["2028-02-28"], ... }.
  // An override for a festival in a year replaces that festival's
  // built-in date(s) that year; other festivals/years unchanged.
  // Empty/invalid = built-in dates (fail-safe).
  let festivalDateOverrides = {};
  function cleanFestivalOverrides(input) {
    if (window.JAARA_DB && window.JAARA_DB.cleanFestivalDates) {
      return window.JAARA_DB.cleanFestivalDates(input) || {};
    }
    return {};
  }
  function setFestivalDateOverrides(input) {
    festivalDateOverrides = cleanFestivalOverrides(input);
    return festivalDateOverrides;
  }
  function nthSunday(year, month, nth) {
    const first = new Date(Date.UTC(year, month - 1, 1));
    const offset = (7 - first.getUTCDay()) % 7;
    return new Date(Date.UTC(year, month - 1, 1 + offset + (nth - 1) * 7));
  }
  const pad2 = (n) => String(n).padStart(2, "0");
  function computedFestivals(year) {
    const mk = (d, f) => ({ ...f, date: `${year}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}` });
    return [
      mk(nthSunday(year, 5, 2), { id: "mothers-day", emoji: "💐", theme: "rose", priority: 80, kind: "thanks", name: ["Mother's Day", "அன்னையர் தினம்", "මව්වරුන්ගේ දිනය"] }),
      mk(nthSunday(year, 6, 3), { id: "fathers-day", emoji: "👔", theme: "blue", priority: 80, kind: "thanks", name: ["Father's Day", "தந்தையர் தினம்", "පියවරුන්ගේ දිනය"] })
    ];
  }
  function allFestivals(year) {
    const builtIn = [
      ...FIXED_FESTIVALS.map((f) => ({ ...f, date: `${year}-${pad2(f.month)}-${pad2(f.day)}` })),
      ...(DATED_FESTIVALS[year] || []),
      ...computedFestivals(year)
    ];
    const overrides = Object.entries(festivalDateOverrides || {})
      .filter(([id, dates]) => FESTIVAL_DEFS[id] && Array.isArray(dates) &&
        dates.some((d) => String(d).startsWith(`${year}-`)));
    if (!overrides.length) return builtIn;
    const replaced = new Set(overrides.map(([id]) => id));
    return [
      ...builtIn.filter((f) => !replaced.has(f.id)),
      ...overrides.flatMap(([id, dates]) => dates
        .filter((d) => String(d).startsWith(`${year}-`))
        .map((date) => ({ ...FESTIVAL_DEFS[id], date })))
    ];
  }
  // Highest priority first; same-day festivals combine into one banner.
  function sortFestivals(list) {
    return [...list].sort((a, b) => (b.priority - a.priority) || a.id.localeCompare(b.id));
  }
  function festivalsForDate(dateKey) {
    const year = Number(String(dateKey).slice(0, 4));
    if (!year) return [];
    const seen = new Set();
    return sortFestivals(allFestivals(year).filter((f) => f.date === dateKey))
      .filter((f) => (seen.has(f.id) ? false : seen.add(f.id)));
  }
  function festivalById(id) {
    const year = Number(colomboDateKey().slice(0, 4));
    return allFestivals(year).find((f) => f.id === id) ||
      allFestivals(2027).find((f) => f.id === id) || null;
  }
  // Today's date in Sri Lanka, regardless of the visitor's timezone.
  function colomboDateKey(now = new Date()) {
    try {
      const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Colombo", year: "numeric", month: "2-digit", day: "2-digit"
      }).formatToParts(now);
      const get = (t) => parts.find((p) => p.type === t).value;
      return `${get("year")}-${get("month")}-${get("day")}`;
    } catch (e) {
      return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
    }
  }
  function previewFestivalId(search) {
    try {
      if (typeof URLSearchParams === "undefined") return null;
      const id = new URLSearchParams(search || "").get("festival");
      return id && festivalById(id) ? id : null;
    } catch (e) { return null; }
  }
  const festivalDismissalKey = (dateKey, festivals) =>
    `${dateKey}:${festivals.map((f) => f.id).sort().join("+")}`;
  function festivalWish(f) {
    const idx = lang === "ta" ? 1 : lang === "si" ? 2 : 0;
    const tpl = (FESTIVAL_WISH[f.kind] || FESTIVAL_WISH.happy)[lang] ||
      (FESTIVAL_WISH[f.kind] || FESTIVAL_WISH.happy).en;
    return tpl.replace("{name}", f.name[idx] || f.name[0]);
  }
  let festivalDismissedNow = false;
  function renderFestival() {
    const banner = $("#festival-banner");
    if (!banner) return;
    const previewId = previewFestivalId(window.location.search);
    const today = colomboDateKey();
    const festivals = previewId ? [festivalById(previewId)] : festivalsForDate(today);
    if (!festivals.length || festivalDismissedNow) { banner.hidden = true; banner.innerHTML = ""; return; }
    // Preview always shows (for Raji to check); a real festival banner
    // stays dismissed for that festival/date once closed.
    const key = festivalDismissalKey(previewId ? `preview-${previewId}` : today, festivals);
    if (!previewId && store.get("jaara-festival-dismissed") === key) {
      banner.hidden = true; banner.innerHTML = ""; return;
    }
    const top = festivals[0];
    const confetti = Array.from({ length: 24 }, (_, i) =>
      `<span class="fest-confetti" style="left:${(i * 41) % 100}%;animation-delay:${(i % 8) * 0.45}s;animation-duration:${3.2 + (i % 5) * 0.7}s"></span>`).join("");
    banner.className = `festival-banner fest-theme-${top.theme}`;
    banner.innerHTML = `
      <div class="fest-decor" aria-hidden="true">${confetti}<span class="fest-lights"></span></div>
      <div class="festival-inner">
        <span class="fest-emoji" aria-hidden="true">${festivals.map((f) => f.emoji).join(" ")}</span>
        <div class="fest-text">
          <p class="fest-wish">${festivals.map((f) => escapeHtml(festivalWish(f))).join(" • ")}</p>
          <p class="fest-from">— ${escapeHtml(tr("festivalFrom"))}</p>
        </div>
        <button class="fest-close" id="festival-close" type="button" aria-label="${escapeHtml(tr("festivalDismiss"))}">×</button>
      </div>`;
    banner.hidden = false;
    const closeBtn = $("#festival-close");
    if (closeBtn) closeBtn.addEventListener("click", () => {
      festivalDismissedNow = true;
      if (!previewId) store.set("jaara-festival-dismissed", key);
      banner.hidden = true; banner.innerHTML = "";
    });
  }
  window.JAARA_FESTIVALS = {
    colomboDateKey, festivalsForDate, festivalById, previewFestivalId,
    festivalDismissalKey, sortFestivals, nthSunday, allFestivals,
    setFestivalDateOverrides, getFestivalDateOverrides: () => ({ ...festivalDateOverrides }),
    datedYears: () => Object.keys(DATED_FESTIVALS).map(Number).sort()
  };


  // ---------- Sri Lanka address select (province -> district -> city) ----------
  // Major towns per district; small villages use "Other" and type the
  // city. Plain text data, tiny. Delivery fee/minimum are unchanged.
  const SL_ADDRESS = {
    "Western": {
      "Colombo": ["Colombo", "Dehiwala", "Mount Lavinia", "Moratuwa", "Sri Jayawardenepura Kotte", "Maharagama", "Kesbewa", "Kaduwela", "Homagama", "Avissawella"],
      "Gampaha": ["Gampaha", "Negombo", "Wattala", "Ja-Ela", "Kelaniya", "Kiribathgoda", "Minuwangoda", "Divulapitiya", "Mirigama", "Veyangoda"],
      "Kalutara": ["Kalutara", "Panadura", "Horana", "Beruwala", "Aluthgama", "Matugama", "Bandaragama", "Ingiriya", "Bentota"]
    },
    "Central": {
      "Kandy": ["Kandy", "Peradeniya", "Katugastota", "Gampola", "Nawalapitiya", "Kundasale", "Digana", "Teldeniya", "Akurana"],
      "Matale": ["Matale", "Dambulla", "Sigiriya", "Galewela", "Naula", "Rattota", "Ukuwela"],
      "Nuwara Eliya": ["Nuwara Eliya", "Hatton", "Talawakelle", "Nanu Oya", "Walapane", "Kotagala", "Ragala"]
    },
    "Southern": {
      "Galle": ["Galle", "Hikkaduwa", "Ambalangoda", "Balapitiya", "Karapitiya", "Baddegama", "Elpitiya", "Udugama", "Hiniduma"],
      "Matara": ["Matara", "Weligama", "Mirissa", "Dondra", "Akuressa", "Hakmana", "Kamburupitiya", "Dickwella"],
      "Hambantota": ["Hambantota", "Tangalle", "Tissamaharama", "Ambalantota", "Beliatta", "Weeraketiya", "Sooriyawewa", "Lunugamvehera"]
    },
    "Northern": {
      "Jaffna": ["Jaffna", "Nallur", "Chavakachcheri", "Point Pedro", "Valvettithurai", "Karainagar", "Kayts", "Chankanai", "Kopay", "Tellippalai"],
      "Kilinochchi": ["Kilinochchi", "Paranthan", "Poonakary", "Pallai", "Ramanathapuram"],
      "Mannar": ["Mannar", "Pesalai", "Nanattan", "Murunkan", "Madhu", "Erukkalampiddy"],
      "Vavuniya": ["Vavuniya", "Nedunkeni", "Cheddikulam", "Omanthai", "Puliyankulam"],
      "Mullaitivu": ["Mullaitivu", "Puthukkudiyiruppu", "Oddusuddan", "Mankulam", "Thunukkai", "Mulliyawalai"]
    },
    "Eastern": {
      "Trincomalee": ["Trincomalee Town", "Kinniya", "Muttur", "Nilaveli", "Kantale", "Kuchchaveli", "Uppaveli", "Chinabay", "Kanniya", "Sampaltivu", "Sampur", "Tampalakamam", "Toppur", "Serunuwara", "Seruwila", "Echchilampattai", "Gomarankadawala", "Kiliveddy", "Kumburupiddy", "Lankapatuna", "Mahadivulwewa", "Mallikativu", "Agbopura", "Anna Nagar", "Arunagiri Nagar", "Buckmigama", "Dehiwatte", "Deva Nagar", "Galmetiyawa", "Kaddaiparichchan", "Kavaddikudah", "Kurinchakemy", "Linganagar", "Maharugiramam", "Matikali", "Mawadichchenai", "Mihindapura", "Samudragama", "Sirajnagar", "Somapura", "Thirukadaloor", "Tiriyayi", "Vellamanal", "Wanela"],
      "Batticaloa": ["Batticaloa", "Kattankudy", "Eravur", "Kaluwanchikudy", "Valaichchenai", "Chenkalady", "Oddamavadi", "Kalkudah"],
      "Ampara": ["Ampara", "Kalmunai", "Sainthamaruthu", "Akkaraipattu", "Sammanthurai", "Pottuvil", "Thirukkovil", "Nintavur", "Addalaichenai", "Uhana"]
    },
    "North Western": {
      "Kurunegala": ["Kurunegala", "Kuliyapitiya", "Narammala", "Pannala", "Wariyapola", "Galgamuwa", "Nikaweratiya", "Mawathagama", "Polgahawela", "Alawwa"],
      "Puttalam": ["Puttalam", "Chilaw", "Wennappuwa", "Nattandiya", "Marawila", "Anamaduwa", "Kalpitiya", "Dankotuwa", "Madampe"]
    },
    "North Central": {
      "Anuradhapura": ["Anuradhapura", "Kekirawa", "Tambuttegama", "Medawachchiya", "Eppawala", "Nochchiyagama", "Galenbindunuwewa", "Mihintale", "Horowpothana"],
      "Polonnaruwa": ["Polonnaruwa", "Kaduruwela", "Hingurakgoda", "Medirigiriya", "Dimbulagala", "Welikanda", "Aralaganwila"]
    },
    "Uva": {
      "Badulla": ["Badulla", "Bandarawela", "Welimada", "Haputale", "Ella", "Passara", "Mahiyanganaya", "Diyatalawa", "Hali-Ela", "Lunugala"],
      "Monaragala": ["Monaragala", "Wellawaya", "Bibile", "Buttala", "Kataragama", "Thanamalwila", "Siyambalanduwa", "Medagama"]
    },
    "Sabaragamuwa": {
      "Ratnapura": ["Ratnapura", "Embilipitiya", "Balangoda", "Pelmadulla", "Kuruwita", "Eheliyagoda", "Kalawana", "Rakwana", "Godakawela"],
      "Kegalle": ["Kegalle", "Mawanella", "Warakapola", "Rambukkana", "Galigamuwa", "Dehiowita", "Deraniyagala", "Yatiyantota", "Aranayaka"]
    }
  };
  const districtsFor = (province) => Object.keys(SL_ADDRESS[province] || {});
  const citiesFor = (province, district) =>
    (SL_ADDRESS[province] && SL_ADDRESS[province][district]) || [];
  // One clear delivery line for the WhatsApp order / bill address.
  const fullAddress = (street, city, district, province) =>
    [street, city, district ? district + " District" : "",
     province ? province + " Province" : ""]
      .map((x) => String(x || "").trim()).filter(Boolean).join(", ");
  function fillSelect(sel, placeholder, values, selected, extra) {
    if (!sel) return;
    sel.innerHTML = `<option value="">${escapeHtml(placeholder)}</option>` +
      values.map((v) => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join("") +
      (extra ? `<option value="__other">${escapeHtml(extra)}</option>` : "");
    sel.value = (selected && (values.includes(selected) || selected === "__other")) ? selected : "";
  }
  function renderAddressSelects() {
    const prov = $("#addr-province"), dist = $("#addr-district"), city = $("#addr-city");
    if (!prov || !dist || !city) return;
    const p = prov.value, d = dist.value, c = city.value;
    fillSelect(prov, tr("selectProvince"), Object.keys(SL_ADDRESS), p);
    fillSelect(dist, tr("selectDistrict"), districtsFor(prov.value), d);
    fillSelect(city, tr("selectCity"), citiesFor(prov.value, dist.value), c, tr("otherCity"));
    const wrap = $("#addr-city-other-wrap");
    if (wrap) wrap.hidden = city.value !== "__other";
  }
  function saveAddressChoice() {
    try {
      store.set("jaara-address", JSON.stringify({
        province: $("#addr-province").value, district: $("#addr-district").value,
        city: $("#addr-city").value,
        cityOther: ($("#addr-city-other") || {}).value || ""
      }));
    } catch (e) { /* private mode */ }
  }
  function restoreAddressChoice() {
    let saved = null;
    try { saved = JSON.parse(store.get("jaara-address") || "null"); } catch (e) {}
    if (!saved) { renderAddressSelects(); return; }
    const prov = $("#addr-province"), dist = $("#addr-district"), city = $("#addr-city");
    if (!prov || !dist || !city) return;
    prov.value = saved.province || ""; dist.value = saved.district || "";
    city.value = saved.city || "";
    renderAddressSelects();
    const other = $("#addr-city-other");
    if (other && saved.cityOther) other.value = saved.cityOther;
  }
  window.JAARA_ADDRESS = { SL_ADDRESS, districtsFor, citiesFor, fullAddress, renderAddressSelects };

  // ---------- Light animation: gentle scroll reveal only ----------
  // Content is visible by default. Only when IntersectionObserver exists
  // AND the visitor has not asked for reduced motion do we add the
  // js-reveal class that enables hidden-then-reveal states, so no-JS,
  // old browsers and reduced-motion visitors always see everything.
  const prefersReducedMotion = () =>
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const shouldAnimate = (reduced, hasObserver) => !reduced && !!hasObserver;
  let revealObserver = null;
  // A card already on screen must never wait for a scroll to appear
  // (iPhone Safari could leave re-rendered in-view cards blank).
  const isInViewport = (rect, viewportHeight) =>
    !!rect && rect.bottom > 0 && rect.top < viewportHeight;
  function revealInView() {
    if (!document.querySelectorAll) return;
    const vh = window.innerHeight || 0;
    document.querySelectorAll("[data-reveal]:not(.is-visible), .reveal-card:not(.is-visible)")
      .forEach((el) => {
        if (el.getBoundingClientRect && isInViewport(el.getBoundingClientRect(), vh)) {
          el.classList.add("is-visible");
          if (revealObserver) revealObserver.unobserve(el);
        }
      });
  }
  function observeReveals() {
    if (!document.querySelectorAll) return;
    // Reveal anything already in view right away, then observe the rest.
    revealInView();
    if (revealObserver) {
      document.querySelectorAll("[data-reveal]:not(.is-visible), .reveal-card:not(.is-visible)")
        .forEach((el) => revealObserver.observe(el));
    }
    // Safety net after every render, not only at first load.
    setTimeout(revealInView, 600);
    setTimeout(revealInView, 2000);
  }
  function initAnimation() {
    const hasObserver = typeof window.IntersectionObserver === "function";
    if (!shouldAnimate(prefersReducedMotion(), hasObserver)) return;
    const root = document.documentElement;
    if (root && root.classList && root.classList.add) root.classList.add("js-reveal");
    revealObserver = new window.IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0, rootMargin: "0px 0px 8% 0px" });
    observeReveals();
  }
  window.JAARA_ANIMATION = { shouldAnimate, prefersReducedMotion, observeReveals, revealInView, isInViewport };

  // Admin design settings: theme preset colours + welcome/offer
  // text overrides. Empty text keeps the trilingual default above;
  // unknown theme falls back to plum (cleanDesign in supabase-config).
  function applyDesign() {
    const db = window.JAARA_DB;
    const design = db && db.cleanDesign ? db.cleanDesign(shopSettings.design)
      : { theme: "plum", welcome: "", offers: ["", "", ""] };
    const preset = db && db.THEME_PRESETS ? db.THEME_PRESETS[design.theme] : null;
    if (preset && document.documentElement.style) {
      const vars = { "--plum": preset.plum, "--plum-deep": preset.plumDeep, "--plum-dark": preset.plumDark,
        "--pink": preset.pink, "--pink-bright": preset.pinkBright, "--rose": preset.rose, "--rose-line": preset.roseLine };
      Object.entries(vars).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", preset.plum);
    }
    if (design.welcome) {
      const el = document.querySelector("[data-design-welcome]");
      if (el) el.textContent = design.welcome;
    }
    document.querySelectorAll("[data-design-offer]").forEach((el) => {
      const text = design.offers[Number(el.dataset.designOffer)];
      if (text) el.textContent = text;
    });
  }

  function applyLanguage() {
    document.documentElement.lang = lang;
    $("#language").value = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = tr(el.dataset.i18n);
      if (el.tagName === "OPTION") el.textContent = val; else el.innerHTML = val;
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => { el.placeholder = tr(el.dataset.i18nPlaceholder); });
    applyDesign();
    renderAddressSelects();
    renderFestival();
    const comingMsg = $("#coming-soon-message");
    if (comingMsg) comingMsg.hidden = true;
    renderCategories();
    renderProducts();
    renderCart();
    renderSummary();
    renderWishlist();
    renderRecent();
    if (detailId) renderDetail();
    const sortSel = $("#sort-select"); if (sortSel) sortSel.value = sortMode;
    const priceSel = $("#price-filter"); if (priceSel) priceSel.value = priceRange;
    const photoBtn2 = $("#photo-search-btn");
    if (photoBtn2) { photoBtn2.setAttribute("aria-label", tr("photoSearch")); photoBtn2.title = tr("photoSearch"); }
    document.querySelectorAll("[data-offer-dot]").forEach((dot, i) =>
      dot.setAttribute("aria-label", `${tr("offers")} ${i + 1}`));
    const wishBtn = $("#wishlist-open");
    if (wishBtn) wishBtn.setAttribute("aria-label", tr("wishlist"));
    observeReveals();
    renderComingSoon();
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
      b.addEventListener("click", () => selectCategory(b.dataset.category, false)));
    renderCategoryBanners();
  }

  function selectCategory(category, scrollToProducts) {
    activeCategory = category;
    const msg = $("#coming-soon-message");
    if (msg) msg.hidden = true;
    renderCategories();
    renderProducts();
    observeReveals();
    if (scrollToProducts) {
      const section = $("#products");
      if (section && section.scrollIntoView) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }

  // "Shop by category" banner tiles. A tile is live (filters the
  // grid) exactly when an active product exists in that category —
  // so adding the first Kids/Electronics/Shoes/Groceries product in
  // the admin page turns its tile live automatically. Until then it
  // is a name-only "coming soon" tile — no fake listings.
  const BANNER_ICONS = {
    womens: '<path d="M9 3.5 12 6l3-2.5 1.8 4.2-2.3 1.2 2.4 9.6H7.1l2.4-9.6L7.2 7.7 9 3.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    mens: '<path d="M8.5 4.5 3.5 8l2.3 3 2.2-1.4V20h8V9.6L18.2 11l2.3-3-5-3.5a3.6 3.6 0 0 1-7 0Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    kids: '<path d="M9 6.5 5 9l1.8 2.4L8.5 10v8h7v-8l1.7 1.4L19 9l-4-2.5a3 3 0 0 1-6 0Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m12 2.2.7 1.5 1.6.2-1.2 1.1.3 1.6L12 5.8l-1.4.8.3-1.6-1.2-1.1 1.6-.2L12 2.2Z" fill="currentColor"/>',
    electronics: '<rect x="7" y="2.5" width="10" height="19" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10.5 18.8h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    shoes: '<path d="M2.5 16.5v2h19v-2c-3.2-.4-5.6-1.7-7.8-3.9l-3.4-3.4c-1.8 2.4-4.4 3.6-7.8 4v3.3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 10.5l2 1.6M11.2 8.3l2 1.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    groceries: '<path d="M5 9.5h14l-1.4 10a1.8 1.8 0 0 1-1.8 1.5H8.2A1.8 1.8 0 0 1 6.4 19.5L5 9.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.5 9.5 12 3l3.5 6.5M9.5 13.5v4M12 13.5v4M14.5 13.5v4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  const CATEGORY_BANNERS = [
    { id: "womens", labelKey: "catWomens", category: "Women's Wear", theme: "banner-womens" },
    { id: "mens", labelKey: "catMens", category: "Men's Wear", theme: "banner-mens" },
    { id: "kids", labelKey: "catKids", category: "Kids Wear", theme: "banner-kids" },
    { id: "electronics", labelKey: "catElectronics", category: "Electronics", theme: "banner-electronics" },
    { id: "shoes", labelKey: "catShoes", category: "Shoes", theme: "banner-shoes" },
    { id: "groceries", labelKey: "catGroceries", category: "Groceries", theme: "banner-groceries" }
  ];
  const productCountText = (n) =>
    n === 1 ? tr("productOne") : tr("productMany").replace("{count}", n);

  function renderCategoryBanners() {
    const box = $("#category-banners");
    if (!box) return;
    box.innerHTML = CATEGORY_BANNERS.map((b, i) => {
      const label = tr(b.labelKey);
      const icon = `<span class="banner-icon"><svg viewBox="0 0 24 24" aria-hidden="true">${BANNER_ICONS[b.id]}</svg></span>`;
      const bannerCount = products.filter((p) => categoryKey(p) === b.category).length;
      if (!bannerCount) {
        return `<button type="button" class="category-banner reveal-card ${b.theme} is-coming-soon" style="--reveal-delay:${i * 70}ms" data-banner-coming="${b.id}" aria-label="${escapeHtml(label)} — ${escapeHtml(tr("comingSoon"))}">
          <span class="coming-soon-badge">${escapeHtml(tr("comingSoon"))}</span>
          ${icon}
          <span class="banner-name">${escapeHtml(label)}</span>
          <span class="banner-meta">${escapeHtml(tr("comingSoon"))}</span>
        </button>`;
      }
      const count = bannerCount;
      const active = activeCategory === b.category;
      return `<button type="button" class="category-banner reveal-card ${b.theme}${active ? " active" : ""}" style="--reveal-delay:${i * 70}ms" data-banner-category="${escapeHtml(b.category)}" aria-pressed="${active}">
        ${icon}
        <span class="banner-name">${escapeHtml(label)}</span>
        <span class="banner-meta">${escapeHtml(productCountText(count))} <span aria-hidden="true">→</span></span>
      </button>`;
    }).join("");
    box.querySelectorAll("[data-banner-category]").forEach((tile) =>
      tile.addEventListener("click", () => selectCategory(tile.dataset.bannerCategory, true)));
    box.querySelectorAll("[data-banner-coming]").forEach((tile) =>
      tile.addEventListener("click", () => {
        const banner = CATEGORY_BANNERS.find((b) => b.id === tile.dataset.bannerComing);
        if (!banner) return;
        const label = tr(banner.labelKey);
        const msg = $("#coming-soon-message");
        if (msg) {
          msg.textContent = tr("comingSoonMsg").replace("{category}", label);
          msg.hidden = false;
        }
        toast(`${label} — ${tr("comingSoon")}`);
      }));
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

  // Search: forgiving matching so customers find products however they
  // type — case-insensitive, partial words, multi-word (every word must
  // match somewhere), apostrophes/hyphens/commas ignored, and synonyms
  // in English/Tanglish/Tamil/Sinhala via each product's keywords.
  function normalizeSearch(text) {
    return String(text || "")
      .normalize("NFC")
      .toLowerCase()
      .replace(/[’']/g, "")
      .replace(/[,]/g, "")
      .replace(/[-_/]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  function searchable(p) {
    const parts = [];
    [p.name, p.description].forEach((v) => {
      if (typeof v === "string") parts.push(v);
      else if (v) parts.push(v.en || "", v.ta || "", v.si || "");
    });
    // Category in English only: the Tamil/Sinhala category names contain
    // generic clothing words (ஆடை / ඇඳුම්) that would match every product.
    // Tamil/Sinhala category words live in keywords instead.
    if (p.category) parts.push(typeof p.category === "string" ? p.category : (p.category.en || ""));
    if (p.keywords) parts.push(p.keywords);
    productColours(p).forEach((c) => {
      parts.push(c.id || "");
      if (c.name) parts.push(c.name.en || "", c.name.ta || "", c.name.si || "");
    });
    parts.push(...productSizes(p));
    // Price searchable as 549, "lkr 549" or 2,500 (comma removed above).
    parts.push(String(p.price), `lkr ${p.price}`, `rs ${p.price}`, ...Object.values((p && p.sizePrices) || {}).map(String), ...productColours(p).map((c) => c.price).filter((v) => v !== null && v !== undefined).map(String));
    return normalizeSearch(parts.join(" ")).split(" ").filter(Boolean);
  }
  function matchesSearch(p, query) {
    const words = normalizeSearch(query).split(" ").filter(Boolean);
    if (!words.length) return true;
    const haystack = searchable(p);
    // A typed word matches if a product word starts with it (partial
    // typing, e.g. "dres", "pol"). Prefix-only keeps "men" from matching
    // the dress via "women" and "sattai" (shirt) from matching the pant
    // via "kaalsattai". Joined words ("tshirt", "halfzip", "trackpant")
    // are listed in each product's keywords.
    return words.every((w) => haystack.some((h) => h.startsWith(w)));
  }

  // Photo search (visual similarity, client-side only): the customer's
  // photo is read on their phone with canvas and never uploaded.
  // Dominant colours = quantized histogram (4 levels/channel, near-white
  // background pixels down-weighted). Product images are sampled the
  // same way; if CORS blocks reading a product image (canvas taint),
  // fall back to matching the photo colours against the product's
  // colour names / known swatches. No API, no storage, no SQL.
  const PHOTO_COLOUR_RGB = {
    pink:[233,120,165], red:[192,57,43], maroon:[128,0,32], blue:[45,90,180],
    navy:[25,40,90], "navy-blue":[25,40,90], grey:[138,143,148], gray:[138,143,148],
    "dark-grey":[70,72,78], "black-grey":[60,60,64], black:[28,28,30],
    white:[245,245,245], beige:[217,195,163], green:[46,125,79],
    brown:[122,74,43], gold:[201,162,75], yellow:[240,200,60],
    orange:[235,130,40], purple:[110,50,140], plum:[94,18,61]
  };
  function colourDistance(a, b) {
    // Weighted RGB distance (redmean approximation), 0 = identical.
    const rm = (a[0] + b[0]) / 2, dr = a[0]-b[0], dg = a[1]-b[1], db = a[2]-b[2];
    return Math.sqrt((2 + rm/256)*dr*dr + 4*dg*dg + (2 + (255-rm)/256)*db*db);
  }
  function histogramFromPixels(data, width, height) {
    // data: RGBA array. Returns [{rgb:[r,g,b], weight}] top colours.
    const bins = new Map(); let total = 0;
    const step = Math.max(1, Math.floor(Math.sqrt((width*height) / 4000)));
    for (let y = 0; y < height; y += step) for (let x = 0; x < width; x += step) {
      const i = (y*width + x) * 4, r = data[i], g = data[i+1], b = data[i+2], a = data[i+3];
      if (a !== undefined && a < 200) continue;
      // Down-weight near-white/very pale pixels: product photos and
      // customer photos both have light backgrounds that would match
      // everything.
      const pale = r > 235 && g > 235 && b > 235;
      const w = pale ? 0.15 : 1;
      const key = (r >> 6) + "," + (g >> 6) + "," + (b >> 6);
      const bin = bins.get(key) || { r:0, g:0, b:0, w:0 };
      bin.r += r*w; bin.g += g*w; bin.b += b*w; bin.w += w; total += w;
      bins.set(key, bin);
    }
    if (!total) return [];
    return [...bins.values()].sort((x,y) => y.w - x.w).slice(0, 5)
      .map((bin) => ({ rgb:[bin.r/bin.w, bin.g/bin.w, bin.b/bin.w], weight: bin.w/total }));
  }
  function histogramScore(photoHist, productHist) {
    // Lower = more similar. Each photo colour finds its closest
    // product colour, weighted by how dominant it is.
    if (!photoHist.length || !productHist.length) return Infinity;
    let score = 0;
    photoHist.forEach((pc) => {
      let best = Infinity;
      productHist.forEach((qc) => { best = Math.min(best, colourDistance(pc.rgb, qc.rgb)); });
      score += pc.weight * best;
    });
    return score;
  }
  function colourNameHistogram(p) {
    const out = [];
    productColours(p).forEach((c) => {
      const rgb = PHOTO_COLOUR_RGB[String(c.id || "").toLowerCase()] ||
        PHOTO_COLOUR_RGB[normalizeSearch(c.name && (c.name.en || c.name)).replace(/ /g, "-")];
      if (rgb) out.push({ rgb, weight: 1 });
    });
    if (!out.length) {
      const words = normalizeSearch(typeof p.name === "string" ? p.name : (p.name && p.name.en) || "").split(" ");
      words.forEach((w) => { if (PHOTO_COLOUR_RGB[w]) out.push({ rgb: PHOTO_COLOUR_RGB[w], weight: 1 }); });
    }
    const sum = out.reduce((s,c) => s + c.weight, 0) || 1;
    return out.map((c) => ({ rgb: c.rgb, weight: c.weight/sum }));
  }
  function rankByPhoto(photoHist, entries) {
    // entries: [{id, hist}] -> ids best-first; hopeless matches dropped.
    return entries.map((e) => ({ id: e.id, score: histogramScore(photoHist, e.hist) }))
      .filter((e) => isFinite(e.score) && e.score < 150)
      .sort((a,b) => a.score - b.score).map((e) => e.id);
  }
  if (typeof window !== "undefined") window.JAARA_PHOTO_SEARCH =
    { colourDistance, histogramFromPixels, histogramScore, colourNameHistogram, rankByPhoto };
  function imageHistogram(src) {
    return new Promise((resolve) => {
      if (!src || typeof Image === "undefined") return resolve(null);
      const img = new Image();
      img.crossOrigin = "anonymous"; // Supabase storage sends CORS headers
      img.onload = () => {
        try {
          const scale = Math.min(1, 96 / Math.max(img.naturalWidth || 96, img.naturalHeight || 96));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round((img.naturalWidth || 96) * scale));
          canvas.height = Math.max(1, Math.round((img.naturalHeight || 96) * scale));
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const px = ctx.getImageData(0, 0, canvas.width, canvas.height);
          resolve(histogramFromPixels(px.data, canvas.width, canvas.height));
        } catch (e) { resolve(null); } // CORS-tainted canvas: name fallback
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }
  async function runPhotoSearch(file) {
    const bar = $("#photo-search-bar");
    if (bar) { bar.hidden = false; bar.querySelector("[data-photo-status]").textContent = tr("photoSearching"); }
    try {
      const url = URL.createObjectURL(file);
      const photoHist = await imageHistogram(url);
      URL.revokeObjectURL(url);
      if (!photoHist || !photoHist.length) throw new Error("unreadable");
      const entries = await Promise.all(products.map(async (p) => {
        const hist = await imageHistogram(p.image);
        return { id: p.id, hist: (hist && hist.length) ? hist : colourNameHistogram(p) };
      }));
      photoSearch = { ids: rankByPhoto(photoHist, entries) };
    } catch (e) {
      photoSearch = null;
      toast(tr("photoFailed"));
      if (bar) bar.hidden = true;
      renderProducts();
      return;
    }
    activeCategory = "all";
    renderCategories(); renderProducts(); observeReveals();
    scrollToProductsIfNeeded();
  }
  function clearPhotoSearch() {
    photoSearch = null;
    const bar = $("#photo-search-bar"); if (bar) bar.hidden = true;
    renderProducts(); observeReveals();
  }
  const HEART_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15.4 3.5 9.6A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.5 2.9c0 5.8-8.5 10.9-8.5 10.9Z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  function heartButton(p, extraClass) {
    const saved = inWishlist(p.id);
    return `<button type="button" class="heart-button${extraClass ? " " + extraClass : ""}${saved ? " saved" : ""}" data-wishlist="${escapeHtml(p.id)}" aria-pressed="${saved}" aria-label="${escapeHtml(saved ? tr("removeFromWishlist") : tr("addToWishlist"))}: ${escapeHtml(localized(p.name))}">${HEART_SVG}</button>`;
  }
  function priceMatches(p) {
    if (priceRange === "under-1000") return minPriceOf(p) < 1000;
    if (priceRange === "1000-3000") return minPriceOf(p) >= 1000 && minPriceOf(p) <= 3000;
    if (priceRange === "over-3000") return minPriceOf(p) > 3000;
    return true;
  }
  function sortedProducts(list) {
    const out = [...list];
    if (sortMode === "price-low") out.sort((x, y) => minPriceOf(x) - minPriceOf(y) || localized(x.name).localeCompare(localized(y.name)));
    else if (sortMode === "price-high") out.sort((x, y) => minPriceOf(y) - minPriceOf(x) || localized(x.name).localeCompare(localized(y.name)));
    else if (sortMode === "name") out.sort((x, y) => localized(x.name).localeCompare(localized(y.name)));
    return out; // featured = catalogue order
  }
  function relatedProducts(p) {
    const others = products.filter((x) => x.id !== p.id);
    return [...others.filter((x) => categoryKey(x) === categoryKey(p)),
            ...others.filter((x) => categoryKey(x) !== categoryKey(p))];
  }
  // Keep every heart in the DOM in sync with wishlist state (cards,
  // detail, related, recent), even if a re-render is skipped/partial.
  function syncWishlistHearts() {
    if (!document.querySelectorAll) return;
    document.querySelectorAll("[data-wishlist]").forEach((b) => {
      const id = b.dataset && b.dataset.wishlist;
      const p = productById(id);
      if (!p) return;
      const saved = inWishlist(id);
      if (b.classList && b.classList.toggle) b.classList.toggle("saved", saved);
      if (b.setAttribute) {
        b.setAttribute("aria-pressed", saved);
        b.setAttribute("aria-label",
          `${saved ? tr("removeFromWishlist") : tr("addToWishlist")}: ${localized(p.name)}`);
      }
    });
  }
  function toggleWishlist(id) {
    if (!productById(id)) return;
    if (inWishlist(id)) { wishlist = wishlist.filter((x) => x !== id); toast(tr("wishlistRemoved")); }
    else { wishlist = [...wishlist, id]; toast(tr("wishlistSaved")); }
    saveWishlist();
    renderProducts(); renderWishlist(); renderRecent();
    if (detailId) renderDetail();
    syncWishlistHearts();
    observeReveals();
  }
  function renderWishlist() {
    const count = $("#wishlist-count");
    if (count) count.textContent = wishlist.length;
    const box = $("#wishlist-items");
    if (!box) return;
    const items = wishlist.map(productById).filter(Boolean);
    box.innerHTML = items.length ? items.map((p) => `
      <div class="cart-row wishlist-row">
        <button type="button" class="wishlist-thumb-button" data-wishlist-detail="${escapeHtml(p.id)}" aria-label="${escapeHtml(tr("viewDetails"))}: ${escapeHtml(localized(p.name))}">${p.image ? `<img class="cart-thumb" src="${escapeHtml(p.image)}" alt="" loading="lazy" decoding="async" style="object-position:${escapeHtml(p.imagePosition || "50% 20%")}">` : `<span class="cart-thumb product-symbol">${escapeHtml(p.symbol || "J")}</span>`}</button>
        <div><strong>${escapeHtml(localized(p.name))}</strong>
          <small>${escapeHtml(localized(p.category))}</small>
          <small class="cart-line-total">${priceHtml(p, "wishlist-price")}</small>
          <div class="wishlist-actions">
            <button type="button" class="wishlist-add" data-wishlist-add="${escapeHtml(p.id)}"${outOfStock(p) ? " disabled" : ""}>${escapeHtml(outOfStock(p) ? tr("outOfStock") : tr("add"))}</button>
            <button type="button" class="wishlist-remove" data-wishlist-remove="${escapeHtml(p.id)}">${escapeHtml(tr("remove"))}</button>
          </div></div>
        <span></span>
      </div>`).join("")
      : `<div class="empty-state wishlist-empty">${escapeHtml(tr("wishlistEmpty"))}</div>`;
    box.querySelectorAll("[data-wishlist-add]").forEach((b) =>
      b.addEventListener("click", () => addToCart(b.dataset.wishlistAdd)));
    box.querySelectorAll("[data-wishlist-remove]").forEach((b) =>
      b.addEventListener("click", () => toggleWishlist(b.dataset.wishlistRemove)));
    box.querySelectorAll("[data-wishlist-detail]").forEach((b) =>
      b.addEventListener("click", () => { closeWishlist(); openDetail(b.dataset.wishlistDetail, b); }));
  }
  function addRecent(id) {
    recentlyViewed = [id, ...recentlyViewed.filter((x) => x !== id)].slice(0, 8);
    saveRecent();
  }
  function renderRecent() {
    const section = $("#recently-viewed");
    const grid = $("#recent-grid");
    if (!section || !grid) return;
    const items = recentlyViewed.map(productById).filter(Boolean);
    section.hidden = !items.length;
    grid.innerHTML = items.map((p) => `
      <article class="recent-card" data-recent-card="${escapeHtml(p.id)}">
        <button type="button" class="recent-open" data-recent="${escapeHtml(p.id)}" aria-label="${escapeHtml(tr("viewDetails"))}: ${escapeHtml(localized(p.name))}">
          ${p.image ? `<img src="${escapeHtml(p.image)}" alt="" loading="lazy" decoding="async" style="object-position:${escapeHtml(p.imagePosition || "50% 20%")}">` : `<span class="product-symbol">${escapeHtml(p.symbol || "J")}</span>`}
          <span class="recent-name">${escapeHtml(localized(p.name))}</span>
          <span class="recent-price">${priceHtml(p, "recent-price-value")}</span>
        </button>
        ${heartButton(p, "heart-small")}
      </article>`).join("");
    grid.querySelectorAll("[data-recent]").forEach((b) =>
      b.addEventListener("click", () => openDetail(b.dataset.recent, b)));
    grid.querySelectorAll("[data-wishlist]").forEach((b) =>
      b.addEventListener("click", () => toggleWishlist(b.dataset.wishlist)));
  }
  function setScrollLock(on) {
    if (document.body && document.body.classList) document.body.classList.toggle("no-scroll", !!on);
  }
  function openDetail(id, opener) {
    const p = productById(id);
    if (!p) return;
    detailId = id; detailQty = 1; detailPhoto = 0;
    reviewDraft = { name: "", text: "", rating: 0, msg: "", msgOk: false };
    if (opener) lastOpener = opener;
    addRecent(id);
    renderDetail(); renderRecent();
    $("#product-detail").hidden = false;
    setScrollLock(true);
    const closeBtn = $("#detail-content").querySelector("[data-detail-close]");
    if (closeBtn && closeBtn.focus) closeBtn.focus();
    const panel = $("#product-detail");
    if (panel) panel.scrollTop = 0;
  }
  function closeDetail() {
    detailId = null;
    $("#product-detail").hidden = true;
    setScrollLock(false);
    if (lastOpener && lastOpener.focus) lastOpener.focus();
  }
  // Detail gallery: colour/main photo first, then up to 3 extra
  // gallery photos (4 total). Falls back gracefully when the
  // product has no gallery (static list / pre-migration rows).
  function detailPhotos(p, selectedColour) {
    const db = window.JAARA_DB;
    if (db && db.galleryPhotos) return db.galleryPhotos(p, selectedColour && selectedColour.image);
    const first = (selectedColour && selectedColour.image) || p.image;
    return [...new Set([first, p.image, ...(Array.isArray(p.gallery) ? p.gallery : [])].filter(Boolean))].slice(0, 4);
  }

  // ---------- customer reviews + stars ----------
  const reviewSummaryFor = (id) =>
    window.JAARA_DB && window.JAARA_DB.reviewSummary
      ? window.JAARA_DB.reviewSummary(approvedReviews, id)
      : { count: 0, average: 0 };
  const starText = (rating) =>
    window.JAARA_DB && window.JAARA_DB.starText ? window.JAARA_DB.starText(rating) : "";
  const reviewCountText = (n) =>
    n === 1 ? tr("reviewOne") : tr("reviewMany").replace("{count}", n);
  // Card/detail star line — only when at least 1 approved review.
  function starsHtml(p, cls) {
    const sum = reviewSummaryFor(p.id);
    if (!sum.count) return "";
    return `<div class="${cls}" aria-label="${escapeHtml(tr("starsLabel").replace("{average}", sum.average))}"><span class="stars" aria-hidden="true">${starText(sum.average)}</span> <strong>${sum.average.toFixed(1)}</strong> <span>(${reviewCountText(sum.count)})</span></div>`;
  }
  function reviewDate(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return "";
    try { return d.toLocaleDateString(lang === "ta" ? "ta-LK" : lang === "si" ? "si-LK" : "en-LK"); }
    catch (e) { return d.toISOString().slice(0, 10); }
  }
  const REVIEW_SENT_KEY = "jaara-review-submitted";
  function reviewSentRecently(productId) {
    try {
      const sent = JSON.parse(store.get(REVIEW_SENT_KEY) || "{}");
      return !!(sent[productId] && Date.now() - sent[productId] < 24 * 60 * 60 * 1000);
    } catch (e) { return false; }
  }
  function markReviewSent(productId) {
    try {
      const sent = JSON.parse(store.get(REVIEW_SENT_KEY) || "{}");
      sent[productId] = Date.now();
      store.set(REVIEW_SENT_KEY, JSON.stringify(sent));
    } catch (e) { /* private mode: server limits still apply */ }
  }
  function reviewsSectionHtml(p) {
    const list = approvedReviews.filter((r) => r.productId === p.id);
    const already = reviewSentRecently(p.id);
    return `<section class="reviews-section" aria-label="${escapeHtml(tr("reviewsTitle"))}">
      <h3>${escapeHtml(tr("reviewsTitle"))}</h3>
      ${starsHtml(p, "detail-stars")}
      ${list.length ? `<div class="review-list">${list.map((r) => `
        <article class="review-item">
          <div class="review-head"><strong>${escapeHtml(r.name)}</strong>
            <span class="stars" aria-label="${escapeHtml(tr("starsLabel").replace("{average}", r.rating))}">${starText(r.rating)}</span>
            <time>${escapeHtml(reviewDate(r.createdAt))}</time></div>
          <p>${escapeHtml(r.text)}</p>
        </article>`).join("")}</div>`
      : `<p class="review-empty">${escapeHtml(tr("noReviewsYet"))}</p>`}
      ${already && !reviewDraft.msg ? `<p class="review-msg ok">${escapeHtml(tr("reviewAlready"))}</p>` : `
      <div class="review-form">
        <h4>${escapeHtml(tr("writeReview"))}</h4>
        <label for="review-name">${escapeHtml(tr("yourName"))}</label>
        <input type="text" id="review-name" maxlength="60" autocomplete="name" value="${escapeHtml(reviewDraft.name)}">
        <span class="variant-label" id="review-rating-label">${escapeHtml(tr("yourRating"))}</span>
        <div class="star-picker" role="radiogroup" aria-labelledby="review-rating-label">${[1,2,3,4,5].map((n) =>
          `<button type="button" class="star-btn ${n <= reviewDraft.rating ? "active" : ""}" data-review-star="${n}" role="radio" aria-checked="${n === reviewDraft.rating}" aria-label="${escapeHtml(tr("starsLabel").replace("{average}", n))}">${n <= reviewDraft.rating ? "★" : "☆"}</button>`).join("")}</div>
        <label for="review-text">${escapeHtml(tr("yourReview"))}</label>
        <textarea id="review-text" maxlength="500" rows="3">${escapeHtml(reviewDraft.text)}</textarea>
        <button type="button" class="add-button review-submit" data-review-submit="1">${escapeHtml(tr("submitReview"))}</button>
        ${reviewDraft.msg ? `<p class="review-msg ${reviewDraft.msgOk ? "ok" : "bad"}" role="status">${escapeHtml(reviewDraft.msg)}</p>` : ""}
      </div>`}
    </section>`;
  }
  async function submitDetailReview(p, box) {
    const nameEl = box.querySelector("#review-name");
    const textEl = box.querySelector("#review-text");
    reviewDraft.name = nameEl ? nameEl.value : reviewDraft.name;
    reviewDraft.text = textEl ? textEl.value : reviewDraft.text;
    if (reviewSentRecently(p.id)) {
      reviewDraft.msg = tr("reviewAlready"); reviewDraft.msgOk = true; renderDetail(); return;
    }
    const db = window.JAARA_DB;
    const payload = db && db.cleanReviewInput
      ? db.cleanReviewInput({ productId: p.id, name: reviewDraft.name, rating: reviewDraft.rating, text: reviewDraft.text })
      : null;
    if (!payload) {
      reviewDraft.msg = tr("reviewMissing"); reviewDraft.msgOk = false; renderDetail(); return;
    }
    try {
      await db.submitReview(payload);
      markReviewSent(p.id);
      reviewDraft = { name: "", text: "", rating: 0, msg: tr("reviewThanks"), msgOk: true };
    } catch (e) {
      reviewDraft.msg = tr("reviewFailed"); reviewDraft.msgOk = false;
    }
    renderDetail();
  }
  // Fail-safe: missing table / offline / paused = no reviews shown.
  async function loadReviews() {
    const db = window.JAARA_DB;
    if (!db || !db.fetchApprovedReviews || !db.isConfigured()) return false;
    try {
      approvedReviews = await db.fetchApprovedReviews();
      renderProducts();
      if (detailId) renderDetail();
      return true;
    } catch (e) { return false; }
  }
  // Highlights: one point per line (admin textarea). Empty = hidden.
  function highlightPoints(p) {
    const db = window.JAARA_DB;
    if (db && db.highlightPoints) return db.highlightPoints(p && p.highlights);
    return String((p && p.highlights) || "").split(/\r?\n/)
      .map((s) => s.replace(/^\s*[-•*]\s*/, "").trim()).filter(Boolean).slice(0, 10);
  }
  function highlightsHtml(p) {
    const points = highlightPoints(p);
    if (!points.length) return "";
    return `<div class="detail-highlights"><h3>${escapeHtml(tr("highlightsTitle"))}</h3><ul>${
      points.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}</ul></div>`;
  }
  function renderDetail() {
    const box = $("#detail-content");
    const p = productById(detailId);
    if (!box || !p) return;
    const sel = selectionFor(p);
    const colours = productColours(p);
    const sizes = productSizes(p);
    const selectedColour = colourOf(p, sel.colour);
    const photos = detailPhotos(p, selectedColour);
    if (detailPhoto >= photos.length) detailPhoto = 0;
    const image = photos[detailPhoto] || p.image;
    detailQty = Math.min(Math.max(1, detailQty), Math.max(1, maxQtyFor(p)));
    const related = relatedProducts(p);
    box.innerHTML = `
      <div class="detail-top">
        <button type="button" class="detail-back" data-detail-close="1" aria-label="${escapeHtml(tr("close"))}">← ${escapeHtml(tr("back"))}</button>
        ${heartButton(p, "heart-detail")}
      </div>
      <div class="detail-layout">
        <div class="detail-media">
          ${p.badge ? `<span class="new-badge">${escapeHtml(p.badge)}</span>` : p.isNew ? `<span class="new-badge">${escapeHtml(tr("newBadge"))}</span>` : ""}${stockBadgeHtml(p)}
          ${photos.length ? `<div class="detail-gallery" data-detail-gallery="1">${photos.map((src, i) =>
            `<button type="button" class="detail-photo-button detail-slide" data-detail-zoom="${i}" aria-label="${escapeHtml(tr("tapToZoom"))}: ${escapeHtml(localized(p.name))} — ${escapeHtml(tr("photoOf").replace("{n}", i + 1).replace("{total}", photos.length))}">
              <img src="${escapeHtml(src)}" alt="${escapeHtml(localized(p.name))}" loading="${i ? "lazy" : "eager"}" decoding="async" style="object-position:${escapeHtml(p.imagePosition || "50% 20%")}">
            </button>`).join("")}</div>`
          : `<span class="product-symbol">${escapeHtml(p.symbol || "J")}</span>`}
          ${photos.length > 1 ? `<div class="detail-thumbs">${photos.map((src, i) =>
            `<button type="button" class="detail-thumb ${i === detailPhoto ? "active" : ""}" data-detail-photo="${i}" aria-label="${escapeHtml(tr("photoOf").replace("{n}", i + 1).replace("{total}", photos.length))}" aria-pressed="${i === detailPhoto}"><img src="${escapeHtml(src)}" alt="" loading="lazy" decoding="async"></button>`).join("")}</div>` : ""}
          <p class="detail-zoom-hint">${escapeHtml(tr("tapToZoom"))}${photos.length > 1 ? ` • ${detailPhoto + 1}/${photos.length}` : ""}</p>
        </div>
        <div class="detail-info">
          <div class="product-category">${escapeHtml(localized(p.category))}</div>
          <h2 id="detail-title" class="detail-name">${escapeHtml(localized(p.name))}</h2>
          <div class="detail-price">${priceHtml(p, "detail-price-value", sel.size, sel.colour)}</div>
          ${outOfStock(p) ? `<p class="low-stock out">${escapeHtml(tr("outOfStock"))}</p>` : lowStockHtml(p)}
          ${starsHtml(p, "detail-stars")}
          <p class="tax-note">${escapeHtml(tr("taxNote"))}</p>
          <p class="detail-desc">${escapeHtml(localized(p.description))}</p>
          ${highlightsHtml(p)}
          ${colours.length ? `<div class="variant-row"><span class="variant-label">${escapeHtml(tr("colour"))}</span>
            <div class="variant-options">${colours.map((c) =>
              `<button type="button" class="variant-chip ${sel.colour === c.id ? "active" : ""}" data-detail-colour="${escapeHtml(c.id)}" aria-pressed="${sel.colour === c.id}">${swatchDot(c.id)}${escapeHtml(localized(c.name))}</button>`).join("")}</div></div>` : ""}
          ${sizes.length ? `<div class="variant-row"><span class="variant-label">${escapeHtml(tr("size"))}</span>
            <div class="variant-options">${sizes.map((s) =>
              `<button type="button" class="variant-chip variant-size ${sel.size === s ? "active" : ""}" data-detail-size="${escapeHtml(s)}" aria-pressed="${sel.size === s}">${escapeHtml(s)}</button>`).join("")}</div></div>` : ""}
          <div class="variant-row"><span class="variant-label">${escapeHtml(tr("qty"))}</span>
            <div class="qty-controls detail-qty">
              <button type="button" data-detail-qty="-1" aria-label="${escapeHtml(tr("decreaseQty"))}">−</button>
              <span aria-label="${escapeHtml(tr("qty"))}">${detailQty}</span>
              <button type="button" data-detail-qty="1" aria-label="${escapeHtml(tr("increaseQty"))}"${detailQty >= maxQtyFor(p) ? " disabled" : ""}>+</button>
            </div></div>
          <button type="button" class="add-button detail-add" data-detail-add="${escapeHtml(p.id)}"${outOfStock(p) ? " disabled" : ""}>${outOfStock(p) ? escapeHtml(tr("outOfStock")) : `${escapeHtml(tr("add"))} • ${money(variantPriceOf(p, sel.size, sel.colour) * detailQty)}`}</button>
          <div class="detail-facts">
            <p>${escapeHtml(tr("detailDelivery"))}</p>
            <p>${escapeHtml(tr("deliveryEstimate"))}</p>
            <p>${escapeHtml(tr("returnsText"))}</p>
            <p>${escapeHtml(tr("taxNote"))}</p>
          </div>
        </div>
      </div>
      ${reviewsSectionHtml(p)}
      ${related.length ? `<div class="related-section">
        <h3>${escapeHtml(tr("relatedTitle"))}</h3>
        <div class="recent-row related-row">${related.map((r) => `
          <article class="recent-card" data-related-card="${escapeHtml(r.id)}">
            <button type="button" class="recent-open" data-related="${escapeHtml(r.id)}" aria-label="${escapeHtml(tr("viewDetails"))}: ${escapeHtml(localized(r.name))}">
              ${r.image ? `<img src="${escapeHtml(r.image)}" alt="" loading="lazy" decoding="async" style="object-position:${escapeHtml(r.imagePosition || "50% 20%")}">` : `<span class="product-symbol">${escapeHtml(r.symbol || "J")}</span>`}
              <span class="recent-name">${escapeHtml(localized(r.name))}</span>
              <span class="recent-price">${priceHtml(r, "recent-price-value")}</span>
            </button>
            ${heartButton(r, "heart-small")}
          </article>`).join("")}</div>
      </div>` : ""}`;
    box.querySelectorAll("[data-detail-close]").forEach((b) =>
      b.addEventListener("click", closeDetail));
    box.querySelectorAll("[data-detail-colour]").forEach((b) =>
      b.addEventListener("click", () => { selectionFor(p).colour = b.dataset.detailColour; detailPhoto = 0; renderDetail(); renderProducts(); }));
    box.querySelectorAll("[data-detail-size]").forEach((b) =>
      b.addEventListener("click", () => { selectionFor(p).size = b.dataset.detailSize; renderDetail(); renderProducts(); }));
    box.querySelectorAll("[data-detail-qty]").forEach((b) =>
      b.addEventListener("click", () => {
        detailQty = Math.min(maxQtyFor(p), Math.max(1, detailQty + Number(b.dataset.detailQty)));
        renderDetail();
      }));
    box.querySelectorAll("[data-detail-add]").forEach((b) =>
      b.addEventListener("click", () => { addToCart(p.id, detailQty); closeDetail(); openCart(); }));
    box.querySelectorAll("[data-detail-zoom]").forEach((b) =>
      b.addEventListener("click", () => {
        detailPhoto = Number(b.dataset.detailZoom) || 0;
        const img = $("#lightbox-image");
        if (img) { img.src = photos[detailPhoto] || image || ""; img.alt = localized(p.name); }
        $("#photo-lightbox").hidden = false;
        const cb = $("#lightbox-close"); if (cb && cb.focus) cb.focus();
      }));
    const galleryEl = box.querySelector("[data-detail-gallery]");
    const syncThumbs = () => {
      box.querySelectorAll("[data-detail-photo]").forEach((t, i) => {
        t.classList.toggle("active", i === detailPhoto);
        t.setAttribute("aria-pressed", i === detailPhoto ? "true" : "false");
      });
      const hint = box.querySelector(".detail-zoom-hint");
      if (hint && photos.length > 1) hint.textContent = tr("tapToZoom") + " • " + (detailPhoto + 1) + "/" + photos.length;
    };
    box.querySelectorAll("[data-detail-photo]").forEach((b) =>
      b.addEventListener("click", () => {
        detailPhoto = Number(b.dataset.detailPhoto) || 0;
        if (galleryEl) galleryEl.scrollTo({ left: detailPhoto * galleryEl.clientWidth, behavior: "smooth" });
        syncThumbs();
      }));
    if (galleryEl && photos.length > 1) {
      galleryEl.scrollLeft = detailPhoto * galleryEl.clientWidth;
      let ticking = false;
      galleryEl.addEventListener("scroll", () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          ticking = false;
          const idx = Math.round(galleryEl.scrollLeft / Math.max(1, galleryEl.clientWidth));
          if (idx !== detailPhoto && idx >= 0 && idx < photos.length) { detailPhoto = idx; syncThumbs(); }
        });
      }, { passive: true });
    }
    box.querySelectorAll("[data-review-star]").forEach((b) =>
      b.addEventListener("click", () => {
        const nameEl = box.querySelector("#review-name");
        const textEl = box.querySelector("#review-text");
        if (nameEl) reviewDraft.name = nameEl.value;
        if (textEl) reviewDraft.text = textEl.value;
        reviewDraft.rating = Number(b.dataset.reviewStar) || 0;
        renderDetail();
      }));
    box.querySelectorAll("[data-review-submit]").forEach((b) =>
      b.addEventListener("click", () => submitDetailReview(p, box)));
    box.querySelectorAll("[data-related]").forEach((b) =>
      b.addEventListener("click", () => openDetail(b.dataset.related, b)));
    box.querySelectorAll("[data-wishlist]").forEach((b) =>
      b.addEventListener("click", () => toggleWishlist(b.dataset.wishlist)));
  }
  function renderProducts() {
    const q = $("#search").value;
    // A non-empty search always searches ALL categories: an active
    // category filter (e.g. Women's Wear) must never hide a searched
    // product like "Track pant". Typing also resets the filter/pills.
    const effectiveCategory = q.trim() ? "all" : activeCategory;
    let filtered;
    if (photoSearch) {
      const rank = new Map(photoSearch.ids.map((id, i) => [id, i]));
      filtered = products.filter((p) => rank.has(p.id) && priceMatches(p))
        .sort((a, b) => rank.get(a.id) - rank.get(b.id));
      const bar = $("#photo-search-bar");
      if (bar) {
        bar.hidden = false;
        bar.querySelector("[data-photo-status]").textContent =
          filtered.length ? tr("photoResults") : tr("photoNoMatch");
        bar.querySelector("[data-photo-clear]").textContent = tr("photoClear");
      }
    } else {
      filtered = sortedProducts(products.filter((p) =>
        (effectiveCategory === "all" || categoryKey(p) === effectiveCategory) &&
        matchesSearch(p, q) && priceMatches(p)));
    }
    const countEl = $("#results-count");
    if (countEl) countEl.textContent = productCountText(filtered.length);
    $("#product-grid").innerHTML = filtered.length ? filtered.map((p, i) => {
      const sel = selectionFor(p);
      const colours = productColours(p);
      const sizes = productSizes(p);
      const selectedColour = colourOf(p, sel.colour);
      const image = (selectedColour && selectedColour.image) || p.image;
      return `
      <article class="product-card reveal-card" style="--reveal-delay:${Math.min(i, 7) * 70}ms" data-card="${escapeHtml(p.id)}">
        <div class="product-art">${p.badge ? `<span class="new-badge">${escapeHtml(p.badge)}</span>` : p.isNew ? `<span class="new-badge">${escapeHtml(tr("newBadge"))}</span>` : ""}${stockBadgeHtml(p)}${heartButton(p)}
          <button type="button" class="product-art-button" data-detail="${escapeHtml(p.id)}" aria-label="${escapeHtml(tr("viewDetails"))}: ${escapeHtml(localized(p.name))}">${image
          ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(localized(p.name))}" loading="lazy" decoding="async" style="object-position:${escapeHtml(p.imagePosition || "50% 20%")}">`
          : `<span class="product-symbol">${escapeHtml(p.symbol || "J")}</span>`}</button></div>
        <div class="product-info">
          <div class="product-category">${escapeHtml(localized(p.category))}</div>
          <button type="button" class="product-name product-name-button" data-detail="${escapeHtml(p.id)}">${escapeHtml(localized(p.name))}</button>
          ${starsHtml(p, "card-stars")}
          <div class="product-desc">${escapeHtml(localized(p.description))}</div>
          ${outOfStock(p) ? "" : lowStockHtml(p)}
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
            <div class="price-row">${priceHtml(p, "price")}</div>
            <button type="button" class="add-button" data-add="${escapeHtml(p.id)}"${outOfStock(p) ? " disabled" : ""} aria-label="${escapeHtml(outOfStock(p) ? tr("outOfStock") : tr("add"))}: ${escapeHtml(localized(p.name))}">${escapeHtml(outOfStock(p) ? tr("outOfStock") : tr("add"))}</button>
          </div>
        </div>
      </article>`;
    }).join("")
      : `<div class="empty-state">${escapeHtml(tr(photoSearch ? "photoNoMatch" : "noProducts"))}</div>`;
    const grid = $("#product-grid");
    grid.querySelectorAll("[data-add]").forEach((b) =>
      b.addEventListener("click", () => addToCart(b.dataset.add)));
    grid.querySelectorAll("[data-detail]").forEach((b) =>
      b.addEventListener("click", () => openDetail(b.dataset.detail, b)));
    grid.querySelectorAll("[data-wishlist]").forEach((b) =>
      b.addEventListener("click", () => toggleWishlist(b.dataset.wishlist)));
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
    // Every re-render (catalogue swap, reviews, search, sort) must
    // reveal in-view cards immediately — never blank until scroll.
    observeReveals();
  }

  function addToCart(id, qty) {
    const p = productById(id);
    if (!p) return;
    if (outOfStock(p)) { toast(tr("outOfStock")); return; }
    const amount = Math.min(99, Math.max(1, Math.floor(Number(qty) || 1)));
    const sel = selectionFor(p);
    const key = cartKey(p.id, sel.size, sel.colour);
    const existing = cart[key] ? cart[key].qty : 0;
    // Tracked stock caps the product total across variant lines.
    const allowed = Math.min(existing + amount, 99,
      Math.max(existing, maxQtyFor(p) - cartQtyFor(p.id, key)));
    if (allowed <= existing) { toast(tr("onlyLeft").replace("{count}", stockOf(p))); return; }
    cart[key] = { id: p.id, size: sel.size, colour: sel.colour, qty: allowed };
    saveCart(); renderCart(); renderSummary(); toast(tr("added"));
  }
  function changeQty(key, delta) {
    if (!cart[key]) return;
    const p = productById(cart[key].id);
    let next = cart[key].qty + delta;
    if (p && delta > 0) {
      next = Math.min(next, Math.max(cart[key].qty, maxQtyFor(p) - cartQtyFor(p.id, key)));
    }
    cart[key].qty = next;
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
  const unitPrice = (x) => variantPriceOf(x.p, x.size, x.colour);
  function cartTotal(lines) { return lines.reduce((s, x) => s + unitPrice(x) * x.qty, 0); }
  // Coupon discount comes off the products subtotal. Threshold
  // rules: minimum order is checked on the subtotal BEFORE the
  // coupon (a coupon never blocks checkout); free delivery is
  // checked on the subtotal AFTER the coupon discount.
  function couponDiscountFor(lines) {
    if (!appliedCoupon || !window.JAARA_DB) return 0;
    return window.JAARA_DB.couponDiscount(appliedCoupon, cartTotal(lines));
  }
  const discountedTotal = (lines) => cartTotal(lines) - couponDiscountFor(lines);
  // If the cart drops below the coupon's minimum, the coupon comes
  // off with a message instead of silently giving no discount.
  function syncCoupon(lines) {
    if (!appliedCoupon) return;
    // Offer date passed while in the cart: coupon comes off.
    if (window.JAARA_DB && window.JAARA_DB.couponDateStatus &&
        window.JAARA_DB.couponDateStatus(appliedCoupon) !== "active") {
      couponMsg = { text: tr("couponInvalid"), ok: false };
      appliedCoupon = null;
      return;
    }
    if (!lines.length || cartTotal(lines) < appliedCoupon.minSubtotal) {
      couponMsg = { text: tr("couponMin").replace("{amount}", money(appliedCoupon.minSubtotal)), ok: false };
      appliedCoupon = null;
    }
  }
  async function loadCoupons() {
    const db = window.JAARA_DB;
    if (!db || !db.fetchActiveCoupons || !db.isConfigured()) return false;
    try {
      activeCoupons = await db.fetchActiveCoupons();
      couponsLoaded = true;
      // A coupon switched off in admin stops working here too.
      // Staff-only coupons never appear in this public list, so
      // they are re-checked by RPC when applied, not dropped here.
      if (appliedCoupon && !appliedCoupon.staffOnly && !appliedCoupon.launchOnly &&
          !activeCoupons.some((c) => c.code === appliedCoupon.code)) {
        appliedCoupon = null;
        couponMsg = { text: tr("couponInvalid"), ok: false };
      }
      renderCart(); renderSummary();
      return true;
    } catch (e) { return false; } // table missing/offline: no coupons, shop unbroken
  }
  async function applyCoupon(rawCode) {
    const db = window.JAARA_DB;
    const code = db ? db.normalizeCouponCode(rawCode) : "";
    if (!code) { couponMsg = { text: tr("couponInvalid"), ok: false }; renderCart(); return false; }
    // Validate through the RPC first: it is the only path that can
    // approve a staff-only (employee) coupon, and only with a
    // staff/admin login token. If the RPC is unreachable (not
    // migrated yet / offline), fall back to the public coupon
    // list exactly as before — staff codes simply stay invalid.
    let found = null;
    let rpcAnswered = false;
    if (db && db.validateCouponRpc && db.isConfigured()) {
      try {
        found = await db.validateCouponRpc(code,
          staffSession ? staffSession.access_token : null);
        rpcAnswered = true;
      } catch (e) { /* fall through to public list */ }
    }
    if (!found) {
      if (!couponsLoaded) await loadCoupons();
      if (!couponsLoaded && !rpcAnswered) {
        couponMsg = { text: tr("couponUnavailable"), ok: false };
        renderCart(); return false;
      }
      found = db.findCoupon(activeCoupons, code);
    }
    if (found && found.staffOnly && !staffSession) {
      // Defence in depth: never apply a staff coupon without login,
      // even if one somehow reached the public list.
      appliedCoupon = null;
      couponMsg = { text: tr("employeeCouponNeedsLogin"), ok: false };
      renderCart(); renderSummary();
      return false;
    }
    const lines = cartLines();
    const result = found ? db.validateCoupon(found, cartTotal(lines))
                         : { ok: false, discount: 0, reason: "invalid" };
    if (!result.ok) {
      appliedCoupon = null;
      couponMsg = { text: result.reason === "min"
        ? tr("couponMin").replace("{amount}", money(found.minSubtotal))
        : tr("couponInvalid"), ok: false };
      renderCart(); renderSummary();
      return false;
    }
    appliedCoupon = found;
    couponMsg = { text: tr("couponApplied")
      .replace("{code}", found.code).replace("{amount}", money(result.discount)), ok: true };
    renderCart(); renderSummary();
    return true;
  }
  function removeCoupon() {
    appliedCoupon = null;
    couponMsg = { text: "", ok: false };
    renderCart(); renderSummary();
  }
  // ---------- employee discount login ----------
  function saveStaffSession(sess) {
    staffSession = sess;
    if (sess) store.set(STAFF_SESSION_KEY, JSON.stringify(sess));
    else store.remove(STAFF_SESSION_KEY);
  }
  function loadStaffSession() {
    try {
      const sess = JSON.parse(store.get(STAFF_SESSION_KEY) || "null");
      if (sess && sess.access_token && sess.expires_at > Date.now()) staffSession = sess;
    } catch (e) { staffSession = null; }
  }
  // Employee phone login (SW v92): phone -> synthetic employee
  // login email inside, never shown. Email login still works.
  const staffLoginIdentifier = (raw) => {
    const v = String(raw || "").trim();
    if (v.includes("@")) return v.toLowerCase();
    const d = v.replace(/[^0-9]/g, "");
    const local = d.startsWith("94") && d.length === 11 ? "0" + d.slice(2)
      : d.startsWith("0094") && d.length === 13 ? "0" + d.slice(4)
      : d.length === 9 && d.startsWith("7") ? "0" + d : d;
    return /^07[0-9]{8}$/.test(local)
      ? "94" + local.slice(1) + "@employee.jaara.lk" : v;
  };
  const staffLoginDisplay = (email) => {
    const m = String(email || "").match(/^94(7[0-9]{8})@employee\.jaara\.lk$/);
    return m ? "0" + m[1] : String(email || "");
  };
  async function staffLogin(email, password) {
    const db = window.JAARA_DB;
    const cfg = window.JAARA_SUPABASE || {};
    if (!db || !db.isConfigured() || typeof fetch === "undefined") return false;
    try {
      const loginEmail = staffLoginIdentifier(email);
      const res = await fetch(db.baseUrl() + "/auth/v1/token?grant_type=password", {
        method: "POST",
        headers: { apikey: cfg.anonKey, "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: String(password || "") })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.access_token) throw new Error("login failed");
      saveStaffSession({
        access_token: data.access_token,
        refresh_token: data.refresh_token || "",
        expires_at: Date.now() + (Number(data.expires_in) || 3600) * 1000,
        email: (data.user && data.user.email) || loginEmail
      });
      staffMsg = { text: tr("employeeLoginOk"), ok: true };
      renderCart();
      return true;
    } catch (e) {
      staffMsg = { text: tr("employeeLoginFailed"), ok: false };
      renderCart();
      return false;
    }
  }
  function staffLogout() {
    saveStaffSession(null);
    staffMsg = { text: "", ok: false };
    // A staff coupon must not stay applied after logout.
    if (appliedCoupon && appliedCoupon.staffOnly) {
      appliedCoupon = null;
      couponMsg = { text: tr("employeeCouponNeedsLogin"), ok: false };
    }
    renderCart(); renderSummary();
  }
  function renderStaffLogin() {
    const toggle = $("#staff-login-toggle");
    const form = $("#staff-login-form");
    const loggedIn = $("#staff-logged-in");
    if (!toggle || !form || !loggedIn) return;
    toggle.hidden = !!staffSession;
    loggedIn.hidden = !staffSession;
    if (staffSession) {
      form.hidden = true;
      $("#staff-logged-in-text").textContent =
        tr("employeeLoggedIn").replace("{email}", staffLoginDisplay(staffSession.email));
    }
    const msg = $("#staff-login-msg");
    if (msg) {
      msg.hidden = !staffMsg.text;
      msg.textContent = staffMsg.text;
      msg.className = "coupon-msg" + (staffMsg.ok ? " ok" : " bad");
    }
  }
  function renderCoupon(lines) {
    const box = $("#coupon-box");
    if (!box) return;
    box.hidden = !lines.length;
    const form = $("#coupon-form");
    const applied = $("#coupon-applied");
    if (form) form.hidden = !!appliedCoupon;
    if (applied) {
      applied.hidden = !appliedCoupon;
      if (appliedCoupon) {
        $("#coupon-applied-text").textContent =
          `${appliedCoupon.code}  −${money(couponDiscountFor(lines))}`;
      }
    }
    const msg = $("#coupon-msg");
    if (msg) {
      msg.hidden = !couponMsg.text;
      msg.textContent = couponMsg.text;
      msg.className = "coupon-msg" + (couponMsg.ok ? " ok" : " bad");
    }
    renderStaffLogin();
    const row = $("#cart-coupon-row");
    if (row) {
      const discount = couponDiscountFor(lines);
      row.hidden = !(appliedCoupon && discount > 0);
      if (appliedCoupon) {
        $("#cart-coupon-label").textContent = `${tr("coupon")} ${appliedCoupon.code}`;
        $("#cart-coupon").textContent = "−" + money(discount);
      }
    }
  }
  // Delivery fee applies once the cart has items; empty cart shows LKR 0.
  // Free delivery when the subtotal AFTER coupon discount is {free}+.
  const hasFreeDelivery = (lines) => lines.length > 0 && discountedTotal(lines) >= shopSettings.freeDeliveryThreshold;
  const deliveryFeeFor = (lines) => (!lines.length || hasFreeDelivery(lines) ? 0 : shopSettings.deliveryFee);
  const deliveryFeeLabel = (lines) => (hasFreeDelivery(lines) ? tr("freeDelivery") : money(deliveryFeeFor(lines)));
  const freeDeliveryShortfall = (lines) => Math.max(0, shopSettings.freeDeliveryThreshold - discountedTotal(lines));
  const grandTotal = (lines) => discountedTotal(lines) + deliveryFeeFor(lines);
  // Minimum order: subtotal BEFORE coupon, so a coupon cannot drop
  // an order under the minimum and block checkout.
  const minimumShortfall = (lines) => Math.max(0, shopSettings.minOrder - cartTotal(lines));
  const belowMinimum = (lines) => lines.length > 0 && minimumShortfall(lines) > 0;
  const minimumMessage = (lines) =>
    tr("minimumOrder").replace("{amount}", money(minimumShortfall(lines)));

  function renderCart() {
    const lines = cartLines();
    syncCoupon(lines);
    renderCoupon(lines);
    const count = lines.reduce((s, x) => s + x.qty, 0);
    $("#cart-count").textContent = count;
    const bottomCount = document.querySelector(".bottom-cart-count");
    if (bottomCount) bottomCount.textContent = count;
    $("#cart-subtotal").textContent = money(cartTotal(lines));
    $("#cart-delivery").textContent = deliveryFeeLabel(lines);
    $("#cart-total").textContent = money(grandTotal(lines));
    const freeHint = $("#free-delivery-hint");
    if (freeHint) {
      freeHint.hidden = !lines.length;
      freeHint.classList.toggle("reached", hasFreeDelivery(lines));
      freeHint.textContent = !lines.length ? ""
        : hasFreeDelivery(lines) ? tr("freeDeliveryReached")
        : tr("freeDeliveryHint").replace("{amount}", money(freeDeliveryShortfall(lines)));
    }
    const notice = $("#minimum-order-notice");
    if (notice) {
      notice.hidden = !belowMinimum(lines);
      notice.textContent = belowMinimum(lines) ? minimumMessage(lines) : "";
    }
    $("#checkout-open").disabled = !lines.length || belowMinimum(lines);
    $("#cart-items").innerHTML = lines.length ? lines.map(({ key, p, size, colour, qty }) => {
      const variant = variantText(p, size, colour);
      const chosen = colourOf(p, colour);
      const thumb = (chosen && chosen.image) || p.image;
      return `
      <div class="cart-row">
        ${thumb ? `<img class="cart-thumb" src="${escapeHtml(thumb)}" alt="" loading="lazy" decoding="async" style="object-position:${escapeHtml(p.imagePosition || "50% 20%")}">` : `<span class="cart-thumb product-symbol">${escapeHtml(p.symbol || "J")}</span>`}
        <div><strong>${escapeHtml(localized(p.name))}</strong>
          ${variant ? `<small>${escapeHtml(variant)}</small>` : ""}
          <small>${money(variantPriceOf(p, size, colour))} × ${qty}</small><small class="cart-line-total">${money(variantPriceOf(p, size, colour) * qty)}</small></div>
        <div class="qty-controls">
          <button type="button" data-qty="${escapeHtml(key)}" data-delta="-1" aria-label="−">−</button>
          <span aria-label="${escapeHtml(tr("qty"))}">${qty}</span>
          <button type="button" data-qty="${escapeHtml(key)}" data-delta="1" aria-label="+"${cartQtyFor(p.id) >= maxQtyFor(p) ? " disabled" : ""}>+</button>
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
    syncCoupon(lines);
    box.innerHTML = lines.length ? `
      <h3>${escapeHtml(tr("orderSummary"))}</h3>
      ${lines.map(({ p, size, colour, qty }) => {
        const variant = variantText(p, size, colour);
        return `<div class="summary-row"><span>${escapeHtml(localized(p.name))}${variant ? `<small class="summary-variant">${escapeHtml(variant)}</small>` : ""} × ${qty}</span><span>${money(variantPriceOf(p, size, colour) * qty)}</span></div>`;
      }).join("")}
      <div class="summary-row"><span>${escapeHtml(tr("subtotal"))}</span><span>${money(cartTotal(lines))}</span></div>
      ${appliedCoupon && couponDiscountFor(lines) > 0 ? `<div class="summary-row coupon-row"><span>${escapeHtml(tr("coupon"))} ${escapeHtml(appliedCoupon.code)}</span><span>−${money(couponDiscountFor(lines))}</span></div>` : ""}
      <div class="summary-row"><span>${escapeHtml(tr("deliveryFee"))}</span><span>${escapeHtml(deliveryFeeLabel(lines))}</span></div>
      <div class="summary-row summary-total"><span>${escapeHtml(tr("total"))}</span><strong>${money(grandTotal(lines))}</strong></div>
      <p class="tax-note">${escapeHtml(tr("taxNote"))}</p>
      <p class="delivery-estimate">${escapeHtml(tr("deliveryEstimate"))}</p>
      ${belowMinimum(lines) ? `<p class="minimum-notice">${escapeHtml(minimumMessage(lines))}</p>` : ""}`
      : "";
    const sendButton = $("#send-order");
    if (sendButton) sendButton.disabled = !lines.length || belowMinimum(lines);
  }

  function openCart() {
    closeWishlist(true);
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
  function openWishlist() {
    closeCart();
    renderWishlist();
    $("#overlay").hidden = false;
    $("#wishlist-drawer").classList.add("open");
    $("#wishlist-drawer").setAttribute("aria-hidden", "false");
    $("#wishlist-close").focus();
  }
  function closeWishlist(keepOverlay) {
    const drawer = $("#wishlist-drawer");
    if (drawer) {
      drawer.classList.remove("open");
      drawer.setAttribute("aria-hidden", "true");
    }
    if (!keepOverlay) $("#overlay").hidden = true;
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
  // Typing a search searches the whole shop (clears any category filter
  // that would hide results) and gently brings the products into view —
  // the grid sits below the hero, so without this it looks like search
  // did nothing. Scrolls only once per focus, so typing isn't jumpy.
  let searchScrolled = false;
  function scrollToProductsIfNeeded() {
    const section = $("#products");
    if (!section || !section.scrollIntoView) return;
    const top = section.getBoundingClientRect ? section.getBoundingClientRect().top : 0;
    if (top > window.innerHeight * 0.6 || top < 0) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
  $("#search").addEventListener("focus", () => { searchScrolled = false; });
  $("#search").addEventListener("input", (e) => {
    if (photoSearch && e.target.value.trim()) clearPhotoSearch();
    if (e.target.value.trim() && activeCategory !== "all") {
      activeCategory = "all";
      renderCategories();
    }
    renderProducts();
    observeReveals();
    if (e.target.value.trim() && !searchScrolled) {
      searchScrolled = true;
      scrollToProductsIfNeeded();
    }
  });
  $("#search").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      renderProducts();
      scrollToProductsIfNeeded();
      e.target.blur();
    }
  });
  const photoBtn = $("#photo-search-btn");
  const photoInput = $("#photo-search-input");
  if (photoBtn && photoInput) {
    photoBtn.setAttribute("aria-label", tr("photoSearch"));
    photoBtn.title = tr("photoSearch");
    photoBtn.addEventListener("click", (e) => { e.preventDefault(); photoInput.click(); });
    photoInput.addEventListener("change", () => {
      const file = photoInput.files && photoInput.files[0];
      photoInput.value = "";
      if (file) runPhotoSearch(file);
    });
  }
  const photoClearBtn = document.querySelector("[data-photo-clear]");
  if (photoClearBtn) photoClearBtn.addEventListener("click", clearPhotoSearch);
  const couponForm = $("#coupon-form");
  if (couponForm) couponForm.addEventListener("submit", (e) => {
    e.preventDefault();
    applyCoupon($("#coupon-input").value);
  });
  const couponRemove = $("#coupon-remove");
  if (couponRemove) couponRemove.addEventListener("click", removeCoupon);
  const staffToggle = $("#staff-login-toggle");
  if (staffToggle) staffToggle.addEventListener("click", () => {
    const form = $("#staff-login-form");
    if (form) form.hidden = !form.hidden;
  });
  const staffForm = $("#staff-login-form");
  if (staffForm) staffForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const pw = $("#staff-password");
    staffLogin($("#staff-email").value, pw.value).then(() => { pw.value = ""; });
  });
  const staffLogoutBtn = $("#staff-logout-btn");
  if (staffLogoutBtn) staffLogoutBtn.addEventListener("click", staffLogout);
  $("#cart-open").addEventListener("click", openCart);
  $("#cart-close").addEventListener("click", closeCart);
  $("#wishlist-open").addEventListener("click", openWishlist);
  $("#wishlist-close").addEventListener("click", () => closeWishlist());
  $("#lightbox-close").addEventListener("click", () => { $("#photo-lightbox").hidden = true; });
  $("#photo-lightbox").addEventListener("click", (e) => {
    if (e.target === e.currentTarget) $("#photo-lightbox").hidden = true;
  });
  $("#sort-select").addEventListener("change", (e) => { sortMode = e.target.value; renderProducts(); observeReveals(); });
  $("#price-filter").addEventListener("change", (e) => { priceRange = e.target.value; renderProducts(); observeReveals(); });
  $("#overlay").addEventListener("click", () => { closeCart(); closeWishlist(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!$("#photo-lightbox").hidden) { $("#photo-lightbox").hidden = true; return; }
      if (detailId) { closeDetail(); return; }
      closeCart(); closeWishlist(); $("#checkout-modal").hidden = true;
    }
  });
  $("#checkout-open").addEventListener("click", () => {
    const lines = cartLines();
    if (!lines.length) { toast(tr("cartEmpty")); return; }
    if (belowMinimum(lines)) { toast(minimumMessage(lines)); return; }
    closeCart();
    renderSummary();
    $("#checkout-modal").hidden = false;
    $("#checkout-form").querySelector("input[name=name]").focus();
  });
  $("#checkout-close").addEventListener("click", () => { $("#checkout-modal").hidden = true; });
  ["#addr-province", "#addr-district", "#addr-city"].forEach((sel) => {
    const el = $(sel);
    if (el) el.addEventListener("change", () => { renderAddressSelects(); saveAddressChoice(); });
  });
  const cityOtherInput = $("#addr-city-other");
  if (cityOtherInput) cityOtherInput.addEventListener("input", saveAddressChoice);
  restoreAddressChoice();

  // ---------- help / contact form ----------
  // Message goes to the admin inbox only; no email is shown.
  // Form starts collapsed behind a big button so it is not mistaken
  // for the order form; #help links open it expanded.
  const helpToggle = $("#help-toggle");
  const helpPanel = $("#help-form-panel");
  function setHelpExpanded(expanded) {
    if (!helpToggle || !helpPanel) return;
    helpToggle.setAttribute("aria-expanded", expanded ? "true" : "false");
    helpPanel.hidden = !expanded;
  }
  if (helpToggle && helpPanel) {
    helpToggle.addEventListener("click", () => setHelpExpanded(helpPanel.hidden));
    const openHelpFromHash = () => { if (location.hash === "#help") setHelpExpanded(true); };
    window.addEventListener("hashchange", openHelpFromHash);
    document.querySelectorAll('a[href="#help"]').forEach((a) =>
      a.addEventListener("click", () => setHelpExpanded(true)));
    openHelpFromHash();
  }
  const HELP_SENT_KEY = "jaara-help-sent";
  function helpSentRecently() {
    try {
      const at = Number(store.get(HELP_SENT_KEY) || 0);
      return at > 0 && Date.now() - at < 60 * 60 * 1000;
    } catch (e) { return false; }
  }
  const helpForm = $("#help-form");
  if (helpForm) helpForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const msg = $("#help-form-msg");
    const show = (text, ok) => {
      if (!msg) return;
      msg.textContent = text; msg.hidden = false;
      msg.className = "help-form-msg " + (ok ? "ok" : "bad");
    };
    if (helpSentRecently()) { show(tr("helpAlready"), true); return; }
    const data = new FormData(helpForm);
    const db = window.JAARA_DB;
    const payload = db && db.cleanHelpInput ? db.cleanHelpInput({
      name: data.get("name"), phone: data.get("phone"),
      topic: data.get("topic"), message: data.get("message")
    }) : null;
    if (!payload) { show(tr("helpMissing"), false); return; }
    const btn = $("#help-send");
    if (btn) btn.disabled = true;
    try {
      await db.submitHelpMessage(payload);
      try { store.set(HELP_SENT_KEY, String(Date.now())); } catch (e) {}
      helpForm.reset();
      show(tr("helpThanks"), true);
    } catch (e) {
      // Table missing / offline: point to WhatsApp, shop unbroken.
      show(tr("helpFailed"), false);
    } finally { if (btn) btn.disabled = false; }
  });
  $("#checkout-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const cartCheck = cartLines();
    if (!cartCheck.length) { toast(tr("cartEmpty")); return; }
    if (belowMinimum(cartCheck)) { toast(minimumMessage(cartCheck)); return; }
    const name = String(f.get("name") || "").trim();
    const phone = String(f.get("phone") || "").trim();
    const address = String(f.get("address") || "").trim();
    const province = String(f.get("province") || "").trim();
    const district = String(f.get("district") || "").trim();
    const cityChoice = String(f.get("city") || "").trim();
    const city = cityChoice === "__other"
      ? String(f.get("cityOther") || "").trim() : cityChoice;
    const notes = String(f.get("notes") || "").trim();
    if (!name || !phone || !address || !province || !district || !city) { toast(tr("missing")); return; }
    if (!validPhone(phone)) { toast(tr("invalidPhone")); return; }
    const lines = cartLines();
    if (!lines.length) { toast(tr("cartEmpty")); return; }
    const payment = f.get("payment") === "bank" ? tr("bank") : tr("cod");
    const msg = [
      `*${tr("order")}*`, "",
      `${tr("customer")}: ${name}`,
      `${tr("customerPhone")}: ${phone}`,
      `${tr("delivery")}: ${fullAddress(address, city, district, province)}`,
      `${tr("payMethod")}: ${payment}`, "",
      `${tr("items")}:`,
      ...lines.map((x) => {
        const variant = variantText(x.p, x.size, x.colour);
        return `• ${localized(x.p.name)}${variant ? ` (${variant})` : ""} × ${x.qty} = ${money(unitPrice(x) * x.qty)}`;
      }), "",
      `${tr("subtotal")}: ${money(cartTotal(lines))}`,
      appliedCoupon && couponDiscountFor(lines) > 0
        ? `${tr("coupon")} ${appliedCoupon.code}: -${money(couponDiscountFor(lines))}` : "",
      `${tr("deliveryFee")}: ${hasFreeDelivery(lines) ? `${tr("freeDelivery")} (${money(0)})` : money(deliveryFeeFor(lines))}`,
      `${tr("total")}: ${money(grandTotal(lines))}`,
      tr("taxNote"),
      tr("deliveryEstimate"),
      currentRefShop() ? `Shop code: ${currentRefShop()}` : "",
      notes ? `${tr("extraNotes")}: ${notes}` : ""
    ].filter(Boolean).join("\n");
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  });

  // Swap in database products when Supabase answers. Cart/wishlist/
  // recent/selections are pruned to products that still exist, with
  // size/colour choices re-validated against the new catalogue.
  function replaceProducts(next) {
    if (!Array.isArray(next) || !next.length) return false;
    products.splice(0, products.length, ...next);
    Object.keys(selections).forEach((id) => { if (!productById(id)) delete selections[id]; });
    wishlist = wishlist.filter((id) => productById(id));
    recentlyViewed = recentlyViewed.filter((id) => productById(id));
    saveWishlist(); saveRecent();
    const rebuilt = {};
    Object.values(cart).forEach((line) => {
      const p = productById(line.id);
      if (!p) return;
      const fallback = defaultSelection(p);
      const size = productSizes(p).includes(line.size) ? line.size : fallback.size;
      const colour = colourOf(p, line.colour) ? line.colour : fallback.colour;
      const k = cartKey(p.id, size, colour);
      // Stock may have dropped (or hit 0) since the cart was saved:
      // cap the product total, dropping out-of-stock lines entirely.
      const others = Object.values(rebuilt)
        .reduce((sum, l) => sum + (l.id === p.id && l !== rebuilt[k] ? l.qty : 0), 0);
      const allowed = Math.min((rebuilt[k] ? rebuilt[k].qty : 0) + line.qty, 99,
        Math.max(0, maxQtyFor(p) - others));
      if (allowed > 0) rebuilt[k] = { id: p.id, size, colour, qty: allowed };
    });
    cart = rebuilt;
    saveCart();
    if (detailId && !productById(detailId)) detailId = null;
    applyLanguage();
    return true;
  }
  // Coming Soon overlay: shown only when admin Settings turns it
  // ON (default OFF). ?comingsoon=1 previews it for Raji without
  // turning it on for customers (signup then says not open yet).
  let csClosedForSession = false;
  function closeComingSoon() {
    csClosedForSession = true;
    const cs = shopSettings.comingSoon || {};
    // Remember for today (Asia/Colombo) so the customer can browse
    // the shop without the overlay popping up again on every page
    // load. Preview (?comingsoon=1) closes for this visit only.
    if (cs.enabled && cs.removed !== true) store.set("jaara-cs-closed", colomboDateKey());
    renderComingSoon();
    const reopen = $("#cs-reopen"); if (reopen && !reopen.hidden) reopen.focus();
  }
  function reopenComingSoon() {
    csClosedForSession = false;
    store.remove("jaara-cs-closed");
    renderComingSoon();
    const close = $("#cs-close"); if (close) close.focus();
  }
  function renderComingSoon() {
    const overlay = $("#coming-soon-overlay");
    if (!overlay) return;
    const cs = shopSettings.comingSoon || { enabled: false, discountPercent: 10, message: "" };
    const preview = new URLSearchParams(location.search || "").get("comingsoon") === "1";
    const active = cs.removed !== true && !!(cs.enabled || preview);
    const closedToday = !preview && store.get("jaara-cs-closed") === colomboDateKey();
    overlay.hidden = !active || csClosedForSession || closedToday;
    const reopen = $("#cs-reopen");
    if (reopen) {
      reopen.hidden = !(active && overlay.hidden);
      reopen.textContent = tr("csReopen");
      reopen.setAttribute("aria-label", tr("csReopen"));
    }
    if (overlay.hidden) return;
    // All overlay text follows the shop language (en/ta/si);
    // a custom admin message shows as typed in every language.
    overlay.setAttribute("aria-label", "JAARA — " + tr("csTitle"));
    const setText = (sel, val) => { const el = $(sel); if (el) el.textContent = val; };
    setText("#cs-eyebrow", tr("csEyebrow"));
    setText("#cs-title", tr("csTitle"));
    setText("#coming-soon-text", cs.message || tr("csText"));
    setText("#coming-soon-offer", tr("csOffer").replace("{percent}", cs.discountPercent));
    setText("#cs-name-label", tr("csName"));
    setText("#cs-phone-label", tr("csPhone"));
    setText("#cs-email-label", tr("csEmail"));
    const ph = (sel, key) => { const el = $(sel); if (el) el.placeholder = tr(key); };
    ph("#cs-name", "csNamePh"); ph("#cs-phone", "csPhonePh"); ph("#cs-email", "csEmailPh");
    setText("#cs-submit", tr("csSubmit"));
    setText("#cs-thanks", tr("csThanks"));
    setText("#cs-copy", tr("csCopy"));
    setText("#cs-note", tr("csNote"));
    const closeBtn = $("#cs-close");
    if (closeBtn) { closeBtn.setAttribute("aria-label", tr("csClose")); closeBtn.title = tr("csClose"); }
    overlay.querySelectorAll("[data-cs-lang]").forEach((b) => {
      const on = b.dataset.csLang === lang;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  async function submitComingSoon(event) {
    if (event) event.preventDefault();
    const msg = $("#cs-msg"); const btn = $("#cs-submit");
    const db = window.JAARA_DB;
    if (!db || !db.submitLaunchSignup) { if (msg) msg.textContent = tr("csWait"); return false; }
    if (btn) btn.disabled = true;
    try {
      const result = await db.submitLaunchSignup({
        name: $("#cs-name") ? $("#cs-name").value : "",
        phone: $("#cs-phone") ? $("#cs-phone").value : "",
        email: $("#cs-email") ? $("#cs-email").value : ""
      });
      const form = $("#coming-soon-form"); if (form) form.hidden = true;
      const done = $("#cs-done"); if (done) done.hidden = false;
      const codeEl = $("#cs-code"); if (codeEl) codeEl.textContent = result.code;
      const doneText = $("#cs-done-text");
      if (doneText) doneText.textContent =
        tr("csDone").replace("{percent}", result.discountPercent).replace("{min}", money0(shopSettings.minOrder)) +
        " " + (result.existing ? tr("csExisting") : tr("csNotify"));
      try { store.set("jaara-launch-code", result.code); } catch (e) {}
      return true;
    } catch (e) {
      if (msg) msg.textContent = e.message === "invalid"
        ? tr("csInvalid")
        : e.message === "closed" ? tr("csClosed") : tr("csFailed");
      return false;
    } finally { if (btn) btn.disabled = false; }
  }
  async function loadShopSettings() {
    const db = window.JAARA_DB;
    if (!db || !db.fetchShopSettings) return false;
    try {
      const next = db.cleanShopSettings(await db.fetchShopSettings());
      const changed = JSON.stringify(next) !== JSON.stringify(shopSettings);
      shopSettings = next;
      setFestivalDateOverrides(next.festivalDates);
      renderComingSoon();
      if (changed) { applyLanguage(); renderFestival(); }
      return true;
    } catch (e) { return false; }
  }
  async function loadRemoteProducts() {
    const db = window.JAARA_DB;
    if (!db || !db.isConfigured()) return false;
    try {
      return replaceProducts(await db.fetchActiveProducts());
    } catch (e) {
      return false; // offline / paused / error: keep built-in products
    }
  }
  // Small handle for tests and debugging.
  window.JAARA_CATALOG = {
    getProducts: () => [...products],
    replaceProducts,
    loadRemoteProducts,
    loadReviews,
    loadShopSettings,
    getShopSettings: () => ({ ...shopSettings }),
    applyDesign,
    setShopSettings: (v) => { shopSettings = window.JAARA_DB ? window.JAARA_DB.cleanShopSettings(v) : shopSettings; setFestivalDateOverrides(shopSettings.festivalDates); renderComingSoon(); applyLanguage(); renderFestival(); },
    renderComingSoon,
    submitComingSoon,
    recordVisitorOnce,
    getReviews: () => [...approvedReviews],
    setReviews: (list) => { approvedReviews = Array.isArray(list) ? list : []; renderProducts(); if (detailId) renderDetail(); },
    reviewSummaryFor,
    loadCoupons,
    getCoupons: () => [...activeCoupons],
    setCoupons: (list) => { activeCoupons = Array.isArray(list) ? list : []; couponsLoaded = true; renderCart(); renderSummary(); },
    applyCoupon,
    removeCoupon,
    staffLogin,
    staffLoginIdentifier,
    staffLoginDisplay,
    staffLogout,
    getStaffSession: () => staffSession,
    getAppliedCoupon: () => appliedCoupon,
    categoryIsLive: (category) =>
      window.JAARA_DB ? window.JAARA_DB.categoryIsLive(products, category)
                      : products.some((p) => categoryKey(p) === category)
  };

  // Visitor count: anonymous random token on this phone, counted
  // at most once per Asia/Colombo day. No name/IP/location sent.
  // Skips Do-Not-Track and Raji's ?comingsoon=1 preview. Failure
  // (offline / migration not run yet) is silent and retries on a
  // later visit; the shop itself never waits for this.
  function recordVisitorOnce() {
    try {
      const DB = window.JAARA_DB;
      if (!DB || !DB.recordVisit) return;
      if (typeof navigator !== "undefined" &&
          (navigator.doNotTrack === "1" || navigator.webdriver)) return;
      if (/[?&]comingsoon=1(?:&|$)/.test(location.search || "")) return;
      const today = DB.colomboToday ? DB.colomboToday() : "";
      if (DB.shouldRecordVisit && !DB.shouldRecordVisit(store.get("jaara-visitor-counted"), today)) return;
      let token = DB.cleanVisitorToken ? DB.cleanVisitorToken(store.get("jaara-visitor-id")) : "";
      if (!token) {
        token = DB.newVisitorToken();
        store.set("jaara-visitor-id", token);
      }
      DB.recordVisit(token)
        .then((ok) => { if (ok) store.set("jaara-visitor-counted", today); })
        .catch(() => { /* silent: count again next visit */ });
    } catch (e) { /* counting must never break the shop */ }
  }

  // Simple home: offer carousel (swipe + dots, gentle auto-slide
  // unless reduced motion) and the mobile bottom-nav cart button.
  // Existing offers only — no invented discount or rating.
  function initSimpleHome() {
    const bottomCart = $("#bottom-cart-open");
    if (bottomCart && bottomCart.addEventListener) {
      bottomCart.addEventListener("click", openCart);
    }
    document.querySelectorAll(".bottom-nav-item").forEach((item) => {
      if (!item.addEventListener) return;
      item.addEventListener("click", () => {
        document.querySelectorAll(".bottom-nav-item").forEach((x) =>
          x.classList && x.classList.toggle("active", x === item));
      });
    });
    const track = $("#offer-track");
    const dots = [...document.querySelectorAll("[data-offer-dot]")];
    if (!track || !dots.length) return;
    let current = 0;
    let userTouched = false;
    const showSlide = (i, smooth) => {
      current = ((i % dots.length) + dots.length) % dots.length;
      dots.forEach((d, j) => d.classList && d.classList.toggle("active", j === current));
      if (typeof track.scrollTo === "function" && track.clientWidth) {
        track.scrollTo({ left: current * track.clientWidth,
          behavior: smooth && !prefersReducedMotion() ? "smooth" : "auto" });
      }
    };
    dots.forEach((dot, i) => {
      if (dot.addEventListener) dot.addEventListener("click", () => {
        userTouched = true;
        showSlide(i, true);
      });
    });
    if (track.addEventListener) {
      track.addEventListener("scroll", () => {
        if (!track.clientWidth) return;
        const i = Math.round((track.scrollLeft || 0) / track.clientWidth);
        if (i !== current && i >= 0 && i < dots.length) {
          current = i;
          dots.forEach((d, j) => d.classList && d.classList.toggle("active", j === current));
        }
      }, { passive: true });
      track.addEventListener("touchstart", () => { userTouched = true; }, { passive: true });
    }
    if (!prefersReducedMotion() && typeof setInterval === "function") {
      setInterval(() => {
        if (userTouched || document.hidden) return;
        showSlide(current + 1, true);
      }, 5000);
    }
    window.JAARA_SIMPLE_HOME = { showSlide, currentSlide: () => current };
  }

  $("#year").textContent = new Date().getFullYear();
  initAnimation();
  initSimpleHome();
  loadStaffSession();
  applyLanguage();
  loadRemoteProducts();
  loadShopSettings();
  renderComingSoon();
  document.querySelectorAll("[data-cs-lang]").forEach((b) =>
    b.addEventListener("click", () => {
      if (!translations[b.dataset.csLang]) return;
      lang = b.dataset.csLang;
      store.set("jaara-lang", lang);
      applyLanguage();
    }));
  { const csClose = $("#cs-close"); if (csClose) csClose.addEventListener("click", closeComingSoon);
    const csReopen = $("#cs-reopen"); if (csReopen) csReopen.addEventListener("click", reopenComingSoon);
    document.addEventListener("keydown", (e) => { const o = $("#coming-soon-overlay"); if (e.key === "Escape" && o && !o.hidden) closeComingSoon(); });
    const csForm = $("#coming-soon-form"); if (csForm) csForm.addEventListener("submit", submitComingSoon);
    const csCopy = $("#cs-copy"); if (csCopy) csCopy.addEventListener("click", () => { const c = $("#cs-code"); if (c && navigator.clipboard) navigator.clipboard.writeText(c.textContent); csCopy.textContent = tr("csCopied"); }); }
  loadReviews();
  loadCoupons();
  recordVisitorOnce();
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    let swReloaded=false; navigator.serviceWorker.addEventListener("controllerchange",()=>{if(swReloaded||!navigator.serviceWorker.controller)return; try{if(sessionStorage.getItem("jaara-sw-v73"))return;sessionStorage.setItem("jaara-sw-v73","1");}catch(e){} swReloaded=true; location.reload();});
    window.addEventListener("load", () => navigator.serviceWorker.register("./service-worker.js?v=92").then(r=>r.update()).catch(() => {}));
  }
})();
