import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GUIDE_POSTS } from '../src/data/guides.ts';
import { blogCategory, prepareBlogArticle, relatedBlogPosts } from '../src/lib/blog-utils.ts';

const post = (id, slug, title, tags = [], published = true) => ({ id, slug, title, tags, published });

test('creates a table of contents and stable anchors while keeping article copy and links', () => {
  const html = '<p>Read <a href="/shop">the shop</a>.</p><h2>Fit &amp; comfort</h2><h3>What&#39;s next?</h3><h2 id="custom">Already linked</h2>';
  const result = prepareBlogArticle(html);
  assert.deepEqual(result.headings, [
    { id: 'fit-comfort', text: 'Fit & comfort', level: 2 },
    { id: 'what-s-next', text: "What's next?", level: 3 },
    { id: 'custom', text: 'Already linked', level: 2 },
  ]);
  assert.ok(result.html.startsWith('<p>Read <a href="/shop">the shop</a>.</p>'));
  assert.match(result.html, /<h2 id="fit-comfort">Fit &amp; comfort<\/h2>/);
  assert.match(result.html, /<h3 id="what-s-next">What&#39;s next\?<\/h3>/);
  assert.match(result.html, /<h2 id="custom">Already linked<\/h2>/);
});

test('handles duplicate headings, existing anchors, nested formatting and heading case', () => {
  const result = prepareBlogArticle('<H2 title="A > B">Café <strong>fit</strong></H2><h2>Café fit</h2><h3 id="cafe-fit">Another</h3><h2>!!!</h2><h2></h2>');
  assert.deepEqual(result.headings, [
    { id: 'cafe-fit', text: 'Café fit', level: 2 },
    { id: 'cafe-fit-2', text: 'Café fit', level: 2 },
    { id: 'cafe-fit-3', text: 'Another', level: 3 },
    { id: 'section', text: '!!!', level: 2 },
  ]);
  assert.match(result.html, /<H2 title="A > B" id="cafe-fit">Café <strong>fit<\/strong><\/H2>/);
  assert.match(result.html, /<h3 id="cafe-fit-3">Another<\/h3>/);
  assert.match(result.html, /<h2><\/h2>/);
  assert.equal(prepareBlogArticle('<h2>Top</h2>').headings[0].id, 'top-2');
});

test('wraps each wide table in a labelled, keyboard-scrollable region', () => {
  const result = prepareBlogArticle('<p>Before</p><table class="size"><thead><tr><th>Size</th></tr></thead><tbody><tr><td>3</td></tr></tbody></table><p>After</p>');
  assert.equal(result.headings.length, 0);
  assert.equal((result.html.match(/data-blog-table role="region" aria-label="Scrollable table" tabindex="0"/g) || []).length, 1);
  assert.match(result.html, /<span data-blog-table-hint>Swipe to see the full table →<\/span><table class="size">/);
  assert.ok(result.html.endsWith('</table></div><p>After</p>'));
  assert.deepEqual(prepareBlogArticle(''), { html: '', headings: [] });
});

test('extracts real guide headings and makes real size charts scrollable without dropping content', () => {
  const guide = GUIDE_POSTS.find(({ slug }) => slug === 'what-size-cricket-bat-do-i-need');
  const result = prepareBlogArticle(guide.contentHtml);
  assert.deepEqual(result.headings.map(({ id }) => id), ['junior-cricket-bat-size-chart', 'how-to-check-the-fit', 'when-to-size-up', 'willow-type-for-juniors']);
  assert.match(result.html, /<h2 id="junior-cricket-bat-size-chart">Junior cricket bat size chart<\/h2>/);
  assert.match(result.html, /data-blog-table role="region"/);
  assert.match(result.html, /<td>Size 3<\/td>/);
  assert.match(result.html, /href="\/blog\/how-to-knock-in-a-cricket-bat"/);
  assert.equal(result.html.replace(/<[^>]+>/g, '').replace(/Swipe to see the full table →/g, ''), guide.contentHtml.replace(/<[^>]+>/g, ''));
});

test('recommends same-topic published stories first, excluding the current post and empty slugs', () => {
  const current = post('current', 'current', 'Cricket guide', ['cricket']);
  const posts = [
    post('training', 'training', 'Training guide', ['training']),
    post('draft', 'draft', 'Cricket draft', ['cricket'], false),
    post('other', 'other', 'Cricket other', ['cricket']),
    post('empty', '', 'Cricket empty', ['cricket']),
    current,
    post('last', 'last', 'More cricket', ['cricket']),
  ];
  assert.deepEqual(relatedBlogPosts(posts, current).map(({ id }) => id), ['other', 'last', 'training']);
  assert.deepEqual(relatedBlogPosts(posts, current, 1).map(({ id }) => id), ['other']);
  assert.deepEqual(relatedBlogPosts(posts, current, 0), []);
  assert.deepEqual(relatedBlogPosts([current], current), []);
  assert.equal(blogCategory(current), 'Cricket');
});
