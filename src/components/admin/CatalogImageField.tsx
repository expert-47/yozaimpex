"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { uploadMediaFile } from "@/lib/store-service";

export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp";

export async function checkCatalogImage(file: File, minimum = 480) {
  if (!IMAGE_ACCEPT.split(",").includes(file.type)) throw new Error("Choose a JPG, PNG, or WebP image.");
  if (file.size > 15 * 1024 * 1024) throw new Error("Choose an image under 15 MB.");
  const bitmap = await createImageBitmap(file).catch(() => { throw new Error("This image could not be opened."); });
  if (Math.min(bitmap.width, bitmap.height) < minimum) {
    bitmap.close();
    throw new Error(`Choose an image at least ${minimum} pixels on both sides.`);
  }
  return bitmap;
}

export function CatalogImageField({ id, label, value, folder, onChange, onBusy, disabled }: {
  id: string; label: string; value: string; folder: "products" | "categories";
  onChange: (url: string) => void; onBusy: (busy: boolean) => void; disabled: boolean;
}) {
  const [draft, setDraft] = useState<{ file: File; url: string } | null>(null);
  const [mode, setMode] = useState<"contain" | "cover">("contain");
  const [position, setPosition] = useState(50);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const aspect = folder === "products" ? 1 : 4 / 3;

  useEffect(() => () => { if (draft) URL.revokeObjectURL(draft.url); }, [draft]);

  async function apply() {
    if (!draft) return;
    setBusy(true);
    setError("");
    try {
      const bitmap = await checkCatalogImage(draft.file, 600);
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = Math.round(1200 / aspect);
      const ctx = canvas.getContext("2d");
      if (!ctx) { bitmap.close(); throw new Error("Image processing is not available in this browser."); }
      const ratios = [canvas.width / bitmap.width, canvas.height / bitmap.height];
      const factor = mode === "contain" ? Math.min(...ratios) : Math.max(...ratios);
      const w = bitmap.width * factor;
      const h = bitmap.height * factor;
      const anchor = mode === "cover" ? position / 100 : 0.5;
      ctx.fillStyle = "#f3f4f6";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, (canvas.width - w) * anchor, (canvas.height - h) * anchor, w, h);
      bitmap.close();
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((result) => result ? resolve(result) : reject(new Error("Could not prepare the image.")), "image/webp", 0.88));
      const url = await uploadMediaFile(new File([blob], `${draft.file.name.replace(/\.[^.]+$/, "")}.${blob.type === "image/webp" ? "webp" : "png"}`, { type: blob.type }), folder);
      onChange(url);
      setDraft(null);
      onBusy(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="adm-media-field">
    <label className="l" htmlFor={id}>{label} <span aria-hidden="true">*</span></label>
    <p className="adm-hint">{folder === "products" ? "Square product card · 1200 × 1200 recommended" : "Single category image · 1200 × 900 recommended"}. JPG, PNG or WebP.</p>
    {(draft || value) && <div className="adm-media-preview" style={{ aspectRatio: aspect }}>
      <Image alt={draft ? "Proposed image crop" : "Current image"} src={draft?.url || value} fill unoptimized sizes="220px" style={{ objectFit: draft ? mode : "cover", objectPosition: draft && mode === "cover" ? `${position}% ${position}%` : "center" }} />
    </div>}
    <input id={id} type="file" accept={IMAGE_ACCEPT} disabled={busy || disabled} onChange={(event) => {
      const file = event.currentTarget.files?.[0];
      event.currentTarget.value = "";
      if (!file) return;
      setError("");
      setDraft({ file, url: URL.createObjectURL(file) });
      setMode("contain");
      setPosition(50);
      onBusy(true);
    }} />
    {draft && <div className="adm-crop-tools">
      <label>Framing <select value={mode} disabled={busy} onChange={(event) => setMode(event.target.value as "contain" | "cover")}><option value="contain">Fit with padding</option><option value="cover">Fill and crop</option></select></label>
      {mode === "cover" && <label>Crop position <input type="range" min="0" max="100" value={position} disabled={busy} onChange={(event) => setPosition(Number(event.target.value))} /></label>}
      <div className="adm-image-actions"><button className="ch on" type="button" disabled={busy} onClick={() => void apply()}>{busy ? "Uploading…" : "Use this image"}</button><button className="ch" type="button" disabled={busy} onClick={() => { setDraft(null); setError(""); onBusy(false); }}>Cancel image</button></div>
    </div>}
    {error && <p role="alert" className="adm-media-error">{error}</p>}
  </div>;
}
