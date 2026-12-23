const assert = require('node:assert/strict');
const { test } = require('node:test');
const { AutomationExercise } = require('../support/automation-exercise');

test('disposable account cleanup works without a logged-in page', async () => {
  let submitted;
  const shop = new AutomationExercise({
    request: {
      delete: async (url, options) => {
        submitted = { url, form: options.form };
        return { ok: () => true, status: () => 200, json: async () => ({ responseCode: 200, message: 'Account deleted!' }) };
      },
    },
  });
  shop.accountPending = true;
  shop.accountCreated = true;

  await shop.cleanup();

  assert.equal(submitted.url, 'https://automationexercise.com/api/deleteAccount');
  assert.deepEqual(submitted.form, { email: shop.email, password: shop.password });
  assert.equal(shop.accountPending, false);
});

test('account cleanup failure is surfaced rather than marked as success', async () => {
  const shop = new AutomationExercise({
    request: {
      delete: async () => ({
        ok: () => true,
        status: () => 200,
        json: async () => ({ responseCode: 404, message: 'Account not found!' }),
      }),
    },
  });
  shop.accountPending = true;
  shop.accountCreated = true;

  await assert.rejects(() => shop.cleanup());
  assert.equal(shop.accountPending, true);
});

test('account cleanup retries a transient service failure', async () => {
  let attempts = 0;
  const shop = new AutomationExercise({
    request: {
      delete: async () => {
        attempts++;
        return attempts === 1
          ? { ok: () => false, status: () => 503 }
          : { ok: () => true, status: () => 200, json: async () => ({ responseCode: 200, message: 'Account deleted!' }) };
      },
    },
  });
  shop.accountPending = true;
  shop.accountCreated = true;

  await shop.cleanup();

  assert.equal(attempts, 2);
  assert.equal(shop.accountPending, false);
});
