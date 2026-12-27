import type {
  FaceShape,
  HairLength,
  HairType,
  Locale,
  MaintenanceLevel,
  StyleCategory,
} from "@/types/hairstyle";

export interface TranslationDictionary {
  nav: {
    home: string;
    explore: string;
    quiz: string;
    tryOn: string;
    guide: string;
    favorites: string;
    menuOpen: string;
    menuClose: string;
    languageLabel: string;
  };
  common: {
    tagline: string;
    viewDetails: string;
    save: string;
    saved: string;
    remove: string;
    clearAll: string;
    back: string;
    next: string;
    restart: string;
    loading: string;
    comingSoon: string;
    exploreHairstyles: string;
    findMyHairstyle: string;
    resultsSuffix: string;
    noResults: string;
    tryClearingFilters: string;
    copyBarberInstructions: string;
    copied: string;
    copyFallbackLabel: string;
    dailyStyling: string;
    requiredLength: string;
    maintenance: string;
    faceShapes: string;
    hairTypes: string;
    styleCategories: string;
    tryWithAi: string;
    whySuitsYou: string;
    barberInstructionsShort: string;
    stylingTipsShort: string;
    preferencesSelected: string;
    skipOptionalHint: string;
    findMyHairstylesCta: string;
    continueWithGoogle: string;
  };
  labels: {
    faceShape: Record<FaceShape | "unsure", string>;
    hairType: Record<HairType, string>;
    hairLength: Record<HairLength, string>;
    maintenance: Record<MaintenanceLevel, string>;
    category: Record<StyleCategory, string>;
  };
  home: {
    heroEyebrow: string;
    heroHeadline: string;
    heroSubtitle: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    popularTitle: string;
    popularSubtitle: string;
    viewAllStyles: string;
    faceShapeTitle: string;
    faceShapeSubtitle: string;
    howItWorksTitle: string;
    howItWorksSubtitle: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    editorsPicksTitle: string;
    editorsPicksSubtitle: string;
    groomingTipsTitle: string;
    groomingTipsSubtitle: string;
    readFullGuide: string;
    comingSoonTitle: string;
    comingSoonSubtitle: string;
    bookingCardTitle: string;
    bookingCardItems: [string, string, string];
    aiCardTitle: string;
    aiCardItems: [string, string, string];
    interestAction: string;
    interestRecorded: string;
  };
  catalog: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    searchLabel: string;
    filtersTitle: string;
    showFilters: string;
    hideFilters: string;
    allOptions: string;
    emptyTitle: string;
    emptyDesc: string;
    clearFiltersCta: string;
  };
  detail: {
    breadcrumbHome: string;
    breadcrumbCatalog: string;
    backToCatalog: string;
    recommendedProducts: string;
    stylingSteps: string;
    barberInstructionsTitle: string;
    barberInstructionsHint: string;
    relatedTitle: string;
    imageSourceLabel: string;
  };
  quiz: {
    title: string;
    subtitle: string;
    stepLabel: string;
    ofLabel: string;
    validationError: string;
    q1Title: string;
    q1Desc: string;
    unsureGuideTitle: string;
    unsureGuideTips: [string, string, string];
    q2Title: string;
    q2Desc: string;
    q3Title: string;
    q3Desc: string;
    q4Title: string;
    q4Desc: string;
    maintenanceDesc: Record<MaintenanceLevel, string>;
    q5Title: string;
    q5Desc: string;
    seeResults: string;
    resultsTitle: string;
    resultsSubtitle: string;
    scoreLabel: string;
    growOutBadge: string;
    readyNowBadge: string;
    strongMatchesHeading: string;
    alternativesHeading: string;
    noStrongMatchTitle: string;
    noStrongMatchDesc: string;
    disclaimer: string;
    retakeQuiz: string;
    recommendedBecausePrefix: string;
    reasonFaceMatch: string;
    reasonFaceUnsure: string;
    reasonHairMatch: string;
    reasonLengthReady: string;
    reasonLengthLonger: string;
    reasonLengthGrow: string;
    reasonMaintenance: string;
    reasonStyleMatch: string;
  };
  favorites: {
    title: string;
    subtitle: string;
    localNotice: string;
    emptyTitle: string;
    emptyDesc: string;
    clearAllBtn: string;
    savedCountLabel: string;
  };
  guide: {
    title: string;
    subtitle: string;
    allCategories: string;
    disclaimer: string;
  };
  footer: {
    about: string;
    explore: string;
    quiz: string;
    guide: string;
    privacy: string;
    contact: string;
  };
  consent: {
    message: string;
    accept: string;
    decline: string;
    privacyLink: string;
  };
  tryOn: {
    title: string;
    subtitle: string;
    demoBannerTitle: string;
    demoBannerDesc: string;
    step1SelectStyle: string;
    step2UploadPhoto: string;
    step3ConsentAndGenerate: string;
    uploadInstructionsTitle: string;
    uploadInstructions: [string, string, string, string, string];
    uploadDropzone: string;
    uploadLimits: string;
    replacePhoto: string;
    removePhoto: string;
    consentStatement: string;
    privacySummary: string;
    generateButton: string;
    generatingButton: string;
    demoGenerateButton: string;
    originalLabel: string;
    aiPreviewLabel: string;
    downloadPreview: string;
    deleteImages: string;
    deletedMessage: string;
    disclaimer: string;
    creditsLabel: string;
    freeCreditNote: string;
    signInTitle: string;
    signInDesc: string;
    emailPlaceholder: string;
    passwordPlaceholder: string;
    signInBtn: string;
    signUpBtn: string;
    signOutBtn: string;
    verifyEmailNotice: string;
    creditPacksTitle: string;
    creditPacksSubtitle: string;
    creditPacksComingSoon: string;
    creditsExhaustedMsg: string;
    budgetExhaustedMsg: string;
    invalidFileError: string;
    fileTooLargeError: string;
  };
}

export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  ta: "தமிழ்",
  hi: "हिन्दी",
};

const EN: TranslationDictionary = {
  nav: {
    home: "Home",
    explore: "Explore Hairstyles",
    quiz: "Find My Hairstyle",
    tryOn: "AI Virtual Try-On",
    guide: "Grooming Guide",
    favorites: "Saved Styles",
    menuOpen: "Open navigation menu",
    menuClose: "Close navigation menu",
    languageLabel: "Select language",
  },
  common: {
    tagline: "Find the hairstyle that suits you.",
    viewDetails: "View Details",
    save: "Save style",
    saved: "Saved",
    remove: "Remove",
    clearAll: "Clear All Filters",
    back: "Back",
    next: "Next",
    restart: "Restart Quiz",
    loading: "Loading…",
    comingSoon: "Coming Soon",
    exploreHairstyles: "Explore Hairstyles",
    findMyHairstyle: "Find My Hairstyle",
    resultsSuffix: "styles found",
    noResults: "No matching hairstyles found",
    tryClearingFilters: "Try adjusting your search or clearing some filters.",
    copyBarberInstructions: "Copy Barber Instructions",
    copied: "Copied to clipboard!",
    copyFallbackLabel: "Clipboard unavailable — select and copy this text:",
    dailyStyling: "Daily Styling",
    requiredLength: "Hair Length",
    maintenance: "Maintenance",
    faceShapes: "Face Shapes",
    hairTypes: "Hair Types",
    styleCategories: "Style",
    tryWithAi: "Try This Hairstyle with AI",
    whySuitsYou: "Why this suits you",
    barberInstructionsShort: "Barber instructions",
    stylingTipsShort: "Styling tips",
    preferencesSelected: "preferences selected",
    skipOptionalHint: "All questions are optional — pick what you know or skip any.",
    findMyHairstylesCta: "Find My Hairstyles",
    continueWithGoogle: "Continue with Google",
  },
  labels: {
    faceShape: {
      oval: "Oval",
      round: "Round",
      square: "Square",
      oblong: "Long / Oblong",
      heart: "Heart",
      diamond: "Diamond",
      unsure: "I am not sure",
    },
    hairType: {
      straight: "Straight",
      wavy: "Wavy",
      curly: "Curly",
      coily: "Coily",
    },
    hairLength: {
      short: "Short",
      medium: "Medium",
      long: "Long",
    },
    maintenance: {
      low: "Low",
      medium: "Medium",
      high: "High",
    },
    category: {
      classic: "Classic",
      modern: "Modern",
      trendy: "Trendy",
      professional: "Professional",
      bold: "Bold",
    },
  },
  home: {
    heroEyebrow: "Men's Grooming & Style Discovery",
    heroHeadline: "Find the Perfect Hairstyle for Your Face",
    heroSubtitle:
      "Discover hairstyles that match your face shape, hair type and personal style.",
    heroPrimaryCta: "Find My Hairstyle",
    heroSecondaryCta: "Explore Hairstyles",
    popularTitle: "Popular Hairstyles",
    popularSubtitle:
      "Curated classics and modern staples with clear barber instructions and daily styling guides.",
    viewAllStyles: "View All 20 Styles",
    faceShapeTitle: "Browse by Face Shape",
    faceShapeSubtitle:
      "Select your face shape to filter cuts designed to complement your proportions.",
    howItWorksTitle: "How It Works",
    howItWorksSubtitle:
      "Get tailored haircut recommendations in under two minutes — no account required.",
    step1Title: "Identify your face shape",
    step1Desc:
      "Use our illustrated guide or pick the shape closest to yours during the quiz.",
    step2Title: "Get personalized recommendations",
    step2Desc:
      "Our transparent scoring engine ranks haircuts by face shape, hair type, length, and upkeep.",
    step3Title: "Explore styling & barber tips",
    step3Desc:
      "Copy clear barber instructions and read practical maintenance routines before your visit.",
    editorsPicksTitle: "Editor's Picks",
    editorsPicksSubtitle:
      "A handpicked selection of versatile men's hairstyles that adapt cleanly across seasons and settings.",
    groomingTipsTitle: "Grooming Tips",
    groomingTipsSubtitle:
      "Straightforward, practical advice to help you speak your barber's language and style smarter.",
    readFullGuide: "Open Grooming Guide",
    comingSoonTitle: "Coming Soon",
    comingSoonSubtitle:
      "Planned modules for future phases of HairMatch Lite. No accounts, booking, or AI uploads are active in Phase 1.",
    bookingCardTitle: "Barber Shop Booking",
    bookingCardItems: [
      "Discover nearby barber shops",
      "Book appointment slots",
      "Track waiting queues",
    ],
    aiCardTitle: "AI Hairstyle Preview",
    aiCardItems: [
      "Upload a photo with explicit consent",
      "Preview suitable hairstyles",
      "Compare hairstyle options",
    ],
    interestAction: "I'd use this feature",
    interestRecorded: "Thanks — interest noted locally.",
  },
  catalog: {
    title: "Explore Hairstyles",
    subtitle:
      "Browse 20 curated men's haircuts. Combine search and filters to narrow down styles that fit your face shape, texture, and routine.",
    searchPlaceholder: "Search hairstyles (e.g., crop, fade, curly)…",
    searchLabel: "Search hairstyles",
    filtersTitle: "Filters",
    showFilters: "Filter Styles",
    hideFilters: "Hide Filters",
    allOptions: "All",
    emptyTitle: "No hairstyles match those filters",
    emptyDesc:
      "Try removing one or more filters or broadening your search term to see more styles.",
    clearFiltersCta: "Clear All Filters",
  },
  detail: {
    breadcrumbHome: "Home",
    breadcrumbCatalog: "Explore Hairstyles",
    backToCatalog: "Back to Hairstyles",
    recommendedProducts: "Recommended Styling Products",
    stylingSteps: "Step-by-Step Styling",
    barberInstructionsTitle: "What to Tell Your Barber",
    barberInstructionsHint:
      "Copy this description or show it on your phone before your haircut.",
    relatedTitle: "Related Hairstyles",
    imageSourceLabel: "Image source:",
  },
  quiz: {
    title: "Find My Hairstyle",
    subtitle:
      "Answer five quick questions to get transparent, rule-based haircut recommendations. No login or photo upload required.",
    stepLabel: "Step",
    ofLabel: "of",
    validationError: "Please select an option to continue.",
    q1Title: "What is your face shape?",
    q1Desc:
      "Choose the illustration that most closely matches your forehead, cheekbones, and jawline.",
    unsureGuideTitle: "Quick Self-Check Guide",
    unsureGuideTips: [
      "Oval vs. Round: Oval looks slightly longer than wide; Round has softer cheeks with similar width and length.",
      "Square vs. Oblong: Square has a broad, angled jaw; Oblong is noticeably longer with straight sides.",
      "Heart vs. Diamond: Heart is widest at the forehead; Diamond is widest at the cheekbones.",
    ],
    q2Title: "What is your natural hair type?",
    q2Desc:
      "Pick how your hair behaves when washed and air-dried without styling product.",
    q3Title: "What is your current hair length?",
    q3Desc:
      "This helps us highlight styles ready right now versus cuts that need extra grow-out time.",
    q4Title: "How much daily maintenance do you prefer?",
    q4Desc:
      "Choose the effort level that honestly fits your morning routine.",
    maintenanceDesc: {
      low: "0–5 min daily styling, forgiving grow-out, trims every 3–4 weeks.",
      medium: "5–10 min styling, light product, trims every 2–3 weeks.",
      high: "10–15 min styling, blow-drying & regular upkeep every 2 weeks.",
    },
    q5Title: "What overall style do you prefer?",
    q5Desc: "Pick the aesthetic that best matches your everyday wardrobe.",
    seeResults: "See Recommendations",
    resultsTitle: "Your Hairstyle Recommendations",
    resultsSubtitle:
      "Ranked with a transparent 100-point style-matching score based on your selections.",
    scoreLabel: "Style-Matching Score",
    growOutBadge: "Requires Growing Out",
    readyNowBadge: "Ready at Current Length",
    strongMatchesHeading: "Top Recommended Styles",
    alternativesHeading: "Close Alternatives Worth Considering",
    noStrongMatchTitle: "No high-score exact match found",
    noStrongMatchDesc:
      "Here are the closest adaptable options. You can adjust your length or maintenance preference to unlock more styles.",
    disclaimer:
      "Style-matching scores come from a rule-based engine, not AI or scientific measurement. Hairstyle recommendations are subjective and depend on personal preference and hair density.",
    retakeQuiz: "Retake Quiz",
    recommendedBecausePrefix: "Recommended because",
    reasonFaceMatch: "this hairstyle complements your {value} face shape",
    reasonFaceUnsure: "this cut is versatile across many face shapes",
    reasonHairMatch: "it suits your {value} hair texture",
    reasonLengthReady: "your current hair length works right away",
    reasonLengthLonger: "your barber can easily trim your current hair into it",
    reasonLengthGrow: "it pairs well with your preferences once grown slightly longer",
    reasonMaintenance: "it offers {value} maintenance",
    reasonStyleMatch: "it matches your {value} style preference",
  },
  favorites: {
    title: "Saved Styles",
    subtitle: "Keep your favorite haircuts handy to show your barber.",
    localNotice:
      "Saved styles are stored locally on this browser and device only. No account is required in Phase 1.",
    emptyTitle: "You haven't saved any hairstyles yet",
    emptyDesc:
      "Browse the catalog or take the recommendation quiz and tap the heart icon on any style you like.",
    clearAllBtn: "Clear Saved Styles",
    savedCountLabel: "saved",
  },
  guide: {
    title: "Grooming Guide",
    subtitle:
      "Practical, plain-language advice on face shapes, barber communication, styling products, and everyday haircut maintenance.",
    allCategories: "All Topics",
    disclaimer:
      "This guide shares general grooming and styling advice only and is not medical advice for hair loss or scalp conditions.",
  },
  footer: {
    about: "About",
    explore: "Explore Hairstyles",
    quiz: "Find My Hairstyle",
    guide: "Grooming Guide",
    privacy: "Privacy Policy",
    contact: "Contact",
  },
  consent: {
    message:
      "We use optional Google Analytics to understand feature usage without collecting personal data. You can accept or decline.",
    accept: "Accept Analytics",
    decline: "Decline",
    privacyLink: "Privacy Policy",
  },
  tryOn: {
    title: "AI Virtual Hairstyle Try-On",
    subtitle:
      "Select a hairstyle from our catalog, upload a front-facing selfie, and preview the haircut using a before-and-after comparison slider.",
    demoBannerTitle: "Demo Mode Active",
    demoBannerDesc:
      "No paid AI API key or database is configured yet. Demo previews use a safe local sample effect and do not upload your photo or spend money.",
    step1SelectStyle: "1. Choose a Hairstyle",
    step2UploadPhoto: "2. Upload Your Front-Facing Selfie",
    step3ConsentAndGenerate: "3. Consent & Generate",
    uploadInstructionsTitle: "Photo Guidelines",
    uploadInstructions: [
      "Face the camera directly.",
      "Use good lighting.",
      "Keep your hair and face visible.",
      "Avoid sunglasses and heavy filters.",
      "Upload only a photo you have permission to use.",
    ],
    uploadDropzone: "Choose a photo (JPG, PNG, or WebP)",
    uploadLimits: "Maximum size: 5 MB. EXIF metadata is automatically removed.",
    replacePhoto: "Replace Photo",
    removePhoto: "Remove Photo",
    consentStatement:
      "I consent to my photo being processed by the AI image provider to generate a virtual hairstyle preview. I understand that the result is AI-generated and may not accurately represent the final haircut.",
    privacySummary:
      "Images are processed securely via our configured AI image provider, stored only in a private bucket accessed with short-lived signed URLs, never used for marketing or training, and automatically deleted after 24 hours. The external AI provider may temporarily retain request data per its API policy.",
    generateButton: "Generate AI Preview",
    generatingButton: "Generating Preview…",
    demoGenerateButton: "Generate Demo Preview",
    originalLabel: "Original",
    aiPreviewLabel: "AI Preview",
    downloadPreview: "Download Preview",
    deleteImages: "Delete My Photos",
    deletedMessage: "Your uploaded photo and generated preview have been deleted.",
    disclaimer:
      "AI-generated preview. Actual haircut results may vary depending on hair texture, length and the barber's technique.",
    creditsLabel: "Available AI Credits",
    freeCreditNote: "Verified accounts receive 1 free AI preview.",
    signInTitle: "Sign In for Free AI Preview",
    signInDesc:
      "Verified email authentication is required for real AI previews to protect your privacy and manage free credits.",
    emailPlaceholder: "Email address",
    passwordPlaceholder: "Password (min 6 characters)",
    signInBtn: "Sign In",
    signUpBtn: "Create Free Account",
    signOutBtn: "Sign Out",
    verifyEmailNotice:
      "Please verify your email address using the link sent to your inbox, then refresh this page.",
    creditPacksTitle: "Future Credit Packs",
    creditPacksSubtitle:
      "Optional credit packs will be available in a future update via Razorpay. Pricing will be published once beta costs are finalized.",
    creditPacksComingSoon: "Coming soon",
    creditsExhaustedMsg:
      "You have used your free AI preview. You can still explore hairstyles and grooming guides for free.",
    budgetExhaustedMsg:
      "Free AI previews are temporarily unavailable. Please try again later.",
    invalidFileError: "Please upload a valid JPG, JPEG, PNG, or WebP image.",
    fileTooLargeError: "Image exceeds the 5 MB maximum upload size.",
  },
};

const TA: PartialTranslation = {
  nav: {
    home: "முகப்பு",
    explore: "சிகை அலங்காரங்கள்",
    quiz: "என் ஸ்டைலைக் கண்டறி",
    tryOn: "AI மெய்நிகர் முயற்சி",
    guide: "பராமரிப்பு வழிகாட்டி",
    favorites: "சேமித்தவை",
    menuOpen: "பட்டியலைத் திற",
    menuClose: "பட்டியலை மூடு",
    languageLabel: "மொழியைத் தேர்ந்தெடுக்கவும்",
  },
  common: {
    tagline: "உங்களுக்குப் பொருத்தமான சிகை அலங்காரத்தைக் கண்டறியுங்கள்.",
    viewDetails: "விவரங்களைப் பார்",
    save: "சேமி",
    saved: "சேமிக்கப்பட்டது",
    remove: "நீக்கு",
    clearAll: "வடிகட்டிகளை நீக்கு",
    back: "பின்",
    next: "அடுத்து",
    restart: "மீண்டும் தொடங்கு",
    loading: "ஏற்றப்படுகிறது…",
    comingSoon: "விரைவில் வருகிறது",
    exploreHairstyles: "சிகை அலங்காரங்களைப் பார்",
    findMyHairstyle: "என் ஸ்டைலைக் கண்டறி",
    resultsSuffix: "ஸ்டைல்கள் உள்ளன",
    noResults: "பொருந்தும் ஸ்டைல்கள் இல்லை",
    tryClearingFilters: "தேடலை மாற்றவும் அல்லது வடிகட்டிகளை நீக்கவும்.",
    copyBarberInstructions: "பார்பர் குறிப்புகளை நகலெடு",
    copied: "நகலெடுக்கப்பட்டது!",
    copyFallbackLabel: "கீழே உள்ள உரையைத் தேர்ந்தெடுத்து நகலெடுக்கவும்:",
    dailyStyling: "தினசரி ஸ்டைலிங்",
    requiredLength: "முடி நீளம்",
    maintenance: "பராமரிப்பு",
    faceShapes: "முக வடிவம்",
    hairTypes: "முடி வகை",
    styleCategories: "பாணி",
    tryWithAi: "AI மூலம் முயற்சி செய்",
    whySuitsYou: "இது ஏன் பொருந்தும்",
    barberInstructionsShort: "பார்பர் குறிப்புகள்",
    stylingTipsShort: "ஸ்டைலிங் குறிப்புகள்",
    preferencesSelected: "தேர்வுகள் செய்யப்பட்டன",
    skipOptionalHint: "அனைத்து கேள்விகளும் விருப்பமானவை — தெரிந்ததைத் தேர்ந்தெடுக்கவும்.",
    findMyHairstylesCta: "என் சிகை அலங்காரங்களைக் காட்டு",
    continueWithGoogle: "Google உடன் தொடரவும்",
  },
  labels: {
    faceShape: {
      oval: "முட்டை வடிவம் (Oval)",
      round: "வட்டம் (Round)",
      square: "சதுரம் (Square)",
      oblong: "நீளமானது (Oblong)",
      heart: "இதயம் (Heart)",
      diamond: "வைரம் (Diamond)",
      unsure: "எனக்கு உறுதியாகத் தெரியவில்லை",
    },
    hairType: {
      straight: "நேரான முடி",
      wavy: "அலை அலையான முடி",
      curly: "சுருள் முடி",
      coily: "அடர் சுருள் முடி",
    },
    hairLength: {
      short: "குறுகியது",
      medium: "நடுத்தரம்",
      long: "நீளமானது",
    },
    maintenance: {
      low: "குறைவு",
      medium: "நடுத்தரம்",
      high: "அதிகம்",
    },
    category: {
      classic: "பாரம்பரியம்",
      modern: "நவீனம்",
      trendy: "டிரெண்டி",
      professional: "அலுவலகம்",
      bold: "துணிச்சலான",
    },
  },
  home: {
    heroEyebrow: "ஆண்கள் சிகை அலங்கார வழிகாட்டி",
    heroHeadline: "உங்கள் முகத்திற்கு ஏற்ற சிறந்த சிகை அலங்காரத்தைக் கண்டறியுங்கள்",
    heroSubtitle:
      "உங்கள் முக வடிவம், முடி வகை மற்றும் விருப்பத்திற்குப் பொருந்தும் ஸ்டைல்களை எளிதாகக் கண்டறியுங்கள்.",
    heroPrimaryCta: "என் ஸ்டைலைக் கண்டறி",
    heroSecondaryCta: "சிகை அலங்காரங்களைப் பார்",
    popularTitle: "பிரபலமான சிகை அலங்காரங்கள்",
    popularSubtitle:
      "பார்பரிடம் சொல்ல வேண்டிய தெளிவான குறிப்புகளுடன் தேர்ந்தெடுக்கப்பட்ட நவீன மற்றும் பாரம்பரிய ஸ்டைல்கள்.",
    viewAllStyles: "அனைத்து 20 ஸ்டைல்களையும் பார்",
    faceShapeTitle: "முக வடிவத்தின் அடிப்படையில்",
    faceShapeSubtitle:
      "உங்கள் முக வடிவத்திற்குப் பொருத்தமான சிகை அலங்காரங்களைக் காணத் தேர்ந்தெடுக்கவும்.",
    howItWorksTitle: "எப்படி செயல்படுகிறது",
    howItWorksSubtitle: "கணக்கு தேவையில்லாமல் 2 நிமிடங்களில் பரிந்துரைகளைப் பெறுங்கள்.",
    step1Title: "முக வடிவத்தைக் கண்டறியுங்கள்",
    step1Desc: "படங்களுடன் கூடிய வழிகாட்டியின் மூலம் உங்கள் முக வடிவத்தைத் தேர்ந்தெடுக்கவும்.",
    step2Title: "தனிப்பயன் பரிந்துரைகள்",
    step2Desc: "முக வடிவம், முடி வகை, நீளம் மற்றும் பராமரிப்பு அடிப்படையில் ஸ்டைல்கள் தரவரிசைப்படுத்தப்படுகின்றன.",
    step3Title: "பார்பர் குறிப்புகளைப் பயன்படுத்துங்கள்",
    step3Desc: "கடைக்குச் செல்லும் முன் ஸ்டைலிங் மற்றும் பராமரிப்பு வழிமுறைகளை நகலெடுத்துக் கொள்ளுங்கள்.",
    editorsPicksTitle: "எடிட்டர் தேர்வுகள்",
    editorsPicksSubtitle: "எல்லா சூழலுக்கும் பொருந்தக்கூடிய பல்துறை சிகை அலங்காரங்கள்.",
    groomingTipsTitle: "பராமரிப்பு குறிப்புகள்",
    groomingTipsSubtitle: "முடி பராமரிப்பு மற்றும் ஸ்டைலிங் குறித்த பயனுள்ள வழிகாட்டுதல்கள்.",
    readFullGuide: "வழிகாட்டியைப் படி",
    comingSoonTitle: "விரைவில் வருகிறது",
    comingSoonSubtitle: "HairMatch Lite இன் அடுத்த கட்டங்களில் சேர்க்கப்பட உள்ள அம்சங்கள்.",
    bookingCardTitle: "பார்பர் ஷாப் முன்பதிவு",
    bookingCardItems: [
      "அருகிலுள்ள கடைகளைக் கண்டறியவும்",
      "நேரம் முன்பதிவு செய்யவும்",
      "காத்திருப்பு வரிசையைப் பார்க்கவும்",
    ],
    aiCardTitle: "AI சிகை அலங்கார முன்னோட்டம்",
    aiCardItems: [
      "அனுமதியுடன் புகைப்படத்தைப் பதிவேற்றவும்",
      "பொருத்தமான ஸ்டைல்களை முன்னோட்டமாகப் பார்க்கவும்",
      "ஸ்டைல்களை ஒப்பிட்டுப் பார்க்கவும்",
    ],
    interestAction: "இந்த அம்சத்தில் ஆர்வம் உள்ளது",
    interestRecorded: "நன்றி — உங்கள் ஆர்வம் பதிவு செய்யப்பட்டது.",
  },
  catalog: {
    title: "சிகை அலங்காரங்கள்",
    subtitle: "20 தேர்ந்தெடுக்கப்பட்ட சிகை அலங்காரங்களைத் தேடி வடிகட்டிப் பாருங்கள்.",
    searchPlaceholder: "ஸ்டைல்களைத் தேடு (எ.கா., crop, fade, curly)…",
    searchLabel: "சிகை அலங்காரங்களைத் தேடு",
    filtersTitle: "வடிகட்டிகள்",
    showFilters: "வடிகட்டு",
    hideFilters: "வடிகட்டிகளை மறை",
    allOptions: "அனைத்தும்",
    emptyTitle: "பொருந்தும் ஸ்டைல்கள் எதுவும் கிடைக்கவில்லை",
    emptyDesc: "வடிகட்டிகளை நீக்கிவிட்டு மீண்டும் முயற்சிக்கவும்.",
    clearFiltersCta: "அனைத்து வடிகட்டிகளையும் நீக்கு",
  },
  quiz: {
    title: "என் ஸ்டைலைக் கண்டறி",
    subtitle: "ஐந்து எளிய கேள்விகளுக்குப் பதிலளித்து உங்களுக்குப் பொருத்தமான ஸ்டைல்களைப் பெறுங்கள்.",
    stepLabel: "படி",
    ofLabel: "/",
    validationError: "தொடர ஒரு விருப்பத்தைத் தேர்ந்தெடுக்கவும்.",
    q1Title: "உங்கள் முக வடிவம் என்ன?",
    q1Desc: "உங்கள் நெற்றி, கன்னங்கள் மற்றும் தாடைக்குப் பொருத்தமான வடிவத்தைத் தேர்ந்தெடுக்கவும்.",
    q2Title: "உங்கள் இயற்கையான முடி வகை என்ன?",
    q2Desc: "எந்த தயாரிப்பும் இன்றி உலரும்போது உங்கள் முடி எப்படி இருக்கும் எனத் தேர்ந்தெடுக்கவும்.",
    q3Title: "உங்கள் தற்போதைய முடி நீளம் என்ன?",
    q3Desc: "இப்போதே வெட்டக்கூடிய ஸ்டைல்களையும் வளர்க்க வேண்டிய ஸ்டைல்களையும் பிரித்துக் காட்ட உதவும்.",
    q4Title: "தினசரி பராமரிப்பு எவ்வளவு விரும்புகிறீர்கள்?",
    q4Desc: "உங்கள் அன்றாட நேரத்திற்குப் பொருந்தும் அளவைத் தேர்ந்தெடுக்கவும்.",
    q5Title: "எந்த வகையான பாணியை விரும்புகிறீர்கள்?",
    q5Desc: "உங்கள் தோற்றத்திற்கு மிகவும் பொருத்தமான பாணியைத் தேர்ந்தெடுக்கவும்.",
    seeResults: "பரிந்துரைகளைப் பார்",
    resultsTitle: "உங்களுக்கான சிகை அலங்காரப் பரிந்துரைகள்",
    resultsSubtitle: "உங்கள் தேர்வுகளின் அடிப்படையில் 100 மதிப்பெண் முறையில் தரவரிசைப்படுத்தப்பட்டது.",
    scoreLabel: "ஸ்டைல் பொருத்த மதிப்பெண்",
    growOutBadge: "சிறிது வளர்க்க வேண்டும்",
    readyNowBadge: "தற்போதைய நீளத்திற்கு ஏற்றது",
    strongMatchesHeading: "சிறந்த பரிந்துரைகள்",
    alternativesHeading: "மாற்று தேர்வுகள்",
    noStrongMatchTitle: "நேரடி உயர் பொருத்தம் கிடைக்கவில்லை",
    noStrongMatchDesc: "நெருக்கமான மாற்று ஸ்டைல்கள் கீழே கொடுக்கப்பட்டுள்ளன.",
    retakeQuiz: "மீண்டும் வினாடி வினா",
    recommendedBecausePrefix: "பரிந்துரை காரணம்:",
  },
  favorites: {
    title: "சேமித்த ஸ்டைல்கள்",
    subtitle: "உங்களுக்குப் பிடித்த சிகை அலங்காரங்களை இங்கே சேமித்து வையுங்கள்.",
    localNotice: "சேமித்த ஸ்டைல்கள் இந்த உலாவியில் மட்டுமே சேமிக்கப்படும்.",
    emptyTitle: "இன்னும் எந்த ஸ்டைலும் சேமிக்கப்படவில்லை",
    emptyDesc: "உங்களுக்குப் பிடித்த ஸ்டைலில் இதயக் குறியை அழுத்திச் சேமிக்கலாம்.",
    clearAllBtn: "அனைத்தையும் நீக்கு",
    savedCountLabel: "சேமித்தவை",
  },
  footer: {
    about: "எங்களைப் பற்றி",
    explore: "சிகை அலங்காரங்கள்",
    quiz: "என் ஸ்டைலைக் கண்டறி",
    guide: "பராமரிப்பு வழிகாட்டி",
    privacy: "தனியுரிமைக் கொள்கை",
    contact: "தொடர்புக்கு",
  },
  tryOn: {
    title: "AI மெய்நிகர் சிகை அலங்கார முன்னோட்டம்",
    subtitle:
      "எங்கள் பட்டியலிலிருந்து ஒரு சிகை அலங்காரத்தைத் தேர்ந்தெடுத்து, உங்கள் புகைப்படத்தைப் பதிவேற்றி முன்னும் பின்னும் ஒப்பிட்டுப் பாருங்கள்.",
    demoBannerTitle: "டெமோ பயன்முறை",
    demoBannerDesc:
      "கட்டண AI API விசை இன்னும் அமைக்கப்படவில்லை. டெமோ பயன்முறை கட்டணமின்றி உள்ளூர் மாதிரி முன்னோட்டத்தைக் காட்டுகிறது.",
    step1SelectStyle: "1. சிகை அலங்காரத்தைத் தேர்ந்தெடுக்கவும்",
    step2UploadPhoto: "2. உங்கள் நேர்முகப் புகைப்படத்தைப் பதிவேற்றவும்",
    step3ConsentAndGenerate: "3. ஒப்புதல் & உருவாக்கம்",
    uploadInstructionsTitle: "புகைப்பட வழிகாட்டுதல்கள்",
    uploadInstructions: [
      "கேமராவை நேரடியாகப் பார்க்கவும்.",
      "நல்ல வெளிச்சத்தைப் பயன்படுத்தவும்.",
      "உங்கள் முடி மற்றும் முகம் தெளிவாகத் தெரிய வேண்டும்.",
      "சன் கிளாஸ் மற்றும் அதிக ஃபில்டர்களைத் தவிர்க்கவும்.",
      "உங்களுக்குப் பயன்படுத்த அனுமதியுள்ள புகைப்படத்தை மட்டுமே பதிவேற்றவும்.",
    ],
    uploadDropzone: "புகைப்படத்தைத் தேர்ந்தெடுக்கவும் (JPG, PNG, WebP)",
    uploadLimits: "அதிகபட்ச அளவு: 5 MB. EXIF தரவு தானாகவே நீக்கப்படும்.",
    replacePhoto: "புகைப்படத்தை மாற்று",
    removePhoto: "புகைப்படத்தை நீக்கு",
    consentStatement:
      "மெய்நிகர் சிகை அலங்கார முன்னோட்டத்தை உருவாக்க எனது புகைப்படத்தை AI பட வழங்குநர் செயலாக்க நான் சம்மதிக்கிறேன். இந்த முடிவு AI மூலம் உருவாக்கப்பட்டது என்பதையும், இறுதி வெட்டு இதிலிருந்து மாறுபடலாம் என்பதையும் நான் புரிந்துகொள்கிறேன்.",
    generateButton: "AI முன்னோட்டத்தை உருவாக்கு",
    generatingButton: "உருவாக்கப்படுகிறது…",
    demoGenerateButton: "டெமோ முன்னோட்டத்தை உருவாக்கு",
    originalLabel: "அசல்",
    aiPreviewLabel: "AI முன்னோட்டம்",
    downloadPreview: "முன்னோட்டத்தைப் பதிவிறக்கு",
    deleteImages: "என் புகைப்படங்களை நீக்கு",
    deletedMessage: "உங்கள் புகைப்படமும் முன்னோட்டமும் நீக்கப்பட்டன.",
    disclaimer:
      "AI மூலம் உருவாக்கப்பட்ட முன்னோட்டம். முடியின் தன்மை, நீளம் மற்றும் பார்பரின் நுட்பத்தைப் பொறுத்து உண்மையான முடிவு மாறுபடலாம்.",
    creditsLabel: "கிடைக்கும் AI கிரெடிட்கள்",
    freeCreditNote: "சரிபார்க்கப்பட்ட கணக்குகளுக்கு 1 இலவச AI முன்னோட்டம் கிடைக்கும்.",
    creditsExhaustedMsg:
      "உங்கள் இலவச AI முன்னோட்டத்தைப் பயன்படுத்திவிட்டீர்கள். சிகை அலங்காரங்களையும் வழிகாட்டிகளையும் தொடர்ந்து இலவசமாகப் பார்க்கலாம்.",
    budgetExhaustedMsg:
      "இலவச AI முன்னோட்டங்கள் தற்காலிகமாகக் கிடைக்கவில்லை. பின்னர் மீண்டும் முயற்சிக்கவும்.",
    creditPacksComingSoon: "விரைவில் வருகிறது",
    invalidFileError: "சரியான JPG, JPEG, PNG அல்லது WebP படத்தைப் பதிவேற்றவும்.",
    fileTooLargeError: "படத்தின் அளவு 5 MB வரம்பை விட அதிகமாக உள்ளது.",
  },
};

const HI: PartialTranslation = {
  nav: {
    home: "होम",
    explore: "हेयरस्टाइल देखें",
    quiz: "मेरा हेयरस्टाइल खोजें",
    tryOn: "AI वर्चुअल ट्राई-ऑन",
    guide: "ग्रूमिंग गाइड",
    favorites: "सेव्ड स्टाइल्स",
    menuOpen: "मेनू खोलें",
    menuClose: "मेनू बंद करें",
    languageLabel: "भाषा चुनें",
  },
  common: {
    tagline: "अपने चेहरे के लिए सही हेयरस्टाइल चुनें।",
    viewDetails: "विवरण देखें",
    save: "सेव करें",
    saved: "सेव हो गया",
    remove: "हटाएं",
    clearAll: "सभी फ़िल्टर हटाएं",
    back: "पीछे",
    next: "आगे",
    restart: "फिर से शुरू करें",
    loading: "लोड हो रहा है…",
    comingSoon: "जल्द आ रहा है",
    exploreHairstyles: "हेयरस्टाइल देखें",
    findMyHairstyle: "मेरा हेयरस्टाइल खोजें",
    resultsSuffix: "स्टाइल मिले",
    noResults: "कोई मैचिंग हेयरस्टाइल नहीं मिला",
    tryClearingFilters: "सर्च बदलें या कुछ फ़िल्टर हटाकर देखें।",
    copyBarberInstructions: "बार्बर निर्देश कॉपी करें",
    copied: "क्लिपबोर्ड पर कॉपी हो गया!",
    copyFallbackLabel: "नीचे दिया गया टेक्स्ट चुनकर कॉपी करें:",
    dailyStyling: "दैनिक स्टाइलिंग",
    requiredLength: "बालों की लंबाई",
    maintenance: "मेंटेनेंस",
    faceShapes: "चेहरे का आकार",
    hairTypes: "बालों का प्रकार",
    styleCategories: "स्टाइल",
    tryWithAi: "AI से यह हेयरस्टाइल ट्राई करें",
    whySuitsYou: "यह आप पर क्यों सूट करेगा",
    barberInstructionsShort: "बार्बर निर्देश",
    stylingTipsShort: "स्टाइलिंग टिप्स",
    preferencesSelected: "पसंद चुनी गईं",
    skipOptionalHint: "सभी सवाल वैकल्पिक हैं — जो पता हो चुनें या स्किप करें।",
    findMyHairstylesCta: "मेरे हेयरस्टाइल खोजें",
    continueWithGoogle: "Google से जारी रखें",
  },
  labels: {
    faceShape: {
      oval: "ओवल (Oval)",
      round: "गोल (Round)",
      square: "चौकोर (Square)",
      oblong: "लंबा (Oblong)",
      heart: "हार्ट (Heart)",
      diamond: "डायमंड (Diamond)",
      unsure: "मुझे पक्का नहीं पता",
    },
    hairType: {
      straight: "सीधे बाल",
      wavy: "लहरदार बाल",
      curly: "घुंघराले बाल",
      coily: "कॉइली बाल",
    },
    hairLength: {
      short: "छोटे",
      medium: "मीडियम",
      long: "लंबे",
    },
    maintenance: {
      low: "कम",
      medium: "मीडियम",
      high: "ज़्यादा",
    },
    category: {
      classic: "क्लासिक",
      modern: "मॉडर्न",
      trendy: "ट्रेंडी",
      professional: "प्रोफेशनल",
      bold: "बोल्ड",
    },
  },
  home: {
    heroEyebrow: "मेन्स ग्रूमिंग और स्टाइल गाइड",
    heroHeadline: "अपने चेहरे के लिए परफेक्ट हेयरस्टाइल खोजें",
    heroSubtitle:
      "ऐसे हेयरस्टाइल जानें जो आपके चेहरे के आकार, बालों के प्रकार और पसंद से मेल खाते हों।",
    heroPrimaryCta: "मेरा हेयरस्टाइल खोजें",
    heroSecondaryCta: "हेयरस्टाइल देखें",
    popularTitle: "लोकप्रिय हेयरस्टाइल",
    popularSubtitle:
      "स्पष्ट बार्बर निर्देशों और स्टाइलिंग टिप्स के साथ चुनिंदा क्लासिक और मॉडर्न हेयरकट।",
    viewAllStyles: "सभी 20 स्टाइल देखें",
    faceShapeTitle: "चेहरे के आकार के अनुसार देखें",
    faceShapeSubtitle: "अपने चेहरे के अनुसार बेस्ट हेयरकट फ़िल्टर करने के लिए आकार चुनें।",
    howItWorksTitle: "यह कैसे काम करता है",
    howItWorksSubtitle: "बिना लॉगिन के 2 मिनट से भी कम समय में सुझाव पाएं।",
    step1Title: "अपना चेहरा पहचानें",
    step1Desc: "क्विज़ के दौरान आसान गाइड से अपने चेहरे का आकार चुनें।",
    step2Title: "पर्सनलाइज़्ड सुझाव पाएं",
    step2Desc: "हमारा ट्रांसपेरेंट इंजन चेहरे, बालों और मेंटेनेंस के हिसाब से स्टाइल रैंक करता है।",
    step3Title: "बार्बर टिप्स अपनाएं",
    step3Desc: "दुकान जाने से पहले आसान बार्बर निर्देश कॉपी करें और स्टाइलिंग सीखें।",
    editorsPicksTitle: "एडिटर की पसंद",
    editorsPicksSubtitle: "हर मौके और मौसम के लिए चुनिंदा बहुमुखी हेयरस्टाइल।",
    groomingTipsTitle: "ग्रूमिंग टिप्स",
    groomingTipsSubtitle: "हेयरकट चुनने और मेंटेन करने की सीधी और उपयोगी सलाह।",
    readFullGuide: "पूरी गाइड पढ़ें",
    comingSoonTitle: "जल्द आ रहा है",
    comingSoonSubtitle: "HairMatch Lite के भविष्य के चरणों के लिए योजनाबद्ध फ़ीचर्स।",
    bookingCardTitle: "बार्बर शॉप बुकिंग",
    bookingCardItems: [
      "आस-पास की दुकानें खोजें",
      "अपॉइंटमेंट स्लॉट बुक करें",
      "वेटिंग क्यू ट्रैक करें",
    ],
    aiCardTitle: "AI हेयरस्टाइल प्रीव्यू",
    aiCardItems: [
      "सहमति के साथ फोटो अपलोड करें",
      "हेयरस्टाइल प्रीव्यू देखें",
      "अलग-अलग विकल्पों की तुलना करें",
    ],
    interestAction: "मुझे यह फ़ीचर चाहिए",
    interestRecorded: "धन्यवाद — आपकी रुचि दर्ज हो गई है।",
  },
  catalog: {
    title: "हेयरस्टाइल देखें",
    subtitle: "20 चुनिंदा पुरुष हेयरकट ब्राउज़ करें और फ़िल्टर से अपने लिए बेस्ट चुनें।",
    searchPlaceholder: "हेयरस्टाइल खोजें (जैसे crop, fade, curly)…",
    searchLabel: "हेयरस्टाइल खोजें",
    filtersTitle: "फ़िल्टर",
    showFilters: "फ़िल्टर लगाएं",
    hideFilters: "फ़िल्टर छुपाएं",
    allOptions: "सभी",
    emptyTitle: "कोई हेयरस्टाइल फ़िल्टर से मैच नहीं हुआ",
    emptyDesc: "कुछ फ़िल्टर हटाकर या दूसरा नाम सर्च करके देखें।",
    clearFiltersCta: "सभी फ़िल्टर हटाएं",
  },
  quiz: {
    title: "मेरा हेयरस्टाइल खोजें",
    subtitle: "पांच आसान सवालों के जवाब दें और स्पष्ट, रूल-बेस्ड सुझाव पाएं।",
    stepLabel: "स्टेप",
    ofLabel: "/",
    validationError: "आगे बढ़ने के लिए कृपया एक विकल्प चुनें।",
    q1Title: "आपके चेहरे का आकार क्या है?",
    q1Desc: "वह आकृति चुनें जो आपके माथे, चीकबोन्स और जॉलाइन से सबसे ज़्यादा मिलती हो।",
    q2Title: "आपके प्राकृतिक बालों का प्रकार क्या है?",
    q2Desc: "बिना किसी प्रोडक्ट के सूखने पर आपके बाल जैसे दिखते हैं वह चुनें।",
    q3Title: "अभी आपके बालों की लंबाई क्या है?",
    q3Desc: "इससे पता चलेगा कौन से कट अभी तैयार हैं और किसके लिए बाल बढ़ाने होंगे।",
    q4Title: "आप कितना मेंटेनेंस पसंद करते हैं?",
    q4Desc: "अपनी रोज़ाना की दिनचर्या के हिसाब से सही स्तर चुनें।",
    q5Title: "आपको किस तरह का स्टाइल पसंद है?",
    q5Desc: "वह लुक चुनें जो आपकी पसंद और कपड़ों के साथ मेल खाता हो।",
    seeResults: "सुझाव देखें",
    resultsTitle: "आपके लिए हेयरस्टाइल सुझाव",
    resultsSubtitle: "आपकी पसंद के आधार पर 100 पॉइंट स्टाइल-मैचिंग स्कोर से रैंक किए गए।",
    scoreLabel: "स्टाइल-मैचिंग स्कोर",
    growOutBadge: "बाल बढ़ाने होंगे",
    readyNowBadge: "वर्तमान लंबाई के लिए तैयार",
    strongMatchesHeading: "टॉप सुझाव",
    alternativesHeading: "अच्छे वैकल्पिक स्टाइल",
    noStrongMatchTitle: "कोई हाई-स्कोर मैच नहीं मिला",
    noStrongMatchDesc: "नीचे सबसे नज़दीकी विकल्प दिए गए हैं।",
    retakeQuiz: "क्विज़ फिर से दें",
    recommendedBecausePrefix: "सुझाव का कारण:",
  },
  favorites: {
    title: "सेव्ड स्टाइल्स",
    subtitle: "अपने पसंदीदा हेयरकट यहाँ सुरक्षित रखें ताकि बार्बर को दिखा सकें।",
    localNotice: "सेव्ड स्टाइल्स केवल इसी ब्राउज़र और डिवाइस पर सेव होते हैं।",
    emptyTitle: "आपने अभी कोई हेयरस्टाइल सेव नहीं किया है",
    emptyDesc: "कैटलॉग देखें और अपने पसंदीदा स्टाइल पर हार्ट आइकन दबाएं।",
    clearAllBtn: "सभी हटाएं",
    savedCountLabel: "सेव किए गए",
  },
  footer: {
    about: "हमारे बारे में",
    explore: "हेयरस्टाइल देखें",
    quiz: "मेरा हेयरस्टाइल खोजें",
    guide: "ग्रूमिंग गाइड",
    privacy: "प्राइवेसी पॉलिसी",
    contact: "संपर्क करें",
  },
  tryOn: {
    title: "AI वर्चुअल हेयरस्टाइल ट्राई-ऑन",
    subtitle:
      "कैटलॉग से हेयरस्टाइल चुनें, अपनी सामने की सेल्फी अपलोड करें और बिफोर-एंड-आफ्टर स्लाइडर से तुलना करें।",
    demoBannerTitle: "डेमो मोड सक्रिय",
    demoBannerDesc:
      "अभी कोई पेड AI API कुंजी सेट नहीं है। डेमो मोड बिना किसी खर्च के सुरक्षित स्थानीय प्रीव्यू दिखाता है।",
    step1SelectStyle: "1. हेयरस्टाइल चुनें",
    step2UploadPhoto: "2. अपनी फ्रंट-फेसिंग सेल्फी अपलोड करें",
    step3ConsentAndGenerate: "3. सहमति और प्रीव्यू जनरेट करें",
    uploadInstructionsTitle: "फोटो दिशानिर्देश",
    uploadInstructions: [
      "कैमरे की ओर सीधे देखें।",
      "अच्छी रोशनी का उपयोग करें।",
      "आपके बाल और चेहरा स्पष्ट दिखने चाहिए।",
      "धूप का चश्मा और भारी फ़िल्टर न लगाएं।",
      "केवल वही फोटो अपलोड करें जिसके उपयोग की आपके पास अनुमति है।",
    ],
    uploadDropzone: "फोटो चुनें (JPG, PNG, या WebP)",
    uploadLimits: "अधिकतम आकार: 5 MB। EXIF मेटाडेटा अपने आप हट जाएगा।",
    replacePhoto: "फोटो बदलें",
    removePhoto: "फोटो हटाएं",
    consentStatement:
      "मैं वर्चुअल हेयरस्टाइल प्रीव्यू बनाने के लिए AI इमेज प्रदाता द्वारा अपनी फोटो प्रोसेस किए जाने की सहमति देता हूं। मैं समझता हूं कि परिणाम AI-जनित है और अंतिम हेयरकट से भिन्न हो सकता है।",
    generateButton: "AI प्रीव्यू जनरेट करें",
    generatingButton: "प्रीव्यू बन रहा है…",
    demoGenerateButton: "डेमो प्रीव्यू जनरेट करें",
    originalLabel: "ओरिजिनल",
    aiPreviewLabel: "AI प्रीव्यू",
    downloadPreview: "प्रीव्यू डाउनलोड करें",
    deleteImages: "मेरी फोटो हटाएं",
    deletedMessage: "आपकी अपलोड की गई फोटो और प्रीव्यू हटा दिए गए हैं।",
    disclaimer:
      "AI-जनित प्रीव्यू। वास्तविक हेयरकट परिणाम बालों के टेक्सचर, लंबाई और बार्बर की तकनीक पर निर्भर कर सकते हैं।",
    creditsLabel: "उपलब्ध AI क्रेडिट्स",
    freeCreditNote: "सत्यापित खातों को 1 मुफ़्त AI प्रीव्यू मिलता है।",
    creditsExhaustedMsg:
      "आपने अपना मुफ़्त AI प्रीव्यू उपयोग कर लिया है। आप अभी भी हेयरस्टाइल और ग्रूमिंग गाइड मुफ़्त में देख सकते हैं।",
    budgetExhaustedMsg:
      "मुफ़्त AI प्रीव्यू अस्थायी रूप से अनुपलब्ध हैं। कृपया बाद में पुनः प्रयास करें।",
    creditPacksComingSoon: "जल्द आ रहा है",
    invalidFileError: "कृपया मान्य JPG, JPEG, PNG, या WebP इमेज अपलोड करें।",
    fileTooLargeError: "इमेज 5 MB की अधिकतम सीमा से अधिक है।",
  },
};

type PartialTranslation = {
  [K in keyof TranslationDictionary]?: {
    [P in keyof TranslationDictionary[K]]?: TranslationDictionary[K][P];
  };
};

function mergeDictionary(
  base: TranslationDictionary,
  override: PartialTranslation
): TranslationDictionary {
  const result = { ...base } as Record<string, Record<string, unknown>>;
  for (const section of Object.keys(override) as Array<keyof TranslationDictionary>) {
    result[section] = {
      ...base[section],
      ...override[section],
    };
  }
  return result as unknown as TranslationDictionary;
}

const DICTIONARIES: Record<Locale, TranslationDictionary> = {
  en: EN,
  ta: mergeDictionary(EN, TA),
  hi: mergeDictionary(EN, HI),
};

export function getTranslations(locale: Locale): TranslationDictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES.en;
}
