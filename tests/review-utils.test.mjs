import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  REVIEW_COMMENT_MAX_LENGTH,
  filterAndSortReviews,
  hasReviewValidationErrors,
  validateReviewInput,
} from '../src/lib/review-utils.ts';

const reviews = [
  {
    id: 'r1',
    productId: 'p1',
    uid: 'u1',
    userEmail: 'alice@example.com',
    userName: 'Alice',
    rating: 5,
    comment: 'Great fit and comfortable',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'r2',
    productId: 'p2',
    uid: 'u2',
    userEmail: 'bob@example.com',
    userName: 'Bob',
    rating: 2,
    comment: 'Needs a smaller size',
    createdAt: '2026-03-01T00:00:00.000Z',
    updatedAt: '2026-03-01T00:00:00.000Z',
  },
  {
    id: 'r3',
    productId: 'p1',
    uid: 'u3',
    userEmail: 'cara@example.com',
    userName: 'Cara',
    rating: 4,
    comment: 'Good for training',
    createdAt: '2026-02-01T00:00:00.000Z',
    updatedAt: '2026-02-01T00:00:00.000Z',
  },
];

test('review validation requires an explicit integer rating from 1 to 5', () => {
  for (const rating of [0, 6, 1.5, Number.NaN]) {
    const errors = validateReviewInput({ rating, comment: 'A useful comment' });
    assert.match(errors.rating || '', /1 to 5/);
    assert.equal(hasReviewValidationErrors(errors), true);
  }
  assert.deepEqual(validateReviewInput({ rating: 1, comment: 'Okay' }), {});
  assert.deepEqual(validateReviewInput({ rating: 5, comment: 'Excellent' }), {});
});

test('review validation rejects whitespace-only and overlong comments', () => {
  assert.match(
    validateReviewInput({ rating: 4, comment: '   \n  ' }).comment || '',
    /write your review comment/i
  );
  assert.match(
    validateReviewInput({
      rating: 4,
      comment: 'x'.repeat(REVIEW_COMMENT_MAX_LENGTH + 1),
    }).comment || '',
    /characters or fewer/i
  );
  assert.deepEqual(
    validateReviewInput({ rating: 4, comment: '  A valid comment  ' }),
    {}
  );
});

test('admin review search matches users, email, product names and comments', () => {
  const productNames = { p1: 'Training Gloves', p2: 'Match Ball' };
  const ids = (query) =>
    filterAndSortReviews(reviews, query, 'newest', productNames).map(({ id }) => id);

  assert.deepEqual(ids('ALICE'), ['r1']);
  assert.deepEqual(ids('bob@example.com'), ['r2']);
  assert.deepEqual(ids('training gloves'), ['r3', 'r1']);
  assert.deepEqual(ids('p2'), ['r2']);
  assert.deepEqual(ids('smaller size'), ['r2']);
  assert.deepEqual(ids('not present'), []);
});

test('admin review sorting supports users, dates and ratings without mutating input', () => {
  const originalOrder = reviews.map(({ id }) => id);
  const ids = (sort) =>
    filterAndSortReviews(reviews, '', sort).map(({ id }) => id);

  assert.deepEqual(ids('newest'), ['r2', 'r3', 'r1']);
  assert.deepEqual(ids('oldest'), ['r1', 'r3', 'r2']);
  assert.deepEqual(ids('user-asc'), ['r1', 'r2', 'r3']);
  assert.deepEqual(ids('user-desc'), ['r3', 'r2', 'r1']);
  assert.deepEqual(ids('rating-desc'), ['r1', 'r3', 'r2']);
  assert.deepEqual(ids('rating-asc'), ['r2', 'r3', 'r1']);
  assert.deepEqual(reviews.map(({ id }) => id), originalOrder);
});
