import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { contentEntries } from "@/db/schema";
import { SITE, CINEMATIC, EMOTIONAL_QUOTES, getSafeMapsEmbedUrl } from "./site";
import { SUPPORTER_CATEGORIES, type SupporterCategory } from "./supporter-form";

export type TodayMealStatusItem = {
  id: string;
  name: string;
  time: string;
  menu: string;
  status: "served" | "open";
  sponsorName: string;
  amount: number;
  ctaText?: string;
};

export type SiteContentMap = {
  // Hero section
  heroHeadline: string;
  heroSubheadline: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroThirdCta: string;
  heroVideoUrl: string;
  heroPosterUrl: string;
  heroFallbackImageUrl: string;

  // About & Ashrama
  aboutTitle: string;
  aboutStory: string;
  residentCount: string;
  mealsCount: string;

  // Contact details
  contactPhone: string;
  contactEmail: string;
  contactAddress: string;
  contactHours: string;
  googleMapsUrl: string;
  googleMapsEmbedUrl: string;

  // Social channels
  socialWhatsapp: string;
  socialInstagram: string;
  socialFacebook: string;
  socialX: string;
  socialLinkedin: string;

  // Legal & Tax
  trustRegistration: string;
  trustPan80g: string;
  trustTaxBenefit: string;

  // Documentary Video Chapters
  docChapters: {
    id: string;
    number: string;
    title: string;
    subtitle: string;
    duration: string;
    videoSrc: string;
    posterSrc: string;
    associatedSlug: string;
    associatedItemName: string;
    associatedPrice: number;
    description: string;
  }[];

  // Caregiver Voices / Quotes
  quotes: {
    quote: string;
    author: string;
    role: string;
    context: string;
    tag: string;
  }[];

  // Frequently Asked Questions
  faqs: {
    question: string;
    answer: string;
    category?: string;
  }[];

  // Delivered Celebration WhatsApp Wish Videos
  wishVideos: WishVideoItem[];

  // Live Daily Meals Status Tracker
  todayMealsStatus: TodayMealStatusItem[];

  // 5 Official Support Tiers & Pricing
  supportTiers: SupporterCategory[];

  // Volunteer & Community Showcase Media
  volunteerVideoUrl?: string;
  volunteerPhotoUrl?: string;
  creatorReelUrl?: string;
  creatorPhotoUrl?: string;

  // Special Celebration & Birthday Packages (Pricing, Menus & WhatsApp Video Cost)
  celebrationPackages: CelebrationPackageItem[];
  celebrationVideoCost: number;
  celebrationVideoHeading: string;
  celebrationVideoDescription: string;
  celebrationVideoCallCost: number;
  celebrationVideoCallTitle: string;

  // Divine Shagun Tiers (Milk ₹11 to Sarva Seva ₹5,001)
  shagunTiers: ShagunTierItem[];

  // On-Ground NGO Field Initiatives
  ngoActivities: NgoActivityItem[];

  // Official Bank Account & Legal Registration Details
  bankDetails: BankDetailsItem;
};

export type CelebrationPackageItem = {
  id: string;
  name: string;
  price: number;
  highlight?: boolean;
  tag?: string;
  kannada?: string;
  description?: string;
  icon?: string;
  image?: string;
  starter?: boolean;
  popular?: boolean;
  features?: string[];
  menu: string[];
  servings: string;
  videoBlessingIncluded?: boolean;
  videoCallOptionEnabled?: boolean;
  videoCost?: number;
};

export type ShagunTierItem = {
  amount: number;
  name: string;
  kannada: string;
  meaning: string;
  icon: string;
  isPopular?: boolean;
};

export type NgoActivityItem = {
  id: string;
  category: "food" | "health" | "cleanliness" | "education" | "village";
  categoryLabel: string;
  title: string;
  subtitle: string;
  cadence: string;
  image: string;
  metricBadge: string;
  emotionalTag: string;
  shortDesc: string;
  keyPoints: string[];
  suggestedAmount: number;
  tierName: string;
  volunteerRole: string;
};

export type BankDetailsItem = {
  bankName: string;
  accountNumber: string;
  ifsc: string;
  branch: string;
  accountHolder: string;
  accountType: string;
  upiVpa: string;
  jjActRegNo: string;
  form10acUrn: string;
  csrRegistration: string;
  darpanId: string;
};

export type WishVideoItem = {
  id: string;
  celebrantName: string;
  occasion: string;
  donorName: string;
  deliveredDate: string;
  packageTitle: string;
  packageCost: number;
  videoUrl: string;
  thumbnailUrl?: string;
  quote: string;
};

export const DEFAULT_CELEBRATION_PACKAGES: CelebrationPackageItem[] = [
  {
    id: "pkg-video-blessing",
    name: "WhatsApp Video Song & Ayu Suktam Blessing",
    tag: "📱 ₹700 Accessible Seva",
    kannada: "ಮಕ್ಕಳಿಂದ ವೈಯಕ್ತಿಕ ಹುಟ್ಟುಹಬ್ಬದ ಹಾಡು & ಹರಕೆ",
    price: 700,
    starter: true,
    description: "All 25 boys hold a custom name placard, sing 'Happy Birthday' in English & Kannada, and chant sacred Ayu Suktam shlokas for your health and long life.",
    servings: "25 boys singing video on WhatsApp",
    icon: "📱",
    image: "/media/real-birthday-hats-wishes.jpg",
    features: [
      "Custom name placard held by 25 boys",
      "Happy Birthday song & Vedic Ayu Suktam prayer",
      "Sent directly to your WhatsApp within 3 hours",
      "Official Form 10AC 80G tax receipt included",
    ],
    menu: ["📱 WhatsApp Video", "🎶 Birthday Song", "📿 Vedic Chants", "📜 80G Tax Free"],
    videoBlessingIncluded: true,
    videoCallOptionEnabled: true,
    videoCost: 0,
  },
  {
    id: "pkg-cake",
    name: "Birthday Cake Cutting & Singing Blessing",
    tag: "🍰 Fresh Cake & Song",
    kannada: "ಹುಟ್ಟುಹಬ್ಬದ ಕೇಕ್ ಹಾಗೂ ಹಾಡಿನ ಹರಕೆ",
    price: 1500,
    description: "Fresh 1kg eggless bakery cake with celebrant's name written in icing. 25 boys gather around, sing, cut cake, and share joyous sweets.",
    servings: "25 boys cake celebration",
    icon: "🎂",
    image: "/media/real-birthday-cake-moment.jpg",
    features: [
      "Custom name on fresh 1kg eggless cake",
      "25 boys singing Happy Birthday video on WhatsApp",
      "Sweet distribution & high-res photographs",
      "Form 10AC 80G tax exemption benefit",
    ],
    menu: ["🎂 1kg Eggless Cake", "🍬 Traditional Sweets", "🎥 Singing Video", "📸 High-Res Photos"],
    videoBlessingIncluded: true,
    videoCallOptionEnabled: true,
    videoCost: 0,
  },
  {
    id: "pkg-vidya",
    name: "Birthday Vidya Daan (School Kits Gift)",
    tag: "📚 Education Seva",
    kannada: "ವಿದ್ಯಾ ಕಿಟ್ ಹಾಗೂ ಲೇಖನ ಸಾಮಗ್ರಿ ಸೇವೆ",
    price: 2100,
    description: "Gift school notebooks, pens, drawing kits, and geometry sets to all 25 school-going boys in the celebrant's honor.",
    servings: "25 boys complete school stationery",
    icon: "📚",
    image: "/media/real-books-gift-group.jpg",
    features: [
      "Class notebooks & pens for all 25 boys",
      "Art & geometry stationery sets",
      "Personalized blessing note signed by boys",
      "Form 10AC 80G tax deduction receipt",
    ],
    menu: ["📓 Class Notebooks", "✏️ Geometry Sets", "🎨 Drawing Kits", "📜 Blessing Card"],
    videoBlessingIncluded: true,
    videoCallOptionEnabled: true,
    videoCost: 0,
  },
  {
    id: "pkg-snacks",
    name: "Evening Snacks, Fruit Baskets & Badam Milk",
    tag: "🍎 Nutrition & Joy",
    kannada: "ಸಂಜೆಯ ತಿಂಡಿ, ಹಣ್ಣುಗಳ ಬುಟ್ಟಿ ಹಾಗೂ ಬಾದಾಮಿ ಹಾಲು",
    price: 2501,
    description: "Steaming hot badam milk, evening savouries, and 10kg fresh apple & banana baskets for a joyful evening celebration party.",
    servings: "Evening celebration for 25 boys",
    icon: "🍎",
    image: "/media/real-milk-banana-boy.jpg",
    features: [
      "Warm nutritious Badam Milk for all 25 boys",
      "10kg fresh apple & banana crates",
      "Evening snacks, games & laughter",
      "High-res WhatsApp video & photo updates",
    ],
    menu: ["🥛 Badam Milk", "🍎 Fresh Apple Crates", "🍌 Fresh Bananas", "🥨 Evening Savouries"],
    videoBlessingIncluded: true,
    videoCallOptionEnabled: true,
    videoCost: 0,
  },
  {
    id: "pkg-non-veg-feast",
    name: "Special Non-Veg Feast (Chicken Biryani, Kabab & Egg)",
    tag: "🍗 Special Non-Veg Feast",
    kannada: "ವಿಶೇಷ ಚಿಕನ್ ಬಿರಿಯಾನಿ, ಕಬಾಬ್ ಮತ್ತು ಮೊಟ್ಟೆ ಊಟ",
    price: 7500,
    highlight: true,
    popular: true,
    description: "A royal 1-time feast for all 25 boys featuring aromatic Bengaluru dum chicken biryani, hot crispy chicken kababs, boiled farm eggs, raita, and sweet dessert in your honor.",
    servings: "Grand feast for all 25 resident boys (1 Time Meal)",
    icon: "🍗",
    image: "/media/non-veg-biryani-feast.jpg?v=2",
    features: [
      "Aromatic Bengaluru Dum Chicken Biryani Rice",
      "Crispy hot Chicken Kababs with lemon & onions",
      "Farm fresh boiled eggs for all 25 boys",
      "Onion raita, biryani salan gravy & sweet dessert",
      "Personalized WhatsApp prayer & singing blessing video",
      "Instant Form 10AC Section 80G tax exemption receipt",
    ],
    menu: ["🍗 Dum Chicken Biryani", "🍗 Crispy Kabab", "🥚 Boiled Egg", "🥣 Raita & Salan", "🍮 Sweet"],
    videoBlessingIncluded: true,
    videoCallOptionEnabled: true,
    videoCost: 0,
  },
  {
    id: "pkg-full-day",
    name: "Complete 24-Hour Birthday Annadana Sponsorship",
    tag: "👑 Complete 24h Seva",
    kannada: "ಸಂಪೂರ್ಣ ದಿನದ ಅನ್ನದಾನ ಹಾಗೂ ಪೋಷಣೆ",
    price: 7501,
    description: "Sponsor breakfast, cake, festive lunch with sweets, evening fruits, and dinner for the entire 24-hour cycle for all 25 boys.",
    servings: "Full 24-hour Ashrama coverage for 25 boys",
    icon: "👑",
    image: "/media/real-birthday-family-visit.jpg",
    features: [
      "All 3 meals + evening fruits + birthday cake",
      "Entire day dedicated in celebrant's name",
      "Sacred morning Gayatri & Shanti prayers",
      "Official framed Birthday Honor Certificate + Video",
    ],
    menu: ["🌅 Breakfast", "🍛 Festive Lunch & Sweets", "🍎 Fruits & Milk", "🌙 Wholesome Dinner"],
    videoBlessingIncluded: true,
    videoCallOptionEnabled: true,
    videoCost: 0,
  },
];

export const DEFAULT_SHAGUN_TIERS: ShagunTierItem[] = [
  { amount: 11, name: "Ekadashi Shagun", kannada: "ಶುಭ ಹಾಲು ಸೇವೆ", meaning: "1 Glass Pure Morning Cow Milk for 1 Boy", icon: "🥛" },
  { amount: 21, name: "Dharma Jyothi", kannada: "ಹಣ್ಣು ಪೋಷಣೆ", meaning: "Fresh Banana & Morning Fruit Nutrition", icon: "🍌" },
  { amount: 51, name: "Pancha Bhoota", kannada: "ಬೆಳಗಿನ ಬಿಸಿ ತಿಂಡಿ", meaning: "Steaming Hot Idlis & Sambar Breakfast for 1 Boy", icon: "🍲" },
  { amount: 101, name: "Punya Annadana", kannada: "ಮಧ್ಯಾಹ್ನದ ಅನ್ನದಾನ", meaning: "Full Hot Lunch (Rice, Dal, Sabzi & Curd) for 1 Boy", icon: "🍛", isPopular: true },
  { amount: 251, name: "Saraswati Vidya", kannada: "ವಿದ್ಯಾ ಕಿಟ್ ಸೇವೆ", meaning: "School Notebooks, Geometry & Stationery Kit", icon: "📚" },
  { amount: 501, name: "Arogya Raksha", kannada: "ಆರೋಗ್ಯ ರಕ್ಷಣೆ", meaning: "Pediatric Health Checkup, Vitamins & Tonic", icon: "🩺" },
  { amount: 1001, name: "Anna Daata", kannada: "ವಾರದ ರೇಷನ್ ಸೇವೆ", meaning: "1-Week Kitchen Vegetables & Sona Masoori Rice", icon: "🍚" },
  { amount: 2101, name: "Maha Prasada", kannada: "ಸಿಹಿ ಪಾಯಸದ ಹಬ್ಬ", meaning: "Festival Sweet Payasam Feast for All 25 Boys", icon: "🎉" },
  { amount: 2501, name: "Sampoorna Bhojana", kannada: "ಎಲ್ಲಾ 25 ಮಕ್ಕಳಿಗೆ ಊಟ", meaning: "1-Time Full Dining Hall Feast for All 25 Boys", icon: "🥘" },
  { amount: 5001, name: "Sarva Seva", kannada: "ಸಂಪೂರ್ಣ ದಿನದ ಅನ್ನದಾನ", meaning: "Full Day All 3 Meals + Snacks for All 25 Boys", icon: "👑" },
  { amount: 7500, name: "Non-Veg Feast", kannada: "ವಿಶೇಷ ಬಿರಿಯಾನಿ ಸೇವೆ", meaning: "Chicken Biryani, Kababs & Boiled Eggs for 25 Boys", icon: "🍗", isPopular: true },
];

export const DEFAULT_NGO_ACTIVITIES: NgoActivityItem[] = [
  {
    id: "food-distribution",
    category: "food",
    categoryLabel: "Annadana & Meals",
    title: "Hot Meal Feeds & Hunger Relief",
    subtitle: "Fresh satvik food served with dignity",
    cadence: "Weekly Seva & Drives",
    image: "/media/real-warm-milk-mugs.jpg",
    metricBadge: "15,000+ Meals Served",
    emotionalTag: "🍲 Zero hunger for destitute elders",
    shortDesc: "Beyond daily campus cooking, we distribute hot rice, aromatic sambar, and fresh vegetables to homeless elders and hospital bystanders.",
    keyPoints: ["Freshly prepared satvik meals", "Eco-friendly leaf-lined packaging", "Dignity and warmth for every soul"],
    suggestedAmount: 4500,
    tierName: "Tier 01: Full Day Annadana",
    volunteerRole: "Kitchen Seva & Distribution",
  },
  {
    id: "health-camps",
    category: "health",
    categoryLabel: "Healthcare & Arogya",
    title: "Free Medical Camps & Pediatric Care",
    subtitle: "Healing hands for children and elders",
    cadence: "Monthly Health Camp",
    image: "/media/real-boys-family-blue.jpg",
    metricBadge: "100% Children Screened",
    emotionalTag: "🩺 Complete paediatric vigilance",
    shortDesc: "Volunteer pediatricians and dentists provide comprehensive growth checkups, blood tests, eye screenings, and medicine kits.",
    keyPoints: ["Quarterly pediatric checkups", "Vital vitamins & deworming", "Mental health & loving mentorship"],
    suggestedAmount: 6000,
    tierName: "Tier 03: Comprehensive Healthcare",
    volunteerRole: "Medical Seva & Coordination",
  },
  {
    id: "education-vidya",
    category: "education",
    categoryLabel: "Vidya & Education",
    title: "Evening Tuition & Digital Literacy",
    subtitle: "Modern learning for bright futures",
    cadence: "Daily 5:30 PM - 8:00 PM",
    image: "/media/real-matron-mentorship.jpg",
    metricBadge: "100% Pass Rate",
    emotionalTag: "📚 Knowledge breaks poverty cycles",
    shortDesc: "Daily homework supervision, STEM experiments, spoken English coaching, and computer labs build self-reliant scholars.",
    keyPoints: ["1-on-1 subject tutoring", "Computer skills & internet safety", "School uniforms, bags & kits"],
    suggestedAmount: 3500,
    tierName: "Tier 02: Full Academic Support",
    volunteerRole: "Teacher / Weekend Mentor",
  },
  {
    id: "sports-culture",
    category: "village",
    categoryLabel: "Sports & Culture",
    title: "Yoga, Martial Arts & Indoor Games",
    subtitle: "Physical fitness, discipline & mental peace",
    cadence: "Daily Morning & Evening",
    image: "/media/real-clapping-games-joy.jpg",
    metricBadge: "Active Daily Coaching",
    emotionalTag: "🏏 Healthier bodies, stronger minds",
    shortDesc: "Courtyard yoga sessions, athletic sprints, cricket coaching, and Indian cultural shlokas nurture well-rounded confidence.",
    keyPoints: ["Morning Surya Namaskar & Pranayama", "Cricket, badminton & board games", "Traditional shloka recitation"],
    suggestedAmount: 2500,
    tierName: "Tier 04: Holistic Living",
    volunteerRole: "Sports Coach / Activity Leader",
  },
];

export const DEFAULT_BANK_DETAILS: BankDetailsItem = {
  bankName: "Axis Bank",
  accountNumber: "913020019616990",
  ifsc: "UTIB0000102",
  branch: "Banashankari",
  accountHolder: "Janaseva Samruddi Education & Rural Development Society (R)",
  accountType: "Current Account",
  upiVpa: "MAB.037349050110044@axisbank",
  jjActRegNo: "KA18CH0242",
  form10acUrn: "AABTJ7431MF20231",
  csrRegistration: "CSR00078800",
  darpanId: "KA/2021/0284729",
};

export const DEFAULT_SITE_CONTENT: SiteContentMap = {
  heroHeadline: SITE.headline,
  heroSubheadline: "See what today looks like at Janaseva Ashrama - and choose how you want to be part of tomorrow.",
  heroPrimaryCta: "MAKE AN IMPACT",
  heroSecondaryCta: "SEE TODAY",
  heroThirdCta: "GET INVOLVED",
  heroVideoUrl: CINEMATIC.videoDesktop,
  heroPosterUrl: CINEMATIC.posterDesktop,
  heroFallbackImageUrl: "/media/hero-star-hearts.jpg",

  aboutTitle: SITE.legalName,
  aboutStory: "Dedicated to nurturing 25 resident children in our orphanage with unconditional motherly love, hot wholesome meals, modern education, and joyful childhood dignity in Bengaluru.",
  residentCount: "25 Resident Children",
  mealsCount: "3 Wholesome Hot Meals Daily",

  contactPhone: SITE.phoneIntl,
  contactEmail: SITE.email,
  contactAddress: SITE.address,
  contactHours: SITE.visitingHours,
  googleMapsUrl: SITE.mapsUrl,
  googleMapsEmbedUrl: SITE.mapsEmbedUrl,

  socialWhatsapp: `https://wa.me/${SITE.whatsapp}`,
  socialInstagram: SITE.instagramUrl,
  socialFacebook: SITE.facebookUrl,
  socialX: SITE.twitterUrl,
  socialLinkedin: SITE.linkedinUrl,

  trustRegistration: SITE.registeredTrust,
  trustPan80g: SITE.taxExemption,
  trustTaxBenefit: "Donations are eligible for 50% deduction under Section 80G of the Indian Income Tax Act.",

  docChapters: [
    {
      id: "chapter1",
      number: "01",
      title: "Dawn & Morning Light",
      subtitle: "Awakening with prayer, gentle routines, and fresh energy",
      duration: "0:12",
      videoSrc: "/media/chapter1_dawn.mp4",
      posterSrc: "/media/real-prayer-rows-wide.jpg",
      associatedSlug: "fruits",
      associatedItemName: "Fruit & Milk Basket",
      associatedPrice: 150,
      description: "Every morning begins at 6:00 AM with clean routines, fresh courtyard air, and quiet gratitude for a new day.",
    },
    {
      id: "chapter2",
      number: "02",
      title: "Warm Milk & Nutrition",
      subtitle: "Wholesome hot meals, badam milk, and fresh fruit served daily",
      duration: "0:12",
      videoSrc: "/media/chapter2_breakfast.mp4",
      posterSrc: "/media/real-warm-milk-mugs.jpg",
      associatedSlug: "meal",
      associatedItemName: "Warm Meal Support",
      associatedPrice: 100,
      description: "Steaming warm milk, fresh bananas, and hot home-cooked meals ensure every child receives dignified, nutritious sustenance.",
    },
    {
      id: "chapter3",
      number: "03",
      title: "Vidya: The Classroom",
      subtitle: "Books, focused homework, and caring teachers",
      duration: "0:13",
      videoSrc: "/media/chapter3_vidya.mp4",
      posterSrc: "/media/real-study-hall-teacher.jpg",
      associatedSlug: "school-kit",
      associatedItemName: "Complete School Kit",
      associatedPrice: 250,
      description: "Desks filled with determination. Evening study hours with guided mentorship turn young learners into confident dreamers.",
    },
    {
      id: "chapter4",
      number: "04",
      title: "Art, Play & Unbridled Joy",
      subtitle: "Drawing, indoor games, laughter, and carefree childhood",
      duration: "0:12",
      videoSrc: "/media/chapter4_play.mp4",
      posterSrc: "/media/real-clapping-games-joy.jpg",
      associatedSlug: "activities",
      associatedItemName: "Sports & Creative Play",
      associatedPrice: 251,
      description: "Childhood must never be lost. Boys sketch portraits, play board games, and celebrate every milestone together.",
    },
    {
      id: "chapter5",
      number: "05",
      title: "Evening Sanctuary & Peaceful Rest",
      subtitle: "Shared home care, evening prayers, warm blankets & sleep",
      duration: "0:11",
      videoSrc: "/media/chapter5_night.mp4",
      posterSrc: "/media/real-warm-blankets-winter.jpg",
      associatedSlug: "bedding",
      associatedItemName: "Bedding & Warm Blanket Set",
      associatedPrice: 501,
      description: "Every evening closes with shared home tidying, calm evening gratitude chants, and safe rest.",
    },
  ],

  quotes: EMOTIONAL_QUOTES,

  faqs: [
    {
      question: "Are donations to Janaseva Ashrama tax deductible under Section 80G?",
      answer: "Yes. Janaseva Ashrama holds Form 10AC Provisional 80G Approval. Donors in India are eligible for a 50% deduction under Section 80G of the Income Tax Act. A verified 80G receipt is automatically generated with every contribution.",
      category: "tax",
    },
    {
      question: "Can I visit Janaseva Ashrama to meet the children or celebrate my birthday?",
      answer: "Yes, visitors are warmly welcome. We encourage donors to celebrate birthdays, anniversaries, or special milestones with the children. Visiting hours are 10:00 AM to 6:00 PM (IST) by prior appointment to respect the children's study and rest schedules.",
      category: "visit",
    },
    {
      question: "How do I know my donation actually reaches the children?",
      answer: "100% of public impact contributions go directly toward verified child welfare items (food, groceries, school kits, healthcare, and clothing). We maintain audited accounts, vendor purchase vouchers, and transparent annual financial reports.",
      category: "transparency",
    },
    {
      question: "Can I sponsor food (Annadana) for all children on a specific day?",
      answer: "Yes. You can sponsor a special celebratory feast or daily meals for all 25 resident children through the Birthday Feast or Annadana package in our Impact Catalogue.",
      category: "donation",
    },
    {
      question: "Where is Janaseva Ashrama located in Bengaluru?",
      answer: "Janaseva Ashrama is situated at #27, Gundu Thopu Turahalli, Near Govt School, Jayanagar housing Society Layout, Subramanyapura, Bangalore - 560061, Karnataka, India.",
      category: "location",
    },
  ],
  wishVideos: [
    {
      id: "wish-1",
      celebrantName: "Little Ananya's 7th Birthday",
      occasion: "7th Birthday",
      donorName: "Priya & Rajesh (Bengaluru)",
      deliveredDate: "Delivered on 28 Sep 2026",
      packageTitle: "Special Birthday Lunch with Payasam",
      packageCost: 3501,
      videoUrl: "/media/video-birthday-celebration.mp4",
      thumbnailUrl: "/media/real-birthday-cake-moment.jpg",
      quote: "Happy Birthday Ananya Didi! Thank you for the sweet payasam and pooris! We chanted your name and prayed for your health and happiness!",
    },
    {
      id: "wish-2",
      celebrantName: "Dr. & Mrs. Kulkarni's 25th Anniversary",
      occasion: "Silver Jubilee Anniversary",
      donorName: "Siddharth Kulkarni (Indiranagar)",
      deliveredDate: "Delivered on 01 Oct 2026",
      packageTitle: "Complete Day Nourishment & Fruits",
      packageCost: 7501,
      videoUrl: "/media/video-birthday-wishes.mp4",
      thumbnailUrl: "/media/real-birthday-family-visit.jpg",
      quote: "Happy 25th Anniversary Uncle & Aunty! All 25 of us chanted your names during morning prayer and thanked you for the feast!",
    },
    {
      id: "wish-3",
      celebrantName: "Vikram's First Salary Celebration",
      occasion: "First Salary Milestone",
      donorName: "Vikram S. (Whitefield)",
      deliveredDate: "Delivered on 03 Oct 2026",
      packageTitle: "School Kits & Art Celebration",
      packageCost: 2501,
      videoUrl: "/media/video-school-kits.mp4",
      thumbnailUrl: "/media/real-school-kits-bags.jpg",
      quote: "Congratulations Vikram Bhaiya on your first job! May God bless you with immense success in your career!",
    },
  ],
  todayMealsStatus: [
    {
      id: "breakfast",
      name: "7:30 AM Breakfast",
      time: "7:30 AM",
      menu: "Steaming Idlis & Warm Milk",
      status: "served",
      sponsorName: "Sponsored by Bangalore Well-wisher",
      amount: 51,
      ctaText: "Sponsor Morning Milk (₹51)",
    },
    {
      id: "lunch",
      name: "1:00 PM Lunch",
      time: "1:00 PM",
      menu: "Hot Rice, Sambar & Palya",
      status: "served",
      sponsorName: "Sponsored by Devotee Family",
      amount: 101,
      ctaText: "Sponsor Warm Lunch (₹101)",
    },
    {
      id: "snack",
      name: "4:30 PM Snack",
      time: "4:30 PM",
      menu: "Fresh Fruit & Pure Milk",
      status: "open",
      sponsorName: "Open for Sponsorship",
      amount: 51,
      ctaText: "Sponsor Fruits & Milk (₹51) →",
    },
    {
      id: "dinner",
      name: "8:00 PM Dinner",
      time: "8:00 PM",
      menu: "Hot Wholesome Dinner",
      status: "open",
      sponsorName: "Open for Sponsorship",
      amount: 101,
      ctaText: "Sponsor Punya Meal (₹101) →",
    },
  ],
  supportTiers: SUPPORTER_CATEGORIES,
  volunteerVideoUrl: "/media/ashrama_video.mp4",
  volunteerPhotoUrl: "/media/real-boys-family-saffron.jpg",
  creatorReelUrl: "/media/ashrama_journey.mp4",
  creatorPhotoUrl: "/media/hero-star-hearts.jpg",

  celebrationPackages: DEFAULT_CELEBRATION_PACKAGES,
  celebrationVideoCost: 0,
  celebrationVideoHeading: "Personalized WhatsApp Singing Video Blessing",
  celebrationVideoDescription: "Children chant celebrant name in prayer hall, sing auspicious songs, and caregiver sends HD video + photos on WhatsApp within 2 hours of meal serving.",
  celebrationVideoCallCost: 0,
  celebrationVideoCallTitle: "Live WhatsApp Video Call with Boys (10 Mins During Feast)",

  shagunTiers: DEFAULT_SHAGUN_TIERS,
  ngoActivities: DEFAULT_NGO_ACTIVITIES,
  bankDetails: DEFAULT_BANK_DETAILS,
};

const SITE_CONTENT_SLUG = "global-site-content";
let cachedSiteContent: { data: SiteContentMap; expiresAt: number } | null = null;

const LEGACY_MEDIA_UPGRADES: Record<string, string> = {
  ["/media/" + "video-chant-prayer.mp4"]: "/media/ashrama_video.mp4",
  ["/media/" + "video-chess-boys.mp4"]: "/media/chapter4_play.mp4",
  ["/media/" + "poster-desktop.jpg"]: "/media/poster-desktop.webp?v=2",
  ["/media/" + "poster-mobile.jpg"]: "/media/poster-mobile.webp?v=2",
  ["/media/" + "poster-desktop.webp"]: "/media/poster-desktop.webp?v=2",
  ["/media/" + "poster-mobile.webp"]: "/media/poster-mobile.webp?v=2",
  ["/media/" + "non-veg-biryani-feast.jpg"]: "/media/non-veg-biryani-feast.jpg?v=2",
  ["/media/" + "poster.jpg"]: "/media/poster-desktop.webp?v=2",
  ["/media/" + "janaseva-ashrama-original.jpg"]: "/media/poster-desktop.webp?v=2",
  ["/media/" + "learning.jpg"]: "/media/real-matron-mentorship.jpg",
  ["/media/" + "education.jpg"]: "/media/real-study-mentorship.jpg",
  ["/media/" + "food.jpg"]: "/media/real-milk-banana-boy.jpg",
  ["/media/" + "fruits.jpg"]: "/media/real-milk-bananas-snack.jpg",
  ["/media/" + "school-kit.jpg"]: "/media/real-school-kits-bags.jpg",
  ["/media/" + "play.jpg"]: "/media/real-clapping-games-joy.jpg",
  ["/media/" + "carrom-play.jpg"]: "/media/real-ludo-indoor-games.jpg",
  ["/media/" + "carrom-tournament.jpg"]: "/media/real-ludo-indoor-games.jpg",
  ["/media/" + "art-drawings.jpg"]: "/media/real-art-smiles.jpg",
  ["/media/" + "art-schooling.jpg"]: "/media/real-art-showcase-1.jpg",
  ["/media/" + "evening-satsang.jpg"]: "/media/real-prayer-rows-wide.jpg",
  ["/media/" + "evening-circle.jpg"]: "/media/real-overhead-smiles-cluster.jpg",
  ["/media/" + "evening-snacks-gathering.jpg"]: "/media/real-milk-bananas-snack.jpg",
  ["/media/" + "lawn-cheer-circle.jpg"]: "/media/real-ring-game-joy.jpg",
  ["/media/" + "birthday-cake-celebration.jpg"]: "/media/real-birthday-cake-moment.jpg",
  ["/media/" + "birthday-candle-lighting.jpg"]: "/media/real-birthday-cake-moment.jpg",
  ["/media/" + "birthday-wishes-orange.jpg"]: "/media/real-birthday-hats-wishes.jpg",
  ["/media/" + "birthday-donor-roses.jpg"]: "/media/real-birthday-family-visit.jpg",
  ["/media/" + "birthday-feast-annadana.jpg"]: "/media/real-warm-milk-mugs.jpg",
  ["/media/" + "boys-group-red-assembly.jpg"]: "/media/real-boys-family-saffron.jpg",
  ["/media/" + "boys-assembly-maroon.jpg"]: "/media/real-boys-family-saffron.jpg",
  ["/media/" + "boys-group-altar.jpg"]: "/media/real-boys-family-blue.jpg",
  ["/media/" + "boys-meal-gratitude.jpg"]: "/media/real-prayer-rows-wide.jpg",
  ["/media/" + "pantry.jpg"]: "/media/real-ration-groceries.jpg",
  ["/media/" + "annadana-hall-hd.jpg"]: "/media/real-warm-milk-mugs.jpg",
  ["/media/" + "annadana-leaves-prayer.jpg"]: "/media/real-prayer-rows-wide.jpg",
  ["/media/" + "volunteers.jpg"]: "/media/real-matron-mentorship.jpg",
  ["/media/" + "community.jpg"]: "/media/hero-star-hearts.jpg",
  ["/media/" + "abacus-math-class.jpg"]: "/media/real-study-circle-overhead.jpg",
  ["/media/" + "activities.jpg"]: "/media/real-art-drawing-group.jpg",
  ["/media/" + "banana-leaf-feast.jpg"]: "/media/real-warm-milk-mugs.jpg",
  ["/media/" + "books.jpg"]: "/media/real-notebooks-books-gift.jpg",
  ["/media/" + "constitution-day.jpg"]: "/media/real-boys-family-blue.jpg",
  ["/media/" + "diwali-deepas.jpg"]: "/media/real-birthday-cake-moment.jpg",
  ["/media/" + "essay-competition.jpg"]: "/media/real-young-scholar-writing.jpg",
  ["/media/" + "essentials.jpg"]: "/media/real-tiffin-bottles-kit.jpg",
  ["/media/" + "excellence-certificates.jpg"]: "/media/real-books-gift-group.jpg",
  ["/media/" + "festival-pooja.jpg"]: "/media/real-prayer-closeup.jpg",
  ["/media/" + "flag-assembly.jpg"]: "/media/real-hands-unity-star.jpg",
  ["/media/" + "flag-hoisting-rangoli.jpg"]: "/media/real-brotherhood-star-five.jpg",
  ["/media/" + "flag-salute-tall.jpg"]: "/media/real-boys-family-saffron.jpg",
  ["/media/" + "freedom-fighters-tribute.jpg"]: "/media/real-boys-family-black.jpg",
  ["/media/" + "gandhi-jayanti.jpg"]: "/media/real-study-hall-wave.jpg",
  ["/media/" + "ganesha-annadana-feast.jpg"]: "/media/real-warm-milk-mugs.jpg",
  ["/media/" + "ganesha-chaturthi.jpg"]: "/media/real-prayer-rows-wide.jpg",
  ["/media/" + "garden.jpg"]: "/media/real-ashrama-chores-teamwork.jpg",
  ["/media/" + "grains.jpg"]: "/media/real-ration-groceries.jpg",
  ["/media/" + "handprint-workshop.jpg"]: "/media/real-art-showcase-1.jpg",
  ["/media/" + "health.jpg"]: "/media/real-milk-banana-boy.jpg",
  ["/media/" + "kannada-rajyotsava.jpg"]: "/media/real-art-paper-planes.jpg",
  ["/media/" + "meals.jpg"]: "/media/real-warm-milk-mugs.jpg",
  ["/media/" + "mentorship-story-circle.jpg"]: "/media/real-study-hall-teacher.jpg",
  ["/media/" + "morning-assembly-pt.jpg"]: "/media/real-brotherhood-star-five.jpg",
  ["/media/" + "nutrition.jpg"]: "/media/real-ration-groceries.jpg",
  ["/media/" + "prayer-meals.jpg"]: "/media/real-prayer-closeup.jpg",
  ["/media/" + "quit-india-assembly.jpg"]: "/media/real-study-focus-boys.jpg",
  ["/media/" + "saraswathi-library-pooja.jpg"]: "/media/real-portrait-vidya-boy.jpg",
  ["/media/" + "shivaratri-pooja.jpg"]: "/media/real-prayer-closeup.jpg",
  ["/media/" + "sports-race.jpg"]: "/media/real-ring-game-joy.jpg",
  ["/media/" + "sri-rama-pooja.jpg"]: "/media/real-prayer-rows-wide.jpg",
  ["/media/" + "swimming-outing.jpg"]: "/media/real-clapping-games-joy.jpg",
  ["/media/" + "swimming-pool-full.jpg"]: "/media/real-clapping-games-joy.jpg",
  ["/media/" + "wellness.jpg"]: "/media/real-ring-game-joy.jpg",
  ["/media/" + "yoga-day.jpg"]: "/media/real-ring-game-joy.jpg",
  ["/media/" + "yoga-padahastasana.jpg"]: "/media/real-hands-unity-star.jpg",
  ["/media/" + "yoga-sarvangasana.jpg"]: "/media/real-brotherhood-star-five.jpg",
  ["/media/" + "yoga-tadasana.jpg"]: "/media/real-boys-family-black.jpg",
};

export function upgradeMediaUrl(url?: string | null, fallback?: string): string {
  const raw = typeof url === "string" ? url.trim() : "";
  if (!raw || raw.includes(",") || raw === "null" || raw === "undefined") {
    return fallback || "";
  }
  const normalized = raw.startsWith("media/") ? `/${raw}` : raw;
  const cleanPath = normalized.split(/[?#]/)[0].trim();
  if (LEGACY_MEDIA_UPGRADES[cleanPath]) {
    return LEGACY_MEDIA_UPGRADES[cleanPath];
  }
  const legacyAshramaPrefix = "/media/" + "ashrama/";
  if (cleanPath.startsWith(legacyAshramaPrefix)) {
    if (cleanPath.toLowerCase().endsWith(".mp4")) {
      return fallback || "/media/ashrama_journey.mp4";
    }
    return fallback || "/media/hero-star-hearts.jpg";
  }
  return normalized;
}

export function upgradeMediaGalleryList(gallery?: unknown, fallbackImage?: string): string {
  if (!gallery) return "";
  let rawItems: unknown[] = [];
  if (Array.isArray(gallery)) {
    rawItems = gallery;
  } else if (typeof gallery === "string") {
    const trimmed = gallery.trim();
    if (!trimmed) return "";
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) rawItems = parsed;
      } catch {
        rawItems = trimmed
          .split(/[\n,]/)
          .map((s) => s.trim())
          .filter(Boolean);
      }
    } else {
      rawItems = trimmed
        .split(/[\n,]/)
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }

  const normalized: unknown[] = [];
  const seen = new Set<string>();
  for (const item of rawItems) {
    if (typeof item === "string") {
      const cleaned = upgradeMediaUrl(item, fallbackImage);
      if (cleaned && !seen.has(cleaned)) {
        seen.add(cleaned);
        normalized.push(cleaned);
      }
    } else if (item && typeof item === "object") {
      const obj = item as Record<string, unknown>;
      const urlRaw = typeof obj.url === "string" ? obj.url : "";
      const urlClean = upgradeMediaUrl(urlRaw, fallbackImage);
      const posterClean = typeof obj.poster === "string" ? upgradeMediaUrl(obj.poster) : obj.poster;
      if (urlClean && !seen.has(urlClean)) {
        seen.add(urlClean);
        normalized.push({ ...obj, url: urlClean, ...(posterClean !== undefined ? { poster: posterClean } : {}) });
      }
    }
  }

  return normalized.length > 0 ? JSON.stringify(normalized) : "";
}

export async function getSiteContentMap(): Promise<SiteContentMap> {
  const now = Date.now();
  if (cachedSiteContent && cachedSiteContent.expiresAt > now) {
    return cachedSiteContent.data;
  }

  try {
    const [row] = await db
      .select()
      .from(contentEntries)
      .where(and(eq(contentEntries.type, "settings"), eq(contentEntries.slug, SITE_CONTENT_SLUG)))
      .limit(1);

    if (!row || !row.body) {
      cachedSiteContent = { data: DEFAULT_SITE_CONTENT, expiresAt: now + 30_000 };
      return DEFAULT_SITE_CONTENT;
    }

    const parsed = JSON.parse(row.body);
    const heroVideoUrl = upgradeMediaUrl(parsed.heroVideoUrl, DEFAULT_SITE_CONTENT.heroVideoUrl);

    const content: SiteContentMap = {
      ...DEFAULT_SITE_CONTENT,
      ...parsed,
      heroVideoUrl,
      googleMapsEmbedUrl: getSafeMapsEmbedUrl(parsed.googleMapsEmbedUrl),
      heroPosterUrl: upgradeMediaUrl(parsed.heroPosterUrl, "/media/poster-desktop.webp?v=2"),
      heroFallbackImageUrl: upgradeMediaUrl(parsed.heroFallbackImageUrl, DEFAULT_SITE_CONTENT.heroFallbackImageUrl),
      volunteerVideoUrl: upgradeMediaUrl(parsed.volunteerVideoUrl, DEFAULT_SITE_CONTENT.volunteerVideoUrl),
      volunteerPhotoUrl: upgradeMediaUrl(parsed.volunteerPhotoUrl, DEFAULT_SITE_CONTENT.volunteerPhotoUrl),
      creatorReelUrl: upgradeMediaUrl(parsed.creatorReelUrl, DEFAULT_SITE_CONTENT.creatorReelUrl),
      creatorPhotoUrl: upgradeMediaUrl(parsed.creatorPhotoUrl, DEFAULT_SITE_CONTENT.creatorPhotoUrl),
      docChapters: Array.isArray(parsed.docChapters)
        ? parsed.docChapters.map((ch: any, idx: number) => {
            const defCh = DEFAULT_SITE_CONTENT.docChapters[idx];
            const isLegacyVid = ch?.videoSrc === "/media/video-chant-prayer.mp4" || ch?.videoSrc === "/media/video-chess-boys.mp4";
            return {
              ...ch,
              videoSrc: isLegacyVid && defCh ? defCh.videoSrc : upgradeMediaUrl(ch?.videoSrc, defCh?.videoSrc),
              posterSrc: upgradeMediaUrl(ch?.posterSrc, defCh?.posterSrc),
            };
          })
        : DEFAULT_SITE_CONTENT.docChapters,
      quotes: parsed.quotes || DEFAULT_SITE_CONTENT.quotes,
      faqs: parsed.faqs || DEFAULT_SITE_CONTENT.faqs,
      wishVideos: Array.isArray(parsed.wishVideos)
        ? parsed.wishVideos.map((w: any, idx: number) => ({
            ...w,
            videoUrl: upgradeMediaUrl(w?.videoUrl, DEFAULT_SITE_CONTENT.wishVideos[idx]?.videoUrl),
            thumbnailUrl: upgradeMediaUrl(w?.thumbnailUrl, DEFAULT_SITE_CONTENT.wishVideos[idx]?.thumbnailUrl),
          }))
        : DEFAULT_SITE_CONTENT.wishVideos,
      todayMealsStatus: parsed.todayMealsStatus || DEFAULT_SITE_CONTENT.todayMealsStatus,
      supportTiers: parsed.supportTiers
        ? DEFAULT_SITE_CONTENT.supportTiers.map((defTier) => {
            const dbTier = (parsed.supportTiers as any[]).find((t: any) => t.id === defTier.id);
            if (!dbTier) return defTier;
            const mergedOptions = [...defTier.options];
            if (Array.isArray(dbTier.options)) {
              dbTier.options.forEach((dbOpt: any) => {
                const existingIdx = mergedOptions.findIndex((o) => o.id === dbOpt.id);
                if (existingIdx !== -1) {
                  mergedOptions[existingIdx] = { ...mergedOptions[existingIdx], ...dbOpt };
                }
              });
            }
            return {
              ...defTier,
              ...dbTier,
              imageUrl: upgradeMediaUrl(dbTier.imageUrl, defTier.imageUrl),
              options: mergedOptions,
            };
          })
        : DEFAULT_SITE_CONTENT.supportTiers,
      celebrationPackages: Array.isArray(parsed.celebrationPackages)
        ? [
            ...(parsed.celebrationPackages as any[]).map((pp: any) => {
              const defPkg = DEFAULT_CELEBRATION_PACKAGES.find((dp) => dp.id === pp?.id);
              return {
                ...pp,
                image: upgradeMediaUrl(pp?.image, defPkg?.image || "/media/real-birthday-hats-wishes.jpg"),
              };
            }),
            ...DEFAULT_CELEBRATION_PACKAGES.filter(
              (dp) => !(parsed.celebrationPackages as any[]).some((pp: any) => pp.id === dp.id)
            ),
          ]
        : DEFAULT_CELEBRATION_PACKAGES,
      celebrationVideoCost: typeof parsed.celebrationVideoCost === "number" ? parsed.celebrationVideoCost : DEFAULT_SITE_CONTENT.celebrationVideoCost,
      celebrationVideoHeading: parsed.celebrationVideoHeading || DEFAULT_SITE_CONTENT.celebrationVideoHeading,
      celebrationVideoDescription: parsed.celebrationVideoDescription || DEFAULT_SITE_CONTENT.celebrationVideoDescription,
      celebrationVideoCallCost: typeof parsed.celebrationVideoCallCost === "number" ? parsed.celebrationVideoCallCost : DEFAULT_SITE_CONTENT.celebrationVideoCallCost,
      celebrationVideoCallTitle: parsed.celebrationVideoCallTitle || DEFAULT_SITE_CONTENT.celebrationVideoCallTitle,
      shagunTiers: parsed.shagunTiers
        ? [
            ...parsed.shagunTiers,
            ...DEFAULT_SHAGUN_TIERS.filter(
              (dt) => !(parsed.shagunTiers as any[]).some((pt: any) => pt.amount === dt.amount)
            ),
          ]
        : DEFAULT_SHAGUN_TIERS,
      ngoActivities: Array.isArray(parsed.ngoActivities)
        ? (parsed.ngoActivities as any[]).map((act: any, idx: number) => ({
            ...act,
            image: upgradeMediaUrl(
              act?.image,
              DEFAULT_NGO_ACTIVITIES[idx]?.image || "/media/real-warm-milk-mugs.jpg"
            ),
          }))
        : DEFAULT_SITE_CONTENT.ngoActivities,
      bankDetails: {
        ...DEFAULT_SITE_CONTENT.bankDetails,
        ...(parsed.bankDetails || {}),
        // Correct known legacy placeholder if stored in DB settings
        csrRegistration:
          parsed.bankDetails?.csrRegistration === "CSR00078945" || !parsed.bankDetails?.csrRegistration
            ? "CSR00078800"
            : parsed.bankDetails.csrRegistration,
        upiVpa:
          parsed.bankDetails?.upiVpa === "janaseva.ashrama@axisbank" || !parsed.bankDetails?.upiVpa
            ? "MAB.037349050110044@axisbank"
            : parsed.bankDetails.upiVpa,
      },
    };

    cachedSiteContent = { data: content, expiresAt: now + 60_000 };
    return content;
  } catch (err) {
    console.error("Error reading site content settings:", err);
    cachedSiteContent = { data: DEFAULT_SITE_CONTENT, expiresAt: now + 15_000 };
    return DEFAULT_SITE_CONTENT;
  }
}

export async function saveSiteContentMap(data: Partial<SiteContentMap>): Promise<boolean> {
  try {
    cachedSiteContent = null;
    const current = await getSiteContentMap();
    const updated = { ...current, ...data };
    const serialized = JSON.stringify(updated);

    const [existing] = await db
      .select({ id: contentEntries.id })
      .from(contentEntries)
      .where(and(eq(contentEntries.type, "settings"), eq(contentEntries.slug, SITE_CONTENT_SLUG)))
      .limit(1);

    if (existing) {
      await db
        .update(contentEntries)
        .set({
          body: serialized,
          updatedAt: new Date(),
          status: "published",
        })
        .where(eq(contentEntries.id, existing.id));
    } else {
      await db.insert(contentEntries).values({
        type: "settings",
        slug: SITE_CONTENT_SLUG,
        title: "Global Website Settings and Copy",
        body: serialized,
        status: "published",
      });
    }

    // Invalidate in-memory cache AFTER write so immediate reads return fresh saved values
    cachedSiteContent = null;
    return true;
  } catch (err) {
    console.error("Error saving site content settings:", err);
    return false;
  }
}
