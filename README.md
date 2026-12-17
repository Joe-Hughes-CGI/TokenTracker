# Copilot Quota Status

A VS Code desktop extension that displays your GitHub Copilot usage in the status bar. It refreshes every five minutes; click the item to refresh immediately. Hover over it to see the account, last update and reset date when available.

The display uses the Copilot SDK's experimental quota API, not the VS Code hover. It shows a percentage when a capped personal allowance is reported, or a usage count for an uncapped allowance. Organization-wide budgets and other limits are not shown. Some work accounts or policies may not expose a usable personal figure. If refresh fails, the last reading is marked stale.

## Requirements

- VS Code desktop 1.147 or later.
- Node.js 20.19 or later on the 20.x line, or 22.12 or later.
- A GitHub Copilot account and [GitHub Copilot CLI](https://docs.github.com/en/copilot/how-tos/copilot-cli/set-up-copilot-cli/install-copilot-cli), signed in with the account whose usage you want to see. In a terminal, run `copilot` and use `/login` if needed. The CLI sign-in is separate from VS Code's sign-in.

The extension uses the locally signed-in CLI account to request quota information from GitHub. It doesn't request a personal access token or organization-admin permissions. Organization policies and SDK telemetry settings still apply.

## Run from source

1. Clone the repository and open its folder in VS Code.
2. In the VS Code terminal, run `npm ci`.
3. Press **F5** and choose **Run Copilot Quota Status**. The item appears in the bottom status bar of the new Extension Development Host window.

Run `npm run check` for type checking and `npm test` for the focused tests.

## Build an installer

On Windows x64, after `npm ci`, run:

```powershell
npm exec --yes --package=@vscode/vsce -- vsce package --target win32-x64
```

In VS Code, use **Extensions: Install from VSIX...** in the Command Palette and select the generated `.vsix` file. Generated installers and `node_modules` are ignored by Git; build the installer on the target platform to include its native runtime dependencies.

If the item says **Usage unavailable**, hover over it for the reason. Check that the CLI is signed in to the intended account and that your organization permits Copilot access. The **Copilot Quota** output channel contains additional status messages.

## Sharing and licence

Do not commit credentials, tokens, local environment files or generated installers. This project is currently marked `UNLICENSED`; agree a licence and distribution terms with the owner before sharing it beyond your organization.
