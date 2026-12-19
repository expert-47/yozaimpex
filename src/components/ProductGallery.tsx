"use client";

import { useRef, useState } from "react";
import { SmartImage } from "@/components/MotionPrimitives";

export function ProductGallery({ name, images }: { name: string; images: { url?: string; imageIndex: number }[] }) {
  const [selected, setSelected] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const index = Math.min(selected, images.length - 1);
  const image = images[index];
  if (!image) return null;

  const move = (direction: number) => setSelected((index + direction + images.length) % images.length);
  const controls = images.length > 1 && (
    <div className="gallery-controls">
      <button type="button" aria-label="Previous image" onClick={() => move(-1)}>←</button>
      <span aria-live="polite">{index + 1} / {images.length}</span>
      <button type="button" aria-label="Next image" onClick={() => move(1)}>→</button>
    </div>
  );
  const key = `${image.url ?? ""}-${image.imageIndex}`;

  return (
    <section className="product-gallery" aria-label={`${name} gallery`} onKeyDown={(event) => {
      if (images.length < 2 || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -1 : 1);
    }}>
      <button ref={trigger} type="button" className="gallery-stage" aria-label="Enlarge product photo" onClick={() => dialog.current?.showModal()}
        onTouchStart={(event) => { const point = event.touches[0]; touch.current = { x: point.clientX, y: point.clientY }; }}
        onTouchCancel={() => { touch.current = null; }}
        onTouchEnd={(event) => {
          const start = touch.current;
          touch.current = null;
          if (!start || images.length < 2) return;
          const point = event.changedTouches[0];
          const dx = point.clientX - start.x;
          if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(point.clientY - start.y)) {
            event.preventDefault();
            move(dx < 0 ? 1 : -1);
          }
        }}>
        <SmartImage key={key} src={image.url} imageIndexOrId={image.imageIndex} alt={name} width={1000} priority={index === 0} />
        <span className="gallery-enlarge" aria-hidden>↗</span>
      </button>
      {controls}
      {images.length > 1 && <div className="gallery-thumbs">
        {images.map((item, itemIndex) => (
          <button key={`${item.url}-${itemIndex}`} type="button" aria-label={`View image ${itemIndex + 1}`} aria-pressed={index === itemIndex} onClick={() => setSelected(itemIndex)}>
            <SmartImage src={item.url} imageIndexOrId={item.imageIndex} width={200} />
          </button>
        ))}
      </div>}
      <dialog ref={dialog} className="gallery-dialog" aria-label={`${name} enlarged photo`} onClose={() => trigger.current?.focus()}>
        <form method="dialog"><button type="submit">Close <span aria-hidden>×</span></button></form>
        <div className="gallery-full"><SmartImage key={key} src={image.url} imageIndexOrId={image.imageIndex} alt={name} width={1200} /></div>
        {controls}
      </dialog>
    </section>
  );
}
