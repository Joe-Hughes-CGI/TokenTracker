const vscode = require('vscode');
const { readUsage, QuotaUnavailable } = require('./quota.cjs');

/** @param {vscode.ExtensionContext} context */
function activate(context) {
  const item = vscode.window.createStatusBarItem('copilotQuotaStatus.usage', vscode.StatusBarAlignment.Right, 90);
  const log = vscode.window.createOutputChannel('Copilot Quota');
  item.name = 'Copilot Quota';
  item.command = 'copilotQuotaStatus.refresh';
  item.text = '$(copilot) Usage...';
  item.tooltip = 'Fetching Copilot usage';
  item.show();

  let busy = false;
  let disposed = false;
  /** @type {Awaited<ReturnType<typeof readUsage>> | undefined} */
  let lastUsage;
  let lastUpdated = '';

  async function refresh() {
    if (busy || disposed) return;
    busy = true;
    /** @type {import('@microsoft/copilot-sdk', { with: { 'resolution-mode': 'import' } }).CopilotClient | undefined} */
    let client;
    try {
      const { CopilotClient, RuntimeConnection } = await import('@microsoft/copilot-sdk');
      if (disposed) return;
      client = new CopilotClient({
        mode: 'coding-agent',
        runtime: RuntimeConnection.forSpawnedStdio({ workingDirectory: context.extensionPath }),
        github: { useLoggedInUser: true }
      });
      await client.start();
      const usage = await readUsage(client);
      if (disposed) return;
      lastUsage = usage;
      lastUpdated = new Date().toLocaleString();
      item.text = `$(copilot) ${usage.label}`;
      item.tooltip = `${usage.detail}\nUpdated: ${lastUpdated}\nClick to refresh`;
    } catch (error) {
      if (disposed) return;
      // Avoid recording SDK errors verbatim: they can include authentication or runtime details.
      const message = error instanceof QuotaUnavailable
        ? error.message
        : 'Could not read quota from the Copilot SDK. Check your Copilot CLI sign-in and organization policy.';
      log.appendLine(message);
      item.text = lastUsage ? `$(copilot) ${lastUsage.label} (stale)` : '$(copilot) Usage unavailable';
      item.tooltip = lastUsage
        ? `${lastUsage.detail}\nLast updated: ${lastUpdated}\n${message}\nClick to retry`
        : `${message}\nClick to retry`;
    } finally {
      try {
        if (client) await client.stop();
      } catch {
        if (!disposed) log.appendLine('Could not shut down the Copilot SDK runtime cleanly.');
      } finally {
        busy = false;
      }
    }
  }

  const timer = setInterval(() => { void refresh(); }, 5 * 60 * 1000);
  context.subscriptions.push(
    { dispose: () => { disposed = true; clearInterval(timer); } },
    item,
    log,
    vscode.commands.registerCommand('copilotQuotaStatus.refresh', refresh)
  );
  void refresh();
}

module.exports = { activate };
