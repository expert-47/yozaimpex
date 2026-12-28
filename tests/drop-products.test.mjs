import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  getDiscountPercentage,
  getFeaturedProducts,
  getProductImageUrls,
  validateDropSelection,
} from '../src/lib/drop-products.ts';

function product(overrides = {}) {
  return {
    id: 'test-product',
    name: 'Test product',
    slug: 'test-product',
    category: 'Training',
    price: 80,
    oldPrice: 100,
    imageIndex: 0,
    description: '',
    rating: 0,
    reviewCount: 0,
    colors: [],
    sizes: ['M', 'L'],
    stock: 4,
    featured: true,
    ...overrides,
  };
}

test('featured products keep catalogue order and exclude non-featured products', () => {
  const first = product({ id: 'first' });
  const hidden = product({ id: 'hidden', featured: false });
  const second = product({ id: 'second' });
  assert.deepEqual(getFeaturedProducts([first, hidden, second]), [first, second]);
  assert.deepEqual(getFeaturedProducts([]), []);
});

test('image selection uses primary, gallery and hover URLs without duplicates or blanks', () => {
  assert.deepEqual(getProductImageUrls(product({
    imageUrl: ' https://example.test/primary.jpg ',
    galleryUrls: ['https://example.test/gallery.jpg', 'https://example.test/primary.jpg', ''],
    hoverImageUrl: 'https://example.test/hover.jpg',
  })), [
    'https://example.test/primary.jpg',
    'https://example.test/gallery.jpg',
    'https://example.test/hover.jpg',
  ]);
  assert.deepEqual(getProductImageUrls(product()), []);
});

test('discounts are calculated only from a valid higher original price', () => {
  assert.equal(getDiscountPercentage(product()), 20);
  assert.equal(getDiscountPercentage(product({ oldPrice: 79 })), null);
  assert.equal(getDiscountPercentage(product({ oldPrice: 80 })), null);
  assert.equal(getDiscountPercentage(product({ oldPrice: undefined })), null);
});

test('add-to-cart validation covers stock, required size and quantity limits', () => {
  const item = product();
  assert.equal(validateDropSelection(item, '', 1), 'Please select a size.');
  assert.equal(validateDropSelection(item, 'M', 1), null);
  assert.equal(validateDropSelection(item, 'S', 1), 'Please select a size.');
  assert.equal(validateDropSelection(item, 'M', 5), 'Only 4 available.');
  assert.equal(validateDropSelection(item, 'M', 3, 2), 'Only 2 more available.');
  assert.equal(validateDropSelection(item, 'M', 2, 2), null);
  assert.equal(validateDropSelection(item, 'M', 1, 4), 'All available stock is already in your cart.');
  assert.equal(validateDropSelection(item, 'M', 0), 'Please choose a valid quantity.');
  assert.equal(validateDropSelection(product({ stock: 0 }), 'M', 1), 'This product is currently unavailable.');
  assert.equal(validateDropSelection(null, 'M', 1), 'This product is no longer available.');
  assert.equal(validateDropSelection(product({ sizes: [] }), '', 1), null);
});
