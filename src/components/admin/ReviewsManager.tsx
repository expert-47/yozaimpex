"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  AdminSearchField,
  AdminStat,
  AdminStatGrid,
  AdminToolbar,
} from "@/components/admin/AdminToolbar";
import { useStore } from "@/context/StoreContext";
import {
  filterAndSortReviews,
  type ReviewSort,
} from "@/lib/review-utils";
import { productPath } from "@/lib/site-config";
import type { ReviewDoc } from "@/types/store";

const SORT_OPTIONS: { value: ReviewSort; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "user-asc", label: "User A–Z" },
  { value: "user-desc", label: "User Z–A" },
  { value: "rating-desc", label: "Highest rated" },
  { value: "rating-asc", label: "Lowest rated" },
];

export function ReviewsManager({
  reviews,
  error,
  onDelete,
}: {
  reviews: ReviewDoc[];
  error?: string;
  onDelete: (reviewId: string) => Promise<void>;
}) {
  const { products, showToast } = useStore();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<ReviewSort>("newest");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState("");

  const productNames = useMemo(
    () =>
      Object.fromEntries(products.map((product) => [product.id, product.name])),
    [products]
  );

  const visibleReviews = useMemo(
    () => filterAndSortReviews(reviews, search, sort, productNames),
    [reviews, search, sort, productNames]
  );

  const averageRating = useMemo(() => {
    if (!reviews.length) return "—";
    return (
      reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    ).toFixed(1);
  }, [reviews]);

  const reviewerCount = useMemo(
    () => new Set(reviews.map((review) => review.uid)).size,
    [reviews]
  );

  const handleDelete = async (review: ReviewDoc) => {
    const productName = productNames[review.productId] || review.productId;
    if (
      !window.confirm(
        `Delete ${review.userName}'s review for ${productName}? This cannot be undone.`
      )
    ) {
      return;
    }

    setDeletingId(review.id);
    setDeleteError("");
    try {
      await onDelete(review.id);
      showToast("Review deleted ✓");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not delete review.";
      setDeleteError(message);
      showToast(message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="adm-reviews-manager">
      <AdminStatGrid label="Review summary">
        <AdminStat title="Total reviews" value={reviews.length} />
        <AdminStat title="Customers reviewed" value={reviewerCount} />
        <AdminStat title="Average rating" value={averageRating} />
      </AdminStatGrid>

      {error ? (
        <div className="err-banner" role="alert">
          <b>Could not load reviews.</b> {error}
          <span>
            {" "}Check that the reviews table and policies in{" "}
            <code>supabase/schema.sql</code> have been applied.
          </span>
        </div>
      ) : null}
      {deleteError ? (
        <div className="err-banner" role="alert">
          {deleteError}
        </div>
      ) : null}

      <AdminToolbar>
        <AdminSearchField
          id="review-search"
          placeholder="User, email, product or comment…"
          value={search}
          onChange={setSearch}
        />
        <div className="adm-review-sort" style={{ minWidth: 200 }}>
          <label htmlFor="review-sort">Sort by</label>
          <select
            id="review-sort"
            className="fi"
            value={sort}
            onChange={(event) => setSort(event.target.value as ReviewSort)}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </AdminToolbar>

      <p className="adm-mail-hint" aria-live="polite">
        Showing {visibleReviews.length} of {reviews.length} review
        {reviews.length === 1 ? "" : "s"}
      </p>

      {visibleReviews.length === 0 ? (
        <p className="adm-review-empty mut" style={{ margin: 0 }}>
          {reviews.length
            ? "No reviews match your search."
            : "No customer reviews have been submitted yet."}
        </p>
      ) : (
        <div className="adm-entity-list">
          {visibleReviews.map((review) => {
            const productName =
              productNames[review.productId] || `Product ${review.productId}`;
            return (
              <article className="adm-entity-card adm-review-card" key={review.id}>
                <div className="adm-review-card-head">
                  <div className="adm-review-customer">
                    <b>{review.userName}</b>
                    <a href={`mailto:${review.userEmail}`}>
                      {review.userEmail}
                    </a>
                    <span className="mut">
                      {new Date(review.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div
                    className="adm-review-stars"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    <span aria-hidden="true">
                      {"★".repeat(review.rating)}
                      {"☆".repeat(Math.max(0, 5 - review.rating))}
                    </span>
                    <b>{review.rating}/5</b>
                  </div>
                </div>

                <div className="adm-review-product">
                  <span className="mut">Product</span>
                  <Link
                    href={(() => {
                      const product = products.find(
                        (item) => String(item.id) === String(review.productId),
                      );
                      return product ? productPath(product) : "/shop";
                    })()}
                  >
                    {productName}
                  </Link>
                </div>
                <p className="adm-review-comment">{review.comment}</p>
                <div className="adm-review-card-foot">
                  <span className="mut">Product ID: {review.productId}</span>
                  <button
                    type="button"
                    className="ch adm-delete-confirm"
                    disabled={deletingId === review.id}
                    onClick={() => void handleDelete(review)}
                  >
                    {deletingId === review.id ? "Deleting..." : "Delete review"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
