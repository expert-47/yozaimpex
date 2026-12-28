import type { BlogPostDoc } from "@/types/store";

export const ALL_BLOG_CATEGORIES = "All stories";

type BlogSummary = Pick<BlogPostDoc, "title" | "tags">;
type BlogSearchPost = Pick<BlogPostDoc, "title" | "excerpt" | "contentHtml" | "authorName" | "tags">;

const SPORT_LABELS = [
  { label: "Cricket", match: /\bcricket\b/i },
  { label: "Training", match: /\b(training|train|gym|fitness|workout)\b/i },
  { label: "Running", match: /\b(running|runner|run)\b/i },
  { label: "Football", match: /\b(football|soccer)\b/i },
  { label: "Basketball", match: /\bbasketball\b/i },
  { label: "Hockey", match: /\bhockey\b/i },
] as const;

function titleCase(value: string): string {
  return value.trim().toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_, separator: string, letter: string) => separator + letter.toUpperCase());
}

export function blogCategory(post: BlogSummary): string {
  const tags = (post.tags || []).map((tag) => tag.trim()).filter(Boolean);
  for (const tag of tags) {
    const sport = SPORT_LABELS.find(({ match }) => match.test(tag));
    if (sport) return sport.label;
  }
  const titleSport = SPORT_LABELS.find(({ match }) => match.test(post.title));
  if (titleSport) return titleSport.label;
  return tags[0] ? titleCase(tags[0]) : "Journal";
}

export function blogCategories(posts: BlogSummary[]): string[] {
  return [...new Set(posts.map(blogCategory).filter((category) => category !== ALL_BLOG_CATEGORIES))];
}

function plainText(value: string): string {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&(?:nbsp|amp|quot|apos|lt|gt|#39);/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function searchText(value: string): string {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function filterBlogPosts<T extends BlogSearchPost>(
  posts: T[],
  category = ALL_BLOG_CATEGORIES,
  query = "",
): T[] {
  const terms = searchText(query).trim().split(/\s+/).filter(Boolean);
  return posts.filter((post) => {
    if (category !== ALL_BLOG_CATEGORIES && blogCategory(post) !== category) return false;
    if (!terms.length) return true;
    const searchable = searchText([
      post.title,
      post.excerpt,
      post.authorName,
      ...(post.tags || []),
      plainText(post.contentHtml || ""),
    ].join(" "));
    return terms.every((term) => searchable.includes(term));
  });
}

export function blogReadingTime(contentHtml: string): number | null {
  const words = plainText(contentHtml || "").split(/\s+/).filter(Boolean).length;
  return words ? Math.max(1, Math.ceil(words / 200)) : null;
}

export function formatBlogDate(value?: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function blogFallbackImage(post: BlogSummary, featured = false): string {
  const category = blogCategory(post);
  if (category === "Cricket") {
    if (featured) return "/hero-cricket.jpg";
    if (/\b(kit|beginner|parents?)\b/i.test(post.title)) return "/hero-all-sports.jpg";
    if (/\b(knock|prepar|care)\w*/i.test(post.title)) return "/hero-cricket.jpg";
    return "/journal-cricket.jpg";
  }
  if (category === "Training") return "/journal-training.jpg";
  if (category === "Running") return "/journal-running.jpg";
  if (category === "Hockey") return "/hero-hockey.jpg";
  return "/hero-team-balls.jpg";
}

export interface BlogHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

const HTML_ENTITIES: Record<string, string> = {
  amp: "&", apos: "'", gt: ">", lt: "<", nbsp: " ", quot: '"',
};

function decodeHeadingEntities(value: string): string {
  return value.replace(/&(#x[\da-f]+|#\d+|amp|apos|gt|lt|nbsp|quot);/gi, (entity, key: string) => {
    if (key[0] !== "#") return HTML_ENTITIES[key.toLowerCase()] || entity;
    const hex = key[1]?.toLowerCase() === "x";
    const point = Number.parseInt(key.slice(hex ? 2 : 1), hex ? 16 : 10);
    return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : entity;
  });
}

function headingText(value: string): string {
  return decodeHeadingEntities(value.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim();
}

function headingId(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "section";
}

function escapeHeadingId(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Add stable heading anchors and a scroll container for wide tables without changing article copy. */
export function prepareBlogArticle(contentHtml: string): { html: string; headings: BlogHeading[] } {
  const headings: BlogHeading[] = [];
  const used = new Set<string>(["top", "article-related-title", "article-toc-mobile"]);
  const headingPattern = /<h([23])\b((?:"[^"]*"|'[^']*'|[^'">])*)>([\s\S]*?)<\/h\1\s*>/gi;
  const idPattern = /\bid\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i;
  const html = (contentHtml || "").replace(headingPattern, (match, level: string, attributes: string, inner: string) => {
    const text = headingText(inner);
    if (!text) return match;
    const existing = attributes.match(idPattern);
    const originalId = existing?.[1] ?? existing?.[2] ?? existing?.[3];
    const base = originalId || headingId(text);
    let id = base;
    let suffix = 2;
    while (used.has(id)) id = `${base}-${suffix++}`;
    used.add(id);
    headings.push({ id, text, level: Number(level) as 2 | 3 });
    if (originalId === id) return match;
    return match.replace(/^<h[23]\b(?:"[^"]*"|'[^']*'|[^'">])*>/i, (opening) => {
      const replacement = `id="${escapeHeadingId(id)}"`;
      if (originalId) return opening.replace(idPattern, replacement);
      return opening.replace(/>$/, ` ${replacement}>`);
    });
  }).replace(/<table\b((?:"[^"]*"|'[^']*'|[^'">])*)>[\s\S]*?<\/table\s*>/gi, (table) => (
    `<div data-blog-table role="region" aria-label="Scrollable table" tabindex="0"><span data-blog-table-hint>Swipe to see the full table →</span>${table}</div>`
  ));
  return { html, headings };
}

export function relatedBlogPosts<T extends BlogSummary & Pick<BlogPostDoc, "id" | "slug" | "published">>(
  posts: T[], current: Pick<BlogPostDoc, "id" | "slug" | "title" | "tags">, limit = 3,
): T[] {
  const candidates = posts.filter((post) => post.slug && post.slug !== current.slug && post.id !== current.id && post.published !== false);
  const category = blogCategory(current);
  return [
    ...candidates.filter((post) => blogCategory(post) === category),
    ...candidates.filter((post) => blogCategory(post) !== category),
  ].slice(0, Math.max(0, limit));
}
