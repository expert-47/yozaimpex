import type { BlogPostDoc } from "@/types/store";

/**
 * Built-in editorial guides (the informational side of the UK keyword map).
 * These publish immediately so the journal has real, useful content and
 * internal links into the cricket/training categories. When posts are
 * created in Admin → Blogs, the database takes over automatically
 * (see fetchBlogsServer / fetchBlogs fallbacks).
 */
export const GUIDE_POSTS: BlogPostDoc[] = [
  {
    id: "guide-what-size-cricket-bat-do-i-need",
    title: "What Size Cricket Bat Do I Need? Junior Size Chart by Height",
    slug: "what-size-cricket-bat-do-i-need",
    excerpt:
      "Choosing a junior cricket bat by height, not age: the Size 3 to Harrow chart, how to check the fit, and when to move up a size.",
    contentHtml: `
<p>Picking the wrong bat size is the most common mistake parents make at the start of the season. A bat that is too long or too heavy teaches a young batter to swing across the line and can put them off the game entirely. The good news: junior bats are sized by height, and the chart below covers almost every young player.</p>
<h2>Junior cricket bat size chart</h2>
<table>
<thead><tr><th>Bat size</th><th>Player height</th><th>Typical age</th><th>Approx. bat length</th></tr></thead>
<tbody>
<tr><td>Size 3</td><td>4'3"–4'6" (130–137 cm)</td><td>8–9</td><td>28"</td></tr>
<tr><td>Size 4</td><td>4'6"–4'9" (137–145 cm)</td><td>9–10</td><td>29"</td></tr>
<tr><td>Size 5</td><td>4'9"–5'0" (145–152 cm)</td><td>10–11</td><td>30"</td></tr>
<tr><td>Size 6</td><td>5'0"–5'3" (152–160 cm)</td><td>11–12</td><td>31"</td></tr>
<tr><td>Harrow</td><td>5'3"–5'6" (160–168 cm)</td><td>12–15</td><td>32"</td></tr>
<tr><td>Short handle (SH)</td><td>5'6" (168 cm) and up</td><td>15+</td><td>33"–34"</td></tr>
</tbody>
</table>
<p>Heights are a guide, not a rule. Strength matters too: a smaller player who is new to the game is usually better off in the shorter size in their range while they build technique and confidence.</p>
<h2>How to check the fit</h2>
<ul>
<li><strong>Toe to top:</strong> standing the bat on its toe next to the player, the top of the handle should come to about hip height — roughly where their shorts pocket sits.</li>
<li><strong>One-hand lift:</strong> the player should be able to lift and hold the bat comfortably in one hand, straight-arm, for a few seconds without the blade drooping.</li>
<li><strong>Full swing:</strong> in a batting stance they should swing the bat flat without it feeling like a sword.</li>
</ul>
<h2>When to size up</h2>
<p>Move up when the handle top reaches mid-thigh or higher and the player finds the bat easy to swing. Families often stretch a growth spurt across two sizes — if you are buying mid-season for a fast-growing player, choose the size their current height matches today, not the size you hope for by August tournaments.</p>
<h2>Willow type for juniors</h2>
<p>For junior and beginner cricket, <a href="/cricket">Kashmir willow bats</a> are the usual recommendation: heavier and more forgiving of edge knocks than English willow, at a price that makes sense when a bat may only last a couple of seasons. Whatever you choose, a new willow bat needs <a href="/blog/how-to-knock-in-a-cricket-bat">knocking in</a> before match use.</p>
<p>Browse our current <a href="/cricket">cricket bats and kit</a> for sizes in stock, or see the beginner <a href="/blog/cricket-kit-list-for-beginners">kit list</a> if you are buying pads and gloves at the same time.</p>`,
    authorName: "Yozaimpex Editorial",
    tags: ["cricket", "junior cricket", "buying guide"],
    published: true,
    seoTitle: "What Size Cricket Bat Do I Need? Junior Size Chart by Height",
    seoDescription:
      "Junior cricket bat sizes by height: Size 3 to Harrow and SH explained, with a fit check you can do at home before ordering in GBP.",
    createdAt: "2026-02-03T09:00:00.000Z",
    updatedAt: "2026-02-03T09:00:00.000Z",
  },
  {
    id: "guide-kashmir-vs-english-willow",
    title: "Kashmir vs English Willow: Which Cricket Bat Willow Should You Buy?",
    slug: "kashmir-vs-english-willow",
    excerpt:
      "English willow vs Kashmir willow compared honestly: weight, durability, sweet spot, price and who each suits — junior, beginner or club cricket.",
    contentHtml: `
<p>Every serious cricket bat is pressed from one of two willows, and the choice between Kashmir and English willow is usually the biggest decision on the product page. Neither is "better" in the abstract — they suit different players, budgets and seasons.</p>
<h2>The short answer</h2>
<ul>
<li><strong>English willow:</strong> lighter, larger sweet spot, premium feel. The traditional choice for committed club and senior cricket.</li>
<li><strong>Kashmir willow:</strong> heavier, tougher, better value. The standard recommendation for juniors, beginners and school cricket.</li>
</ul>
<h2>Side-by-side comparison</h2>
<table>
<thead><tr><th></th><th>English willow</th><th>Kashmir willow</th></tr></thead>
<tbody>
<tr><td>Weight</td><td>Lighter in the hand for the same size</td><td>Heavier — pick up is firmer</td></tr>
<tr><td>Sweet spot</td><td>Larger, with a more responsive middle</td><td>Smaller, central sweet spot</td></tr>
<tr><td>Durability</td><td>Softer face; needs careful knocking-in and a cover</td><td>Harder, more forgiving of edge knocks</td></tr>
<tr><td>Grades</td><td>Grade 1–4 by grain and appearance</td><td>Usually ungraded or simply pressed</td></tr>
<tr><td>Price</td><td>Higher</td><td>Lower — easier to justify for a growing junior</td></tr>
<tr><td>Best for</td><td>Adult club and league cricketers</td><td>Juniors, beginners, school and social cricket</td></tr>
</tbody>
</table>
<h2>Grade explained (English willow)</h2>
<p>Grades describe the timber's appearance — how straight and even the grains are — not how hard the ball strikes. A Grade 3 English willow bat with good preparation will out-perform a poorly prepared Grade 1. If budget forces a choice, spend on preparation (knocking-in, oil, a cover) before chasing the top grade.</p>
<h2>Our recommendation</h2>
<p>Under-15s and first-season adults: Kashmir willow, sized by height using our <a href="/blog/what-size-cricket-bat-do-i-need">junior size chart</a>. Players who train and play Saturday league cricket every week: English willow, prepared properly with our <a href="/blog/how-to-knock-in-a-cricket-bat">knocking-in guide</a>.</p>
<p>See the <a href="/cricket">cricket bats we currently stock</a> — every product page states the willow, sizes and preparation notes clearly.</p>`,
    authorName: "Yozaimpex Editorial",
    tags: ["cricket", "cricket bats", "buying guide"],
    published: true,
    seoTitle: "Kashmir vs English Willow Cricket Bats: Compared Honestly",
    seoDescription:
      "Kashmir vs English willow: weight, sweet spot, durability, grades and price compared, with who each suits for junior, beginner and club cricket.",
    createdAt: "2026-02-17T09:00:00.000Z",
    updatedAt: "2026-02-17T09:00:00.000Z",
  },
  {
    id: "guide-how-to-knock-in-a-cricket-bat",
    title: "How to Knock In a Cricket Bat: Step-by-Step Guide",
    slug: "how-to-knock-in-a-cricket-bat",
    excerpt:
      "Knocking in a new willow bat properly: oiling (if needed), warming the ball, the 6–8 hour routine and the mistakes that crack blades.",
    contentHtml: `
<p>Knocking in is the process of gradually hardening a new willow bat's face with repeated ball impacts, so it can face hard match balls without cracking or denting. Skip it and even an expensive English willow bat can be ruined in one net session. Done properly, it takes an evening or two.</p>
<h2>Before you start</h2>
<ul>
<li><strong>Oil (English willow):</strong> apply a light coat of raw linseed oil to the blade (not stickers or the splice), leave 24 hours, and wipe off excess. Kashmir willow bats are usually pre-pressed and need little or no oil — follow the maker's note on the product page.</li>
<li><strong>Use an old ball:</strong> never start knocking in with a new hard ball. A soft, well-used ball — or a mallet — spreads the impact safely.</li>
<li><strong>Work the middle first:</strong> the sweet spot takes the most punishment in matches, so condition it first before edges and toe.</li>
</ul>
<h2>The routine</h2>
<ol>
<li><strong>Warm the ball:</strong> leave the old ball in warm water for 10–15 minutes. A warm ball compresses slightly and strikes more forgivingly.</li>
<li><strong>Gentle taps (15 minutes):</strong> strike the middle of the blade with light, controlled taps, turning the bat slightly between hits so the whole face is covered.</li>
<li><strong>Build up (30–45 minutes):</strong> increase force gradually, still working the middle, then the upper blade and lower blade. The bat should start to sound harder and tighter.</li>
<li><strong>Edges and toe (10 minutes):</strong> light blows only — edges are the most common place for cracks, and match balls should mostly meet the middle anyway.</li>
<li><strong>Rest and repeat:</strong> over 2–3 sessions (6–8 hours total for English willow; Kashmir needs less), gradually move to a harder ball and, finally, gentle net throw-downs.</li>
</ol>
<h2>Common mistakes</h2>
<ul>
<li>Starting with a new match ball — the fastest way to dent or crack a blade.</li>
<li>Over-oiling or oiling a bat that should stay dry — follow the maker's guidance.</li>
<li>Ignoring the edges entirely, then cracking one during a match.</li>
<li>Storing a damp bat in a cold garage or car boot — dry it naturally and keep it in its cover.</li>
</ul>
<p>Ready to prepare your own? Browse our <a href="/cricket">cricket bats</a> and check the preparation notes on each product page, then use a cover in transit to protect the face you just worked on.</p>`,
    authorName: "Yozaimpex Editorial",
    tags: ["cricket", "cricket bats", "how to"],
    published: true,
    seoTitle: "How to Knock In a Cricket Bat: Step-by-Step Guide",
    seoDescription:
      "Knock in a new willow bat the right way: oiling, ball choice, the 6–8 hour routine and common mistakes, for English and Kashmir willow.",
    createdAt: "2026-03-03T09:00:00.000Z",
    updatedAt: "2026-03-03T09:00:00.000Z",
  },
  {
    id: "guide-cricket-kit-list-for-beginners",
    title: "Cricket Kit List for Beginners: A Parent's Checklist",
    slug: "cricket-kit-list-for-beginners",
    excerpt:
      "First season cricket kit checklist for kids: bat size, pads, gloves, helmet, box and bag — what you actually need, and what can wait.",
    contentHtml: `
<p>The first season of junior cricket tempts every parent into buying everything in the shop. Resist. Clubs and schools differ in what they provide, and children grow out of kit fast. Work through this checklist in order — top items are needed for almost every session, lower items can wait until league cricket starts.</p>
<h2>Needed from session one</h2>
<ul>
<li><strong>Bat, sized by height</strong> — see our <a href="/blog/what-size-cricket-bat-do-i-need">size chart</a>: Size 3/4 for younger juniors up through Harrow for teens.</li>
<li><strong>Soft practice balls</strong> for garden and pre-session knock-abouts.</li>
<li><strong>Non-marking trainers</strong> — most junior sessions are on grass or indoor sports-hall floors.</li>
<li><strong>Water bottle and sun hat</strong> — outdoor summer cricket days are long.</li>
</ul>
<h2>Needed once matches start</h2>
<ul>
<li><strong>Leg pads</strong> — sized to the player (knee roll at the knee, not the shin). Junior pads are sized by age/height ranges; when between sizes, pads slightly small fit better than pads that slip.</li>
<li><strong>Batting gloves</strong> — snug in the palm; check the hand orientation for left-hand batters.</li>
<li><strong>Box (abdo guard)</strong> — worn in pads for matches; juniors should always wear one when batting or keeping wicket.</li>
<li><strong>Helmet</strong> — required by most clubs for hard-ball cricket. Fit is critical: take the time to try sizes, and replace after any heavy blow.</li>
</ul>
<h2>Nice to have</h2>
<ul>
<li><strong>Kit bag</strong> — a junior bag stops the car-boot explosion of pads and bats.</li>
<li><strong>Spikes</strong> — only once league cricket asks for them; rubber studs or trainers cover most junior training.</li>
<li><strong>Thigh pad and inner gloves</strong> — extras keen players add later in their first or second season.</li>
</ul>
<h2>Budget tip</h2>
<p>Buy the bat properly sized and knock it in (our <a href="/blog/how-to-knock-in-a-cricket-bat">guide</a> takes an evening), buy pads and gloves that fit today, and skip the rest until the coach confirms what league cricket requires. Browse our <a href="/cricket">junior cricket range</a> to see what we currently stock.</p>`,
    authorName: "Yozaimpex Editorial",
    tags: ["cricket", "parents", "checklist"],
    published: true,
    seoTitle: "Cricket Kit List for Beginners: Parent's Checklist",
    seoDescription:
      "First-season junior cricket kit checklist: bat by height, pads, gloves, helmet and bag — what to buy now, what can wait, and where to save.",
    createdAt: "2026-03-17T09:00:00.000Z",
    updatedAt: "2026-03-17T09:00:00.000Z",
  },
  {
    id: "guide-how-to-play-tape-ball-cricket",
    title: "How to Play Tape Ball Cricket: Rules and Equipment",
    slug: "how-to-play-tape-ball-cricket",
    excerpt:
      "Tape ball cricket explained: the tennis-ball game played in parks and streets, simple rules, pitch setup and the right bat to use.",
    contentHtml: `
<p>Tape ball cricket is the street-and-park version of cricket played with a tennis ball wrapped in electrical tape (or a soft practice ball). Hugely popular in British park cricket and South Asian communities, it keeps the batting, bowling and fielding you know — with a lighter bat and a ball that swings less and bruises nobody.</p>
<h2>Basic setup</h2>
<ul>
<li><strong>Pitch:</strong> 16–20 yards between wickets makes a lively tape ball game; use cones, shoes or a marked strip on grass, concrete or a cricket square out of season.</li>
<li><strong>Ball:</strong> a tennis ball with one or two layers of electrical tape around the seam plays predictably and lasts longer. Replace when the tape loosens.</li>
<li><strong>Wickets:</strong> stumps if you have them; bins, chairs or a single stump all work for informal games.</li>
<li><strong>Bat:</strong> a tape ball (softball) bat — lighter and shorter than a willow bat. They are built for tennis-ball impacts and cost a fraction of willow.</li>
</ul>
<h2>Simple house rules most games use</h2>
<ul>
<li>Two innings of 8–12 overs, or chase a target overs limit by agreement.</li>
<li>One-bounce catches count as out in many park games — agree it before the first ball.</li>
<li>Retiring at 30–40 runs keeps everyone batting in short games.</li>
<li>Last player standing / "last man in" formats work brilliantly with uneven numbers.</li>
</ul>
<h2>Equipment notes</h2>
<p>Don't use a willow bat on taped tennis balls: the tape seam marks the face and the bat is heavier than the game needs. A dedicated <a href="/cricket">tape ball bat</a> sized by height handles the game properly and survives a summer of street cricket. Pads and gloves are rarely used in informal tape ball games — the ball is soft enough for garden cricket, though a helmet is sensible against harder taped balls bowled briskly.</p>
<p>Moving from tape ball to Saturday league cricket? The batting fundamentals transfer directly — our <a href="/blog/cricket-kit-list-for-beginners">beginner kit list</a> covers the transition to hard-ball gear.</p>`,
    authorName: "Yozaimpex Editorial",
    tags: ["cricket", "tape ball", "how to"],
    published: true,
    seoTitle: "How to Play Tape Ball Cricket: Rules, Setup & Equipment",
    seoDescription:
      "Tape ball cricket explained for UK parks and streets: pitch length, taped tennis ball setup, house rules and choosing a tape ball bat.",
    createdAt: "2026-04-07T09:00:00.000Z",
    updatedAt: "2026-04-07T09:00:00.000Z",
  },
  {
    id: "guide-are-gym-gloves-worth-it",
    title: "Are Gym Gloves Worth It? An Honest Look at the Pros and Cons",
    slug: "are-gym-gloves-worth-it",
    excerpt:
      "Gym gloves help some lifts and hurt others. We weigh up grip, callus protection and wrist support against feel and grip-strength concerns.",
    contentHtml: `
<p>Walk into any gym and you'll see lifters on both sides of the gloves debate. The honest answer: gym gloves are worth it for specific lifts and goals, and pointless — even counterproductive — for others. Here's the balanced case.</p>
<h2>Where gloves genuinely help</h2>
<ul>
<li><strong>Callus protection:</strong> heavy deadlifts and pull-ups tear skin before they tire muscle. A padded palm lets you finish the set.</li>
<li><strong>Grip on sweaty bars:</strong> palm padding increases friction as hands perspire, so rows and pull-ups feel more secure late in a session.</li>
<li><strong>Wrist support:</strong> models with wraps add stability during pressing and heavy carries.</li>
<li><strong>Comfort for beginners:</strong> new lifters with unconditioned hands often quit bar work early; gloves remove the sting while hands toughen.</li>
</ul>
<h2>Where they hold you back</h2>
<ul>
<li><strong>Feel on the bar:</strong> padding adds thickness between hand and bar, which matters for Olympic lifting and deadlift technique work.</li>
<li><strong>Grip strength:</strong> relying on gloves (or straps) for every heavy pull can mask a weak grip — tackle some sessions bare-handed.</li>
<li><strong>Hygiene:</strong> gloves absorb sweat and need washing; a pair left damp in a gym bag announces itself.</li>
<li><strong>Sizing hassle:</strong> a loose glove is worse than none — it slips exactly when you need security.</li>
</ul>
<h2>Our recommendation</h2>
<p>Use gloves for high-rep pulling work, pull-up volume and kettlebell circuits; go bare-handed for deadlift technique and grip-focused training. If you train three or more times a week with heavy pulls, a well-fitted pair earns its keep quickly.</p>
<p>Ready to try them? Measure your palm with our <a href="/blog/gym-glove-size-guide">gym glove size guide</a>, then browse our <a href="/training">gym gloves and training gear</a>.</p>`,
    authorName: "Yozaimpex Editorial",
    tags: ["training", "gym gloves", "advice"],
    published: true,
    seoTitle: "Are Gym Gloves Worth It? Pros and Cons, Honestly",
    seoDescription:
      "Gym gloves: callus protection, grip and wrist support vs reduced feel and grip-strength concerns. When they help, when they don't, and who should buy.",
    createdAt: "2026-01-12T09:00:00.000Z",
    updatedAt: "2026-01-12T09:00:00.000Z",
  },
  {
    id: "guide-gym-glove-size-guide",
    title: "Gym Glove Size Guide: How to Measure Your Hand",
    slug: "gym-glove-size-guide",
    excerpt:
      "Measure your palm circumference in 30 seconds and match it to gym glove sizes S–XL. When to size up for wrist-wrap models included.",
    contentHtml: `
<p>Gym gloves only work when they fit: too loose and they slip mid-set, too tight and fingers go numb. Sizing takes one measurement — palm circumference — and 30 seconds with a tape measure or a piece of string.</p>
<h2>How to measure</h2>
<ol>
<li>Wrap the tape around your dominant hand across the palm, just below the fingers — over the knuckle padding area.</li>
<li>Exclude your thumb from the measurement.</li>
<li>Close your hand loosely as if gripping a bar, then read the tape where it meets zero.</li>
<li>No tape measure? Wrap string around the hand, mark where it overlaps, then measure the string against a ruler.</li>
</ol>
<h2>Size chart</h2>
<table>
<thead><tr><th>Glove size</th><th>Palm circumference</th><th>Typical fit</th></tr></thead>
<tbody>
<tr><td>S</td><td>7–8" (18–20 cm)</td><td>Smaller hands, most women's S/M range</td></tr>
<tr><td>M</td><td>8–9" (20–23 cm)</td><td>Average women's and smaller men's hands</td></tr>
<tr><td>L</td><td>9–10" (23–25 cm)</td><td>Average men's hands</td></tr>
<tr><td>XL</td><td>10–11" (25–28 cm)</td><td>Larger hands; heavier builds</td></tr>
</tbody>
</table>
<h2>Fitting tips</h2>
<ul>
<li><strong>Wrist-wrap models:</strong> the wrap needs room to sit over the glove cuff — if you are between sizes, size up.</li>
<li><strong>Fingers:</strong> fingertips should reach near the finger openings without forcing; long-fingered lifters often prefer the larger size.</li>
<li><strong>First session test:</strong> grip a bar hard and shake your hand — a correct fit stays put.</li>
</ul>
<p>Women's gloves are cut slightly narrower through the palm, so cross-check the <a href="/training">size chart on each product page</a> rather than assuming your usual size. Once measured, browse our <a href="/training">gym gloves</a> in your size.</p>`,
    authorName: "Yozaimpex Editorial",
    tags: ["training", "gym gloves", "size guide"],
    published: true,
    seoTitle: "Gym Glove Size Guide: Measure Your Palm in 30 Seconds",
    seoDescription:
      "Gym glove sizes S–XL by palm circumference, how to measure at home, and when to size up for wrist-wrap gloves. Fit right first time.",
    createdAt: "2026-01-19T09:00:00.000Z",
    updatedAt: "2026-01-19T09:00:00.000Z",
  },
  {
    id: "guide-what-to-wear-running-in-cold-weather",
    title: "What to Wear Running in Cold Weather: A Layering Guide",
    slug: "what-to-wear-running-in-cold-weather",
    excerpt:
      "Cold-weather running layers in order: breathable base, warm mid, windproof outer, plus hats, gloves and the overdressing trap.",
    contentHtml: `
<p>The golden rule of winter running: dress for mile three, not mile one. You'll warm up fast — the trick is layers that trap heat without trapping sweat, so you stay warm without overheating or ending the run in a cold-soaked shirt.</p>
<h2>The three-layer system</h2>
<ol>
<li><strong>Base layer (next to skin):</strong> a long-sleeve breathable top in synthetic or merino fabric. It moves sweat away from your skin — cotton does the opposite and goes cold against you.</li>
<li><strong>Mid layer (insulation):</strong> a light fleece or thermal top for runs below about 5°C. This is the layer you can tie around your waist if the sun comes out.</li>
<li><strong>Outer layer (windproof):</strong> a breathable windproof or waterproof jacket. Wind steals more heat than still air at the same temperature, especially on exposed routes.</li>
</ol>
<h2>Legs and extremities</h2>
<ul>
<li><strong>Legs:</strong> thermal running tights below 5°C; above that, shorts over a base layer or lightweight tights fine.</li>
<li><strong>Hands:</strong> you lose surprising heat through your hands — thin running gloves or even old socks as mittens make a real difference.</li>
<li><strong>Head and ears:</strong> a buff or light hat covering ears stops the wind-chill headache and keeps core heat in.</li>
<li><strong>Feet:</strong> merino or synthetic running socks; avoid thick hiking socks that bunch in trainers.</li>
</ul>
<h2>How cold is too cold?</h2>
<p>Above −5°C, layering usually suffices for healthy runners. Below that, shorten the run, keep skin covered, and warm up indoors. Watch for numbness in fingers and toes — numb is a signal to adjust layers or shorten the session.</p>
<h2>The overdressing trap</h2>
<p>The most common winter mistake is dressing for the first ten minutes. A practical test: you should feel slightly underdressed standing at your front door. If you're toasty before you start, you'll be roasting by mile two.</p>
<p>Kit up with our <a href="/running">running range</a> — breathable tops, shorts and accessories for year-round miles — and see our <a href="/blog/gym-glove-size-guide">glove size guide</a> if cold hands are your weak point.</p>`,
    authorName: "Yozaimpex Editorial",
    tags: ["running", "winter running", "advice"],
    published: true,
    seoTitle: "What to Wear Running in Cold Weather: Layering Guide",
    seoDescription:
      "Cold-weather running layers explained in order — base, mid insulation, windproof outer — plus hats, gloves, tights and the overdressing trap.",
    createdAt: "2026-01-26T09:00:00.000Z",
    updatedAt: "2026-01-26T09:00:00.000Z",
  },
];
