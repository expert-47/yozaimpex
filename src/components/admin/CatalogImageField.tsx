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
  const [horizontal, setHorizontal] = useState(50);
  const [vertical, setVertical] = useState(50);
  const [zoom, setZoom] = useState(100);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const aspect = folder === "products" ? 1 : 4 / 3;

  useEffect(() => () => { if (draft) URL.revokeObjectURL(draft.url); }, [draft]);

  function openDraft(file: File) {
    setError("");
    setDraft({ file, url: URL.createObjectURL(file) });
    setHorizontal(50);
    setVertical(50);
    setZoom(100);
    onBusy(true);
  }

  async function recrop() {
    setBusy(true);
    onBusy(true);
    setError("");
    try {
      const response = await fetch(value);
      if (!response.ok) throw new Error("Image unavailable");
      const blob = await response.blob();
      openDraft(new File([blob], "catalog-crop", { type: blob.type }));
    } catch {
      onBusy(false);
      setError("Could not open the current image. Upload the original file to crop it instead.");
    } finally {
      setBusy(false);
    }
  }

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
      const factor = Math.max(canvas.width / bitmap.width, canvas.height / bitmap.height) * zoom / 100;
      const w = bitmap.width * factor;
      const h = bitmap.height * factor;
      ctx.fillStyle = "#f3f4f6";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, (canvas.width - w) * horizontal / 100, (canvas.height - h) * vertical / 100, w, h);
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
    <p className="adm-hint">{folder === "products" ? "Square product card · 1200 × 1200 recommended" : "Single category image · 1200 × 900 recommended"}. Photos must fill the frame. JPG, PNG or WebP.</p>
    {(draft || value) && <div className="adm-media-preview" style={{ aspectRatio: aspect }}>
      <Image alt={draft ? "Storefront card crop preview" : "Current storefront card image"} src={draft?.url || value} fill unoptimized sizes="220px" style={{ objectFit: "cover", objectPosition: draft ? `${horizontal}% ${vertical}%` : "center", transform: draft ? `scale(${zoom / 100})` : undefined, transformOrigin: `${horizontal}% ${vertical}%` }} />
    </div>}
    {draft && <p className="adm-hint">This is the storefront crop. Move or zoom the photo to keep the product in frame and trim any borders already in the file.</p>}
    <div className="adm-image-actions">
      <input id={id} type="file" accept={IMAGE_ACCEPT} disabled={busy || disabled} onChange={(event) => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = "";
        if (file) openDraft(file);
      }} />
      {!draft && value && <button type="button" className="ch" disabled={busy || disabled} onClick={() => void recrop()}>{busy ? "Opening…" : "Re-crop current image"}</button>}
    </div>
    {draft && <div className="adm-crop-tools">
      <label>Zoom <input type="range" min="100" max="300" value={zoom} disabled={busy} onChange={(event) => setZoom(Number(event.target.value))} /> <output>{zoom}%</output></label>
      <label>Horizontal position <input type="range" min="0" max="100" value={horizontal} disabled={busy} onChange={(event) => setHorizontal(Number(event.target.value))} /></label>
      <label>Vertical position <input type="range" min="0" max="100" value={vertical} disabled={busy} onChange={(event) => setVertical(Number(event.target.value))} /></label>
      <div className="adm-image-actions"><button className="ch on" type="button" disabled={busy} onClick={() => void apply()}>{busy ? "Uploading…" : "Apply crop"}</button><button className="ch" type="button" disabled={busy} onClick={() => { setDraft(null); setError(""); onBusy(false); }}>Cancel image</button></div>
    </div>}
    {error && <p role="alert" className="adm-media-error">{error}</p>}
  </div>;
}
