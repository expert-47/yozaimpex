import type { ReviewDoc } from "@/types/store";

export const REVIEW_COMMENT_MAX_LENGTH = 2000;

export interface ReviewInput {
  rating: number;
  comment: string;
}

export interface ReviewValidationErrors {
  rating?: string;
  comment?: string;
}

/** Validate review fields in one place for both the form and data service. */
export function validateReviewInput(input: ReviewInput): ReviewValidationErrors {
  const errors: ReviewValidationErrors = {};
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    errors.rating = "Please select a rating from 1 to 5 stars.";
  }
  if (typeof input.comment !== "string" || !input.comment.trim()) {
    errors.comment = "Please write your review comment.";
  } else if (input.comment.trim().length > REVIEW_COMMENT_MAX_LENGTH) {
    errors.comment = `Review must be ${REVIEW_COMMENT_MAX_LENGTH} characters or fewer.`;
  }
  return errors;
}

export function hasReviewValidationErrors(
  errors: ReviewValidationErrors
): boolean {
  return Boolean(errors.rating || errors.comment);
}

export type ReviewSort =
  | "newest"
  | "oldest"
  | "user-asc"
  | "user-desc"
  | "rating-desc"
  | "rating-asc";

const reviewCollator = new Intl.Collator(undefined, {
  sensitivity: "base",
  numeric: true,
});

function userSortValue(review: ReviewDoc): string {
  return `${review.userName}\n${review.userEmail}`;
}

/** Pure filtering/sorting kept separate so admin behavior is easy to test. */
export function filterAndSortReviews(
  reviews: ReviewDoc[],
  search: string,
  sort: ReviewSort,
  productNames: Record<string, string> = {}
): ReviewDoc[] {
  const query = search.trim().toLocaleLowerCase();
  const filtered = query
    ? reviews.filter((review) =>
        [
          review.userName,
          review.userEmail,
          productNames[review.productId] ?? "",
          review.productId,
          review.comment,
        ].some((value) => value.toLocaleLowerCase().includes(query))
      )
    : [...reviews];

  return filtered.sort((a, b) => {
    switch (sort) {
      case "oldest":
        return a.createdAt.localeCompare(b.createdAt);
      case "user-asc":
        return reviewCollator.compare(userSortValue(a), userSortValue(b));
      case "user-desc":
        return reviewCollator.compare(userSortValue(b), userSortValue(a));
      case "rating-desc":
        return b.rating - a.rating || b.createdAt.localeCompare(a.createdAt);
      case "rating-asc":
        return a.rating - b.rating || b.createdAt.localeCompare(a.createdAt);
      case "newest":
      default:
        return b.createdAt.localeCompare(a.createdAt);
    }
  });
}
