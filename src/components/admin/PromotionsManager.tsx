"use client";

import Link from "next/link";
import { useMemo, useState, type ChangeEvent } from "react";
import {
  AdminStat,
  AdminStatGrid,
} from "@/components/admin/AdminToolbar";
import { useForm, useWatch } from "react-hook-form";
import { CatalogDialog } from "./CatalogDialog";
import { FieldError, FieldLabel } from "@/components/FormPrimitives";
import { useStore } from "@/context/StoreContext";
import {
  removePromotion,
  savePromotion,
  uploadMediaFile,
} from "@/lib/store-service";
import type { PromotionDoc } from "@/types/store";

interface PromotionFormValues {
  eyebrow: string;
  title: string;
  ctaLabel: string;
  ctaHref: string;
  endsAtLocal: string;
  sortOrder: string;
  isActive: boolean;
  showOnHome: boolean;
  imageUrl: string;
  discountCode: string;
  isNewsletterWelcome: boolean;
}

function toDatetimeLocalValue(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function defaultEndsAtLocal(): string {
  return toDatetimeLocalValue(new Date(Date.now() + 7 * 864e5).toISOString());
}

const EMPTY_PROMO: PromotionFormValues = {
  eyebrow: "LIMITED TIME",
  title: "Season sale\nup to 40% off",
  ctaLabel: "Shop the sale",
  ctaHref: "/shop",
  endsAtLocal: defaultEndsAtLocal(),
  sortOrder: "0",
  isActive: true,
  showOnHome: true,
  imageUrl: "",
  discountCode: "",
  isNewsletterWelcome: false,
};

function formFromPromotion(p: PromotionDoc): PromotionFormValues {
  return {
    eyebrow: p.eyebrow,
    title: p.title,
    ctaLabel: p.ctaLabel,
    ctaHref: p.ctaHref,
    endsAtLocal: toDatetimeLocalValue(p.endsAt),
    sortOrder: String(p.sortOrder),
    isActive: p.isActive,
    showOnHome: p.showOnHome,
    imageUrl: p.imageUrl ?? "",
    discountCode: p.discountCode ?? "",
    isNewsletterWelcome: p.isNewsletterWelcome,
  };
}

export function PromotionsManager({
  promotions,
  onRefresh,
}: {
  promotions: PromotionDoc[];
  onRefresh: () => Promise<void>;
}) {
  const { showToast } = useStore();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [uploadingImage, setUploadingImage] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PromotionFormValues>({
    defaultValues: EMPTY_PROMO,
  });

  const imageUrl = useWatch({ control, name: "imageUrl" });

  function resetEditor(values = EMPTY_PROMO) {
    reset({
      ...values,
      endsAtLocal: values.endsAtLocal || defaultEndsAtLocal(),
    });
  }

  const onSubmit = async (values: PromotionFormValues) => {
    if (uploadingImage) return;
    const ends = new Date(values.endsAtLocal);
    if (Number.isNaN(ends.getTime())) {
      showToast("Enter a valid end date and time.");
      return;
    }
    try {
      await savePromotion(
        {
          eyebrow: values.eyebrow,
          title: values.title,
          ctaLabel: values.ctaLabel,
          ctaHref: values.ctaHref,
          endsAt: ends.toISOString(),
          sortOrder: Number(values.sortOrder) || 0,
          isActive: values.isActive,
          showOnHome: values.showOnHome,
          imageUrl: values.imageUrl.trim() || undefined,
          discountCode: values.discountCode.trim() || undefined,
          isNewsletterWelcome: values.isNewsletterWelcome,
        },
        editingId
      );
      await onRefresh();
      showToast(editingId ? "Promotion updated ✓" : "Promotion created ✓");
      setEditorOpen(false);
      setEditingId(undefined);
      resetEditor();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not save promotion."
      );
    }
  };

  const now = Date.now();

  const stats = useMemo(() => {
    const ts = Date.now();
    let onHome = 0;
    let welcome = 0;
    for (const p of promotions) {
      if (p.isNewsletterWelcome) welcome++;
      if (p.isActive && p.showOnHome && new Date(p.endsAt).getTime() > ts) {
        onHome++;
      }
    }
    return { total: promotions.length, onHome, welcome };
  }, [promotions]);

  return (
    <div className="adm-mail-manager">
      <AdminStatGrid label="Promotion summary">
        <AdminStat title="On home carousel" value={stats.onHome} />
        <AdminStat title="Newsletter welcome" value={stats.welcome} />
        <AdminStat title="All campaigns" value={stats.total} />
      </AdminStatGrid>
      <div className="adm-catalog-list">
      <div className="adm-catalog-toolbar">
        <div>
          <h2>Home promotions</h2>
          <p className="mut">
            Sale carousel on{" "}
            <Link href="/" style={{ fontWeight: 700 }}>
              /
            </Link>{" "}
            and discount codes for newsletter signups.
          </p>
        </div>
        <button
          type="button"
          className="btn"
          style={{ border: 0 }}
          onClick={() => {
            setEditingId(undefined);
            resetEditor({ ...EMPTY_PROMO, endsAtLocal: defaultEndsAtLocal() });
            setEditorOpen(true);
          }}
        >
          Add promotion
        </button>
      </div>

      {promotions.length === 0 ? (
        <div className="box" style={{ marginTop: 16 }}>
          <p className="mut" style={{ margin: 0 }}>
            No promotions yet. Add one to show the sale block on the home page,
            or run <b>Seed starter catalog</b> from the admin header.
          </p>
        </div>
      ) : (
        <div className="adm-catalog-rows" style={{ marginTop: 16 }}>
          {promotions.map((p) => {
            const ended = new Date(p.endsAt).getTime() <= now;
            const onHome =
              p.isActive && p.showOnHome && !ended;
            const titlePreview = p.title.split("\n")[0] || p.title;
            return (
              <div key={p.id} className="adm-catalog-row">
                <div>
                  <b>{titlePreview}</b>
                  <div className="mut" style={{ fontSize: 13 }}>
                    {p.eyebrow} · ends{" "}
                    {new Date(p.endsAt).toLocaleString()} · order {p.sortOrder}
                    {onHome ? (
                      <span className="pill-badge" style={{ marginLeft: 8 }}>
                        On home
                      </span>
                    ) : ended ? (
                      <span className="pill-badge" style={{ marginLeft: 8 }}>
                        Ended
                      </span>
                    ) : !p.isActive ? (
                      <span className="pill-badge" style={{ marginLeft: 8 }}>
                        Inactive
                      </span>
                    ) : null}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    type="button"
                    className="ch"
                    onClick={() => {
                      setEditingId(p.id);
                      resetEditor(formFromPromotion(p));
                      setEditorOpen(true);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="ch"
                    onClick={async () => {
                      const label = p.title.split("\n")[0] || "this promotion";
                      if (!window.confirm(`Delete "${label}"?`)) return;
                      try {
                        await removePromotion(p.id);
                        await onRefresh();
                        showToast("Promotion deleted");
                        if (editingId === p.id) {
                          setEditingId(undefined);
                          setEditorOpen(false);
                          resetEditor();
                        }
                      } catch (err) {
                        showToast(
                          err instanceof Error ? err.message : "Could not delete."
                        );
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editorOpen && (
        <CatalogDialog
          title={editingId ? "Edit promotion" : "Add promotion"}
          busy={isSubmitting || uploadingImage}
          onDismiss={() => setEditorOpen(false)}
        >
          <form
            className="adm-editor adm-dialog-form"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            <FieldLabel htmlFor="p-eyebrow" label="Eyebrow" required />
            <input
              className="fi"
              id="p-eyebrow"
              type="text"
              {...register("eyebrow", { required: "Eyebrow is required." })}
            />
            <FieldError message={errors.eyebrow?.message} />

            <FieldLabel htmlFor="p-title" label="Headline (use Enter for line break)" required />
            <textarea
              className={`fi ${errors.title ? "fi-err" : ""}`}
              id="p-title"
              style={{ minHeight: 88 }}
              {...register("title", {
                required: "Headline is required.",
                validate: (v) => Boolean(v.trim()) || "Headline is required.",
              })}
            />
            <FieldError message={errors.title?.message} />

            <div className="two-fields">
              <div>
                <FieldLabel htmlFor="p-cta-label" label="Button label" required />
                <input
                  className="fi"
                  id="p-cta-label"
                  type="text"
                  {...register("ctaLabel", { required: true })}
                />
              </div>
              <div>
                <FieldLabel htmlFor="p-cta-href" label="Button link" required />
                <input
                  className="fi"
                  id="p-cta-href"
                  type="text"
                  placeholder="/shop"
                  {...register("ctaHref", {
                    required: "Link is required.",
                    validate: (v) =>
                      v.trim().startsWith("/") || "Use a path starting with /",
                  })}
                />
                <FieldError message={errors.ctaHref?.message} />
              </div>
            </div>

            <div className="two-fields">
              <div>
                <FieldLabel htmlFor="p-ends" label="Sale ends at" required />
                <input
                  className={`fi ${errors.endsAtLocal ? "fi-err" : ""}`}
                  id="p-ends"
                  type="datetime-local"
                  {...register("endsAtLocal", {
                    required: "End date is required.",
                  })}
                />
                <FieldError message={errors.endsAtLocal?.message} />
              </div>
              <div>
                <FieldLabel htmlFor="p-order" label="Carousel order" required />
                <input
                  className="fi"
                  id="p-order"
                  type="number"
                  min="0"
                  {...register("sortOrder", { required: true })}
                />
              </div>
            </div>

            <div className="two-fields">
              <label className="l" style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <input type="checkbox" {...register("isActive")} />
                Active
              </label>
              <label className="l" style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <input type="checkbox" {...register("showOnHome")} />
                Show on home carousel
              </label>
            </div>

            <FieldLabel
              htmlFor="p-discount"
              label="Discount code (footer welcome email)"
            />
            <input
              className="fi"
              id="p-discount"
              type="text"
              placeholder="SQUAD10"
              {...register("discountCode")}
            />
            <label className="l" style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <input type="checkbox" {...register("isNewsletterWelcome")} />
              Use this promotion for new newsletter subscribers
            </label>

            <FieldLabel htmlFor="p-bg" label="Optional background image" />
            <input type="hidden" {...register("imageUrl")} />
            {imageUrl ? (
              <p className="mut" style={{ fontSize: 13, margin: "0 0 8px" }}>
                Current:{" "}
                <a href={imageUrl} target="_blank" rel="noreferrer">
                  {imageUrl.split("/").pop()}
                </a>{" "}
                <button
                  type="button"
                  onClick={() =>
                    setValue("imageUrl", "", { shouldDirty: true })
                  }
                  style={{
                    background: "none",
                    border: 0,
                    padding: 0,
                    fontWeight: 700,
                    textDecoration: "underline",
                    cursor: "pointer",
                  }}
                >
                  Remove
                </button>
              </p>
            ) : null}
            <input
              className="fi"
              id="p-bg"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploadingImage}
              onChange={async (e: ChangeEvent<HTMLInputElement>) => {
                const file = e.target.files?.[0];
                e.currentTarget.value = "";
                if (!file) return;
                setUploadingImage(true);
                try {
                  const url = await uploadMediaFile(file, "promotions");
                  setValue("imageUrl", url, { shouldDirty: true });
                  showToast("Background uploaded ✓");
                } catch (err) {
                  showToast(
                    err instanceof Error ? err.message : "Upload failed."
                  );
                } finally {
                  setUploadingImage(false);
                }
              }}
            />

            <button
              type="submit"
              className="btn"
              disabled={isSubmitting || uploadingImage}
              style={{ marginTop: 12, border: 0 }}
            >
              {isSubmitting ? "Saving…" : editingId ? "Update promotion" : "Create promotion"}
            </button>
          </form>
        </CatalogDialog>
      )}
      </div>
    </div>
  );
}