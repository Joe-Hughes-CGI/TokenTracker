class QuotaUnavailable extends Error {}

/**
 * @param {Pick<import('@microsoft/copilot-sdk', { with: { 'resolution-mode': 'import' } }).CopilotClient, 'getAuthStatus' | 'rpc'>} client
 * @returns {Promise<{label: string, detail: string}>}
 */
async function readUsage(client) {
  const auth = await client.getAuthStatus();
  if (!auth.isAuthenticated || !auth.login) {
    throw new QuotaUnavailable('Sign in to GitHub Copilot CLI with your work account, then refresh.');
  }

  const { quotaSnapshots } = await client.rpc.account.getQuota({});
  const quota = quotaSnapshots.premium_interactions;
  if (!quota) {
    throw new QuotaUnavailable('GitHub did not return a personal Copilot quota for this account.');
  }

  const remaining = quota.remainingPercentage;
  const hasPercentage = !quota.isUnlimitedEntitlement &&
    Number.isFinite(remaining) && remaining >= 0 && remaining <= 100;
  const hasCount = Number.isFinite(quota.usedRequests) && quota.usedRequests >= 0;
  const reset = quota.resetDate ? new Date(quota.resetDate) : undefined;
  const number = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
  const detail = [`Account: ${auth.login}`];
  if (reset && Number.isFinite(reset.getTime())) {
    detail.push(`Resets: ${reset.toLocaleString()}`);
  }

  if (hasPercentage) {
    const label = `${number.format(100 - remaining)}% used`;
    return { label, detail: [`Copilot included quota: ${label}`, ...detail].join('\n') };
  }

  if (quota.isUnlimitedEntitlement && hasCount) {
    const label = `${number.format(quota.usedRequests)} used`;
    return {
      label,
      detail: [`Reported Copilot usage: ${label}. No personal percentage was reported.`, ...detail].join('\n')
    };
  }

  throw new QuotaUnavailable('No usable personal quota was reported. Your organization may use a shared allowance.');
}

module.exports = { readUsage, QuotaUnavailable };

