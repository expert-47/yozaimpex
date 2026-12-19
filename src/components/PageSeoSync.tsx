"use client";

import { useEffect } from "react";
import { useStore } from "@/context/StoreContext";

export function PageSeoSync({
  pageKey,
  customTitle,
  customDescription,
}: {
  pageKey: string;
  customTitle?: string;
  customDescription?: string;
}) {
  const { siteContent } = useStore();
  const seo = siteContent.seo[pageKey];
  const title = customTitle || seo?.title;
  const description = customDescription || seo?.description;
  const keywords = seo?.keywords;

  useEffect(() => {
    if (title) {
      document.title = title;
    }
    if (description) {
      let meta = document.querySelector<HTMLMetaElement>(
        'meta[name="description"]'
      );
      if (!meta) {
        meta = document.createElement("meta");
        meta.name = "description";
        document.head.appendChild(meta);
      }
      meta.content = description;
    }
    if (keywords) {
      let metaKw = document.querySelector<HTMLMetaElement>(
        'meta[name="keywords"]'
      );
      if (!metaKw) {
        metaKw = document.createElement("meta");
        metaKw.name = "keywords";
        document.head.appendChild(metaKw);
      }
      metaKw.content = keywords;
    }
  }, [title, description, keywords]);

  return null;
}
