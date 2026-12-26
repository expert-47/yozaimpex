import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatPrice, formatPriceExact, gbpAmount } from '../src/lib/money.ts';
import { slugify } from '../src/lib/text-utils.ts';

test('formats whole pounds without trailing pennies', () => {
  assert.equal(formatPrice(129), '£129');
  assert.equal(formatPrice(75), '£75');
  assert.equal(formatPrice(6), '£6');
  assert.equal(formatPrice(0), '£0');
});

test('formats pence correctly', () => {
  assert.equal(formatPrice(24.5), '£24.50');
  assert.equal(formatPrice(24.99), '£24.99');
});

test('never falls back to a dollar sign or NaN text', () => {
  assert.equal(formatPrice(undefined), '£0.00');
  assert.equal(formatPrice(Number.NaN), '£0.00');
  assert.ok(!formatPrice(10).includes('$'));
});

test('exact formatting always shows two decimals', () => {
  assert.equal(formatPriceExact(129), '£129.00');
  assert.equal(gbpAmount(129), '129.00');
  assert.equal(gbpAmount(24.5), '24.50');
  assert.equal(gbpAmount(undefined), '0.00');
});

test('slugify produces URL-safe keyword slugs', () => {
  assert.equal(slugify('Junior Cricket Bats'), 'junior-cricket-bats');
  assert.equal(slugify("Women's Gym Gloves"), 'women-s-gym-gloves');
  assert.equal(slugify('  Kashmir Willow — Size 5  '), 'kashmir-willow-size-5');
  assert.equal(slugify('Cricket'), 'cricket');
});
