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
}

const DEFAULT_COLORS = [
  { name: "Blue", hex: "#2D4BFF" },
  { name: "Black", hex: "#0E1116" },
  { name: "Volt", hex: "#D6FF3F" },
] as const;

const DEFAULT_SIZES = ["S", "M", "L", "XL"] as const;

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
    rating: 4.9,
    reviewCount: 128,
    colors: DEFAULT_COLORS,
    sizes: DEFAULT_SIZES,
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
    rating: 4.9,
    reviewCount: 128,
    colors: DEFAULT_COLORS,
    sizes: DEFAULT_SIZES,
  },
  {
    id: 3,
    name: "Pace Cricket Bat",
    category: "Cricket",
    price: 189,
    oldPrice: 219,
    imageIndex: 2,
    description:
      "Engineered for explosive boundary-clearing power with a balanced pickup and hand-selected willow feel.",
    rating: 4.9,
    reviewCount: 94,
    colors: DEFAULT_COLORS,
    sizes: DEFAULT_SIZES,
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
    rating: 4.8,
    reviewCount: 112,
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
    rating: 4.9,
    reviewCount: 76,
    colors: DEFAULT_COLORS,
    sizes: DEFAULT_SIZES,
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
    rating: 4.8,
    reviewCount: 83,
    colors: DEFAULT_COLORS,
    sizes: DEFAULT_SIZES,
  },
  {
    id: 7,
    name: "Iron Grip Gloves",
    category: "Training",
    price: 29,
    imageIndex: 6,
    description:
      "Padded palm grip with breathable wrist wraps for heavy lifts, pull-ups and kettlebell circuits.",
    rating: 4.9,
    reviewCount: 61,
    colors: DEFAULT_COLORS,
    sizes: DEFAULT_SIZES,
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
    rating: 4.9,
    reviewCount: 145,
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
    rating: 4.8,
    reviewCount: 52,
    colors: DEFAULT_COLORS,
    sizes: DEFAULT_SIZES,
  },
  {
    id: 10,
    name: "Endurance Vest",
    category: "Running",
    price: 65,
    imageIndex: 2,
    description:
      "Featherweight race-day singlet with bonded seams to prevent chafing over marathon distances.",
    rating: 4.9,
    reviewCount: 47,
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
    rating: 4.9,
    reviewCount: 68,
    colors: DEFAULT_COLORS,
    sizes: DEFAULT_SIZES,
  },
  {
    id: 12,
    name: "Aero Dunk Ball",
    category: "Basketball",
    price: 49,
    imageIndex: 4,
    description:
      "Composite microfiber cover with deep channels for indoor hardwood and outdoor streetball control.",
    rating: 4.9,
    reviewCount: 89,
    colors: DEFAULT_COLORS,
    sizes: DEFAULT_SIZES,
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

export const TESTIMONIALS: readonly {
  quote: string;
  author: string;
}[] = [
  {
    quote:
      "“The best boots I have owned. Light, grippy and they still look new after a full season.”",
    author: "Ali R., Club striker",
  },
  {
    quote:
      "“Ordered on Monday, played in them on Thursday. Fit and quality are unreal for the price.”",
    author: "Sara K., Runner",
  },
  {
    quote:
      "“Our whole academy kits up with Yozaimpex now. Great team orders service.”",
    author: "Coach Bilal, Academy",
  },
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
    question: "How long does delivery take?",
    answer: "Orders ship within 24 hours and arrive in 2 to 5 working days.",
  },
  {
    question: "What is your return policy?",
    answer: "Return unused items within 30 days for a full refund or exchange.",
  },
  {
    question: "How do I find my size?",
    answer: "Check the size chart on each product page, or message us and we will help.",
  },
  {
    question: "Do you offer cash on delivery?",
    answer: "Yes, cash on delivery is available in selected cities.",
  },
  {
    question: "Can I order custom team kits?",
    answer: "Yes. Contact us with your squad size and designs for a quote.",
  },
  {
    question: "How can I track my order?",
    answer: "You will get a tracking link by email as soon as your order ships.",
  },
];

export const STATEMENT_TEXT =
  "Gear that moves when you do. Built to be pushed harder, worn longer and loved by every squad.";
