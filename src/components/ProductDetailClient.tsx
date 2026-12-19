"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { FieldError, FieldLabel } from "@/components/FormPrimitives";
import { MagneticButton, SmartImage } from "@/components/MotionPrimitives";
import { ProductCard } from "@/components/ProductCard";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import {
  fetchProductById,
  fetchProductReviews,
  fetchUserProductReview,
  removeReview,
  submitSingleProductReview,
} from "@/lib/store-service";
import type { ReviewDoc, StoreProduct } from "@/types/store";

interface ReviewFormValues {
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
  const [ratingInput, setRatingInput] = useState(5);
  const [reviewError, setReviewError] = useState("");

  const reviewForm = useForm<ReviewFormValues>({
    defaultValues: { comment: "" },
  });

  const myReview = user ? myReviewDoc : null;

  useEffect(() => {
    let active = true;
    fetchProductReviews(productId).then((list) => {
      if (active) setReviews(list);
    });
    if (user) {
      fetchUserProductReview(productId, user.uid).then((mine) => {
        if (active) setMyReviewDoc(mine);
      });
    }
    return () => {
      active = false;
    };
  }, [productId, user]);

  const thumbnails = useMemo(() => {
    if (!product) return [];
    if (product.galleryUrls && product.galleryUrls.length > 0) {
      return product.galleryUrls.map((url, idx) => ({
        url,
        imageIndex: product.imageIndex + idx,
      }));
    }
    if (product.imageUrl) {
      return [
        { url: product.imageUrl, imageIndex: product.imageIndex },
        {
          url: product.hoverImageUrl || product.imageUrl,
          imageIndex: product.imageIndex + 3,
        },
        { url: undefined, imageIndex: product.imageIndex + 5 },
      ];
    }
    return [
      { url: undefined, imageIndex: product.imageIndex },
      { url: undefined, imageIndex: product.imageIndex + 3 },
      { url: undefined, imageIndex: product.imageIndex + 5 },
    ];
  }, [product]);

  const [activeThumbIdx, setActiveThumbIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState(0);
  const [selectedSize, setSelectedSize] = useState("M");
  const [qty, setQty] = useState(1);

  const related = useMemo(
    () => products.filter((item) => item.id !== productId).slice(0, 4),
    [products, productId]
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
    if (!user || !profile || !product) return;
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
        rating: ratingInput,
        comment: values.comment.trim(),
      });
      setMyReviewDoc(created);
      setReviews((prev) => [created, ...prev]);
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
        <div style={{ textAlign: "center", padding: "180px 5vw 60px" }}>
          <h1 className="d" style={{ fontSize: 64 }}>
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
      <div id="pd" style={{ padding: "130px 5vw 0" }}>
        <div className="sp" style={{ padding: 0, alignItems: "start" }}>
          <div>
            <div className="bi bi-tall" id="mi">
              <SmartImage
                src={activeThumb.url}
                imageIndexOrId={activeThumb.imageIndex}
                alt={product.name}
                width={1000}
                priority
              />
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
              {thumbnails.map((thumb, idx) => (
                <button
                  key={`${thumb.imageIndex}-${idx}`}
                  type="button"
                  aria-label={`View image ${idx + 1}`}
                  onClick={() => setActiveThumbIdx(idx)}
                  style={{
                    width: 88,
                    height: 88,
                    borderRadius: 14,
                    border:
                      activeThumbIdx === idx
                        ? "2.5px solid var(--bone)"
                        : "2px solid #cfcabd",
                    padding: 0,
                    overflow: "hidden",
                    cursor: "pointer",
                    position: "relative",
                    background: "#2D4BFF",
                  }}
                >
                  <SmartImage
                    src={thumb.url}
                    imageIndexOrId={thumb.imageIndex}
                    alt=""
                    width={300}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mut" style={{ margin: 0 }}>
              {product.category}
            </p>
            <h1
              className="d"
              style={{
                fontSize: "clamp(48px,6vw,90px)",
                margin: "8px 0 16px",
              }}
            >
              {product.name}
            </h1>
            <p style={{ fontSize: 28, fontWeight: 700, margin: 0 }}>
              ${product.price}{" "}
              {product.oldPrice ? (
                <s className="mut" style={{ fontSize: 18 }}>
                  ${product.oldPrice}
                </s>
              ) : null}
            </p>
            <p className="mut">
              ★★★★★ {displayRating.avg} ({displayRating.count} reviews)
            </p>
            <p style={{ lineHeight: 1.7, maxWidth: 520 }}>{product.description}</p>

            <p style={{ fontWeight: 600, marginBottom: 8 }}>Colour</p>
            <div>
              {product.colors.map((color, idx) => (
                <button
                  key={color.name}
                  type="button"
                  aria-label={color.name}
                  className={`sw ${selectedColor === idx ? "on" : ""}`}
                  style={{ background: color.hex }}
                  onClick={() => setSelectedColor(idx)}
                />
              ))}
            </div>

            <p style={{ fontWeight: 600, margin: "20px 0 8px" }}>Size</p>
            <div id="sz">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  className={`ch ${selectedSize === size ? "on" : ""}`}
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
        </div>
      </div>

      {/* Customer Reviews (1 review per verified email user per product) */}
      <section className="sec">
        <div className="sh">
          <h2 className="d">Player reviews</h2>
          <span className="mut">
            {reviews.length} verified review{reviews.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="wrap two">
          <div className="box">
            <h3 className="d" style={{ fontSize: 32 }}>
              Write a review
            </h3>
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
                <FieldLabel label="Rating" required />
                <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={`ch ${ratingInput >= star ? "on" : ""}`}
                      style={{ minWidth: 44, padding: "0 12px" }}
                      onClick={() => setRatingInput(star)}
                    >
                      {star} ★
                    </button>
                  ))}
                </div>

                <FieldLabel htmlFor="rv-comment" label="Your review" required />
                <textarea
                  className={`fi ${reviewForm.formState.errors.comment ? "fi-err" : ""}`}
                  id="rv-comment"
                  placeholder="How does it fit and perform?"
                  {...reviewForm.register("comment", {
                    required: "Please write your review comment.",
                    minLength: {
                      value: 5,
                      message: "Review must be at least 5 characters.",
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
          <h2 className="d">You may also like</h2>
        </div>
        <div className="pgrid">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </main>
  );
}
