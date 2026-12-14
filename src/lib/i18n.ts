/**
 * Interface strings (EN + PT). The English values are the current
 * strings, literally — EN stays 1:1 with the Figma copy. The PT
 * values are translations; brand/proper names (Stoop., Boxie) and
 * catalogue data (listing titles/descriptions, prices, statuses)
 * are never translated.
 *
 * `t(key)` falls back to English when a key is missing in the
 * active language. `{name}` placeholders are replaced from `vars`.
 */
export type Lang = "en" | "pt";

const en = {
  // Bottom nav
  "nav.main": "Main navigation",
  "nav.home": "Home",
  "nav.picks": "Picks",
  "nav.sell": "Sell an item",
  "nav.chats": "Chats",
  "nav.you": "You",

  // Common buttons
  "common.continue": "Continue",
  "common.back": "Back",
  "common.cancel": "Cancel",
  "common.save": "Save changes",
  "common.edit": "Edit",
  "common.close": "Close",
  "common.confirm": "Confirm",
  "common.next": "Next",
  "common.loading": "Loading…",

  // Home (1a/2a)
  "home.ariaHome": "Stoop. — home",
  "home.ariaLocation": "Location: {name}. Change location",
  "home.heading1": "Good finds,",
  "home.heading2": "near you.",
  "home.ariaProfile": "Your profile, {name}",
  "home.ariaProfileNoName": "Your profile",
  "home.seeAll": "See all",
  "home.finds": "finds →",
  "home.noListings": "No listings yet — publish your first item.",
  "home.mosaicLabel": "Good finds near you",

  // Explore (3a)
  "explore.back": "Back to home",
  "explore.nearYou": "Near you",
  "explore.loading": "Loading finds…",
  "explore.searchLabel": "Search for furniture",
  "explore.searchPlaceholder": "A desk that fits 100 cm…",
  "explore.filterLabel": "Filter by category",
  "explore.noResults": "No finds match these filters.",
  "explore.resultsOne": "1 find near you",
  "explore.resultsOther": "{count} finds near you",
  "explore.nothingFound": "Nothing found yet.",
  "explore.tryAnother": "Try another search or clear the filters.",
  "explore.seeAllFinds": "See all finds",
  "explore.catAll": "All",
  "explore.rangeTitle": "Search radius",
  "explore.rangeSub": "How far from you to look.",
  "explore.rangeDone": "Done",

  // Picks (1b)
  "picks.title": "Your picks",
  "picks.filters": "Picks filters",
  "picks.items": "Items",
  "picks.alerts": "Alerts",
  "picks.noAlerts": "No alerts yet.",
  "picks.alertsBody":
    "Boxie will let you know here when a find matches what you asked for.",
  "picks.askBoxie": "Ask Boxie",
  "picks.noPicks": "No picks yet.",
  "picks.noPicksBody": "Tap the heart on a find to save it here.",
  "picks.seeAllFinds": "See all finds",

  // Listing detail (2b/3b)
  "detail.back": "Back to finds",
  "detail.photos": "Photo 1 of 4",
  "detail.openToOffers": "Open to offers",
  "detail.description": "About",
  "detail.details": "Details",
  "detail.cat": "Category",
  "detail.cond": "Condition",
  "detail.brand": "Brand",
  "detail.weight": "Weight",
  "detail.dims": "Dimensions",
  "detail.pickup": "Pickup",
  "detail.location": "Location",
  "detail.pickupMap": "Pickup location",
  "detail.pickupMapArea": "{place} · area only",
  "detail.makeOffer": "Make an offer",
  "detail.askSeller": "Ask seller",
  "offer.title": "Make an offer",
  "offer.close": "Close",
  "offer.itemPrice": "Item price: {price}",
  "offer.tenOff": "10% off",
  "offer.twentyOff": "20% off",
  "offer.custom": "Custom",
  "offer.customSub": "Set a price",
  "offer.customAmount": "Your offer amount",
  "offer.offerBtn": "Offer",
  "offer.message": "I'd like to offer {amount} for this item.",
  "offer.accepted":
    "Offer accepted! {amount} works for {title}. Pickup is in {location} — {pickup}.",
  "offer.acceptedNoPickup":
    "Offer accepted! {amount} works for {title}. The seller will confirm the pickup times.",
  "offer.acceptedPick":
    "Offer accepted! {amount} works for {title}. Pick one or more times that work for you — I'll send them to {seller}.",
  "offer.sent":
    "Your offer of {amount} was sent to {seller}. They'll reply soon.",
  "chat.openFailed":
    "Couldn't open the chat. Run supabase/messages.sql in Supabase → SQL Editor.",
  "detail.viewListing": "View listing:",
  "detail.listingDetails": "Listing details",
  "detail.furniturePrefix": "Furniture",
  "detail.since": "On Stoops since {year} · {location}",
  "detail.sellerLine": "★ {rating} · {sales} sales · always on time",

  // Boxie chat (1c/2c)
  "boxie.close": "Close Boxie chat",
  "boxie.welcomeTitle1": "What do you want",
  "boxie.welcomeTitle2": "to do today, {name}?",
  "boxie.welcomeTitle2NoName": "to do today?",
  "boxie.welcomeSub": "I'm Boxie. I'll handle the boring bits.",
  "boxie.sell": "Sell something",
  "boxie.find": "Find something",
  "boxie.give": "Give something away",
  "boxie.pickerSub": "Snap it, I'll write the post",
  "boxie.addPhotos": "Add photos",
  "boxie.thinking": "Boxie's thinking…",
  "boxie.loading": "Loading Boxie…",
  "boxie.newChat": "New chat",
  "boxie.jumpToLatest": "Jump to latest",
  "boxie.findMsg": "I'm looking for something",
  "boxie.giveMsg": "I want to give something away",
  "boxie.askWhat": "What are you looking for?",
  "boxie.findFound": "Here's what I found near you:",
  "boxie.findRelaxed": "Nothing exactly like that, but these are close:",
  "boxie.findNone":
    "I couldn't find anything like that near you right now. Tell me the budget or the area and I'll keep looking.",

  // Composer
  "composer.ask": "Ask Boxie anything",
  "composer.attach": "Attach a photo",
  "composer.takePhoto": "Take a photo",
  "composer.fromGallery": "Add from gallery",
  "composer.closeAttach": "Close photo options",
  "composer.send": "Send message",
  "composer.dictate": "Dictate a message",
  "composer.write": "Write a message...",

  // Chat list (1d)
  "chat.title": "Chat",
  "chat.filters": "Chat filters",
  "chat.all": "Todos",
  "chat.unread": "Não lidas",
  "chat.favorites": "Favoritas",
  "chat.empty": "You don't have any conversations yet",
  "chat.emptyHint":
    "Tap “Ask seller” on a listing to start chatting with its seller.",
  "chat.noUnread": "No unread conversations",
  "chat.noFavorites": "No favorite conversations yet",
  "chat.notFound": "This conversation doesn't exist or isn't yours.",
  "chat.backToChats": "Back to chats",
  "chat.sayHi": "Say hi to {name} — ask about the item.",
  "chat.boxiePickup": "Pickup is in {location} — {pickup}.",
  "chat.boxiePickupNoTime":
    "Pickup is in {location}. The seller will confirm the times.",
  "chat.pickPrompt":
    "Pick one or more times that work for you. I'll send them to {seller}.",
  "chat.pickSent":
    "Your choices for the days have been sent to {seller}. Please wait for their response.",
  "chat.pickChosen": "{buyer} chose the following days",
  "chat.boxieOfferNotify":
    "I'll pass your offer to {seller} — they'll reply here.",
  "chat.boxieOffersOff":
    "{seller} isn't accepting offers on this listing.",
  "chat.reserveMessage": "I'd like to reserve this item.",

  // Conversation (2d–5e)
  "convo.back": "Back to chats",
  "convo.online": "Online",
  "presence.recent": "Seen recently",
  "presence.lastSeen": "Last seen {when}",
  "presence.whenMin": "{n} min ago",
  "presence.whenHour": "{n} h ago",
  "presence.whenDay": "1 day ago",
  "presence.whenDays": "{n} days ago",
  "presence.whenLong": "a long time ago",
  "convo.options": "Conversation options",
  "convo.makeOffer": "Maker an offer",
  "convo.reserve": "Reserve now",
  "convo.aiTag": "Some questions can be answered by our AI agent",
  "convo.confirm": "Confirm",
  "convo.pickTimes": "Pick one or more times",
  "convo.pickupDone": "Pickup done",
  "convo.cameUp": "Something came up",
  "convo.reminderTitle": "Reminder — pickup {slot}",
  "convo.reminderBody":
    "{location}. Bring help if you can, the desk is heavy!",
  "convo.pickupQuestion": "Where can I pick up the desk?",
  "convo.pickPrompt":
    "Pick one or more times that work for you. I'll send them to João Pedro.",
  "convo.sent":
    "Your choices for the days have been sent to João Pedro. Please wait for his response.",
  "convo.confirmed":
    "Pickup confirmed: {slot}, {location}. The desk is now reserved for you — I'll remind you the day before.",
  "convo.complete":
    "Pickup complete — enjoy your {title}! This chat is now closed.",
  "convo.reschedule":
    "No problem — pick new times and I'll send them to João Pedro.",

  // Profile — You (L1)
  "perfil.hi": "Hi, Marta",
  "perfil.rehomed": "Rehomed: 12",
  "perfil.rehomedCount": "Rehomed: {n}",
  "perfil.planActive": "Active listings: {n}",
  "perfil.planSaved": "Saved finds: {n}",
  "perfil.planUnread": "Unread messages: {n}",
  "perfil.planEmpty": "Boxie has no plans for today yet",
  "perfil.planSellFirst": "Sell your first item",
  "perfil.ariaCard":
    "{name}, verified, 4.9 stars, 98 percent on time, 23 reviews. View public profile.",
  "perfil.verified": "Verified",
  "perfil.ratingLine": "★ 4.9 · 98% on time · 23 reviews",
  "perfil.plan": "Boxie’s plan for today",
  "perfil.planDesk": "Oak desk · 300 m",
  "perfil.planBed": "Bed pickup 11:00",
  "perfil.planOffers": "2 new offers",
  "perfil.planLamp": "Free lamp nearby",
  "perfil.planMessage": "1 unanswered message",
  "perfil.planRain": "Rainy: bring a cover",
  "perfil.account": "Your account",
  "perfil.listings": "Your listings",
  "perfil.offerBadge": "1 offer",
  "perfil.history": "History",
  "perfil.notifications": "Notifications",
  "perfil.notifBadge": "2 new",
  "perfil.settings": "Settings",
  "perfil.help": "Help & safety",
  "perfil.editTitle": "Edit profile",
  "perfil.saveFailed": "Couldn't save your changes. Try again.",

  // Public profile (L2)
  "publico.title": "Public profile",
  "publico.since": "Arroios, Lisboa · On Stoop since 2025",
  "publico.sinceUser": "{place} · On Stoop since {year}",
  "publico.noReviews": "No reviews yet",
  "publico.verified": "Verified",
  "publico.onTime": "Usually on time",
  "publico.rating": "Rating",
  "publico.onTimeStat": "On time",
  "publico.rehomed": "Rehomed",
  "publico.reviews": "Reviews",
  "publico.reviewsTitle": "Reviews",
  "publico.seeAll": "See all 23",
  "publico.review1meta": "★★★★★ · Bought a desk · Nov 2026",
  "publico.review1":
    "Desk was ready when I arrived and she helped me carry it down. Super easy.",
  "publico.review2meta": "★★★★☆ · Bought a chair · Oct 2026",
  "publico.review2":
    "The chair is comfortable and stylish, but took a bit longer to arrive than expected.",
  "publico.review3meta": "★★★★★ · Bought a bookshelf · Sep 2026",
  "publico.review3":
    "Excellent quality and very easy to assemble. Perfect for my living room!",
  "publico.share": "Share profile",
  "publico.edit": "Edit profile",

  // History (L3)
  "historico.title": "History",
  "historico.empty": "No history yet",
  "historico.rehomed": "Rehomed",
  "historico.saved": "Saved",
  "historico.landfill": "Kept from landfill",
  "historico.filter": "Filter history",
  "historico.all": "All",
  "historico.received": "Received",
  "historico.donated": "Donated",
  "historico.sold": "Sold",
  "historico.dec": "December 2026",
  "historico.nov": "November 2026",
  "historico.row1": "Sold · €130 · 2 Dec",
  "historico.row2": "Received · €85 · 1 Dec",
  "historico.row3": "Received · €170 · 18 Nov",
  "historico.row4": "Donated to Rui · 9 Nov",

  // Notifications (L4)
  "notif.title": "Notifications",
  "notif.empty": "No notifications yet",
  "notif.today": "Today",
  "notif.earlier": "Earlier",
  "notif.success": "Success",
  "notif.warning": "Warning",
  "notif.pickupTitle": "Pickup tomorrow, 11:00",
  "notif.pickupBody":
    "Cherry wood bed · Rua de São Bento 12. I’ll remind you again in the morning.",
  "notif.offerTitle": "New offer: €80",
  "notif.offerMeta": "TONSTAD desk · from Ana · 10 min ago",
  "notif.boxieText":
    "I answered 2 questions about your sideboard using what you told me before.",
  "notif.boxieSub": "Sage sideboard · 1 h ago",
  "notif.backTitle": "Back on Stoop",
  "notif.backMeta": "The oak desk you saved is available again · Yesterday",
  "notif.reportTitle": "Your report was reviewed",
  "notif.reportBody":
    "We removed the listing you reported. Thanks for keeping Stoop safe.",
  "notif.all": "All",
  "notif.pickup": "Pick up",
  "notif.delivery": "Delivery",
  "notif.offers": "Offers",
  "notif.saved": "Saved",

  // Settings (L5)
  "settings.title": "Settings",
  "settings.privacy": "Privacy & location",
  "settings.useLocation": "Use my location",
  "settings.useLocationSub": "Shows finds near you first",
  "settings.locationError":
    "Couldn't get your location. Check the browser's location permission for this site and try again.",
  "settings.locationInsecure":
    "Location needs a secure address (localhost or HTTPS) — this test address can't share it. Turn it on from your computer; it's saved to your account.",
  "settings.locationDetected": "Detected: {place}",
  "settings.locationDetectedAccuracy":
    "Detected: {place} · accuracy ±{accuracy}",
  "settings.distance": "Show approximate distance",
  "settings.distanceSub": "Others see “600 m”, never your street",
  "settings.radius": "Search radius",
  "settings.boxie": "Boxie",
  "settings.autoReplies": "Auto-replies",
  "settings.autoRepliesSub":
    "Boxie answers what’s already in your listing",
  "settings.knows": "What Boxie knows",
  "settings.knowsSub": "14 saved answers from your chats",
  "settings.knowsSubCount": "{n} saved answers from your chats",
  "settings.more": "More",
  "settings.notifications": "Notifications",
  "settings.notificationsSub": "Offers, questions, reminders",
  "settings.logout": "Log out",
  "settings.language": "Language",
  "settings.maxDistance": "Maximum distance",
  "settings.furtherAway":
    "Show finds further away if there aren't many nearby",

  // Your listings (1e.1)
  "listings.title": "Your listings",
  "listings.sub": "{active} active · {reserved} reserved",
  "listings.views": "Views",
  "listings.saves": "Saves",
  "listings.offers": "Offers",
  "listings.chats": "Chats",
  "listings.active": "Active · {n}",
  "listings.sold": "Sold",
  "listings.expired": "Expired",
  "listings.boxie":
    "Your bed listing expires in 3 days. Similar beds nearby went for €160. Want me to renew it at that price?",
  "listings.renew": "Renew at €160",
  "listings.keep": "Keep €180",
  "listings.sellNew": "Sell something new",
  "listings.empty": "You haven't listed anything yet",
  "listings.options": "More options",
  "listings.edit": "Edit",
  "listings.delete": "Delete",
  "listings.deleteTitle": "Delete this listing?",
  "listings.deleteBody":
    "This can't be undone. The listing will be removed from the app and the database.",
  "listings.deleteConfirm": "Delete",
  "listings.deleteCancel": "Cancel",
  "listings.deleting": "Deleting…",
  "listings.deleteFailed": "Couldn't delete the listing. Try again.",

  // Report / block (L6)
  "report.available": "Available",
  "report.makeOffer": "Maker an offer",
  "report.reserve": "Reserve now",
  "report.aiTag": "Some questions can be answered by our AI agent",
  "report.boxieHi":
    "Hi! Ask anything about the desk. If it’s already in the listing, I’ll answer right away.",
  "report.write": "Write a message...",
  "report.closeAria": "Close and go back to your profile",
  "report.chatAbout": "Chat about TONSTAD - Office desk",
  "report.report": "Report João",
  "report.reportSub": "Tell us what happened. It stays private.",
  "report.block": "Block João",
  "report.blockSub": "He can’t message you or see your listings",
  "report.viewProfile": "View profile",
  "report.viewSub": "★ 4.7 · 9 reviews",

  // Report reason (L7)
  "motivo.title": "Report João Pedro",
  "motivo.reasonGroup": "Reason for the report",
  "motivo.boxie":
    "I’m sorry this happened. Tell me what’s going on. João won’t know who reported him.",
  "motivo.reason": "Reason",
  "motivo.reason1": "Scam or fake listing",
  "motivo.reason2": "Rude or unsafe",
  "motivo.reason3": "No-show",
  "motivo.reason4": "Not as described",
  "motivo.reason5": "Something else",
  "motivo.what": "What happened",
  "motivo.note":
    "He kept messaging after I declined his offer and got rude when I said no.",
  "motivo.evidence": "Evidence (optional)",
  "motivo.addShots": "+ Add screenshots",
  "motivo.chatAttached": "The chat is attached for you",
  "motivo.blockNow": "Also block João now",
  "motivo.unblock": "You can unblock him later",
  "motivo.private": "Private · reviewed within 24 h",
  "motivo.send": "Send report",
  "motivo.addPhoto": "Add a photo",
  "motivo.addGallery": "Add from gallery",
  "motivo.dictate": "Dictate",
  "motivo.sendNote": "Send note",
  "motivo.attach": "Attach a photo",
  "motivo.sendMsg": "Send message",
  "motivo.ask": "Ask Boxie anything",

  // Report sent (L8)
  "retorno.title": "Report sent",
  "retorno.noticeTitle": "Report sent",
  "retorno.noticeBody": "Thanks, Marta. Our team reviews it within 24 h.",
  "retorno.noticeBodyNamed":
    "Thanks, {name}. Our team reviews it within 24 h.",
  "retorno.noticeBodyNoName": "Thanks. Our team reviews it within 24 h.",
  "retorno.boxie":
    "I’ve blocked João, so he can’t message you or see your listings. I’ll tell you here when the review is done.",
  "retorno.next": "What happens next",
  "retorno.step1": "1. We review the chat",
  "retorno.step1sub": "Your name is never shared",
  "retorno.step2": "2. We act if needed",
  "retorno.step2sub": "A warning, removed listings or a closed account",
  "retorno.step3": "3. You get the outcome",
  "retorno.step3sub": "In Notifications, usually within 24 h",
  "retorno.back": "Back to chats",

  // Sell flow — shell
  "sell.close": "Close",
  "sell.title": "Sell an item",
  "sell.analyzing": "Boxie’s on it",
  "sell.analyzingSub":
    "Analysing your item and writing your listing. Just check it over.",
  "sell.loading": "Loading…",
  "sell.great":
    "Great! Upload the pictures. I'll analyse them, suggest your post, and we'll review it together.",

  // Photos step (5a/6a/8a)
  "photos.error": "Error",
  "photos.errorTitle": "I couldn’t read those photos",
  "photos.errorBody":
    "Try again in daylight, showing the whole item or fill in the details yourself.",
  "photos.fillManually": "Fill in the details yourself",
  "photos.add": "Add 2–5 photos",
  "photos.addSub":
    "The whole item, the back, and any marks. Messy rooms are fine.",
  "photos.take": "Take photos",
  "photos.gallery": "Gallery",
  "photos.remove": "Remove photo {n}",
  "photos.alt": "Photo {n} of your item",
  "photos.none": "No photos uploaded yet",
  "photos.one": "1 photo uploaded",
  "photos.many": "{count} photos uploaded",
  "photos.tip": "Tip: add one of the back and any scratches",
  "photos.cantHelp":
    "I can't help with that here — in this step I'm only handling your sale. Would you like to find something or give something away?",
  "photos.noCamera":
    "Camera isn’t available here — choose photos from your gallery instead.",
  "photos.readError": "One photo couldn’t be read. Try another one.",
  "photos.notFurniture":
    "I couldn’t spot a piece of furniture in these photos — could you try another one? A clear photo of the whole item works best.",
  "photos.angles": "Take 2–5 angles. Boxie does the rest.",
  "photos.openGallery": "Open gallery",
  "photos.closeCamera": "Close camera",
  "photos.chooseGallery": "Choose photos from your gallery",
  "photos.next": "Next",
  "photos.takePhoto": "Take a photo",
  "photos.preview": "Camera preview",

  // Review steps (9a–15a)
  "review.step1": "Suggested detailed",
  "review.step2": "Condition",
  "review.step3": "Suggested price",
  "review.step4": "Pick-up date",
  "review.step5": "Pick-up date",
  "review.stepOf": "Step {n} of 5",
  "review.msg1": "Furniture identified. If you need to change anything, tap Edit.",
  "review.msg1NoAnalysis":
    "I couldn't analyse the photos — the AI service is busy. Fill in your furniture's details below to continue.",
  "review.msg2": "Does the condition look right?",
  "review.msg3":
    "Here's what sideboards like yours sold in Stoop. Drag to set your price and your lowest.",
  "review.msg4":
    "Lovely. When are you around for buyers to collect it? Or tell me when you need it gone.",
  "review.msg5": "Which times suit you on those days?",
  "review.sub2":
    "Buyers see these answers on the listing — it builds trust.",
  "review.sub5":
    "Pick at least one per day. I'll make sure two buyers never book the same slot.",
  "review.noComps":
    "I couldn't find similar items for sale, so you'll set your own price below.",
  "review.confirm": "Confirm",
  "review.noDays": "No days yet",
  "review.editDetails": "Edit details",
  "review.editSub": "Change anything I got wrong. I’ll keep the rest.",
  "review.title": "Title",
  "review.description": "Description",
  "review.category": "Category",
  "review.brand": "Brand",
  "review.material": "Material",
  "review.condition": "Condition",
  "review.size": "Size · H × W × D (cm)",
  "review.height": "Height",
  "review.width": "Width",
  "review.depth": "Depth",
  "review.estimated": "Estimated from your photos ·",
  "review.measure": "Measure with camera",
  "review.cancel": "Cancel",
  "review.save": "Save changes",
  "review.edit": "Edit",
  "review.continue": "Continue",
  "review.back": "Back",
  "review.catLabel": "Category",
  "review.condLabel": "Condition · {condition}",
  "review.conditionTile": "{condition}, {bars} of 5",
  "review.matLabel": "Material",
  "review.sizeLabel": "H × W × D · est.",
  "review.area": "{place} · area only",
  "review.priceRange": "Price range",
  "review.noRange":
    "Boxie couldn’t find similar items for sale, so there’s no price range yet. Set your own price.",
  "review.dragPrice": "Drag to set your price and your lowest",
  "review.similarListings": "{count} similar listings",
  "review.original": "Original Price",
  "review.lowest": "Lowest",
  "review.editPrice": "Edit price",
  "review.handleOffers": "Let Boxie handle offers",
  "review.handleOffersSub":
    "Yes from {lowest}, counter below. Buyers never see it.",
  "review.lowestAlert": "The lowest has to be below the asking price.",
  "review.originalLabel": "Original price",
  "review.lowestLabel": "Lowest",
  "review.sheetNext": "Next",
  "review.closeSheet": "Close edit price",
  "review.quickCheck": "Quick check",
  "review.stable": "Is it stable?",
  "review.stableSub": "Wobbly items get fewer offers",
  "review.smoke": "Smoke-free home?",
  "review.smokeSub": "Shown on the listing",
  "review.pet": "Pet-free home?",
  "review.petSub": "Shown on the listing",
  "review.urgency": "I need it gone…",
  "review.around": "I’m around on",
  "review.pickUrgencyFirst": "Pick when you need it gone first — the days will show here.",
  "review.noRushNote": "No specific days — the buyer will arrange pickup with you by message.",
  "review.anyTime": "Any time",
  "review.mornings": "Mornings",
  "review.afternoons": "Afternoons",
  "review.evenings": "Evenings",
  "review.pickTime": "Pick at least one time for {day}.",
  "review.assistantDown":
    "I couldn't reach the assistant right now — try the fields below.",

  // Action tray
  "tray.continue": "Continue",

  // Donate flow (Figma K · Doar, 114:11802)
  "donate.greet": "Hi! What would you like to do today?",
  "donate.askPhotos":
    "Lovely! Add a few photos and I'll suggest the best place for it.",
  "donate.whereGo": "Where should it go?",
  "donate.recNeighbour":
    "It's in good shape and {count} people nearby are looking for {items}. Giving it to a neighbour is the fastest way.",
  "donate.recCharity":
    "It's in {condition} shape — a charity shop nearby can take it and find it a new home.",
  "donate.recCity":
    "It's not in a shape to reuse, so the city collection is the honest option — everything it collects is destroyed, not reused.",
  "donate.neighbour": "A neighbour",
  "donate.neighbourSub": "Free on Stoop · recommended",
  "donate.neighbourSubCount":
    "{count} nearby · Free on Stoop · recommended",
  "donate.neighboursTitle": "Neighbours nearby",
  "donate.neighboursSub":
    "These Stoops users are near you — your item will be free for them to find.",
  "donate.neighboursNone": "No neighbours nearby yet",
  "donate.neighboursNoneSub":
    "Your item will still be free on Stoop for anyone to find.",
  "donate.neighboursNoLocation":
    "Add your location to find neighbours nearby.",
  "donate.neighboursLoading": "Finding neighbours nearby…",
  "donate.neighboursUnavailable":
    "Couldn't load nearby users yet — your item will still be free on Stoop.",
  "donate.setLocation": "Set my location",
  "donate.charity": "Charity shop",
  "donate.charitySub": "{count} within 2 km",
  "donate.city": "City collection (monos)",
  "donate.citySub": "Last option · not reused",
  "donate.howSee": "How people will see it",
  "donate.free": "Free",
  "donate.publishFree": "Publish for free",
  "donate.charityShops": "Charity shops",
  "donate.shopPickup": "accepts {items} · pick-up available",
  "donate.shopDropoff": "drop-off only",
  "donate.howGetThere": "How will it get there?",
  "donate.dropOff": "I'll drop it off",
  "donate.pickUp": "They pick it up",
  "donate.when": "When?",
  "donate.confirmMsg": "They'll confirm by message",
  "donate.confirmSub": "Usually within 1–2 days.",
  "donate.sendRequest": "Send request",
  "donate.cityCollection": "City collection",
  "donate.cityTitle": "Lisbon's bulky-item collection",
  "donate.cityBody":
    "It's free and easy to book, but everything collected is destroyed, not reused.",
  "donate.cityWarnTitle": "Try giving it away first?",
  "donate.cityWarnBody": "{count} people nearby are looking for {items}.",
  "donate.bookCity": "Book city collection",
  "donate.giveInstead": "Give it away instead",
  "donate.doneTitle": "Thanks for giving it a second life",
  "donate.doneSub": "We'll remind you the day before the pickup.",

  // Preview / It's live (16a)
  "preview.live": "It’s live",
  "preview.liveTag": "LIVE ON STOOP",
  "preview.liveTitle": "Your sideboard is live!",
  "preview.liveSub": "Buyers nearby can see it.",
  "preview.liveMsg":
    "Your ad is now visible to people in your neighborhood. I’ll let you know if there are any offers on it.",
  "preview.pickup": "Pickup {days}",
  "preview.goneBy": "Gone by {date}",
  "preview.viewPost": "View post",
  "preview.backHome": "Back to home",
  "preview.title": "Preview",
  "preview.titleSub": "How buyers will see it",
  "preview.openOffers": "Open to offers",
  "preview.seller": "Seller",
  "preview.sellerSince": "On Stoop since {year}",
  "preview.details": "Details",
  "preview.cat": "Category",
  "preview.cond": "Condition",
  "preview.brand": "Brand",
  "preview.weight": "Weight",
  "preview.dims": "Dimensions",
  "preview.pickupLabel": "Pickup",
  "preview.location": "Location",
  "preview.goodChip": "Good, small chip on top",
  "preview.sellerLine": "★ 4.9 · 12 sales · always on time",
  "preview.notPublic":
    "This is what buyers will see. Nothing is public yet.",
  "preview.edit": "Edit",
  "preview.upload": "Upload item",
  "preview.saveChanges": "Save changes",
  "preview.savedTitle": "Your changes are live!",
  "preview.savedMsg":
    "Your listing is updated — buyers see the new details now.",
  "preview.backReview": "Back to review",

  // 404
  "notfound.title": "Page not found",
  "notfound.body": "This page does not exist or was removed.",
  "notfound.back": "Back to home",

  // Auth — onboarding (Figma section A · Onboarding & login + A2 flow)
  "auth.loginTitle": "Log in",
  "auth.loginHeading": "Log in to message the seller",
  "auth.loginSub": "You'll come right back to this listing.",
  "auth.login": "Log in",
  "auth.loggingIn": "Logging in…",
  "auth.emailOrUsername": "Email or username",
  "auth.password": "Password",
  "auth.showPassword": "Show password",
  "auth.hidePassword": "Hide password",
  "auth.forgotPassword": "Forgot password?",
  "auth.createAccount": "Create account",
  "auth.errorEyebrow": "Error",
  "auth.infoEyebrow": "Info",
  "auth.wrongCredentials": "Wrong email or password",
  "auth.wrongCredentialsBody":
    "Just signed up? Activate your account from the link we emailed you.",
  "auth.notConfirmed": "Account not activated yet",
  "auth.notConfirmedBody":
    "Click the activation link we emailed you, or ask for a new one.",
  "auth.resendLink": "Resend the link",
  "auth.linkResent": "Link sent — check your inbox",
  "auth.setupEyebrow": "Setup",
  "auth.setupTitle": "Supabase is not connected yet",
  "auth.setupBody":
    "Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local, then restart the server.",
  "auth.signupTitle": "Create account",
  "auth.signupHeading": "Create your account",
  "auth.signupSub":
    "It only takes a minute — and your account activates by email.",
  "auth.createAccountBtn": "Create account",
  "auth.creatingAccount": "Creating account…",
  "auth.username": "Username",
  "auth.fullName": "Full name",
  "auth.fullNamePlaceholder": "Marta Silva",
  "auth.birthDate": "Date of birth",
  "auth.email": "Email",
  "auth.required": "This field is required",
  "auth.usernameFormat": "3–20 letters, numbers or _",
  "auth.usernameTaken": "That username is already taken",
  "auth.birthDatePast": "Enter a date in the past",
  "auth.emailInvalid": "Enter a valid email",
  "auth.emailRegistered":
    "That email already has an account — try logging in",
  "auth.passwordWeak": "Use at least 8 characters",
  "auth.signupFailed":
    "Something went wrong creating the account. Try again.",
  "auth.signupFailedTitle": "Couldn't create the account",
  "auth.rateLimited":
    "Too many attempts — Supabase temporarily blocked signups. Wait a bit and try just once, without submitting several times.",
  "auth.rateLimitedTitle": "Too many attempts",
  "auth.networkErrorTitle": "No connection",
  "auth.networkError":
    "Check your internet connection and try again.",
  "auth.resendFailedTitle": "Couldn't resend the link",
  "auth.resendFailed":
    "We couldn't resend the activation link. Try again.",
  "auth.linkInvalid": "This link doesn't work anymore",
  "auth.linkInvalidBody":
    "It may have expired or already been used. Ask for a new one from the login screen.",
  "auth.haveAccount": "Already have an account? Log in",
  "auth.checkEmail": "Check your email",
  "auth.checkEmailBody":
    "We sent an activation link to {email}. Your account only becomes active after you click it.",
  "auth.fixEmail": "Wrong email? Fix it",
  "auth.locationHeading": "Find furniture near you",
  "auth.locationSub":
    "With your location I'll show finds from your neighbourhood first and how far each pickup is.",
  "auth.allowLocation": "Allow location",
  "auth.locating": "Getting your location…",
  "auth.notNow": "Not now",
  "auth.noProblem": "No problem!",
  "auth.noProblemSub": "You can still browse everything on Stoop.",
  "auth.turnOnLater": "You can turn it on later",
  "auth.turnOnLaterBody":
    "Go to You › Settings › Location whenever you like.",
  "auth.locationInsecureBody":
    "This test address can't share your location — it needs localhost or HTTPS. Turn it on later on your computer; it will be saved to your account.",
  "auth.continue": "Continue",
  "auth.resetHeading": "Reset your password",
  "auth.resetSub":
    "Enter the email for your account and we'll send you a link to choose a new password.",
  "auth.sendResetLink": "Send reset link",
  "auth.sending": "Sending…",
  "auth.resetEmailBody":
    "We sent a password reset link to {email}. It expires in one hour.",
  "auth.resetFailed":
    "We couldn't send the reset link. Check the email and try again.",
  "auth.backToLogin": "Back to log in",
  "auth.newPasswordHeading": "Choose a new password",
  "auth.newPasswordSub": "At least 8 characters.",
  "auth.newPassword": "New password",
  "auth.confirmPassword": "Confirm password",
  "auth.savePassword": "Save new password",
  "auth.saving": "Saving…",
  "auth.passwordMismatch": "The passwords don't match",
  "auth.passwordWeakTitle": "Check your password",
  "auth.updateFailed": "We couldn't update the password. Try again.",
  "auth.passwordUpdated": "Password updated",
  "auth.passwordUpdatedBody": "You can log in with your new password now.",
  "auth.confirming": "Confirming your email…",
  "auth.linkExpired": "This link has expired",
  "auth.linkExpiredBody": "Ask for a new link and try again.",
  "auth.signedInToast": "You're in",
} as const;

export type TranslationKey = keyof typeof en;

const pt: Record<TranslationKey, string> = {
  "nav.main": "Navegação principal",
  "nav.home": "Início",
  "nav.picks": "Guardados",
  "nav.sell": "Vender um artigo",
  "nav.chats": "Conversas",
  "nav.you": "Tu",

  "common.continue": "Continuar",
  "common.back": "Voltar",
  "common.cancel": "Cancelar",
  "common.save": "Guardar alterações",
  "common.edit": "Editar",
  "common.close": "Fechar",
  "common.confirm": "Confirmar",
  "common.next": "Seguinte",
  "common.loading": "A carregar…",

  "home.ariaHome": "Stoop. — início",
  "home.ariaLocation": "Localização: {name}. Mudar localização",
  "home.heading1": "Bons achados,",
  "home.heading2": "perto de ti.",
  "home.ariaProfile": "O teu perfil, {name}",
  "home.ariaProfileNoName": "O teu perfil",
  "home.seeAll": "Ver todos",
  "home.finds": "os achados →",
  "home.noListings": "Ainda não há anúncios — publica o teu primeiro artigo.",
  "home.mosaicLabel": "Bons achados perto de ti",

  "explore.back": "Voltar ao início",
  "explore.nearYou": "Perto de ti",
  "explore.loading": "A carregar achados…",
  "explore.searchLabel": "Pesquisar móveis",
  "explore.searchPlaceholder": "Uma secretária com 100 cm…",
  "explore.filterLabel": "Filtrar por categoria",
  "explore.noResults": "Nenhum achado corresponde a estes filtros.",
  "explore.resultsOne": "1 achado perto de ti",
  "explore.resultsOther": "{count} achados perto de ti",
  "explore.nothingFound": "Ainda não há nada.",
  "explore.tryAnother": "Tenta outra pesquisa ou limpa os filtros.",
  "explore.seeAllFinds": "Ver todos os achados",
  "explore.catAll": "Todos",
  "explore.rangeTitle": "Raio de pesquisa",
  "explore.rangeSub": "A que distância de ti procurar.",
  "explore.rangeDone": "Concluir",

  "picks.title": "Os teus guardados",
  "picks.filters": "Filtros dos guardados",
  "picks.items": "Artigos",
  "picks.alerts": "Alertas",
  "picks.noAlerts": "Ainda não há alertas.",
  "picks.alertsBody":
    "A Boxie avisa-te aqui quando um achado corresponder ao que pediste.",
  "picks.askBoxie": "Perguntar à Boxie",
  "picks.noPicks": "Ainda não há guardados.",
  "picks.noPicksBody": "Toca no coração de um achado para o guardares aqui.",
  "picks.seeAllFinds": "Ver todos os achados",

  "detail.back": "Voltar aos achados",
  "detail.photos": "Foto 1 de 4",
  "detail.openToOffers": "Aceita ofertas",
  "detail.description": "Sobre",
  "detail.details": "Detalhes",
  "detail.cat": "Categoria",
  "detail.cond": "Condição",
  "detail.brand": "Marca",
  "detail.weight": "Peso",
  "detail.dims": "Dimensões",
  "detail.pickup": "Levantamento",
  "detail.location": "Localização",
  "detail.pickupMap": "Local de recolha",
  "detail.pickupMapArea": "{place} · só a zona",
  "detail.makeOffer": "Fazer uma oferta",
  "detail.askSeller": "Perguntar ao vendedor",
  "offer.title": "Fazer uma oferta",
  "offer.close": "Fechar",
  "offer.itemPrice": "Preço do artigo: {price}",
  "offer.tenOff": "10% de desconto",
  "offer.twentyOff": "20% de desconto",
  "offer.custom": "Personalizado",
  "offer.customSub": "Define um preço",
  "offer.customAmount": "O valor da tua oferta",
  "offer.offerBtn": "Fazer oferta",
  "offer.message": "Gostava de oferecer {amount} por este artigo.",
  "offer.accepted":
    "Oferta aceite! {amount} serve para {title}. O levantamento é em {location} — {pickup}.",
  "offer.acceptedNoPickup":
    "Oferta aceite! {amount} serve para {title}. O vendedor confirma as horas do levantamento.",
  "offer.acceptedPick":
    "Oferta aceite! {amount} serve para {title}. Escolhe uma ou mais horas que te deem jeito — envio-as a {seller}.",
  "offer.sent":
    "A tua oferta de {amount} foi enviada a {seller}. Responde em breve.",
  "chat.openFailed":
    "Não foi possível abrir o chat. Corre o supabase/messages.sql no Supabase → SQL Editor.",
  "detail.viewListing": "Ver anúncio:",
  "detail.listingDetails": "Detalhes do anúncio",
  "detail.furniturePrefix": "Móveis",
  "detail.since": "Na Stoop desde {year} · {location}",
  "detail.sellerLine": "★ {rating} · {sales} vendas · sempre a tempo",

  "boxie.close": "Fechar o chat da Boxie",
  "boxie.welcomeTitle1": "O que queres fazer",
  "boxie.welcomeTitle2": "hoje, {name}?",
  "boxie.welcomeTitle2NoName": "hoje?",
  "boxie.welcomeSub": "Sou a Boxie. Eu trato das partes chatas.",
  "boxie.sell": "Vender algo",
  "boxie.find": "Encontrar algo",
  "boxie.give": "Oferecer algo",
  "boxie.pickerSub": "Tira uma foto e eu escrevo o anúncio",
  "boxie.addPhotos": "Adicionar fotos",
  "boxie.thinking": "A Boxie está a pensar…",
  "boxie.loading": "A carregar a Boxie…",
  "boxie.newChat": "Nova conversa",
  "boxie.jumpToLatest": "Ir para a mais recente",
  "boxie.findMsg": "Estou à procura de algo",
  "boxie.giveMsg": "Quero oferecer algo",
  "boxie.askWhat": "O que estás à procura?",
  "boxie.findFound": "Encontrei isto perto de ti:",
  "boxie.findRelaxed": "Nada exatamente assim, mas estes são parecidos:",
  "boxie.findNone":
    "Não encontrei nada assim perto de ti neste momento. Diz-me o orçamento ou a zona e eu continuo à procura.",

  "composer.ask": "Pergunta o que quiseres à Boxie",
  "composer.attach": "Anexar uma foto",
  "composer.takePhoto": "Tirar foto",
  "composer.fromGallery": "Adicionar da galeria",
  "composer.closeAttach": "Fechar opções de foto",
  "composer.send": "Enviar mensagem",
  "composer.dictate": "Ditar uma mensagem",
  "composer.write": "Escreve uma mensagem…",

  "chat.title": "Conversas",
  "chat.filters": "Filtros das conversas",
  "chat.all": "Todos",
  "chat.unread": "Não lidas",
  "chat.favorites": "Favoritas",
  "chat.empty": "Ainda não tens conversas",
  "chat.emptyHint":
    "Toca em “Perguntar ao vendedor” num anúncio para começares a conversar.",
  "chat.noUnread": "Não há conversas por ler",
  "chat.noFavorites": "Ainda não há conversas favoritas",
  "chat.notFound": "Esta conversa não existe ou não é tua.",
  "chat.backToChats": "Voltar às conversas",
  "chat.sayHi": "Diz olá a {name} — pergunta sobre o móvel.",
  "chat.boxiePickup": "O levantamento é em {location} — {pickup}.",
  "chat.boxiePickupNoTime":
    "O levantamento é em {location}. O vendedor confirma as horas.",
  "chat.pickPrompt":
    "Escolhe uma ou mais horas que te deem jeito. Envio-as a {seller}.",
  "chat.pickSent":
    "As tuas escolhas de dias foram enviadas a {seller}. Aguarda a resposta.",
  "chat.pickChosen": "{buyer} escolheu os seguintes dias",
  "chat.boxieOfferNotify":
    "Vou passar a tua oferta a {seller}, que responde aqui.",
  "chat.boxieOffersOff":
    "{seller} não aceita ofertas neste anúncio.",
  "chat.reserveMessage": "Quero reservar este artigo.",

  "convo.back": "Voltar às conversas",
  "convo.online": "Online",
  "presence.recent": "Visto recentemente",
  "presence.lastSeen": "Visto pela última vez {when}",
  "presence.whenMin": "há {n} min",
  "presence.whenHour": "há {n} h",
  "presence.whenDay": "há 1 dia",
  "presence.whenDays": "há {n} dias",
  "presence.whenLong": "há muito tempo",
  "convo.options": "Opções da conversa",
  "convo.makeOffer": "Fazer uma oferta",
  "convo.reserve": "Reservar já",
  "convo.aiTag":
    "Algumas perguntas podem ser respondidas pelo nosso agente de IA",
  "convo.confirm": "Confirmar",
  "convo.pickTimes": "Escolhe uma ou mais horas",
  "convo.pickupDone": "Levantamento feito",
  "convo.cameUp": "Surgiu um imprevisto",
  "convo.reminderTitle": "Lembrete — levantamento {slot}",
  "convo.reminderBody":
    "{location}. Traz ajuda se puderes, a secretária é pesada!",
  "convo.pickupQuestion": "Onde posso levantar a secretária?",
  "convo.pickPrompt":
    "Escolhe uma ou mais horas que te deem jeito. Eu envio-as ao João Pedro.",
  "convo.sent":
    "As tuas escolhas já foram enviadas ao João Pedro. Aguarda a resposta dele.",
  "convo.confirmed":
    "Levantamento confirmado: {slot}, {location}. A secretária está agora reservada para ti — lembro-te no dia anterior.",
  "convo.complete":
    "Levantamento concluído — diverte-te com {title}! Esta conversa está encerrada.",
  "convo.reschedule":
    "Sem problema — escolhe novas horas e eu envio-as ao João Pedro.",

  "perfil.hi": "Olá, Marta",
  "perfil.rehomed": "Reutilizados: 12",
  "perfil.rehomedCount": "Reutilizados: {n}",
  "perfil.planActive": "Anúncios ativos: {n}",
  "perfil.planSaved": "Achados guardados: {n}",
  "perfil.planUnread": "Mensagens não lidas: {n}",
  "perfil.planEmpty": "Boxie ainda não tem planos para hoje",
  "perfil.planSellFirst": "Vende o teu primeiro artigo",
  "perfil.ariaCard":
    "{name}, verificada, 4,9 estrelas, 98 por cento a tempo, 23 avaliações. Ver perfil público.",
  "perfil.verified": "Verificada",
  "perfil.ratingLine": "★ 4.9 · 98% a tempo · 23 avaliações",
  "perfil.plan": "O plano da Boxie para hoje",
  "perfil.planDesk": "Secretária de carvalho · 300 m",
  "perfil.planBed": "Levantamento da cama 11:00",
  "perfil.planOffers": "2 novas ofertas",
  "perfil.planLamp": "Candeeiro grátis por perto",
  "perfil.planMessage": "1 mensagem sem resposta",
  "perfil.planRain": "Chuva: traz uma capa",
  "perfil.account": "A tua conta",
  "perfil.listings": "Os teus anúncios",
  "perfil.offerBadge": "1 oferta",
  "perfil.history": "Histórico",
  "perfil.notifications": "Notificações",
  "perfil.notifBadge": "2 novas",
  "perfil.settings": "Definições",
  "perfil.help": "Ajuda e segurança",
  "perfil.editTitle": "Editar perfil",
  "perfil.saveFailed": "Não foi possível guardar as alterações. Tenta de novo.",

  "publico.title": "Perfil público",
  "publico.since": "Arroios, Lisboa · Na Stoop desde 2025",
  "publico.sinceUser": "{place} · Na Stoop desde {year}",
  "publico.noReviews": "Ainda sem avaliações",
  "publico.verified": "Verificada",
  "publico.onTime": "Normalmente a tempo",
  "publico.rating": "Avaliação",
  "publico.onTimeStat": "A tempo",
  "publico.rehomed": "Reutilizados",
  "publico.reviews": "Avaliações",
  "publico.reviewsTitle": "Avaliações",
  "publico.seeAll": "Ver as 23",
  "publico.review1meta": "★★★★★ · Comprou uma secretária · nov 2026",
  "publico.review1":
    "A secretária já estava pronta quando cheguei e ela ajudou-me a carregá-la. Muito fácil.",
  "publico.review2meta": "★★★★☆ · Comprou uma cadeira · out 2026",
  "publico.review2":
    "A cadeira é confortável e elegante, mas demorou um pouco mais a chegar do que esperava.",
  "publico.review3meta": "★★★★★ · Comprou uma estante · set 2026",
  "publico.review3":
    "Qualidade excelente e muito fácil de montar. Perfeita para a minha sala de estar!",
  "publico.share": "Partilhar perfil",
  "publico.edit": "Editar perfil",

  "historico.title": "Histórico",
  "historico.empty": "Ainda sem histórico",
  "historico.rehomed": "Reutilizados",
  "historico.saved": "Poupados",
  "historico.landfill": "Salvos do lixo",
  "historico.filter": "Filtrar histórico",
  "historico.all": "Todos",
  "historico.received": "Recebidos",
  "historico.donated": "Doados",
  "historico.sold": "Vendidos",
  "historico.dec": "Dezembro 2026",
  "historico.nov": "Novembro 2026",
  "historico.row1": "Vendido · €130 · 2 dez",
  "historico.row2": "Recebido · €85 · 1 dez",
  "historico.row3": "Recebido · €170 · 18 nov",
  "historico.row4": "Doado ao Rui · 9 nov",

  "notif.title": "Notificações",
  "notif.empty": "Ainda sem notificações",
  "notif.today": "Hoje",
  "notif.earlier": "Antes",
  "notif.success": "Sucesso",
  "notif.warning": "Aviso",
  "notif.pickupTitle": "Levantamento amanhã, 11:00",
  "notif.pickupBody":
    "Cama de cerejeira · Rua de São Bento 12. Volto a lembrar-te de manhã.",
  "notif.offerTitle": "Nova oferta: €80",
  "notif.offerMeta": "Secretária TONSTAD · da Ana · há 10 min",
  "notif.boxieText":
    "Respondi a 2 perguntas sobre o teu aparador com o que me disseste antes.",
  "notif.boxieSub": "Aparador verde-sálvia · há 1 h",
  "notif.backTitle": "De volta à Stoop",
  "notif.backMeta":
    "A secretária de carvalho que guardaste está disponível outra vez · Ontem",
  "notif.reportTitle": "A tua denúncia foi analisada",
  "notif.reportBody":
    "Removemos o anúncio que denunciaste. Obrigada por manteres a Stoop segura.",
  "notif.all": "Todos",
  "notif.pickup": "Recolha",
  "notif.delivery": "Entrega",
  "notif.offers": "Ofertas",
  "notif.saved": "Guardados",

  "settings.title": "Definições",
  "settings.privacy": "Privacidade e localização",
  "settings.useLocation": "Usar a minha localização",
  "settings.useLocationSub": "Mostra primeiro os achados perto de ti",
  "settings.locationError":
    "Não foi possível obter a tua localização. Verifica a permissão de localização do browser para este site e tenta outra vez.",
  "settings.locationInsecure":
    "A localização precisa de um endereço seguro (localhost ou HTTPS) — este endereço de teste não a pode partilhar. Liga-a no computador; fica guardada na tua conta.",
  "settings.locationDetected": "Detetado: {place}",
  "settings.locationDetectedAccuracy":
    "Detetado: {place} · precisão de ±{accuracy}",
  "settings.distance": "Mostrar distância aproximada",
  "settings.distanceSub": "Os outros veem “600 m”, nunca a tua rua",
  "settings.radius": "Raio de pesquisa",
  "settings.boxie": "Boxie",
  "settings.autoReplies": "Respostas automáticas",
  "settings.autoRepliesSub":
    "A Boxie responde com o que já está no teu anúncio",
  "settings.knows": "O que a Boxie sabe",
  "settings.knowsSub": "14 respostas guardadas das tuas conversas",
  "settings.knowsSubCount": "{n} respostas guardadas das tuas conversas",
  "settings.more": "Mais",
  "settings.notifications": "Notificações",
  "settings.notificationsSub": "Ofertas, perguntas, lembretes",
  "settings.logout": "Terminar sessão",
  "settings.language": "Idioma",
  "settings.maxDistance": "Distância máxima",
  "settings.furtherAway":
    "Mostrar anúncios mais longe se houver poucos por perto",

  // Os teus anúncios (1e.1)
  "listings.title": "Os teus anúncios",
  "listings.sub": "{active} ativos · {reserved} reservados",
  "listings.views": "Visualizações",
  "listings.saves": "Guardados",
  "listings.offers": "Ofertas",
  "listings.chats": "Conversas",
  "listings.active": "Ativos · {n}",
  "listings.sold": "Vendidos",
  "listings.expired": "Expirados",
  "listings.boxie":
    "O teu anúncio da cama expira em 3 dias. Camas parecidas por perto foram vendidas por €160. Queres que eu o renove por esse preço?",
  "listings.renew": "Renovar por €160",
  "listings.keep": "Manter €180",
  "listings.sellNew": "Vender algo novo",
  "listings.empty": "Ainda não publicaste nada",
  "listings.options": "Mais opções",
  "listings.edit": "Editar",
  "listings.delete": "Excluir",
  "listings.deleteTitle": "Excluir este anúncio?",
  "listings.deleteBody":
    "Isto não pode ser desfeito. O anúncio será removido da app e da base de dados.",
  "listings.deleteConfirm": "Excluir",
  "listings.deleteCancel": "Cancelar",
  "listings.deleting": "A excluir…",
  "listings.deleteFailed":
    "Não foi possível excluir o anúncio. Tenta novamente.",

  "report.available": "Disponível",
  "report.makeOffer": "Fazer uma oferta",
  "report.reserve": "Reservar já",
  "report.aiTag":
    "Algumas perguntas podem ser respondidas pelo nosso agente de IA",
  "report.boxieHi":
    "Olá! Pergunta o que quiseres sobre a secretária. Se já estiver no anúncio, respondo já.",
  "report.write": "Escreve uma mensagem…",
  "report.closeAria": "Fechar e voltar ao teu perfil",
  "report.chatAbout": "Conversa sobre a secretária TONSTAD",
  "report.report": "Denunciar o João",
  "report.reportSub": "Conta-nos o que aconteceu. É privado.",
  "report.block": "Bloquear o João",
  "report.blockSub":
    "Ele não pode enviar-te mensagens nem ver os teus anúncios",
  "report.viewProfile": "Ver perfil",
  "report.viewSub": "★ 4.7 · 9 avaliações",

  "motivo.title": "Denunciar o João Pedro",
  "motivo.reasonGroup": "Motivo da denúncia",
  "motivo.boxie":
    "Lamento que isto tenha acontecido. Conta-me o que se passa. O João não vai saber quem o denunciou.",
  "motivo.reason": "Motivo",
  "motivo.reason1": "Burla ou anúncio falso",
  "motivo.reason2": "Rude ou inseguro",
  "motivo.reason3": "Não apareceu",
  "motivo.reason4": "Não é como descrito",
  "motivo.reason5": "Outra coisa",
  "motivo.what": "O que aconteceu",
  "motivo.note":
    "Ele continuou a enviar mensagens depois de eu recusar a oferta e ficou rude quando eu disse não.",
  "motivo.evidence": "Provas (opcional)",
  "motivo.addShots": "+ Adicionar capturas de ecrã",
  "motivo.chatAttached": "A conversa já vai anexada",
  "motivo.blockNow": "Bloquear também o João agora",
  "motivo.unblock": "Podes desbloqueá-lo mais tarde",
  "motivo.private": "Privado · revisto em 24 h",
  "motivo.send": "Enviar denúncia",
  "motivo.addPhoto": "Adicionar uma foto",
  "motivo.addGallery": "Adicionar da galeria",
  "motivo.dictate": "Ditar",
  "motivo.sendNote": "Enviar nota",
  "motivo.attach": "Anexar uma foto",
  "motivo.sendMsg": "Enviar mensagem",
  "motivo.ask": "Pergunta o que quiseres à Boxie",

  "retorno.title": "Denúncia enviada",
  "retorno.noticeTitle": "Denúncia enviada",
  "retorno.noticeBody":
    "Obrigada, Marta. A nossa equipa analisa-a em 24 h.",
  "retorno.noticeBodyNamed":
    "Obrigado, {name}. A nossa equipa analisa-a em 24 h.",
  "retorno.noticeBodyNoName":
    "Obrigado. A nossa equipa analisa-a em 24 h.",
  "retorno.boxie":
    "Bloqueei o João, por isso ele não pode enviar-te mensagens nem ver os teus anúncios. Aviso-te aqui quando a análise estiver feita.",
  "retorno.next": "O que acontece a seguir",
  "retorno.step1": "1. Analisamos a conversa",
  "retorno.step1sub": "O teu nome nunca é partilhado",
  "retorno.step2": "2. Agimos se for preciso",
  "retorno.step2sub": "Um aviso, anúncios removidos ou uma conta encerrada",
  "retorno.step3": "3. Recebes o resultado",
  "retorno.step3sub": "Nas Notificações, normalmente em 24 h",
  "retorno.back": "Voltar às conversas",

  "sell.close": "Fechar",
  "sell.title": "Vender um artigo",
  "sell.analyzing": "A Boxie está a tratar disso",
  "sell.analyzingSub":
    "A analisar o teu artigo e a escrever o teu anúncio. Só tens de rever.",
  "sell.loading": "A carregar…",
  "sell.great":
    "Boa! Envia as fotos. Vou analisá-las, sugerir o teu anúncio e revemos tudo juntos.",

  "photos.error": "Erro",
  "photos.errorTitle": "Não consegui ler essas fotos",
  "photos.errorBody":
    "Tenta outra vez à luz do dia, a mostrar o artigo todo, ou preenche os dados manualmente.",
  "photos.fillManually": "Preencher os dados manualmente",
  "photos.add": "Adiciona 2–5 fotos",
  "photos.addSub":
    "O artigo todo, o verso e quaisquer marcas. Quartos desarrumados não fazem mal.",
  "photos.take": "Tirar fotos",
  "photos.gallery": "Galeria",
  "photos.remove": "Remover a foto {n}",
  "photos.alt": "Foto {n} do teu artigo",
  "photos.none": "Ainda não há fotos",
  "photos.one": "1 foto enviada",
  "photos.many": "{count} fotos enviadas",
  "photos.tip": "Dica: adiciona uma do verso e dos riscos",
  "photos.cantHelp":
    "Não posso ajudar com isso aqui — neste passo só trato da tua venda. Queres encontrar algo ou dar algo a alguém?",
  "photos.noCamera":
    "A câmara não está disponível aqui — escolhe fotos da tua galeria.",
  "photos.readError": "Uma foto não pôde ser lida. Tenta outra.",
  "photos.notFurniture":
    "Não consegui identificar um móvel nestas fotos — podes tentar outra? Uma foto nítida do móvel inteiro funciona melhor.",
  "photos.angles": "Tira 2–5 ângulos. A Boxie trata do resto.",
  "photos.openGallery": "Abrir a galeria",
  "photos.closeCamera": "Fechar a câmara",
  "photos.chooseGallery": "Escolher fotos da tua galeria",
  "photos.next": "Seguinte",
  "photos.takePhoto": "Tirar uma foto",
  "photos.preview": "Pré-visualização da câmara",

  "review.step1": "Detalhes sugeridos",
  "review.step2": "Condição",
  "review.step3": "Preço sugerido",
  "review.step4": "Data de levantamento",
  "review.step5": "Data de levantamento",
  "review.stepOf": "Passo {n} de 5",
  "review.msg1": "Móvel identificado. Se precisares de mudar alguma coisa, toca em Editar.",
  "review.msg1NoAnalysis":
    "Não consegui analisar as fotos — o serviço de IA está ocupado. Preenche as informações do teu móvel abaixo para continuares.",
  "review.msg2": "A condição parece certa?",
  "review.msg3":
    "É por isto que aparadores como o teu foram vendidos na Stoop. Arrasta para definires o preço e o mínimo.",
  "review.msg4":
    "Ótimo. Quando estás disponível para os compradores virem buscar? Ou diz-me quando precisas que saia daqui.",
  "review.msg5": "Que horas te dão jeito nesses dias?",
  "review.sub2":
    "Os compradores veem estas respostas no anúncio — cria confiança.",
  "review.sub5":
    "Escolhe pelo menos uma por dia. Eu garanto que dois compradores nunca reservam o mesmo horário.",
  "review.noComps":
    "Não encontrei artigos semelhantes à venda, por isso vais definir o teu próprio preço abaixo.",
  "review.confirm": "Confirmar",
  "review.noDays": "Ainda sem dias",
  "review.editDetails": "Editar detalhes",
  "review.editSub": "Muda o que eu percebi mal. Eu mantenho o resto.",
  "review.title": "Título",
  "review.description": "Descrição",
  "review.category": "Categoria",
  "review.brand": "Marca",
  "review.material": "Material",
  "review.condition": "Condição",
  "review.size": "Tamanho · A × L × P (cm)",
  "review.height": "Altura",
  "review.width": "Largura",
  "review.depth": "Profundidade",
  "review.estimated": "Estimado a partir das tuas fotos ·",
  "review.measure": "Medir com a câmara",
  "review.cancel": "Cancelar",
  "review.save": "Guardar alterações",
  "review.edit": "Editar",
  "review.continue": "Continuar",
  "review.back": "Voltar",
  "review.catLabel": "Categoria",
  "review.condLabel": "Condição · {condition}",
  "review.conditionTile": "{condition}, {bars} de 5",
  "review.matLabel": "Material",
  "review.sizeLabel": "A × L × P · est.",
  "review.area": "{place} · só a zona",
  "review.priceRange": "Intervalo de preços",
  "review.noRange":
    "A Boxie não encontrou artigos semelhantes à venda, por isso ainda não há intervalo de preços. Define o teu próprio preço.",
  "review.dragPrice": "Arrasta para definires o preço e o mínimo",
  "review.similarListings": "{count} anúncios semelhantes",
  "review.original": "Preço original",
  "review.lowest": "Mínimo",
  "review.editPrice": "Editar preço",
  "review.handleOffers": "Deixa a Boxie tratar das ofertas",
  "review.handleOffersSub":
    "Sim a partir de {lowest}, contraproposta abaixo. Os compradores nunca veem.",
  "review.lowestAlert": "O mínimo tem de ser inferior ao preço pedido.",
  "review.originalLabel": "Preço original",
  "review.lowestLabel": "Mínimo",
  "review.sheetNext": "Seguinte",
  "review.closeSheet": "Fechar a edição do preço",
  "review.quickCheck": "Verificação rápida",
  "review.stable": "É estável?",
  "review.stableSub": "Artigos instáveis recebem menos ofertas",
  "review.smoke": "Casa sem fumo?",
  "review.smokeSub": "Mostrado no anúncio",
  "review.pet": "Casa sem animais?",
  "review.petSub": "Mostrado no anúncio",
  "review.urgency": "Preciso que saia…",
  "review.around": "Estou por perto em",
  "review.pickUrgencyFirst": "Escolhe primeiro quando precisas que saia — os dias aparecem aqui.",
  "review.noRushNote": "Sem dias específicos — o comprador combina a recolha contigo por mensagem.",
  "review.anyTime": "A qualquer hora",
  "review.mornings": "De manhã",
  "review.afternoons": "À tarde",
  "review.evenings": "À noite",
  "review.pickTime": "Escolhe pelo menos uma hora para {day}.",
  "review.assistantDown":
    "Não consegui contactar o assistente agora — usa os campos abaixo.",

  "tray.continue": "Continuar",

  // Doar (Figma K · Doar, 114:11802)
  "donate.greet": "Olá! O que gostarias de fazer hoje?",
  "donate.askPhotos":
    "Adoro! Adiciona algumas fotos e eu sugiro o melhor destino.",
  "donate.whereGo": "Para onde deve ir?",
  "donate.recNeighbour":
    "Está em bom estado e há {count} pessoas por perto à procura de {items}. Dar a um vizinho é a forma mais rápida.",
  "donate.recCharity":
    "Está em estado {condition} — uma loja solidária por perto pode recebê-lo e encontrar-lhe uma nova casa.",
  "donate.recCity":
    "Não está em condições de ser reutilizado, por isso a recolha municipal é a opção honesta — tudo o que recolhe é destruído, não reutilizado.",
  "donate.neighbour": "Um vizinho",
  "donate.neighbourSub": "Grátis na Stoop · recomendado",
  "donate.neighbourSubCount":
    "{count} por perto · Grátis na Stoop · recomendado",
  "donate.neighboursTitle": "Vizinhos por perto",
  "donate.neighboursSub":
    "Estes utilizadores da Stoop estão perto de ti — o teu móvel será grátis para eles.",
  "donate.neighboursNone": "Ainda não há vizinhos por perto",
  "donate.neighboursNoneSub":
    "O teu móvel continuará grátis na Stoop para quem o encontrar.",
  "donate.neighboursNoLocation":
    "Adiciona a tua localização para encontrar vizinhos por perto.",
  "donate.neighboursLoading": "A procurar vizinhos por perto…",
  "donate.neighboursUnavailable":
    "Ainda não foi possível carregar os vizinhos por perto — o teu móvel continuará grátis na Stoop.",
  "donate.setLocation": "Definir a minha localização",
  "donate.charity": "Loja solidária",
  "donate.charitySub": "{count} a menos de 2 km",
  "donate.city": "Recolha municipal (monos)",
  "donate.citySub": "Última opção · não reutilizado",
  "donate.howSee": "Como as pessoas o vão ver",
  "donate.free": "Grátis",
  "donate.publishFree": "Publicar gratuitamente",
  "donate.charityShops": "Lojas solidárias",
  "donate.shopPickup": "aceita {items} · recolha disponível",
  "donate.shopDropoff": "só entrega",
  "donate.howGetThere": "Como é que chega lá?",
  "donate.dropOff": "Eu entrego",
  "donate.pickUp": "Eles recolhem",
  "donate.when": "Quando?",
  "donate.confirmMsg": "Confirmam por mensagem",
  "donate.confirmSub": "Normalmente dentro de 1–2 dias.",
  "donate.sendRequest": "Enviar pedido",
  "donate.cityCollection": "Recolha municipal",
  "donate.cityTitle": "Recolha de monos de Lisboa",
  "donate.cityBody":
    "É grátis e fácil de marcar, mas tudo o que é recolhido é destruído, não reutilizado.",
  "donate.cityWarnTitle": "E se o ofereceres primeiro?",
  "donate.cityWarnBody": "Há {count} pessoas por perto à procura de {items}.",
  "donate.bookCity": "Marcar recolha municipal",
  "donate.giveInstead": "Oferecer antes",
  "donate.doneTitle": "Obrigado por lhe dares uma segunda vida",
  "donate.doneSub": "Vamos lembrar-te no dia anterior à recolha.",

  "preview.live": "Está publicado",
  "preview.liveTag": "PUBLICADO NA STOOP",
  "preview.liveTitle": "O teu aparador está publicado!",
  "preview.liveSub": "Os compradores por perto já o podem ver.",
  "preview.liveMsg":
    "O teu anúncio já está visível para as pessoas do teu bairro. Aviso-te se houver alguma oferta.",
  "preview.pickup": "Levantamento {days}",
  "preview.goneBy": "Sai até {date}",
  "preview.viewPost": "Ver anúncio",
  "preview.backHome": "Voltar ao início",
  "preview.title": "Pré-visualização",
  "preview.titleSub": "Como os compradores o vão ver",
  "preview.openOffers": "Aceita ofertas",
  "preview.seller": "Vendedor",
  "preview.sellerSince": "Na Stoop desde {year}",
  "preview.details": "Detalhes",
  "preview.cat": "Categoria",
  "preview.cond": "Condição",
  "preview.brand": "Marca",
  "preview.weight": "Peso",
  "preview.dims": "Dimensões",
  "preview.pickupLabel": "Levantamento",
  "preview.location": "Localização",
  "preview.goodChip": "Bom, com uma lasca pequena em cima",
  "preview.sellerLine": "★ 4.9 · 12 vendas · sempre a tempo",
  "preview.notPublic":
    "É isto que os compradores vão ver. Ainda não está público.",
  "preview.edit": "Editar",
  "preview.upload": "Publicar artigo",
  "preview.saveChanges": "Guardar alterações",
  "preview.savedTitle": "As tuas alterações estão publicadas!",
  "preview.savedMsg":
    "O teu anúncio está atualizado — os compradores já veem os novos detalhes.",
  "preview.backReview": "Voltar à revisão",

  "notfound.title": "Página não encontrada",
  "notfound.body": "Esta página não existe ou foi removida.",
  "notfound.back": "Voltar ao início",

  // Auth — onboarding (secção A do Figma + fluxo A2)
  "auth.loginTitle": "Iniciar sessão",
  "auth.loginHeading": "Inicia sessão para enviar mensagem ao vendedor",
  "auth.loginSub": "Voltas logo a este anúncio.",
  "auth.login": "Iniciar sessão",
  "auth.loggingIn": "A iniciar sessão…",
  "auth.emailOrUsername": "Email ou nome de utilizador",
  "auth.password": "Palavra-passe",
  "auth.showPassword": "Mostrar palavra-passe",
  "auth.hidePassword": "Esconder palavra-passe",
  "auth.forgotPassword": "Esqueceste-te da palavra-passe?",
  "auth.createAccount": "Criar conta",
  "auth.errorEyebrow": "Erro",
  "auth.infoEyebrow": "Info",
  "auth.wrongCredentials": "Email ou palavra-passe errados",
  "auth.wrongCredentialsBody":
    "Acabaste de te registar? Ativa a conta a partir do link que te enviámos por email.",
  "auth.notConfirmed": "Conta ainda por ativar",
  "auth.notConfirmedBody":
    "Clica no link de ativação que te enviámos por email, ou pede um novo.",
  "auth.resendLink": "Reenviar o link",
  "auth.linkResent": "Link enviado — verifica a tua caixa de correio",
  "auth.setupEyebrow": "Configuração",
  "auth.setupTitle": "O Supabase ainda não está ligado",
  "auth.setupBody":
    "Adiciona NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY ao .env.local e reinicia o servidor.",
  "auth.signupTitle": "Criar conta",
  "auth.signupHeading": "Cria a tua conta",
  "auth.signupSub": "Demora um minuto — e a conta ativa-se por email.",
  "auth.createAccountBtn": "Criar conta",
  "auth.creatingAccount": "A criar conta…",
  "auth.username": "Nome de utilizador",
  "auth.fullName": "Nome completo",
  "auth.fullNamePlaceholder": "Marta Silva",
  "auth.birthDate": "Data de nascimento",
  "auth.email": "Email",
  "auth.required": "Este campo é obrigatório",
  "auth.usernameFormat": "3–20 letras, números ou _",
  "auth.usernameTaken": "Esse nome de utilizador já está em uso",
  "auth.birthDatePast": "Escolhe uma data no passado",
  "auth.emailInvalid": "Escreve um email válido",
  "auth.emailRegistered": "Esse email já tem conta — tenta iniciar sessão",
  "auth.passwordWeak": "Usa pelo menos 8 caracteres",
  "auth.signupFailed": "Algo correu mal ao criar a conta. Tenta de novo.",
  "auth.signupFailedTitle": "Não foi possível criar a conta",
  "auth.rateLimited":
    "Demasiadas tentativas — o Supabase bloqueou os registos temporariamente. Espera um pouco e tenta só uma vez, sem submeter várias vezes.",
  "auth.rateLimitedTitle": "Demasiadas tentativas",
  "auth.networkErrorTitle": "Sem ligação",
  "auth.networkError":
    "Verifica a tua ligação à internet e tenta de novo.",
  "auth.resendFailedTitle": "Não foi possível reenviar o link",
  "auth.resendFailed":
    "Não conseguimos reenviar o link de ativação. Tenta de novo.",
  "auth.linkInvalid": "Este link já não funciona",
  "auth.linkInvalidBody":
    "Pode ter expirado ou já ter sido usado. Pede um novo no ecrã de início de sessão.",
  "auth.haveAccount": "Já tens conta? Inicia sessão",
  "auth.checkEmail": "Verifica o teu email",
  "auth.checkEmailBody":
    "Enviámos um link de ativação para {email}. A conta só fica ativa depois de clicares nele.",
  "auth.fixEmail": "Email errado? Corrige-o",
  "auth.locationHeading": "Encontra móveis perto de ti",
  "auth.locationSub":
    "Com a tua localização mostro primeiro os achados do teu bairro e a distância de cada recolha.",
  "auth.allowLocation": "Permitir localização",
  "auth.locating": "A obter a tua localização…",
  "auth.notNow": "Agora não",
  "auth.noProblem": "Sem problema!",
  "auth.noProblemSub": "Podes continuar a ver tudo na Stoop.",
  "auth.turnOnLater": "Podes ligar mais tarde",
  "auth.turnOnLaterBody":
    "Vai a Tu › Definições › Localização quando quiseres.",
  "auth.locationInsecureBody":
    "Este endereço de teste não pode partilhar a tua localização — precisa de localhost ou HTTPS. Liga-a depois no computador; fica guardada na tua conta.",
  "auth.continue": "Continuar",
  "auth.resetHeading": "Repor a palavra-passe",
  "auth.resetSub":
    "Escreve o email da tua conta e enviamos-te um link para escolheres uma nova palavra-passe.",
  "auth.sendResetLink": "Enviar link de reposição",
  "auth.sending": "A enviar…",
  "auth.resetEmailBody":
    "Enviámos um link de reposição para {email}. Expira dentro de uma hora.",
  "auth.resetFailed":
    "Não conseguimos enviar o link. Verifica o email e tenta de novo.",
  "auth.backToLogin": "Voltar ao início de sessão",
  "auth.newPasswordHeading": "Escolhe uma nova palavra-passe",
  "auth.newPasswordSub": "Pelo menos 8 caracteres.",
  "auth.newPassword": "Nova palavra-passe",
  "auth.confirmPassword": "Confirmar palavra-passe",
  "auth.savePassword": "Guardar nova palavra-passe",
  "auth.saving": "A guardar…",
  "auth.passwordMismatch": "As palavras-passe não coincidem",
  "auth.passwordWeakTitle": "Verifica a palavra-passe",
  "auth.updateFailed":
    "Não conseguimos atualizar a palavra-passe. Tenta de novo.",
  "auth.passwordUpdated": "Palavra-passe atualizada",
  "auth.passwordUpdatedBody":
    "Já podes iniciar sessão com a nova palavra-passe.",
  "auth.confirming": "A confirmar o teu email…",
  "auth.linkExpired": "Este link expirou",
  "auth.linkExpiredBody": "Pede um novo link e tenta de novo.",
  "auth.signedInToast": "Bem-vindo!",
};

/**
 * Translate a key in the given language, falling back to English
 * when the key is missing. `{name}` placeholders are replaced
 * from `vars`.
 */
export function translate(
  lang: Lang,
  key: TranslationKey,
  vars?: Record<string, string | number>,
): string {
  const raw = lang === "pt" ? pt[key] : en[key];
  const text = raw ?? en[key];
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (_, name: string) =>
    vars[name] != null ? String(vars[name]) : `{${name}}`,
  );
}

export function isLang(value: string | null | undefined): value is Lang {
  return value === "en" || value === "pt";
}

/**
 * Display labels for canonical values. The canonical value (English,
 * used in the draft, patches, validation and the model prompt) never
 * changes — only what the user sees is translated.
 */
const CATEGORY_PT: Record<string, string> = {
  Sideboards: "Aparadores",
  Desks: "Secretárias",
  Beds: "Camas",
  Armchairs: "Poltronas",
  Armchair: "Poltrona",
  Tables: "Mesas",
  Table: "Mesa",
  Chairs: "Cadeiras",
  Storage: "Arrumação",
  Lighting: "Iluminação",
};

const CONDITION_PT: Record<string, string> = {
  "New with tags": "Novo com etiquetas",
  New: "Novo",
  "Very good": "Muito bom",
  Good: "Bom",
  Fair: "Razoável",
  "Needs repair": "Precisa de reparação",
  "Like new": "Como novo",
  Acceptable: "Aceitável",
};

const URGENCY_PT: Record<string, string> = {
  ASAP: "O quanto antes",
  "This week": "Esta semana",
  "In two weeks": "Dentro de duas semanas",
  "This month": "Este mês",
  "No rush": "Sem pressa",
};

const SLOT_PT: Record<string, string> = {
  "Morning · 9–12": "Manhã · 9–12",
  "Lunch · 12–15": "Almoço · 12–15",
  "Afternoon · 15–18": "Tarde · 15–18",
  "Evening · 18–21": "Noite · 18–21",
};

const WEEKDAY_FULL_PT: Record<string, string> = {
  Mon: "segunda-feira",
  Tue: "terça-feira",
  Wed: "quarta-feira",
  Thu: "quinta-feira",
  Fri: "sexta-feira",
  Sat: "sábado",
  Sun: "domingo",
};

const WEEKDAY_SHORT_PT: Record<string, string> = {
  Mon: "seg",
  Tue: "ter",
  Wed: "qua",
  Thu: "qui",
  Fri: "sex",
  Sat: "sáb",
  Sun: "dom",
};

export function categoryLabel(value: string, lang: Lang): string {
  return lang === "pt" ? (CATEGORY_PT[value] ?? value) : value;
}

export function conditionLabel(value: string, lang: Lang): string {
  return lang === "pt" ? (CONDITION_PT[value] ?? value) : value;
}

export function urgencyLabel(value: string, lang: Lang): string {
  return lang === "pt" ? (URGENCY_PT[value] ?? value) : value;
}

export function slotLabel(value: string, lang: Lang): string {
  return lang === "pt" ? (SLOT_PT[value] ?? value) : value;
}

/** Full weekday name ("Monday" → "segunda-feira"). */
export function weekdayLabel(weekday: string, lang: Lang): string {
  return lang === "pt" ? (WEEKDAY_FULL_PT[weekday] ?? weekday) : weekday;
}

/** Short weekday ("Sat" → "sáb"). */
export function weekdayShort(weekday: string, lang: Lang): string {
  return lang === "pt" ? (WEEKDAY_SHORT_PT[weekday] ?? weekday) : weekday;
}
