"use client";

import { useAdminData } from "@/components/admin/AdminShell";
import { ADMIN_SECTIONS } from "@/components/admin/nav";
import { ReviewsManager } from "@/components/admin/ReviewsManager";

export default function AdminReviewsPage() {
  const { reviews, reviewsError, deleteReview } = useAdminData();

  return (
    <>
      <p className="adm-page-lead">
        {ADMIN_SECTIONS.reviews.subtitle}
      </p>
      <section className="adm-stage">
        <ReviewsManager
          reviews={reviews}
          error={reviewsError}
          onDelete={deleteReview}
        />
      </section>
    </>
  );
}
