import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { runInThisContext } from 'node:vm';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';
import {
  hasRealAddress,
  hasRealEmail,
  hasRealPhone,
  phoneHref,
} from '../src/lib/contact-utils.ts';

const email = 'hello@yozaimpex.com';
const phone = '07474 209954';
const address = '167–169 Great Portland Street, 5th Floor, London, W1W 5PF';
const hours = 'Mon–Sat, 9am–7pm';
const require = createRequire(import.meta.url);
const footerSource = readFileSync(new URL('../src/components/Footer.tsx', import.meta.url), 'utf8');
const footerJs = ts.transpileModule(footerSource, {
  compilerOptions: {
    jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.CommonJS,
    esModuleInterop: true,
  },
}).outputText;
const footerFactory = runInThisContext(`(function(require, module, exports) { ${footerJs}\n})`, {
  filename: 'Footer.tsx',
});

function renderFooter(overrides = {}) {
  const siteContent = {
    tagline: 'Test tagline',
    contactEmail: email,
    contactPhone: phone,
    contactAddress: address,
    contactHours: hours,
    ...overrides,
  };
  const mocks = {
    'next/link': ({ href, children }) => React.createElement('a', { href }, children),
    'next/navigation': { usePathname: () => '/' },
    '@/components/BrandLogo': { BrandLogo: () => null },
    '@/components/MotionPrimitives': {
      MagneticButton: ({ children, ...props }) => React.createElement('button', props, children),
    },
    '@/components/SocialIcons': { SocialLinks: () => null },
    '@/lib/site-config': {
      categoryPath: (slug) => `/${slug}`,
      hasRealAddress,
      hasRealPhone,
      phoneHref,
    },
    '@/context/AuthContext': { useAuth: () => ({ user: null }) },
    '@/context/StoreContext': { useStore: () => ({ showToast() {}, categories: [], siteContent }) },
  };
  const compiledModule = { exports: {} };
  footerFactory((name) => mocks[name] ?? require(name), compiledModule, compiledModule.exports);
  return renderToStaticMarkup(React.createElement(compiledModule.exports.Footer));
}

test('normalises UK phone links and preserves already-international formats', () => {
  assert.equal(phoneHref(phone), 'tel:+447474209954');
  assert.equal(phoneHref('020 7946 0958'), 'tel:+442079460958');
  assert.equal(phoneHref('+44 (0) 7474-209954'), 'tel:+447474209954');
  assert.equal(phoneHref('+44 7474 209954'), 'tel:+447474209954');
  assert.equal(phoneHref('447474209954'), 'tel:+447474209954');
  assert.equal(phoneHref('0044 7474 209954'), 'tel:+447474209954');
  assert.equal(phoneHref('+1 (202) 555-0148'), 'tel:+12025550148');
});

test('rejects empty and placeholder contact details', () => {
  for (const value of [undefined, null, '', '   ', '+00 000 000 0000', '00000000000', '11111111111', '1234']) {
    assert.equal(hasRealPhone(value), false);
  }
  for (const value of [undefined, null, '', '   ', '123 Sample Street', 'Your City', 'Placeholder address']) {
    assert.equal(hasRealAddress(value), false);
  }
  assert.equal(hasRealPhone(phone), true);
  assert.equal(hasRealAddress(address), true);
  assert.equal(hasRealEmail(email), true);
});

test('footer displays the stored phone, tap-to-call link, address and verified email in order', () => {
  const html = renderFooter();
  const emailLink = `<a href="mailto:${email}">${email}</a>`;
  const phoneLink = `<a href="tel:+447474209954">${phone}</a>`;
  assert.ok(html.includes(emailLink));
  assert.ok(html.includes(phoneLink));
  assert.ok(html.includes(address));
  assert.ok(html.indexOf(emailLink) < html.indexOf(phoneLink));
  assert.ok(html.indexOf(phoneLink) < html.indexOf(address));
  assert.ok(html.indexOf(address) < html.indexOf(hours));

  const alternate = renderFooter({ contactPhone: '020 7946 0958' });
  assert.ok(alternate.includes('<a href="tel:+442079460958">020 7946 0958</a>'));
  assert.ok(!alternate.includes('tel:+447474209954'));
});

test('footer hides invalid phone and address independently without hiding email or hours', () => {
  const noPhone = renderFooter({ contactPhone: '+00 000 000 0000' });
  assert.ok(!noPhone.includes('tel:'));
  assert.ok(!noPhone.includes('+00 000 000 0000'));
  assert.ok(noPhone.includes(address));

  const noAddress = renderFooter({ contactAddress: '123 Sample Street' });
  assert.ok(noAddress.includes(`href="tel:+447474209954"`));
  assert.ok(!noAddress.includes('Sample Street'));

  const empty = renderFooter({ contactPhone: '', contactAddress: ' ' });
  assert.ok(!empty.includes('tel:'));
  assert.ok(!empty.includes(address));
  assert.ok(empty.includes(`href="mailto:${email}"`));
  assert.ok(empty.includes(hours));
});
