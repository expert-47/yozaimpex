import assert from 'node:assert/strict';
import { test } from 'node:test';
import { describeAuthRedirectError } from '../src/lib/auth-errors.ts';

// The exact redirect Supabase Auth builds for a failed PKCE email link
// (internal/api/verify.go: 403 -> oauthErrorMap "access_denied", with
// error_code + error_description in the query string).
const EXPIRED_LINK = {
  error: 'access_denied',
  errorCode: 'otp_expired',
  errorDescription: 'Email link is invalid or has expired',
};

test('a failed email confirmation link is never reported as a Google problem', () => {
  const msg = describeAuthRedirectError(
    EXPIRED_LINK.error,
    EXPIRED_LINK.errorCode,
    EXPIRED_LINK.errorDescription
  );
  assert.match(msg, /email link is invalid or has expired/i);
  assert.doesNotMatch(msg, /google/i);
});

test('older error_code=403 shape with the expired description maps the same way', () => {
  const msg = describeAuthRedirectError('access_denied', '403', 'Email link is invalid or has expired');
  assert.match(msg, /email link is invalid or has expired/i);
  assert.doesNotMatch(msg, /google/i);
});

test('an already-confirmed account gets a sign-in nudge', () => {
  const msg = describeAuthRedirectError('access_denied', 'user_already_confirmed', 'User already confirmed');
  assert.match(msg, /already confirmed/i);
  assert.doesNotMatch(msg, /google/i);
});

test('bare access_denied (cancelled Google consent) keeps the original message', () => {
  const msg = describeAuthRedirectError('access_denied', null, null);
  assert.equal(msg, 'Google sign-in was cancelled. You can try again when you’re ready.');
});

test('oauth-flavoured descriptions still map to the Google message', () => {
  const msg = describeAuthRedirectError('access_denied', null, 'user_cancelled_oauth');
  assert.match(msg, /google sign-in was cancelled/i);
});

test('missing_code and oauth_failed keep their dedicated messages', () => {
  assert.match(describeAuthRedirectError('missing_code', null, null), /sign-in link is invalid/i);
  assert.match(describeAuthRedirectError('oauth_failed', null, null), /finish signing you in/i);
});

test('account_suspended keeps its dedicated message', () => {
  assert.match(describeAuthRedirectError('account_suspended', null, null), /suspended/i);
});

test('unclassifiable errors fall back to a neutral message', () => {
  const msg = describeAuthRedirectError('access_denied', 'server_error', 'Internal error');
  assert.doesNotMatch(msg, /google/i);
  assert.ok(msg.length > 0);
  const generic = describeAuthRedirectError(null, null, null);
  assert.match(generic, /couldn’t complete sign-in/i);
});
