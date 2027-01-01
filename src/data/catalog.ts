export const UNSPLASH_IDS = [
  "photo-1574629810360-7efbbe195018",
  "photo-1552674605-db6ffd4facb5",
  "photo-1531415074968-036ba1b575da",
  "photo-1517836357463-d25dfeac3438",
  "photo-1546519638-68e109498ffc",
  "photo-1461896836934-ffe607ba8211",
  "photo-1571019613454-1cb2f99b2d8b",
  "photo-1534438327276-14e5300c3a48",
] as const;

export const GRADIENTS: readonly [string, string][] = [
  ["#2D4BFF", "#0b1a73"],
  ["#0E7A5F", "#06352a"],
  ["#FF6B4A", "#8a2410"],
  ["#0E1116", "#3a4250"],
  ["#7B2DFF", "#2a0b73"],
];

export type SportCategory =
  | "Football"
  | "Running"
  | "Cricket"
  | "Training"
  | "Basketball";

export const CATEGORIES: readonly ("All" | SportCategory)[] = [
  "All",
  "Football",
  "Running",
  "Cricket",
  "Training",
  "Basketball",
];

export interface Product {
  id: number;
  name: string;
  category: SportCategory;
  price: number;
  oldPrice?: number;
  imageIndex: number;
  tag?: "NEW" | "BEST SELLER" | "HOT";
  description: string;
  rating: number;
  reviewCount: number;
  colors: readonly { name: string; hex: string }[];
  sizes: readonly string[];
  specs?: readonly { label: string; value: string }[];
}

const DEFAULT_COLORS = [
  { name: "Blue", hex: "#2D4BFF" },
  { name: "Black", hex: "#0E1116" },
  { name: "Volt", hex: "#D6FF3F" },
] as const;

const DEFAULT_SIZES = ["S", "M", "L", "XL"] as const;

// NOTE: ratings/reviewCounts are intentionally 0. Only real customer reviews
// (submitted through the store and stored in the reviews table) may ever be
// displayed or included in structured data.
const UK_SHOE_SIZES = ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"] as const;
const BAT_SIZES = ["Size 3", "Size 4", "Size 5", "Size 6", "Harrow", "SH"] as const;

export const PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Velocity Pro Boots",
    category: "Football",
    price: 129,
    oldPrice: 159,
    imageIndex: 0,
    tag: "NEW",
    description:
      "Engineered for speed and comfort. Lightweight breathable fabric, reinforced stitching and a fit that stays put through the final whistle.",
    rating: 0,
    reviewCount: 0,
    colors: DEFAULT_COLORS,
    sizes: UK_SHOE_SIZES,
    specs: [
      { label: "Best for", value: "Firm natural pitches" },
      { label: "Fit", value: "Athletic — size up if between sizes" },
    ],
  },
  {
    id: 2,
    name: "AeroStride Runner",
    category: "Running",
    price: 149,
    imageIndex: 1,
    tag: "BEST SELLER",
    description:
      "Featherlight cushioning, a carbon-fibre plate and a knit upper that moves with you. Built for the last kilometre.",
    rating: 0,
    reviewCount: 0,
    colors: DEFAULT_COLORS,
    sizes: UK_SHOE_SIZES,
  },
  {
    id: 3,
    name: "Pace Cricket Bat",
    category: "Cricket",
    price: 189,
    oldPrice: 219,
    imageIndex: 2,
    description:
      "A balanced willow cricket bat for junior and club batters, with a forgiving sweet spot for developing technique. Choose the bat size by height — Size 3 to Harrow for juniors, SH for adult short handle — and knock the bat in with an old ball before match use. See the size guide and knocking-in guide in our journal.",
    rating: 0,
    reviewCount: 0,
    colors: [{ name: "Natural willow", hex: "#C8A165" }],
    sizes: BAT_SIZES,
    specs: [
      { label: "Material", value: "Willow" },
      { label: "Handle", value: "Rubber grip" },
      { label: "Sizes", value: "Junior Size 3–6, Harrow and SH" },
      { label: "Player level", value: "Junior and club cricket" },
      { label: "Preparation", value: "Knock in with an old ball before match use" },
    ],
  },
  {
    id: 4,
    name: "Core Training Tee",
    category: "Training",
    price: 39,
    imageIndex: 3,
    tag: "NEW",
    description:
      "Sweat-wicking four-way stretch mesh tee designed for high-intensity gym sessions and daily conditioning.",
    rating: 0,
    reviewCount: 0,
    colors: DEFAULT_COLORS,
    sizes: DEFAULT_SIZES,
  },
  {
    id: 5,
    name: "Court Elite High",
    category: "Basketball",
    price: 139,
    imageIndex: 4,
    description:
      "Locked-in ankle stability, responsive court cushioning and multi-directional grip built for quick cuts.",
    rating: 0,
    reviewCount: 0,
    colors: DEFAULT_COLORS,
    sizes: UK_SHOE_SIZES,
  },
  {
    id: 6,
    name: "Sprint Shorts",
    category: "Running",
    price: 45,
    oldPrice: 55,
    imageIndex: 5,
    description:
      "Ultralight split-hem running shorts with ventilated side panels and a bounce-free zip pocket.",
    rating: 0,
    reviewCount: 0,
    colors: DEFAULT_COLORS,
    sizes: DEFAULT_SIZES,
    specs: [
      { label: "Pocket", value: "Rear bounce-free zip pocket" },
      { label: "Fit", value: "Split hem for stride freedom" },
    ],
  },
  {
    id: 7,
    name: "Iron Grip Gloves",
    category: "Training",
    price: 29,
    imageIndex: 6,
    description:
      "Padded palm grip with breathable wrist wraps for heavy lifts, pull-ups and kettlebell circuits.",
    rating: 0,
    reviewCount: 0,
    colors: DEFAULT_COLORS,
    sizes: DEFAULT_SIZES,
    specs: [
      { label: "Palm", value: "Padded grip panel" },
      { label: "Wrist", value: "Breathable wrap support" },
    ],
  },
  {
    id: 8,
    name: "Match Day Jersey",
    category: "Football",
    price: 79,
    imageIndex: 7,
    tag: "HOT",
    description:
      "Lightweight match-grade kit with laser-cut ventilation zones and an athletic tailored cut.",
    rating: 0,
    reviewCount: 0,
    colors: DEFAULT_COLORS,
    sizes: DEFAULT_SIZES,
  },
  {
    id: 9,
    name: "Stadium Keeper Gloves",
    category: "Football",
    price: 59,
    oldPrice: 75,
    imageIndex: 1,
    description:
      "High-grip contact latex palm and ergonomic finger spine protection for confident match-saving stops.",
    rating: 0,
    reviewCount: 0,
    colors: DEFAULT_COLORS,
    sizes: ["8", "9", "10", "11"],
  },
  {
    id: 10,
    name: "Endurance Vest",
    category: "Running",
    price: 65,
    imageIndex: 2,
    description:
      "Featherweight race-day singlet with bonded seams to prevent chafing over marathon distances.",
    rating: 0,
    reviewCount: 0,
    colors: DEFAULT_COLORS,
    sizes: DEFAULT_SIZES,
  },
  {
    id: 11,
    name: "Pro Cricket Pads",
    category: "Cricket",
    price: 99,
    imageIndex: 3,
    tag: "NEW",
    description:
      "High-density dual-layer foam protection with articulated knee rolls so you can sprint between wickets.",
    rating: 0,
    reviewCount: 0,
    colors: [{ name: "White", hex: "#F5F5F0" }],
    sizes: ["Small", "Medium", "Large"],
  },
  {
    id: 12,
    name: "Aero Dunk Ball",
    category: "Basketball",
    price: 49,
    imageIndex: 4,
    description:
      "Composite microfiber cover with deep channels for indoor hardwood and outdoor streetball control.",
    rating: 0,
    reviewCount: 0,
    colors: DEFAULT_COLORS,
    sizes: ["Size 6", "Size 7"],
    specs: [
      { label: "Size 6", value: "Women's and youth basketball" },
      { label: "Size 7", value: "Standard adult men's basketball" },
    ],
  },
];

export function getUnsplashUrl(imageIndexOrId: number | string, width = 800): string {
  const id =
    typeof imageIndexOrId === "number"
      ? UNSPLASH_IDS[((imageIndexOrId % UNSPLASH_IDS.length) + UNSPLASH_IDS.length) % UNSPLASH_IDS.length]
      : imageIndexOrId;
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;
}

export function getGradientStyle(index: number): string {
  const [from, to] = GRADIENTS[((index % GRADIENTS.length) + GRADIENTS.length) % GRADIENTS.length];
  return `linear-gradient(150deg, ${from}, ${to})`;
}

export const SPORTS_PANELS: readonly {
  name: SportCategory;
  imageIndex: number;
  gradientIndex: number;
}[] = [
  { name: "Football", imageIndex: 0, gradientIndex: 0 },
  { name: "Running", imageIndex: 1, gradientIndex: 1 },
  { name: "Cricket", imageIndex: 2, gradientIndex: 2 },
  { name: "Training", imageIndex: 3, gradientIndex: 3 },
  { name: "Basketball", imageIndex: 4, gradientIndex: 4 },
];

export const COLLECTIONS: readonly {
  title: string;
  count: number;
  imageIndex: number;
  category: "All" | SportCategory;
}[] = [
  { title: "Match Day", count: 24, imageIndex: 0, category: "Football" },
  { title: "Summer Run", count: 18, imageIndex: 1, category: "Running" },
  { title: "Cricket Season", count: 15, imageIndex: 2, category: "Cricket" },
  { title: "Winter Training", count: 21, imageIndex: 3, category: "Training" },
  { title: "Court Culture", count: 12, imageIndex: 4, category: "Basketball" },
  { title: "Last Chance", count: 30, imageIndex: 5, category: "All" },
];

export const TEAM_MEMBERS: readonly {
  name: string;
  role: string;
  imageIndex: number;
}[] = [
  { name: "Hamza Ali", role: "Founder", imageIndex: 1 },
  { name: "Sara Khan", role: "Head of Design", imageIndex: 2 },
  { name: "Bilal Ahmed", role: "Head of Product", imageIndex: 3 },
  { name: "Ayesha Noor", role: "Customer Care", imageIndex: 4 },
];

export const FAQS: readonly {
  question: string;
  answer: string;
}[] = [
  {
    question: "How long does UK delivery take?",
    answer:
      "Orders with stock available are dispatched within one working day and typically arrive within 2–5 working days anywhere in the UK. Delivery is free over £75 (otherwise £6).",
  },
  {
    question: "What is your return policy?",
    answer:
      "Unused items in their original packaging can be returned within 30 days for a refund or exchange. Your statutory rights are separate: UK online purchases can be cancelled within 14 days of delivery under the Consumer Contracts Regulations 2013. Faulty items are always covered — see our shipping & returns page for full terms.",
  },
  {
    question: "How do I find my size?",
    answer:
      "Each product page lists the sizes available and the specification (for cricket bats: willow, size and weight; for footwear: UK sizes). Our journal has size-by-height guidance for junior cricket bats and a measuring guide for gym gloves. Still unsure? Contact us and we will help.",
  },
  {
    question: "How do I place an order?",
    answer:
      "Tap Enquire Now on any product or send us a message through our contact page. Tell us the item, size, colour and quantity you need, and our team will confirm availability, delivery and payment details directly with you.",
  },
  {
    question: "Are your prices in pounds? Is VAT included?",
    answer:
      "Yes — all prices are shown in GBP, including VAT where applicable. Delivery costs and payment details are confirmed by our team when you place your order.",
  },
  {
    question: "Can I order custom team kits?",
    answer:
      "Yes. For grassroots football clubs, academies and schools, contact us with squad sizes, numbers and your colours for a quote.",
  },
  {
    question: "How can I track my order?",
    answer: "You will get a tracking link by email as soon as your order ships.",
  },
];

export const STATEMENT_TEXT =
  "Gear that moves when you do. Built to be pushed harder, worn longer and loved by every squad.";
