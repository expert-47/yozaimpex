import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  MAX_AVATAR_BYTES,
  avatarCropRect,
  buildAvatarCompressionAttempts,
  clampOffset,
  coverScale,
  initialAvatarOffset,
  validateAvatarFile,
} from '../src/lib/avatar.ts';

test('the hard profile photo limit is 200 KB', () => {
  assert.equal(MAX_AVATAR_BYTES, 200 * 1024);
});

test('compression plan starts crisp, shrinks quality then resolution, and never repeats', () => {
  const attempts = buildAvatarCompressionAttempts();
  assert.ok(attempts.length >= 20);
  assert.deepEqual(attempts[0], { width: 512, quality: 0.92 });
  assert.deepEqual(attempts[attempts.length - 1], { width: 320, quality: 0.5 });

  // Widths only ever decrease, qualities only ever decrease within a width.
  for (let i = 1; i < attempts.length; i++) {
    assert.ok(attempts[i].width <= attempts[i - 1].width);
    if (attempts[i].width === attempts[i - 1].width) {
      assert.ok(attempts[i].quality < attempts[i - 1].quality);
    }
  }

  const keys = attempts.map((a) => `${a.width}x${a.quality}`);
  assert.equal(new Set(keys).size, keys.length);
});

test('cover scale makes the image fill the square viewport', () => {
  // Portrait 1000x1500 into a 320px box: width is the limiting side.
  assert.equal(coverScale(1000, 1500, 320), 0.32);
  // Landscape 2000x1000 into a 320px box: height is limiting.
  assert.equal(coverScale(2000, 1000, 320), 0.32);
});

test('offsets are clamped so no blank area can enter the crop viewport', () => {
  // Image smaller than the viewport in a axis → offset must be 0.
  assert.deepEqual(clampOffset(100, 100, 2, 320, 40, -40), { x: 0, y: 0 });
  // Image 640px wide at scale 1 in a 320px box → ±160px of travel.
  assert.deepEqual(clampOffset(640, 640, 1, 320, 999, -999), { x: 160, y: -160 });
});

test('the initial crop position is biased toward the face (upper third)', () => {
  const width = 1000;
  const height = 1500;
  const size = 320;
  const scale = coverScale(width, height, size);
  const offset = initialAvatarOffset(width, height, scale, size);
  const max = (height * scale - size) / 2;

  assert.ok(offset.y > 0, 'window should move up toward the face');
  assert.ok(offset.y <= max, 'and never past the top edge of the image');
  assert.equal(offset.y, 0.15 * height * scale, 'bias is 15% of image height');
  assert.equal(offset.x, 0, 'no horizontal bias');
});

test('crop rect maps the viewport back inside the source image', () => {
  const width = 1000;
  const height = 1500;
  const size = 320;
  const scale = coverScale(width, height, size);
  const offset = initialAvatarOffset(width, height, scale, size);
  const rect = avatarCropRect(width, height, size, scale, offset.x, offset.y);

  assert.ok(rect.size > 0);
  assert.ok(rect.sx >= 0 && rect.sx + rect.size <= width + 1e-6);
  assert.ok(rect.sy >= 0 && rect.sy + rect.size <= height + 1e-6);
  // The crop is square in source pixels.
  assert.ok(Math.abs(rect.size - size / scale) < 1e-6);
});

test('validateAvatarFile rejects non-images and oversized files', () => {
  const image = new File([new Uint8Array([1, 2, 3])], 'face.jpg', { type: 'image/jpeg' });
  assert.equal(validateAvatarFile(image), null);

  const text = new File([new Uint8Array([1])], 'notes.txt', { type: 'text/plain' });
  assert.match(validateAvatarFile(text), /image file/i);

  const huge = new File([new Uint8Array(26 * 1024 * 1024)], 'huge.jpg', { type: 'image/jpeg' });
  assert.match(validateAvatarFile(huge), /smaller than/i);
});
