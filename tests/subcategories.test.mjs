import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  MAX_SUBCATEGORIES,
  categorySubcategories,
  getShopSubcategoryOptions,
  normalizeSubcategories,
  normalizeSubcategoryName,
  productMatchesSubcategory,
  productsForSubcategory,
  subcategoryCounts,
  subcategoryShopHref,
  subcategorySlug,
} from '../src/lib/subcategories.ts';

const jackets = {
  id: 'jackets',
  name: 'Jackets',
  slug: 'jackets',
  subcategories: ['Leather Jackets', 'Denim Jackets', 'Bomber Jackets', 'Winter Jackets'],
  active: true,
};
const boots = {
  id: 'boots',
  name: 'Boots',
  slug: 'boots',
  subcategories: ['Firm Ground'],
  active: true,
};
const hidden = {
  id: 'hidden',
  name: 'Hidden Sport',
  slug: 'hidden-sport',
  subcategories: ['Secret'],
  active: false,
};
const products = [
  { id: 'p1', name: 'Leather Biker', category: 'Jackets', subcategory: 'Leather Jackets' },
  { id: 'p2', name: 'Denim Trucker', category: 'Jackets', subcategory: 'Denim Jackets' },
  { id: 'p3', name: 'Plain Tee', category: 'Jackets' },
  { id: 'p4', name: 'Speed Boot', category: 'Boots', subcategory: 'Firm Ground' },
  { id: 'p5', name: 'Legacy Jacket', category: 'Jackets', subcategory: 'Retired Group' },
];

test('cleans admin input: blanks, padding, duplicates and length cap', () => {
  assert.deepEqual(
    normalizeSubcategories([
      '  Leather   Jackets ',
      'leather jackets',
      '',
      '   ',
      null,
      42,
      'Winter Jackets',
    ]),
    ['Leather Jackets', 'Winter Jackets'],
  );
  assert.deepEqual(normalizeSubcategories('not-an-array'), []);
  assert.deepEqual(normalizeSubcategories(undefined), []);
  assert.equal(normalizeSubcategoryName('  Bomber    Jackets  '), 'Bomber Jackets');
  assert.equal(normalizeSubcategoryName(7), '');
  assert.equal(normalizeSubcategories(Array.from({ length: 60 }, (_, i) => `Type ${i}`)).length, MAX_SUBCATEGORIES);
});

test('builds stable slugs for names with punctuation and accents', () => {
  assert.equal(subcategorySlug('Leather Jackets'), 'leather-jackets');
  assert.equal(subcategorySlug("Men's / Winter Jackets"), 'men-s-winter-jackets');
  assert.equal(subcategorySlug('   '), '');
  assert.deepEqual(categorySubcategories(jackets), jackets.subcategories);
  assert.deepEqual(categorySubcategories(null), []);
});

test('matches products to subcategories case- and punctuation-insensitively', () => {
  assert.equal(productMatchesSubcategory(products[0], 'leather jackets'), true);
  assert.equal(productMatchesSubcategory(products[0], 'Denim Jackets'), false);
  assert.equal(productMatchesSubcategory(products[2], 'Leather Jackets'), false);
  assert.equal(productMatchesSubcategory(products[0], ''), false);
  assert.deepEqual(
    productsForSubcategory(products, 'Jackets', 'Leather Jackets').map(({ id }) => id),
    ['p1'],
  );
});

test('counts products per subcategory across categories', () => {
  const counts = subcategoryCounts([jackets, boots], products);
  assert.equal(counts.get('jackets::leather-jackets'), 1);
  assert.equal(counts.get('jackets::winter-jackets'), 0);
  assert.equal(counts.get('boots::firm-ground'), 1);
  assert.equal(counts.size, 5);
});

test('shop options follow the selected category and keep orphaned groups', () => {
  assert.deepEqual(getShopSubcategoryOptions('Jackets', [jackets, boots], products), [
    'Bomber Jackets',
    'Denim Jackets',
    'Leather Jackets',
    'Retired Group',
    'Winter Jackets',
  ]);
  assert.deepEqual(getShopSubcategoryOptions('Boots', [jackets, boots], products), ['Firm Ground']);
  // Hidden categories and other sports do not leak into the filter.
  assert.deepEqual(getShopSubcategoryOptions('Boots', [hidden], []), []);
  assert.ok(getShopSubcategoryOptions('All', [jackets, boots], products).includes('Firm Ground'));
  assert.ok(!getShopSubcategoryOptions('All', [hidden], []).includes('Secret'));
});

test('builds encoded shop links for a subcategory', () => {
  assert.equal(
    subcategoryShopHref('Jackets', 'Leather Jackets'),
    '/shop?cat=Jackets&sub=leather-jackets',
  );
  assert.equal(subcategoryShopHref('Jackets', ''), '/shop?cat=Jackets');
  assert.equal(subcategoryShopHref('', ''), '/shop');
});
