"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { FieldError, FieldLabel } from "@/components/FormPrimitives";
import { MagneticButton, Reveal, SmartImage } from "@/components/MotionPrimitives";
import { ProductCard } from "@/components/ProductCard";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import {
  getValidProductColors,
  getValidProductSizes,
} from "@/lib/product-options";
import { REVIEW_COMMENT_MAX_LENGTH } from "@/lib/review-utils";
import {
  fetchProductById,
  fetchProductReviews,
  fetchUserProductReview,
  removeReview,
  submitSingleProductReview,
} from "@/lib/store-service";
import type { ReviewDoc, StoreProduct } from "@/types/store";

interface ReviewFormValues {
  rating: number;
  comment: string;
}

export function ProductDetailClient({
  productId,
  initialProduct,
}: {
  productId: string;
  initialProduct?: StoreProduct;
}) {
  const { products, addItem, showToast } = useStore();
  const { user, profile, isAdmin } = useAuth();

  const [fetchedProduct, setFetchedProduct] = useState<StoreProduct | null>(
    initialProduct ?? null
  );
  const [fetchDoneFor, setFetchDoneFor] = useState<string | null>(
    initialProduct ? productId : null
  );

  const product = useMemo(
    () =>
      products.find((item) => item.id === productId) ??
      fetchedProduct ??
      null,
    [products, productId, fetchedProduct]
  );
  const loadingProduct = !product && fetchDoneFor !== productId;

  useEffect(() => {
    let active = true;
    fetchProductById(productId)
      .then((fetched) => {
        if (active && fetched) setFetchedProduct(fetched);
      })
      .finally(() => {
        if (active) setFetchDoneFor(productId);
      });
    return () => {
      active = false;
    };
  }, [productId]);

  const [reviews, setReviews] = useState<ReviewDoc[]>([]);
  const [myReviewDoc, setMyReviewDoc] = useState<ReviewDoc | null>(null);
  const [myReviewLoadedFor, setMyReviewLoadedFor] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState("");

  const reviewForm = useForm<ReviewFormValues>({
    defaultValues: { rating: 0, comment: "" },
  });
  const ratingInput =
    useWatch({ control: reviewForm.control, name: "rating" }) ?? 0;

  const reviewOwnerKey = user ? `${productId}:${user.uid}` : null;
  const myReview =
    user && myReviewLoadedFor === reviewOwnerKey ? myReviewDoc : null;
  const myReviewLoading = Boolean(
    user && myReviewLoadedFor !== reviewOwnerKey
  );

  useEffect(() => {
    let active = true;
    fetchProductReviews(productId).then((list) => {
      if (active) setReviews(list);
    });
    if (user) {
      fetchUserProductReview(productId, user.uid).then((mine) => {
        if (!active) return;
        setMyReviewDoc(mine);
        setMyReviewLoadedFor(`${productId}:${user.uid}`);
      });
    }
    return () => {
      active = false;
    };
  }, [productId, user]);

  const thumbnails = useMemo(() => {
    if (!product) return [];
    const urls = [...new Set([product.imageUrl, ...(product.galleryUrls ?? []), product.hoverImageUrl].filter((url): url is string => Boolean(url?.trim())))];
    return urls.length ? urls.map((url) => ({ url, imageIndex: product.imageIndex })) : [{ url: undefined, imageIndex: product.imageIndex }];
  }, [product]);

  const [activeThumbIdx, setActiveThumbIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState(0);
  const [selectedSize, setSelectedSize] = useState("M");
  const [qty, setQty] = useState(1);

  const related = useMemo(
    () => products.filter((item) => item.id !== productId).slice(0, 4),
    [products, productId]
  );

  const colorOptions = useMemo(
    () => getValidProductColors(product?.colors),
    [product]
  );
  const sizeOptions = useMemo(
    () => getValidProductSizes(product?.sizes),
    [product]
  );

  const displayRating = useMemo(() => {
    if (reviews.length > 0) {
      const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
      return { avg: avg.toFixed(1), count: reviews.length };
    }
    return {
      avg: product ? product.rating.toFixed(1) : "4.9",
      count: product?.reviewCount ?? 0,
    };
  }, [reviews, product]);

  const handleAdd = () => {
    if (!product) return;
    addItem(product.id, qty);
    showToast("Added to cart ✓");
  };

  const onSubmitReview = async (values: ReviewFormValues) => {
    if (!user || !profile || !product || myReviewLoading) return;
    setReviewError("");
    if (myReview) {
      setReviewError("You can only submit one review per product.");
      return;
    }
    try {
      const created = await submitSingleProductReview({
        productId: product.id,
        uid: user.uid,
        userEmail: profile.email,
        userName: profile.displayName,
        rating: values.rating,
        comment: values.comment.trim(),
      });
      setMyReviewDoc(created);
      setMyReviewLoadedFor(`${product.id}:${user.uid}`);
      setReviews((prev) => [
        created,
        ...prev.filter((review) => review.id !== created.id),
      ]);
      reviewForm.reset();
      showToast("Review published ✓");
    } catch (err) {
      setReviewError(
        err instanceof Error ? err.message : "Could not submit review."
      );
    }
  };

  const handleAdminDeleteReview = async (rev: ReviewDoc) => {
    if (!isAdmin || !window.confirm(`Delete review by ${rev.userName}?`)) return;
    try {
      await removeReview(rev.id);
      setReviews((prev) => prev.filter((r) => r.id !== rev.id));
      if (myReviewDoc?.id === rev.id) setMyReviewDoc(null);
      showToast("Review removed");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not remove review.");
    }
  };

  if (loadingProduct && !product) {
    return (
      <main>
        <div className="ph">Loading product...</div>
      </main>
    );
  }

  if (!product) {
    return (
      <main>
        <div className="store-status">
          <h1 className="store-page-title">
            Product not found
          </h1>
          <Link href="/shop" className="btn">
            Back to shop
          </Link>
        </div>
      </main>
    );
  }

  const activeThumb = thumbnails[activeThumbIdx] ?? {
    url: product.imageUrl,
    imageIndex: product.imageIndex,
  };

  return (
    <main>
      <div id="pd" className="pdp-shell">
        <div className="sp" style={{ padding: 0, alignItems: "start" }}>
          <div>
            <div className="bi bi-tall" id="mi">
              <SmartImage
                key={`${activeThumb.url}-${activeThumb.imageIndex}`}
                src={activeThumb.url}
                imageIndexOrId={activeThumb.imageIndex}
                alt={product.name}
                width={1000}
                priority
              />
            </div>
            {thumbnails.length > 1 && <div className="product-photo-thumbs">
              {thumbnails.map((thumb, idx) => (
                <button
                  key={`${thumb.imageIndex}-${idx}`}
                  type="button"
                  aria-label={`View image ${idx + 1}`}
                  aria-pressed={activeThumbIdx === idx}
                  onClick={() => setActiveThumbIdx(idx)}
                >
                  <SmartImage
                    src={thumb.url}
                    imageIndexOrId={thumb.imageIndex}
                    alt=""
                    width={300}
                  />
                </button>
              ))}
            </div>}
          </div>

          <Reveal>
          <div>
            <p className="mut" style={{ margin: 0 }}>
              {product.category}
            </p>
            <h1 className="store-page-title">
              {product.name}
            </h1>
            <p className="type-price">
              ${product.price}{" "}
              {product.oldPrice ? (
                <s className="mut" style={{ fontSize: "0.72em" }}>
                  ${product.oldPrice}
                </s>
              ) : null}
            </p>
            <p className="mut">
              ★★★★★ {displayRating.avg} ({displayRating.count} reviews)
            </p>
            <p style={{ lineHeight: 1.7, maxWidth: 520 }}>{product.description}</p>

            {colorOptions.length > 0 ? (
              <>
                <p style={{ fontWeight: 600, marginBottom: 8 }}>Colour</p>
                <div>
                  {colorOptions.map((color, idx) => (
                    <button
                      key={`${color.name}-${color.hex}`}
                      type="button"
                      aria-label={color.name}
                      className={`sw ${selectedColor === idx ? "on" : ""}`}
                      style={{ background: color.hex }}
                      onClick={() => setSelectedColor(idx)}
                    />
                  ))}
                </div>
              </>
            ) : null}

            {sizeOptions.length > 0 ? (
              <>
                <p style={{ fontWeight: 600, margin: "20px 0 8px" }}>Size</p>
                <div id="sz">
                  {sizeOptions.map((size) => (
                    <button
                      key={size}
                      type="button"
                      className={`ch ${(sizeOptions.includes(selectedSize) ? selectedSize : sizeOptions[0]) === size ? "on" : ""}`}
                      style={{
                        margin: "0 8px 8px 0",
                        minWidth: 56,
                        justifyContent: "center",
                      }}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </>
            ) : null}

            <div
              style={{
                display: "flex",
                gap: 14,
                alignItems: "center",
                flexWrap: "wrap",
                margin: "24px 0",
              }}
            >
              <div className="qt">
                <button
                  type="button"
                  aria-label="Less"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  −
                </button>
                <b style={{ minWidth: 28, textAlign: "center" }}>{qty}</b>
                <button
                  type="button"
                  aria-label="More"
                  onClick={() => setQty((q) => q + 1)}
                >
                  +
                </button>
              </div>
              <MagneticButton
                type="button"
                className="btn"
                id="ad"
                style={{ border: 0, flex: 1, justifyContent: "center", minWidth: 200 }}
                onClick={handleAdd}
              >
                Add to cart
              </MagneticButton>
            </div>

            <details className="acc" open>
              <summary>Details</summary>
              <p>
                Moisture-wicking, four-way stretch, anti-odour finish. Machine
                washable at 30°.
              </p>
            </details>
            <details className="acc">
              <summary>Shipping &amp; returns</summary>
              <p>
                Free delivery over $75. Easy 30-day returns. See our{" "}
                <Link
                  href="/shipping-returns"
                  style={{ textDecoration: "underline" }}
                >
                  policy
                </Link>
                .
              </p>
            </details>
          </div>
          </Reveal>
        </div>
      </div>

      {/* Customer Reviews (one per signed-in user per product) */}
      <section className="sec">
        <div className="sh">
          <h2 className="type-section-title">Player reviews</h2>
          <span className="mut">
            {reviews.length} customer review{reviews.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="wrap two">
          <div className="box">
            <h3 className="type-card-title">Write a review</h3>
            {!user || !profile ? (
              <div>
                <p className="mut">
                  Sign in with your email address or Google to leave a review.
                  Each player can submit one review per product.
                </p>
                <Link href="/login" className="btn">
                  Sign in to review
                </Link>
              </div>
            ) : myReviewLoading ? (
              <div className="note" role="status">
                Checking your previous review for this product...
              </div>
            ) : myReview ? (
              <div>
                <div className="note" style={{ marginBottom: 14 }}>
                  ✓ You already reviewed this product (1 review per customer).
                </div>
                <p style={{ margin: "0 0 6px" }}>
                  <b>{"★".repeat(myReview.rating)}</b>{" "}
                  <span className="mut">
                    · {new Date(myReview.createdAt).toLocaleDateString()}
                  </span>
                </p>
                <p style={{ margin: 0 }}>{myReview.comment}</p>
              </div>
            ) : (
              <form
                onSubmit={reviewForm.handleSubmit(onSubmitReview)}
                noValidate
              >
                {reviewError ? (
                  <div className="err-banner" role="alert">
                    {reviewError}
                  </div>
                ) : null}
                <p className="mut" style={{ fontSize: 13 }}>
                  Reviewing as <b>{profile.displayName}</b> ({profile.email})
                </p>
                <input
                  type="hidden"
                  {...reviewForm.register("rating", {
                    valueAsNumber: true,
                    required: "Please select a rating from 1 to 5 stars.",
                    validate: (value) =>
                      (Number.isInteger(value) && value >= 1 && value <= 5) ||
                      "Please select a rating from 1 to 5 stars.",
                  })}
                />
                <FieldLabel label="Rating" required />
                <div
                  role="group"
                  aria-label="Star rating"
                  style={{ display: "flex", gap: 8, marginBottom: 8, flexWrap: "wrap" }}
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={`ch ${ratingInput >= star ? "on" : ""}`}
                      style={{ minWidth: 44, padding: "0 12px" }}
                      aria-label={`${star} star${star === 1 ? "" : "s"}`}
                      aria-pressed={ratingInput === star}
                      onClick={() =>
                        reviewForm.setValue("rating", star, {
                          shouldValidate: true,
                          shouldDirty: true,
                        })
                      }
                    >
                      {star} ★
                    </button>
                  ))}
                </div>
                <p className="mut" style={{ fontSize: 12, margin: "0 0 8px" }}>
                  {ratingInput
                    ? `${ratingInput} of 5 stars selected`
                    : "Select a rating from 1 to 5 stars."}
                </p>
                <FieldError message={reviewForm.formState.errors.rating?.message} />

                <FieldLabel htmlFor="rv-comment" label="Your review" required />
                <textarea
                  className={`fi ${reviewForm.formState.errors.comment ? "fi-err" : ""}`}
                  id="rv-comment"
                  placeholder="How does it fit and perform?"
                  required
                  maxLength={REVIEW_COMMENT_MAX_LENGTH}
                  {...reviewForm.register("comment", {
                    required: "Please write your review comment.",
                    validate: (value) =>
                      value.trim().length > 0 ||
                      "Please write your review comment.",
                    maxLength: {
                      value: REVIEW_COMMENT_MAX_LENGTH,
                      message: `Review must be ${REVIEW_COMMENT_MAX_LENGTH} characters or fewer.`,
                    },
                  })}
                />
                <FieldError
                  message={reviewForm.formState.errors.comment?.message}
                />

                <MagneticButton
                  type="submit"
                  className="btn"
                  disabled={reviewForm.formState.isSubmitting}
                  style={{ border: 0, marginTop: 18 }}
                >
                  {reviewForm.formState.isSubmitting
                    ? "Publishing..."
                    : "Submit review"}
                </MagneticButton>
              </form>
            )}
          </div>

          <div style={{ display: "grid", gap: 16 }}>
            {reviews.length > 0 ? (
              reviews.map((rev) => (
                <div key={rev.id} className="box">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 12,
                      flexWrap: "wrap",
                    }}
                  >
                    <b>{rev.userName}</b>
                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                      <span style={{ color: "var(--heat)", fontWeight: 700 }}>
                        {"★".repeat(rev.rating)}
                        {"☆".repeat(5 - rev.rating)}
                      </span>
                      {isAdmin ? (
                        <button
                          type="button"
                          onClick={() => handleAdminDeleteReview(rev)}
                          style={{
                            background: "none",
                            border: 0,
                            color: "#991B1B",
                            cursor: "pointer",
                            fontSize: 12,
                            textDecoration: "underline",
                          }}
                        >
                          Delete
                        </button>
                      ) : null}
                    </div>
                  </div>
                  <p className="mut" style={{ fontSize: 12, margin: "4px 0 10px" }}>
                    {new Date(rev.createdAt).toLocaleDateString()}
                  </p>
                  <p style={{ margin: 0, lineHeight: 1.6 }}>{rev.comment}</p>
                </div>
              ))
            ) : (
              <div className="box">
                <p className="mut" style={{ margin: 0 }}>
                  No reviews yet. Be the first player to review {product.name}.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="sh">
          <h2 className="type-section-title">You may also like</h2>
        </div>
        <div className="pgrid">
          {related.map((item, idx) => (
            <Reveal key={item.id} delay={Math.min(idx * 0.05, 0.35)}>
              <ProductCard product={item} />
            </Reveal>
          ))}
        </div>
      </section>
    </main>
  );
}
