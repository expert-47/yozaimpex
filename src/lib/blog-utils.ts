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
