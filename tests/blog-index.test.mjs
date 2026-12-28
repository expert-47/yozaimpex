import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  ALL_BLOG_CATEGORIES,
  blogCategories,
  blogCategory,
  blogFallbackImage,
  blogReadingTime,
  filterBlogPosts,
  formatBlogDate,
} from '../src/lib/blog-utils.ts';

const posts = [
  { id: '1', title: 'Junior Cricket Bat Size Guide', excerpt: 'Choosing the right size by height.', contentHtml: '<p>Willow and junior cricket.</p>', authorName: 'Yozaimpex Editorial', tags: ['cricket', 'buying guide'] },
  { id: '2', title: 'Gym Glove Size Guide', excerpt: 'Measure your palm.', contentHtml: '<p>Training gloves and grip.</p>', authorName: 'Yozaimpex Editorial', tags: ['training', 'gym gloves'] },
  { id: '3', title: 'Cold Weather Running', excerpt: 'Layers for winter.', contentHtml: '<p>Running in the rain.</p>', authorName: 'Guest Writer', tags: ['running'] },
  { id: '4', title: 'Behind the Scenes', excerpt: 'A look at the squad.', contentHtml: '', authorName: 'Yozaimpex', tags: ['GEAR'] },
];

const ids = (items) => items.map(({ id }) => id);

test('derives stable topic filters from tags and titles without duplicates', () => {
  assert.deepEqual(blogCategories(posts), ['Cricket', 'Training', 'Running', 'Gear']);
  assert.equal(blogCategory({ title: 'How to train', tags: [] }), 'Training');
  assert.equal(blogCategory({ title: 'A new story', tags: [] }), 'Journal');
  assert.equal(blogCategory({ title: 'A new story', tags: ['gear', 'GEAR'] }), 'Gear');
  assert.equal(blogCategory({ title: 'A new story', tags: ['basketball'] }), 'Basketball');
});

test('searches titles, excerpts, tags, authors and article text and combines with topics', () => {
  assert.deepEqual(ids(filterBlogPosts(posts, ALL_BLOG_CATEGORIES, '  junior  size ')), ['1']);
  assert.deepEqual(ids(filterBlogPosts(posts, ALL_BLOG_CATEGORIES, 'willow')), ['1']);
  assert.deepEqual(ids(filterBlogPosts(posts, ALL_BLOG_CATEGORIES, 'guest')), ['3']);
  assert.deepEqual(ids(filterBlogPosts(posts, 'Training', 'glove')), ['2']);
  assert.deepEqual(ids(filterBlogPosts(posts, 'Running', 'glove')), []);
  assert.deepEqual(ids(filterBlogPosts(posts, 'Cricket', '')), ['1']);
  assert.deepEqual(ids(filterBlogPosts(posts, ALL_BLOG_CATEGORIES, '')), ['1', '2', '3', '4']);
});

test('formats dates consistently and estimates reading time from article content', () => {
  assert.equal(formatBlogDate('2026-02-03T09:00:00.000Z'), '3 Feb 2026');
  assert.equal(formatBlogDate('not-a-date'), '');
  assert.equal(formatBlogDate(''), '');
  assert.equal(blogReadingTime(''), null);
  assert.equal(blogReadingTime('<p>One &amp; two.</p>'), 1);
  assert.equal(blogReadingTime(`<p>${Array(201).fill('word').join(' ')}</p>`), 2);
});

test('uses relevant local fallback covers while keeping topics distinct', () => {
  assert.equal(blogFallbackImage(posts[0], true), '/hero-cricket.jpg');
  assert.equal(blogFallbackImage(posts[0]), '/journal-cricket.jpg');
  assert.equal(blogFallbackImage({ title: 'Cricket Kit List for Beginners', tags: ['cricket'] }), '/hero-all-sports.jpg');
  assert.equal(blogFallbackImage({ title: 'How to Knock In a Cricket Bat', tags: ['cricket'] }), '/hero-cricket.jpg');
  assert.equal(blogFallbackImage(posts[1]), '/journal-training.jpg');
  assert.equal(blogFallbackImage(posts[2]), '/journal-running.jpg');
  assert.equal(blogFallbackImage(posts[3]), '/hero-team-balls.jpg');
});
