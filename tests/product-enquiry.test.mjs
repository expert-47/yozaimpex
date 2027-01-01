import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildEnquiryHref,
  buildEnquiryMessage,
  parseEnquiryDetails,
} from '../src/lib/product-enquiry.ts';

test('builds a contact URL carrying the product and selected options', () => {
  const href = buildEnquiryHref({
    name: 'Pace Cricket Bat',
    price: 129.5,
    colour: 'Natural',
    size: 'SH',
    quantity: 2,
  });
  assert.ok(href.startsWith('/contact?'));
  const params = new URLSearchParams(href.split('?')[1]);
  assert.equal(params.get('product'), 'Pace Cricket Bat');
  assert.equal(params.get('colour'), 'Natural');
  assert.equal(params.get('size'), 'SH');
  assert.equal(params.get('qty'), '2');
  assert.equal(params.get('price'), '129.5');
});

test('omits default quantity and invalid or missing price', () => {
  assert.equal(buildEnquiryHref({ name: 'Match Ball' }), '/contact?product=Match+Ball');
  const href = buildEnquiryHref({ name: 'Match Ball', quantity: 1, price: Number.NaN });
  assert.equal(new URLSearchParams(href.split('?')[1]).has('qty'), false);
  assert.equal(new URLSearchParams(href.split('?')[1]).has('price'), false);
});

test('parses enquiry details and ignores unknown or invalid values', () => {
  const empty = parseEnquiryDetails(new URLSearchParams('qty=3&price=40'));
  assert.deepEqual(empty, {});
  const details = parseEnquiryDetails(
    new URLSearchParams('product=Training+Gloves&colour=Black&size=M&qty=3&price=24.5')
  );
  assert.deepEqual(details, {
    product: 'Training Gloves',
    colour: 'Black',
    size: 'M',
    qty: 3,
    price: 24.5,
  });
});

test('pre-fills a helpful enquiry message with variant, quantity and GBP price', () => {
  assert.equal(buildEnquiryMessage({}), '');
  assert.match(
    buildEnquiryMessage({ product: 'Training Gloves' }),
    /enquire about ordering Training Gloves\. Please confirm availability/
  );
  const msg = buildEnquiryMessage({
    product: 'Training Gloves',
    colour: 'Black',
    size: 'M',
    qty: 3,
    price: 24.5,
  });
  assert.match(msg, /Training Gloves \(Black \/ M, Qty 3, £24\.50\)/);
});
