import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filterShopProducts, readShopFilters } from '../src/lib/shop-filters.ts';

const products = [
  { id: 'a', name: 'Training Gloves', description: 'Grip for wet conditions', category: 'Football', subcategory: 'Goalkeeping Gloves', sizes: ['M'], colors: [{ name: 'Blue' }], price: 25, oldPrice: 40, stock: 2, featured: false },
  { id: 'b', name: 'Match Ball', description: '', category: 'Football', sizes: ['5'], colors: [{ name: 'Blue' }], price: 45, stock: 0, featured: true, createdAt: '2026-03-01' },
  { id: 'c', name: 'Cricket Gloves', description: '', category: 'Cricket', sizes: ['S', 'L'], colors: [{ name: 'Black' }], price: 32, stock: 1, featured: false, createdAt: '2026-05-01' },
];
products[1].subcategory = 'Match Balls';
products[2].subcategory = 'Batting Gloves';
const ids = (query) => filterShopProducts(products, readShopFilters(new URLSearchParams(query))).map(({ id }) => id);

test('combines search, sport, price, stock and sale', () => {
  assert.deepEqual(ids('q=GLOVES+wet&cat=Football&min=25&max=25&stock=1&sale=1'), ['a']);
  assert.deepEqual(ids('cat=Rugby'), []);
});

test('ORs sizes and colors within a facet, ANDs different facets', () => {
  assert.deepEqual(ids('size=M&size=L&color=Black'), ['c']);
  assert.deepEqual(ids('size=M&size=L&color=Black&color=Blue'), ['a', 'c']);
});

test('sorts featured, price and date without mutating the input', () => {
  assert.deepEqual(ids(''), ['b', 'a', 'c']);
  assert.deepEqual(ids('sort=price-high'), ['b', 'c', 'a']);
  assert.deepEqual(ids('sort=newest'), ['c', 'b', 'a']);
  assert.deepEqual(products.map(({ id }) => id), ['a', 'b', 'c']);
});

test('invalid numeric URL filters are ignored', () => {
  assert.deepEqual(ids('min=NaN&max=-5&sort=unknown'), ids(''));
});

test('filters by admin subcategory and ignores it when absent', () => {
  assert.deepEqual(ids('sub=goalkeeping-gloves'), ['a']);
  assert.deepEqual(ids('sub=Match+Balls'), ['b']);
  assert.deepEqual(ids('cat=Football&sub=match-balls'), ['b']);
  assert.deepEqual(ids('cat=Cricket&sub=match-balls'), []);
  assert.deepEqual(ids('sub=nope'), []);
  assert.equal(readShopFilters(new URLSearchParams('')).subcategory, '');
});
