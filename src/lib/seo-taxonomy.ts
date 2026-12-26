import { categorySlug } from "@/lib/site-config";
import type { StoreProduct } from "@/types/store";

/**
 * SEO taxonomy: the keyword map from the UK SEO strategy, expressed as
 * category landing pages (/{sport}) and long-tail subcategory pages
 * (/{sport}/{keyword-slug}).
 *
 * Rule from the strategy: a subcategory page only exists when we actually
 * stock matching products. `activeSubcategories()` enforces that — pages,
 * nav links and sitemap entries are only generated for subcategories with
 * at least one matching product.
 */

export interface FaqItem {
  question: string;
  answer: string;
}

export interface CategorySeo {
  slug: string;
  name: string;
  /** Child title (root template appends "| Yozaimpex"). */
  title: string;
  h1: string;
  description: string;
  intro: string[];
  faqs: FaqItem[];
}

export interface SubcategorySeo {
  slug: string;
  categorySlug: string;
  categoryName: string;
  title: string;
  h1: string;
  primaryKeyword: string;
  supportingKeywords: string[];
  description: string;
  intro: string[];
  faqs: FaqItem[];
  matches: (haystack: string) => boolean;
}

export const CATEGORY_SEO: Record<string, CategorySeo> = {
  cricket: {
    slug: "cricket",
    name: "Cricket",
    title: "Cricket Bats, Kit & Pads for Junior and Club Cricket UK",
    h1: "Cricket gear for junior and club players",
    description:
      "Cricket bats, pads and kit for young and beginner players. Willows explained, junior sizes by height, GBP prices and UK delivery in season.",
    intro: [
      "Cricket is our lead range. Whether your young player is picking up a bat for the first time or a club batter is kitting up for Saturday league cricket, start with the right size and the right willow — both change how a bat plays far more than any sticker on the blade.",
      "Our cricket range covers bats for junior, school and club cricket, protective pads and gloves, and kit bags that actually fit a full set of gear. Every product page lists the specification that matters — willow type, bat size and weight — so you can order in pounds with clear UK delivery times and returns.",
    ],
    faqs: [
      {
        question: "What size cricket bat does my child need?",
        answer:
          "Choose by height, not age. Most children progress through Size 3 and Size 4 in primary school, then Size 5, Size 6 and Harrow in their early teens before moving to a short-handle adult bat. Our junior cricket bat size guide matches each size to a height range, and every bat page lists the sizes available.",
      },
      {
        question: "What is the difference between Kashmir and English willow?",
        answer:
          "English willow is the traditional premium choice — lighter, with a larger sweet spot — while Kashmir willow is heavier and more durable, making it a popular choice for junior and beginner cricket where bumps and knocks are part of the game. See our Kashmir vs English willow comparison for the full breakdown.",
      },
      {
        question: "Do new cricket bats need knocking in?",
        answer:
          "Yes — a new willow bat needs knocking in before match use so the surface hardens and resists cracking. Our step-by-step knocking-in guide covers how long to spend and which balls to use, starting gently with an old ball.",
      },
      {
        question: "How quickly will my cricket gear arrive?",
        answer:
          "Orders placed with stock available are dispatched within one working day and typically arrive within 2–5 working days anywhere in the UK. Delivery is free over £75, so a bat bought with pads or gloves usually qualifies.",
      },
    ],
  },
  football: {
    slug: "football",
    name: "Football",
    title: "Football Boots, Kits & Training Equipment UK",
    h1: "Football gear for matchday and training",
    description:
      "Football boots, match jerseys and training equipment for grassroots and club football. GB prices, sizes explained and UK delivery on every order.",
    intro: [
      "From Saturday morning grassroots football to midweek training sessions, the right gear makes a difference to first touch, grip and comfort in the 90th minute. Our football range covers boots for firm pitches, match jerseys and the training essentials — cones, bibs and agility gear — that coaches actually use.",
      "Buying for a team? We supply custom match kits for grassroots clubs and academies in adult and junior sizes. Send us your squad sizes and design ideas via the contact page and we will come back with a quote.",
    ],
    faqs: [
      {
        question: "How should football boots fit?",
        answer:
          "Boots should feel snug through the midfoot with room to wiggle your toes in the box — never tight across the toes. If you are between sizes, size up for football. Players with wider feet are usually happiest in a wider last; check the size notes on each product page.",
      },
      {
        question: "Can I order custom football kits for my team?",
        answer:
          "Yes. We produce team kits for grassroots clubs, academies and schools with your colours and badges. Contact us with squad sizes, shirt numbers and any design inspiration, and we will reply with options and a quote.",
      },
      {
        question: "How fast is UK football delivery?",
        answer:
          "Stock orders are dispatched within one working day and usually arrive in 2–5 working days. Delivery is free on UK orders over £75.",
      },
    ],
  },
  running: {
    slug: "running",
    name: "Running",
    title: "Running Shoes, Shorts & Accessories UK",
    h1: "Running gear for training runs to race day",
    description:
      "Running shoes, shorts with secure pockets and road-running accessories. Breathable, bounce-free designs with GBP prices and free UK delivery over £75.",
    intro: [
      "Good running gear disappears while you run — no bouncing phone pocket, no chafing seams, no overheating by mile five. Our running range focuses on the essentials: lightweight shoes, shorts with secure zip pockets for keys and phones, and vests cut for long miles.",
      "New to winter training? Layering breathable base layers under a windproof outer keeps you warm without overheating. Our guide to what to wear running in cold weather walks through the layers in order.",
    ],
    faqs: [
      {
        question: "Do running shorts need a zip pocket?",
        answer:
          "A secure pocket stops your phone and keys bouncing or falling out mid-run. Look for a zip pocket at the back hip or a phone pocket in the liner that sits flat against the body — our running shorts use a bounce-free zip design for exactly this reason.",
      },
      {
        question: "How should running shoes fit?",
        answer:
          "There should be roughly a thumb's width between your longest toe and the end of the shoe when standing, as feet swell on longer runs. Try shoes at the end of the day if possible, and wear your running socks.",
      },
      {
        question: "What should I wear running in cold weather?",
        answer:
          "Start with a breathable base layer, add a windproof or insulated mid layer, and keep extremities warm with a hat and gloves — you lose a lot of heat through your hands. See our cold-weather running guide for the full layering order.",
      },
    ],
  },
  training: {
    slug: "training",
    name: "Training",
    title: "Gym Gloves, Training T-Shirts & Workout Gear UK",
    h1: "Training and gym gear that works as hard as you do",
    description:
      "Gym gloves with wrist support, training t-shirts and workout essentials for lifting and conditioning. Women's and men's fits, GBP prices, UK delivery.",
    intro: [
      "Lifting heavy, training hard — small kit choices add up. Padded gym gloves protect your palms and lock in grip on deadlifts, pull-ups and kettlebell work, while a breathable training tee keeps sweat moving during conditioning sessions.",
      "Not sure whether gloves are worth it for your training, or which size to buy? Our honest gym glove guide covers the pros and cons and how to measure your hand in under a minute.",
    ],
    faqs: [
      {
        question: "Are gym gloves worth it?",
        answer:
          "For heavy deadlifts, pull-ups and kettlebell circuits, yes — padded palms reduce callus tears and stop the bar slipping when hands sweat. They are less useful for Olympic lifting technique work, where grip is part of the skill. Our full pros-and-cons guide explains when to wear them.",
      },
      {
        question: "How do I find my gym glove size?",
        answer:
          "Measure around your dominant hand across the palm, just below the fingers, excluding the thumb. Most adults land between M and XL on that measurement. Our gym glove size guide includes the measurement steps and when to size up for wrist-wrap models.",
      },
      {
        question: "Are women's gym gloves different from men's?",
        answer:
          "The padding and grip are the same; women's gloves are cut slightly narrower through the palm with a shorter finger bed. If you prefer a roomier fit, the standard unisex sizes work — check the size chart on the product page.",
      },
    ],
  },
  basketball: {
    slug: "basketball",
    name: "Basketball",
    title: "Basketball Shoes, Balls & Shorts UK",
    h1: "Basketball gear for indoor and streetball",
    description:
      "Basketball shoes with ankle support, composite-leather balls and court-ready shorts. GBP prices and free UK delivery over £75.",
    intro: [
      "Basketball is a game of cuts, stops and jumps, so footwear and balls have to grip when the game gets quick. Our basketball range covers supportive court shoes, composite balls for indoor hardwood and outdoor asphalt, and the shorts players actually train in.",
      "Ball size matters more than most beginners realise: Size 6 suits junior and women's games, while Size 7 is the standard adult men's ball. Every ball product page states the size clearly so you order the right one first time.",
    ],
    faqs: [
      {
        question: "What size basketball should I buy?",
        answer:
          "Size 7 is the standard adult men's ball, Size 6 covers women's and youth basketball from around age 12, and Size 5 is for younger juniors. Indoor composite-leather balls grip best on polished wood; court shoes with multi-directional tread cope with both surfaces.",
      },
      {
        question: "Do I need high-top basketball shoes?",
        answer:
          "High-tops give extra ankle support and are popular with players who jump and land often, but a well-cushioned mid or low shoe can work for guards who rely on speed. Ankle stability comes from fit and cushioning as much as collar height.",
      },
    ],
  },
};

export const SUBCATEGORIES: SubcategorySeo[] = [
  // ---- Cricket (lead category, P1 first) ----
  {
    slug: "junior-cricket-bats",
    categorySlug: "cricket",
    categoryName: "Cricket",
    title: "Junior Cricket Bats, Sizes for Kids UK",
    h1: "Junior cricket bats",
    primaryKeyword: "junior cricket bats",
    supportingKeywords: ["kids cricket bat", "size 5 cricket bat", "harrow cricket bat"],
    description:
      "Junior cricket bats sized by height, from first Size 3 bats to Harrow. Kashmir and English willow options with GBP prices and fast UK delivery.",
    intro: [
      "A bat that is too heavy or too long ruins a young player's technique before it starts. Junior bats are sized by height rather than age: most children move from Size 3 and Size 4 at primary school, through Size 5 and Size 6, and into a Harrow bat in their early teens before an adult short-handle.",
      "Pick the size that matches their current height — a slightly smaller bat they can control beats a bigger bat they can only swing. Our junior cricket bat size guide lists the height range for every size, and each product page shows the sizes we stock.",
    ],
    faqs: [
      {
        question: "What size cricket bat does an 11 year old need?",
        answer:
          "Most 11 year olds use a Size 5 or Size 6 bat, but height is the true guide — a tall 11 year old may already be in a Harrow. Check the size-by-height chart in our guide and choose the largest size they can still lift and swing under control.",
      },
      {
        question: "Is a Kashmir willow bat suitable for juniors?",
        answer:
          "Yes — Kashmir willow is the go-to choice for junior cricket. It is heavier and more forgiving of edge knocks than English willow, and it is also easier on the budget when your young player is still growing out of sizes every season or two.",
      },
      {
        question: "Do junior bats need knocking in?",
        answer:
          "A new willow bat of any size should be knocked in with an old ball before match balls are used, so the blade face hardens evenly and resists seam marks. Follow our knocking-in guide and keep the timeline gentle for junior bats.",
      },
    ],
    matches: (h) => /\bbat\b/.test(h) && /(junior|kids|harrow|size\s*[3-6]\b)/.test(h),
  },
  {
    slug: "kashmir-willow-bats",
    categorySlug: "cricket",
    categoryName: "Cricket",
    title: "Kashmir Willow Cricket Bats UK",
    h1: "Kashmir willow cricket bats",
    primaryKeyword: "kashmir willow cricket bat",
    supportingKeywords: ["cheap cricket bat UK", "beginner cricket bat"],
    description:
      "Kashmir willow cricket bats for beginners, juniors and club players. Durable, great value and ready for UK nets and matches — prices in GBP.",
    intro: [
      "Kashmir willow is the workhorse of club and junior cricket: heavier in the hand than English willow, noticeably tougher against edges and mistimed shots, and far kinder on the budget. For a beginner, a school player or anyone whose bat takes a few knocks a week, that trade-off is hard to beat.",
      "Expect easy maintenance and quick bedding-in compared with premium English willow. Browse every Kashmir willow bat we currently stock below — sizes from junior to adult short handle.",
    ],
    faqs: [
      {
        question: "Is Kashmir willow good for beginners?",
        answer:
          "Yes. Kashmir willow bats are the standard recommendation for beginners and juniors because they absorb mis-hits better and cost less than English willow, which matters while a young player is still growing into their size.",
      },
      {
        question: "Does a Kashmir willow bat need knocking in?",
        answer:
          "It still benefits from proper knocking-in before facing hard new balls, though the process is quicker and more forgiving than with English willow. See our knocking-in guide for the step-by-step routine.",
      },
    ],
    matches: (h) => /kashmir/.test(h),
  },
  {
    slug: "english-willow-bats",
    categorySlug: "cricket",
    categoryName: "Cricket",
    title: "English Willow Cricket Bats, Grade 1–3 UK",
    h1: "English willow cricket bats",
    primaryKeyword: "english willow cricket bat",
    supportingKeywords: ["grade 3 willow bat", "club cricket bat"],
    description:
      "English willow cricket bats for club and serious cricketers. Grades, weights and grains explained, with GBP prices and UK delivery before the season.",
    intro: [
      "English willow is the traditional premium cricket bat material: lighter in the hand, with straight grains and a generous sweet spot that rewards a good swing. That lightness is why serious club batters choose it — and why it asks for careful knocking-in and a season of respect against hard new balls.",
      "Grades describe the quality of the willow, not the player: Grade 1 is the straightest, cleanest timber, while Grade 3 remains excellent cricket willow with more natural markings. Browse the English willow bats we currently stock and check each specification for grade, weight and size.",
    ],
    faqs: [
      {
        question: "What grade English willow should I buy?",
        answer:
          "Grade 1 offers the cleanest, straightest grains; Grade 2 and 3 willow plays just as well with more visual markings. For most club cricketers, a well-prepared Grade 3 performs brilliantly — spend on preparation and a cover rather than the grade alone.",
      },
      {
        question: "How long does an English willow bat take to knock in?",
        answer:
          "Plan for 6–8 hours of knocking-in with an old ball, building up gradually, and oil the blade first if the maker recommends it. Our knocking-in guide walks through the full routine step by step.",
      },
    ],
    matches: (h) => /english\s+willow/.test(h),
  },
  {
    slug: "tape-ball-bats",
    categorySlug: "cricket",
    categoryName: "Cricket",
    title: "Tape Ball & Softball Cricket Bats UK",
    h1: "Tape ball and softball cricket bats",
    primaryKeyword: "softball cricket bat",
    supportingKeywords: ["tape ball bat UK", "tennis ball cricket bat"],
    description:
      "Softball and tape ball cricket bats for street, beach and backyard cricket. Lightweight, durable bats built for tennis-ball-style games in the UK.",
    intro: [
      "Tape ball cricket — played with a tennis ball wrapped in electrical tape or a soft practice ball — is the backyard and street version of the game loved across the UK's park cricket scene. It needs a different bat: lighter, shorter and built to take the odd heavier hit without the cost of a willow blade.",
      "Our tape ball and softball bats are made for exactly those games. Check the length and weight on each product page, and read our how-to-play tape ball cricket guide for rules and setup ideas.",
    ],
    faqs: [
      {
        question: "Can I use a tape ball bat with a tennis ball?",
        answer:
          "Yes — tape ball bats (also called softball bats) are designed for tennis balls and taped tennis balls. They are lighter and shorter than willow bats, which suits fast backyard bowling, but they are not a replacement for a willow bat in a hard-ball match.",
      },
      {
        question: "What size tape ball bat should I buy?",
        answer:
          "Choose by player height as you would a junior bat: a shorter, lighter bat a player can swing flat beats a full-size bat swung awkwardly. Most adults are happiest around 30–33 inches for informal games.",
      },
    ],
    matches: (h) => /tape\s*ball|softball|tennis\s*ball/.test(h),
  },
  {
    slug: "junior-cricket-sets",
    categorySlug: "cricket",
    categoryName: "Cricket",
    title: "Junior Cricket Sets & Starter Kits UK",
    h1: "Junior cricket sets and starter kits",
    primaryKeyword: "junior cricket set",
    supportingKeywords: ["cricket kit for kids", "cricket starter set"],
    description:
      "Junior cricket starter sets for kids learning the game: bat, pads, gloves and balls sized for young players, with GBP prices and UK delivery.",
    intro: [
      "The fastest way to get a young player kitted out for their first season is a matched junior set: bat sized to their height, pads and gloves that fit, and balls to practise with. Buying the set together avoids the classic mismatch of a Size 4 bat with adult pads.",
      "Use our beginner parent's checklist to confirm what your child's club or school session actually requires before ordering — many taster sessions need little more than a bat, but league cricket will expect pads and gloves.",
    ],
    faqs: [
      {
        question: "What does a junior cricket starter set include?",
        answer:
          "Our junior sets typically pair a sized junior bat with pads, gloves and balls, ready for nets and backyard practice. Check each set's specification for exact contents and bat size, and message us if your club requires specific items.",
      },
      {
        question: "Which set size should I order for my child?",
        answer:
          "Match the set to the bat size your child needs by height — our size guide explains which junior size (3, 4, 5, 6 or Harrow) suits which height range. When between sizes, choose the smaller for control while skills develop.",
      },
    ],
    matches: (h) => /(junior|kids)/.test(h) && /(set|starter|kit)/.test(h),
  },
  {
    slug: "batting-gloves",
    categorySlug: "cricket",
    categoryName: "Cricket",
    title: "Cricket Batting Gloves, Junior & Adult UK",
    h1: "Cricket batting gloves",
    primaryKeyword: "batting gloves",
    supportingKeywords: ["junior batting gloves", "left handed batting gloves"],
    description:
      "Cricket batting gloves for juniors and adults, including left-hand fits. Protection for knuckles and fingers with GBP prices and fast UK delivery.",
    intro: [
      "A fast bowler's favourite surprise is a glove that is a size too big riding up on impact. Batting gloves should feel broken-in from the first net: snug through the palm, with finger sections that flex with your grip and padding over knuckles and thumb.",
      "Left-hand batters need the opposite hand padded as the lead hand — check the hand orientation on each product page before ordering, and size junior gloves to the player's current hand rather than growing room.",
    ],
    faqs: [
      {
        question: "Which hand batting glove is for left-handed batters?",
        answer:
          "A left-handed batter wears the padded glove on the top (lead) hand. Product pages state RH/LH clearly; if in doubt, the glove with the fuller finger padding goes on the hand closest to the bowler.",
      },
      {
        question: "How should batting gloves fit?",
        answer:
          "Snug in the palm with no slack across the back of the hand, and fingers able to curl fully around the handle. Junior players should size to their current hand — gloves that are too big slip on impact and offer less protection.",
      },
    ],
    matches: (h) => /batting\s+gloves?/.test(h),
  },
  {
    slug: "cricket-kit-bags",
    categorySlug: "cricket",
    categoryName: "Cricket",
    title: "Cricket Kit Bags & Bags with Wheels UK",
    h1: "Cricket kit bags",
    primaryKeyword: "cricket kit bag",
    supportingKeywords: ["cricket bag with wheels", "junior cricket bag"],
    description:
      "Cricket kit bags sized for junior and adult gear, including wheeled bags for car-boot convenience. GBP prices with free UK delivery over £75.",
    intro: [
      "A full junior kit — bat, pads, gloves, helmet and balls — is awkward to carry without a proper bag, and adult kit is worse. Our cricket bags are sized by the gear they need to swallow, with padded compartments for bats and reinforced bases for the trip from car park to changing room.",
      "Wheeled bags earn their keep at festivals and multi-game weekends. Whatever you choose, check the internal length against your longest bat before ordering.",
    ],
    faqs: [
      {
        question: "What size cricket kit bag do I need?",
        answer:
          "Measure your longest bat and add a few centimetres: junior bags typically suit Size 5–Harrow bats, while adult wheeled bags take short-handle bats plus pads, gloves and a helmet. Each product page lists dimensions.",
      },
    ],
    matches: (h) => /(kit\s*bag|cricket\s*bag)/.test(h),
  },
  // ---- Training ----
  {
    slug: "gym-gloves",
    categorySlug: "training",
    categoryName: "Training",
    title: "Gym Gloves & Weight Lifting Gloves UK",
    h1: "Gym gloves with wrist support",
    primaryKeyword: "gym gloves",
    supportingKeywords: ["weight lifting gloves", "gym gloves with wrist support"],
    description:
      "Gym gloves and weight lifting gloves with padded palms and wrist wraps for heavy lifting, pull-ups and kettlebell training. GBP prices, UK delivery.",
    intro: [
      "Chalk is traditional, but plenty of lifters prefer gloves: a padded palm protects against callus tears on deadlifts and pull-ups, improves grip when hands sweat, and a wrist wrap adds stability under heavy pressing. The trade-off is a slightly thicker feel on the bar, which is why technique work often stays gloveless.",
      "Measure around your palm under the fingers to pick your size — our gym glove size guide shows the two-minute process — and browse the gloves we currently stock below.",
    ],
    faqs: [
      {
        question: "Are gym gloves worth it?",
        answer:
          "For heavy deadlifts, rows, pull-ups and kettlebell work, most lifters find padded gloves worthwhile: they protect skin, improve sweaty-hand grip and support the wrist. They are not needed for every lift — see our honest pros-and-cons guide.",
      },
      {
        question: "Do gym gloves help with grip?",
        answer:
          "Yes — the palm padding increases friction and spreads the load so the bar doesn't roll in your hand as perspiration builds. Combined with a wrist wrap, heavy sets feel more secure.",
      },
    ],
    matches: (h) => /glove/.test(h),
  },
  {
    slug: "womens-gym-gloves",
    categorySlug: "training",
    categoryName: "Training",
    title: "Women's Gym Gloves & Weight Lifting Gloves UK",
    h1: "Women's gym gloves",
    primaryKeyword: "women's gym gloves",
    supportingKeywords: ["ladies weight lifting gloves"],
    description:
      "Women's gym gloves cut for a narrower palm, with padded grip and wrist support for lifting, pull-ups and conditioning. GBP prices and UK delivery.",
    intro: [
      "Women's gym gloves are cut slightly narrower through the palm with a shorter finger bed than unisex equivalents, so padding sits where your hand actually grips the bar. The grip and protection are identical — the fit is the difference.",
      "Measure across the palm under your fingers and match it to the size chart on the product page; if you are between sizes, size down for a secure feel.",
    ],
    faqs: [
      {
        question: "Are women's gym gloves sized differently?",
        answer:
          "Yes — generally a narrower palm and shorter fingers than the unisex equivalent in the same labelled size. Measure your hand and use our size guide rather than assuming your usual clothing size transfers.",
      },
    ],
    matches: (h) => /(women|ladies)/.test(h) && /glove/.test(h),
  },
  {
    slug: "mens-t-shirts",
    categorySlug: "training",
    categoryName: "Training",
    title: "Men's Training T-Shirts & Gym Tops UK",
    h1: "Men's training t-shirts",
    primaryKeyword: "men's training t-shirts",
    supportingKeywords: ["gym tops men", "moisture wicking t-shirt"],
    description:
      "Moisture-wicking men's training t-shirts and gym tops for lifting and conditioning sessions. Athletic fit, honest sizing, GBP prices and UK delivery.",
    intro: [
      "A training tee earns its place by disappearing: four-way stretch so nothing catches mid-set, and moisture-wicking fabric that moves sweat instead of collecting it. Cotton tees sack out after a few sessions — performance fabric keeps its shape wash after wash.",
      "Our training t-shirts cut athletic through the torso with room across the shoulders. Check the size chart on each product page and size up if you prefer a looser training fit.",
    ],
    faqs: [
      {
        question: "What is a moisture-wicking t-shirt?",
        answer:
          "The fabric draws sweat away from your skin and spreads it across the surface so it evaporates faster. In the gym that means less sticking and chafing during conditioning work, and the shirt dries quicker between sessions.",
      },
    ],
    matches: (h) => /t[-\s]?shirt|training\s+tee|gym\s+tee/.test(h),
  },
  // ---- Football ----
  {
    slug: "team-kits",
    categorySlug: "football",
    categoryName: "Football",
    title: "Custom Football Kits & Team Shirts UK",
    h1: "Custom football team kits",
    primaryKeyword: "custom football kits",
    supportingKeywords: ["grassroots team kits", "personalised football shirts"],
    description:
      "Custom football kits for grassroots teams, academies and schools in the UK. Match jerseys in adult and junior sizes — contact us for a team quote.",
    intro: [
      "A proper team kit does more than look smart in the team photo: lightweight match fabric, ventilation where players overheat, and a cut that stays put for 90 minutes. We supply grassroots clubs, academies and school teams in adult and junior sizes.",
      "To get a quote, message us with squad sizes, numbers and your colours or design ideas. Browse our current match jerseys below to see the base styles available for custom printing.",
    ],
    faqs: [
      {
        question: "How do I order custom football kits for a team?",
        answer:
          "Contact us with the number of shirts (and shorts/socks if needed), the size breakdown, shirt numbers and your club colours or badge. We will reply with options, timescales and a quote before anything is produced.",
      },
      {
        question: "Do you offer junior team kits?",
        answer:
          "Yes — grassroots and academy kits are available in junior sizes alongside adult sizes, so a whole club can wear one design from under-8s to the first team.",
      },
    ],
    matches: (h) => /(jersey|team\s+kit|football\s+kit|match\s+shirt)/.test(h),
  },
  {
    slug: "training-equipment",
    categorySlug: "football",
    categoryName: "Football",
    title: "Football Training Equipment: Cones, Bibs & Ladders UK",
    h1: "Football training equipment",
    primaryKeyword: "football training equipment",
    supportingKeywords: ["training cones", "bibs", "agility ladder"],
    description:
      "Football training equipment for coaches: cones, bibs, agility ladders and session gear for grassroots and academy training in the UK.",
    intro: [
      "Good sessions run on good organisation: cones for grids, bibs for possession games and ladders for footwork warm-ups. Our football training equipment range covers the durable essentials coaches reach for every week, season after season.",
      "Planning pre-season? Pair the equipment with a structured plan — our pre-season training guide outlines a six-week build-up suitable for grassroots squads.",
    ],
    faqs: [
      {
        question: "What training equipment does a grassroots coach need?",
        answer:
          "A starter session kit is cones for grids and shooting lanes, a set of bibs in two colours for possessions, an agility ladder for warm-ups, and enough balls for pairs work. Everything else is a bonus.",
      },
    ],
    matches: (h) => /training\s+(cone|equipment)|bibs?\b|agility\s+ladder|speed\s+ladder/.test(h),
  },
  {
    slug: "wide-fit-boots",
    categorySlug: "football",
    categoryName: "Football",
    title: "Wide Fit Football Boots for Wide Feet UK",
    h1: "Wide fit football boots",
    primaryKeyword: "wide fit football boots",
    supportingKeywords: ["football boots for wide feet"],
    description:
      "Wide fit football boots for players with broader feet. Comfortable through the midfoot with grip for firm pitches — GBP prices and UK delivery.",
    intro: [
      "Standard football boots squeeze wide feet exactly where you need room — across the toes and midfoot — which kills comfort by half-time. A wider last keeps the toe box open while still locking the heel, so you can strike through the ball without numb toes.",
      "If you are between a standard fit and a wide fit, the wide boot is the safer football choice: laces let you fine-tune the midfoot either way, but a narrow toe box never stretches out enough.",
    ],
    faqs: [
      {
        question: "How do I know if I need wide fit football boots?",
        answer:
          "If standard boots pinch across the toes, leave marks on the outside of your foot, or force you a full size up (leaving a sloppy heel), a wide fit is likely right. Lace the boots snugly through the midfoot and check the toe box feels open.",
      },
    ],
    matches: (h) => /wide\s*fit|wide\s+feet/.test(h) && /boot/.test(h),
  },
  // ---- Running ----
  {
    slug: "mens-shorts",
    categorySlug: "running",
    categoryName: "Running",
    title: "Men's Running Shorts with Zip Pocket UK",
    h1: "Men's running shorts with zip pocket",
    primaryKeyword: "men's running shorts with zip pocket",
    supportingKeywords: ["running shorts with phone pocket"],
    description:
      "Men's running shorts with a secure zip pocket for your phone and keys. Lightweight, split-hem designs that don't bounce — GBP prices, UK delivery.",
    intro: [
      "The two things every runner carries — phone and keys — are also the two things most shorts handle badly. A rear zip pocket positioned on the hip keeps them flat and bounce-free, while a split hem leaves legs free through the stride.",
      "Look for lightweight fabric with ventilation panels, an inner liner or brief that prevents chafe on long runs, and a drawcord waist that stays put at race pace. Browse our current running shorts below.",
    ],
    faqs: [
      {
        question: "Where should the pocket sit on running shorts?",
        answer:
          "A centred rear zip pocket on the waistband keeps weight balanced and still, which is why distance runners prefer it over side pockets. Side pockets suit walkers; hip pockets run better.",
      },
      {
        question: "Do running shorts need a liner?",
        answer:
          "A built-in brief or liner prevents chafing on longer runs and removes the guesswork under the shorts. Some runners prefer a compression liner short; either way, avoid cotton underwear under unlined running shorts.",
      },
    ],
    matches: (h) => /shorts/.test(h) && /(zip pocket|phone pocket|running shorts)/.test(h),
  },
  {
    slug: "running-accessories",
    categorySlug: "running",
    categoryName: "Running",
    title: "Running Accessories: Belts & Reflective Gear UK",
    h1: "Running accessories",
    primaryKeyword: "running accessories",
    supportingKeywords: ["running belt", "reflective running gear"],
    description:
      "Running accessories for UK roads: belts, phone carriers and reflective gear for safer, hands-free miles in all seasons.",
    intro: [
      "The small things make winter miles bearable and summer miles hands-free: a properly fitting running belt that doesn't rotate, reflective layers for dark evenings, and warm extremities when the temperature drops.",
      "Browse our running accessories below, or start with our guide to what to wear running in cold weather for the layering system that ties them together.",
    ],
    faqs: [
      {
        question: "How should a running belt fit?",
        answer:
          "Snug on the hips with the pockets centred at the back — if it rotates as you run, it is too loose. Load heavier items (phone) closest to the body and keys in the zipped pocket, not a loose pouch.",
      },
    ],
    matches: (h) => /(running\s+belt|reflective|running\s+accessor)/.test(h),
  },
  // ---- Basketball ----
  {
    slug: "basketball-shorts",
    categorySlug: "basketball",
    categoryName: "Basketball",
    title: "Basketball Shorts UK, Junior & Adult",
    h1: "Basketball shorts",
    primaryKeyword: "basketball shorts UK",
    supportingKeywords: ["junior basketball shorts"],
    description:
      "Basketball shorts for training and games, in junior and adult sizes. Roomy court-ready cut with GBP prices and free UK delivery over £75.",
    intro: [
      "Basketball shorts are cut roomy through the thigh so nothing restricts a crossover or a jump shot, with mesh or lightweight woven fabrics that dry fast between sessions. Length matters less than freedom: you should be able to drop into a defensive stance without the fabric pulling.",
      "Browse our current basketball shorts below and check each product page for sizes, including junior fits.",
    ],
    faqs: [
      {
        question: "Are basketball shorts longer than running shorts?",
        answer:
          "Traditionally yes — basketball shorts were worn long and loose, though many players now choose a shorter 7–9 inch inseam for a cleaner look and lighter feel. Choose by comfort in a defensive stance rather than fashion alone.",
      },
    ],
    matches: (h) => /basketball/.test(h) && /shorts/.test(h),
  },
];

export function productHaystack(product: Pick<StoreProduct, "name" | "description" | "category" | "tag">): string {
  return `${product.name} ${product.description} ${product.category} ${product.tag ?? ""}`.toLowerCase();
}

export function subcategoryMatchesProduct(sub: SubcategorySeo, product: StoreProduct): boolean {
  return categorySlug(product.category) === sub.categorySlug && sub.matches(productHaystack(product));
}

export function getSubcategory(catSlug: string, slug: string): SubcategorySeo | undefined {
  return SUBCATEGORIES.find((s) => s.categorySlug === catSlug && s.slug === slug);
}

/** Subcategories that currently have at least one matching product (the only ones allowed to exist). */
export function activeSubcategories(products: readonly StoreProduct[]): SubcategorySeo[] {
  return SUBCATEGORIES.filter((sub) => products.some((p) => subcategoryMatchesProduct(sub, p)));
}

export function activeSubcategoriesForCategory(
  catSlug: string,
  products: readonly StoreProduct[],
): SubcategorySeo[] {
  return activeSubcategories(products).filter((s) => s.categorySlug === catSlug);
}

export function productsForSubcategory(
  sub: SubcategorySeo,
  products: readonly StoreProduct[],
): StoreProduct[] {
  return products.filter((p) => subcategoryMatchesProduct(sub, p));
}

export function getCategorySeo(slug: string, fallbackName?: string): CategorySeo {
  const known = CATEGORY_SEO[slug];
  if (known) return known;
  const name = fallbackName || slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return {
    slug,
    name,
    title: `${name} Gear UK`,
    h1: `${name} gear`,
    description: `Shop ${name.toLowerCase()} gear at Yozaimpex. GBP prices, UK delivery and easy 30-day returns on every order.`,
    intro: [
      `Browse our ${name.toLowerCase()} range below. Every product page lists sizes, specifications and delivery information so you can order with confidence in GBP.`,
    ],
    faqs: [
      {
        question: `How fast is delivery on ${name.toLowerCase()} gear?`,
        answer:
          "Orders are dispatched within one working day where stock is available and typically arrive within 2–5 working days anywhere in the UK. Delivery is free over £75.",
      },
    ],
  };
}
