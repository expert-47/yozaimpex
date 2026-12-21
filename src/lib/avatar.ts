/**
 * Profile photo helpers.
 *
 * Customers crop a face-focused square that is then re-encoded as JPEG and
 * quality-shrunk until it is always under MAX_AVATAR_BYTES (200 KB). If no
 * encode attempt can get under the cap we return null so the UI can ask the
 * customer for a smaller/simpler photo instead of saving an oversized file.
 */

/** Hard limit for a saved profile photo: 200 KB. */
export const MAX_AVATAR_BYTES = 200 * 1024;

/** Square canvas the crop is rendered to before compression attempts. */
export const AVATAR_CROP_SIZE = 512;

/** Guard against absurdly large uploads before we even decode them. */
export const MAX_AVATAR_INPUT_BYTES = 25 * 1024 * 1024;

export interface AvatarAttempt {
  width: number;
  quality: number;
}

export interface AvatarEncodeResult {
  blob: Blob;
  bytes: number;
  width: number;
  quality: number;
}

export interface AvatarCropRect {
  sx: number;
  sy: number;
  size: number;
}

/**
 * Ordered encode plan: start crisp, then trade quality, then resolution,
 * until the file lands under the 200 KB cap.
 */
export function buildAvatarCompressionAttempts(): AvatarAttempt[] {
  const widths = [512, 448, 384, 320];
  const qualities = [0.92, 0.85, 0.78, 0.7, 0.62, 0.55, 0.5];
  const attempts: AvatarAttempt[] = [];
  for (const width of widths) {
    for (const quality of qualities) {
      attempts.push({ width, quality });
    }
  }
  return attempts;
}

/** Returns an error message for unusable files, or null when the file is OK. */
export function validateAvatarFile(file: File): string | null {
  if (!file.type.startsWith("image/")) {
    return "Please choose an image file (JPG, PNG or WebP).";
  }
  if (file.size > MAX_AVATAR_INPUT_BYTES) {
    return "Please choose an image smaller than 25 MB.";
  }
  return null;
}

export interface LoadedAvatarImage {
  source: CanvasImageSource;
  width: number;
  height: number;
  release: () => void;
}

/**
 * Decode an image file with EXIF orientation applied when the browser
 * supports it, falling back to a plain <img> element.
 */
export async function loadAvatarImage(file: File): Promise<LoadedAvatarImage> {
  try {
    const bitmap = await createImageBitmap(file, {
      imageOrientation: "from-image",
    });
    return {
      source: bitmap,
      width: bitmap.width,
      height: bitmap.height,
      release: () => bitmap.close(),
    };
  } catch {
    // Fall through to the <img> path below.
  }

  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not read this image."));
      el.src = url;
    });
    if (!img.naturalWidth || !img.naturalHeight) {
      throw new Error("Could not read this image.");
    }
    return {
      source: img,
      width: img.naturalWidth,
      height: img.naturalHeight,
      release: () => URL.revokeObjectURL(url),
    };
  } catch (err) {
    URL.revokeObjectURL(url);
    throw err;
  }
}

/** Scale needed for the image to fully cover a square viewport of `size`. */
export function coverScale(width: number, height: number, size: number): number {
  return size / Math.min(width, height);
}

/** Keep the dragged offset inside the image so no blank area can show. */
export function clampOffset(
  width: number,
  height: number,
  scale: number,
  size: number,
  x: number,
  y: number
): { x: number; y: number } {
  const maxX = Math.max(0, (width * scale - size) / 2);
  const maxY = Math.max(0, (height * scale - size) / 2);
  // `+ 0` normalizes -0 so results are always plain zeros.
  return {
    x: Math.min(maxX, Math.max(-maxX, x)) + 0,
    y: Math.min(maxY, Math.max(-maxY, y)) + 0,
  };
}

/**
 * Initial offset biased toward the top third of the photo, which is where a
 * face usually sits, so the cropper opens on the face by default.
 */
export function initialAvatarOffset(
  width: number,
  height: number,
  scale: number,
  size: number
): { x: number; y: number } {
  return clampOffset(width, height, scale, size, 0, 0.15 * height * scale);
}

/** Map the square viewport back to source-image pixels for cropping. */
export function avatarCropRect(
  width: number,
  height: number,
  size: number,
  scale: number,
  offsetX: number,
  offsetY: number
): AvatarCropRect {
  const cropSize = size / scale;
  const rawX = width / 2 - (size / 2 + offsetX) / scale;
  const rawY = height / 2 - (size / 2 + offsetY) / scale;
  const maxX = Math.max(0, width - cropSize);
  const maxY = Math.max(0, height - cropSize);
  return {
    sx: Math.min(maxX, Math.max(0, rawX)),
    sy: Math.min(maxY, Math.max(0, rawY)),
    size: cropSize,
  };
}

/** Render the cropped square to an off-screen canvas. */
export function drawAvatarCrop(
  image: LoadedAvatarImage,
  rect: AvatarCropRect,
  outSize: number = AVATAR_CROP_SIZE
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = outSize;
  canvas.height = outSize;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported in this browser.");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(
    image.source,
    rect.sx,
    rect.sy,
    rect.size,
    rect.size,
    0,
    0,
    outSize,
    outSize
  );
  return canvas;
}

function resizeSquare(source: HTMLCanvasElement, width: number): HTMLCanvasElement {
  if (source.width === width) return source;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = width;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported in this browser.");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, width, width);
  return canvas;
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * Walk the compression plan until the JPEG fits under 200 KB.
 * Returns null when every attempt is still too large, so the caller can show
 * a "please use a smaller photo" message instead of saving an oversized file.
 */
export async function encodeAvatarUnderLimit(
  source: HTMLCanvasElement
): Promise<AvatarEncodeResult | null> {
  for (const { width, quality } of buildAvatarCompressionAttempts()) {
    const canvas = resizeSquare(source, width);
    const blob = await canvasToBlob(canvas, "image/jpeg", quality);
    if (blob && blob.size > 0 && blob.size <= MAX_AVATAR_BYTES) {
      return { blob, bytes: blob.size, width, quality };
    }
  }
  return null;
}

/** Data URL fallback used when the storage bucket policy is not installed yet. */
export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the photo."));
    reader.readAsDataURL(blob);
  });
}
