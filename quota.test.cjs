const assert = require('node:assert/strict');
const test = require('node:test');
const { readUsage, QuotaUnavailable } = require('./quota.cjs');

function client(quota) {
  return {
    getAuthStatus: async () => ({ isAuthenticated: true, login: 'work-user' }),
    rpc: { account: { getQuota: async () => ({ quotaSnapshots: { premium_interactions: quota } }) } }
  };
}

test('shows percent used for a capped allowance', async () => {
  const usage = await readUsage(client({ remainingPercentage: 72, isUnlimitedEntitlement: false }));
  assert.equal(usage.label, '28% used');
  assert.match(usage.detail, /Account: work-user/);
});

test('shows reported usage, not a percent, for an uncapped seat', async () => {
  const usage = await readUsage(client({ remainingPercentage: 100, isUnlimitedEntitlement: true, usedRequests: 42 }));
  assert.equal(usage.label, '42 used');
});

test('does not present a missing or invalid allowance as zero usage', async () => {
  await assert.rejects(readUsage(client()), QuotaUnavailable);
  await assert.rejects(readUsage(client({ remainingPercentage: -1 })), QuotaUnavailable);
});

test('asks for sign-in without attempting a quota request', async () => {
  await assert.rejects(
    readUsage({ getAuthStatus: async () => ({ isAuthenticated: false }) }),
    /Sign in to GitHub Copilot CLI/
  );
});
