"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useStore } from "@/context/StoreContext";
import {
  DEFAULT_SITE_CONTENT,
  saveSiteContent,
} from "@/lib/store-service";
import type { SiteContentDoc } from "@/types/store";

const SEO_PAGES = [
  { key: "home", label: "Home (/)" },
  { key: "shop", label: "Shop (/shop)" },
  { key: "collections", label: "Collections (/collections)" },
  { key: "blog", label: "Blog (/blog)" },
  { key: "about", label: "About (/about)" },
  { key: "contact", label: "Contact (/contact)" },
] as const;

export function SiteContentManager({
  content,
  onRefresh,
}: {
  content: SiteContentDoc;
  onRefresh: () => Promise<void>;
}) {
  const { showToast } = useStore();
  const [draft, setDraft] = useState<SiteContentDoc>(content);
  const [seoKey, setSeoKey] = useState<string>("home");
  const [saving, setSaving] = useState(false);

  const currentSeo = draft.seo[seoKey] ??
    DEFAULT_SITE_CONTENT.seo[seoKey] ?? {
      title: "",
      description: "",
      keywords: "",
    };

  const updateSeoField = (
    field: "title" | "description" | "keywords" | "ogImage",
    value: string
  ) => {
    setDraft((prev) => ({
      ...prev,
      seo: {
        ...prev.seo,
        [seoKey]: {
          ...currentSeo,
          [field]: value,
        },
      },
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteContent(draft);
      await onRefresh();
      showToast("Site content & SEO updated ✓");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not save content.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="adm-settings-stack">
      <div className="adm-settings-card">
        <h2>SEO by page</h2>
        <p className="mut">
          Meta titles, descriptions, keywords, and Open Graph images for each
          public route.
        </p>

        <div
          className="adm-mail-segment"
          role="group"
          aria-label="SEO page"
          style={{ marginBottom: 18, flexWrap: "wrap" }}
        >
          {SEO_PAGES.map((p) => (
            <button
              key={p.key}
              type="button"
              aria-pressed={seoKey === p.key}
              onClick={() => setSeoKey(p.key)}
            >
              {p.label.replace(/\s*\([^)]*\)\s*/, "")}
            </button>
          ))}
        </div>

        <label className="l" htmlFor="seo-title">
          Meta Title ({seoKey})
        </label>
        <input
          className="fi"
          id="seo-title"
          type="text"
          value={currentSeo.title}
          onChange={(e) => updateSeoField("title", e.target.value)}
        />

        <label className="l" htmlFor="seo-desc">
          Meta Description ({seoKey})
        </label>
        <textarea
          className="fi"
          id="seo-desc"
          style={{ minHeight: 90 }}
          value={currentSeo.description}
          onChange={(e) => updateSeoField("description", e.target.value)}
        />

        <div className="two-fields">
          <div>
            <label className="l" htmlFor="seo-kw">
              Keywords
            </label>
            <input
              className="fi"
              id="seo-kw"
              type="text"
              value={currentSeo.keywords}
              onChange={(e) => updateSeoField("keywords", e.target.value)}
            />
          </div>
          <div>
            <label className="l" htmlFor="seo-og">
              OG Image URL (optional)
            </label>
            <input
              className="fi"
              id="seo-og"
              type="url"
              value={currentSeo.ogImage || ""}
              onChange={(e) => updateSeoField("ogImage", e.target.value)}
              placeholder="https://..."
            />
          </div>
        </div>
      </div>

      <div className="adm-settings-card">
        <h2>Storefront &amp; shipping</h2>
        <p className="mut">
          Hero copy, tagline, shipping fees, and contact details shown across the
          site.
        </p>

        <div className="two-fields">
          <div>
            <label className="l" htmlFor="sc-h1">
              Hero Headline Line 1
            </label>
            <input
              className="fi"
              id="sc-h1"
              type="text"
              value={draft.heroTitleLine1}
              onChange={(e) =>
                setDraft((d) => ({ ...d, heroTitleLine1: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="l" htmlFor="sc-h2">
              Hero Headline Line 2
            </label>
            <input
              className="fi"
              id="sc-h2"
              type="text"
              value={draft.heroTitleLine2}
              onChange={(e) =>
                setDraft((d) => ({ ...d, heroTitleLine2: e.target.value }))
              }
            />
          </div>
        </div>

        <label className="l" htmlFor="sc-sub">
          Hero Subtitle
        </label>
        <textarea
          className="fi"
          id="sc-sub"
          style={{ minHeight: 90 }}
          value={draft.heroSubtitle}
          onChange={(e) =>
            setDraft((d) => ({ ...d, heroSubtitle: e.target.value }))
          }
        />

        <label className="l" htmlFor="sc-tag">
          Brand Tagline (Footer)
        </label>
        <input
          className="fi"
          id="sc-tag"
          type="text"
          value={draft.tagline}
          onChange={(e) => setDraft((d) => ({ ...d, tagline: e.target.value }))}
        />

        <div className="note">
          Home sale strip (countdown + carousel) is managed under{" "}
          <Link href="/admin/promotions" style={{ fontWeight: 700 }}>
            Admin → Promotions
          </Link>
          .
        </div>

        <div className="two-fields">
          <div>
            <label className="l" htmlFor="sc-free">
              Free Shipping Threshold (£)
            </label>
            <input
              className="fi"
              id="sc-free"
              type="number"
              min="0"
              value={draft.freeShippingThreshold}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  freeShippingThreshold: Number(e.target.value) || 0,
                }))
              }
            />
          </div>
          <div>
            <label className="l" htmlFor="sc-flat">
              Flat Shipping Fee (£)
            </label>
            <input
              className="fi"
              id="sc-flat"
              type="number"
              min="0"
              value={draft.flatShippingFee}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  flatShippingFee: Number(e.target.value) || 0,
                }))
              }
            />
          </div>
        </div>

        <div className="two-fields">
          <div>
            <label className="l" htmlFor="sc-em">
              Contact Email
            </label>
            <input
              className="fi"
              id="sc-em"
              type="email"
              value={draft.contactEmail}
              onChange={(e) =>
                setDraft((d) => ({ ...d, contactEmail: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="l" htmlFor="sc-ph">
              Contact Phone
            </label>
            <input
              className="fi"
              id="sc-ph"
              type="text"
              value={draft.contactPhone}
              onChange={(e) =>
                setDraft((d) => ({ ...d, contactPhone: e.target.value }))
              }
            />
          </div>
        </div>

        <div className="two-fields">
          <div>
            <label className="l" htmlFor="sc-addr">
              Store Address
            </label>
            <input
              className="fi"
              id="sc-addr"
              type="text"
              value={draft.contactAddress}
              onChange={(e) =>
                setDraft((d) => ({ ...d, contactAddress: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="l" htmlFor="sc-hrs">
              Hours
            </label>
            <input
              className="fi"
              id="sc-hrs"
              type="text"
              value={draft.contactHours}
              onChange={(e) =>
                setDraft((d) => ({ ...d, contactHours: e.target.value }))
              }
            />
          </div>
        </div>

        <button
          type="submit"
          className="btn"
          disabled={saving}
          style={{ border: 0, marginTop: 24 }}
        >
          {saving ? "Saving changes…" : "Save site content & SEO"}
        </button>
      </div>
    </form>
  );
}
