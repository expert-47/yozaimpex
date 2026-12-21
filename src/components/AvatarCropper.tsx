"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  AVATAR_CROP_SIZE,
  avatarCropRect,
  clampOffset,
  coverScale,
  drawAvatarCrop,
  encodeAvatarUnderLimit,
  initialAvatarOffset,
  loadAvatarImage,
  type AvatarEncodeResult,
  type LoadedAvatarImage,
} from "@/lib/avatar";

interface AvatarCropperProps {
  file: File;
  onCancel: () => void;
  /** Re-open the file picker so the customer can try another photo. */
  onPickAnother: () => void;
  /** Persist the encoded photo. Resolve true when the dialog may close. */
  onSave: (result: AvatarEncodeResult) => Promise<boolean>;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;

/**
 * Modal face cropper: drag to position the face inside the circle, zoom with
 * the slider, then encode a JPEG that is always under 200 KB.
 */
export function AvatarCropper({
  file,
  onCancel,
  onPickAnother,
  onSave,
}: AvatarCropperProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(
    null
  );

  const [image, setImage] = useState<LoadedAvatarImage | null>(null);
  const [size, setSize] = useState(0);
  const [zoom, setZoom] = useState(1);
  // null = the customer hasn't dragged yet → open on the face-friendly default.
  const [offset, setOffset] = useState<{ x: number; y: number } | null>(null);
  const [loadError, setLoadError] = useState("");
  const [encodeError, setEncodeError] = useState("");
  const [busy, setBusy] = useState(false);

  /**
   * Position of the crop window: the stored drag offset (or the face-biased
   * default), always clamped to the image for the current zoom. Derived during
   * render so zooming never needs a state-syncing effect. The parent remounts
   * this dialog per picked file, so no per-file resets are required.
   */
  const effectiveOffset = useMemo(() => {
    if (!image || !size) return { x: 0, y: 0 };
    const base = coverScale(image.width, image.height, size);
    const raw =
      offset ?? initialAvatarOffset(image.width, image.height, base, size);
    return clampOffset(
      image.width,
      image.height,
      base * zoom,
      size,
      raw.x,
      raw.y
    );
  }, [image, size, zoom, offset]);

  // Decode the picked file once (async callbacks only — state starts fresh
  // on every mount).
  useEffect(() => {
    let alive = true;
    let loaded: LoadedAvatarImage | null = null;

    loadAvatarImage(file)
      .then((result) => {
        if (!alive) {
          result.release();
          return;
        }
        loaded = result;
        setImage(result);
      })
      .catch(() => {
        if (alive) {
          setLoadError("We couldn't read that image. Please choose another one.");
        }
      });

    return () => {
      alive = false;
      loaded?.release();
    };
  }, [file]);

  // Measure the square viewport so the crop math matches what is on screen.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const update = () => {
      const rect = stage.getBoundingClientRect();
      setSize(Math.round(rect.width));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  // Preview: redraw the crop viewport whenever position or zoom changes.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image || !size) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    const currentScale = coverScale(image.width, image.height, size) * zoom;
    const drawW = image.width * currentScale;
    const drawH = image.height * currentScale;
    ctx.drawImage(
      image.source,
      size / 2 + effectiveOffset.x - drawW / 2,
      size / 2 + effectiveOffset.y - drawH / 2,
      drawW,
      drawH
    );
  }, [image, size, zoom, effectiveOffset]);

  // Move focus into the dialog once when it opens.
  useEffect(() => {
    panelRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
  }, []);

  // Escape closes, body scroll locks while the dialog is open.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [busy, onCancel]);

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!image || !size) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      dragRef.current = {
        x: event.clientX,
        y: event.clientY,
        ox: effectiveOffset.x,
        oy: effectiveOffset.y,
      };
    },
    [image, size, effectiveOffset]
  );

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || !image || !size) return;
      setOffset(
        clampOffset(
          image.width,
          image.height,
          coverScale(image.width, image.height, size) * zoom,
          size,
          drag.ox + (event.clientX - drag.x),
          drag.oy + (event.clientY - drag.y)
        )
      );
    },
    [image, size, zoom]
  );

  const onPointerUp = useCallback(() => {
    dragRef.current = null;
  }, []);

  const handleSave = useCallback(async () => {
    if (!image || !size || busy) return;
    setEncodeError("");
    setBusy(true);
    try {
      const rect = avatarCropRect(
        image.width,
        image.height,
        size,
        coverScale(image.width, image.height, size) * zoom,
        effectiveOffset.x,
        effectiveOffset.y
      );
      const canvas = drawAvatarCrop(image, rect, AVATAR_CROP_SIZE);
      const result = await encodeAvatarUnderLimit(canvas);
      if (!result) {
        setEncodeError(
          "This photo can't be reduced below 200 KB. Please pick a smaller or simpler photo (for example, a closer crop of just your face)."
        );
        return;
      }
      const saved = await onSave(result);
      if (!saved) {
        setEncodeError("We couldn't save your photo. Please try again.");
      }
    } catch {
      setEncodeError("Something went wrong while processing this photo. Please try another image.");
    } finally {
      setBusy(false);
    }
  }, [image, size, zoom, effectiveOffset, busy, onSave]);

  return (
    <div
      className="acrop-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onCancel();
      }}
    >
      <div
        className="acrop-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="acrop-title"
        ref={panelRef}
      >
        <div className="acrop-head">
          <div>
            <p className="acrop-kicker">PROFILE PHOTO</p>
            <h2 className="acrop-title" id="acrop-title">
              Crop your photo
            </h2>
          </div>
          <button
            type="button"
            className="acrop-close"
            aria-label="Close photo cropper"
            onClick={onCancel}
            disabled={busy}
          >
            ✕
          </button>
        </div>

        {loadError ? (
          <p className="err-banner acrop-err" role="alert">
            {loadError}
          </p>
        ) : null}

        <div
          className="acrop-stage"
          ref={stageRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          aria-label="Drag to position your face inside the circle"
        >
          <canvas ref={canvasRef} aria-hidden="true" />
          <span className="acrop-mask" aria-hidden="true" />
          {!image && !loadError ? (
            <span className="acrop-loading">Preparing photo…</span>
          ) : null}
        </div>

        <div className="acrop-zoom">
          <label htmlFor="acrop-zoom">
            <span>Zoom</span>
            <span className="acrop-zoom-val">{zoom.toFixed(1)}×</span>
          </label>
          <input
            id="acrop-zoom"
            type="range"
            min={MIN_ZOOM}
            max={MAX_ZOOM}
            step={0.1}
            value={zoom}
            disabled={!image}
            onChange={(event) => setZoom(Number(event.target.value))}
          />
        </div>

        <p className="acrop-hint">
          Drag to center your face in the circle — we save a tight, face-only
          crop under 200 KB.
        </p>

        {encodeError ? (
          <p className="err-banner acrop-err" role="alert">
            {encodeError}{" "}
            <button type="button" className="acrop-inline-btn" onClick={onPickAnother}>
              Choose another photo
            </button>
          </p>
        ) : null}

        <div className="acrop-actions">
          <button
            type="button"
            className="ch"
            onClick={onCancel}
            disabled={busy}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn acrop-save"
            onClick={handleSave}
            disabled={busy || !image}
          >
            {busy ? "Saving…" : "Save photo"}
          </button>
        </div>
      </div>
    </div>
  );
}
