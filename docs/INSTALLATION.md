# Installation and operations

[العربية](INSTALLATION.ar.md) · English

## Prerequisites

- Claude Code installed and working.
- Node.js 18 or newer available on `PATH`.
- Claude Code 2.1.128 or newer when loading the release ZIP directly.

## Recommended persistent installation

### Option A: from PowerShell or another terminal

Run these as normal terminal commands. They do not begin with `/`:

```powershell
claude plugin marketplace add https://github.com/D0shi-Eng/precision-enforcer-for-claude-code.git
claude plugin install precision-enforcer@doshi-precision-tools
```

Then start Claude Code with `claude` and run `/reload-plugins` if needed.

### Option B: from an interactive Claude Code session

1. Start Claude Code by running `claude` in your terminal.
2. At Claude Code's prompt—not at the PowerShell prompt—add this repository as a marketplace:

   ```text
   /plugin marketplace add https://github.com/D0shi-Eng/precision-enforcer-for-claude-code.git
   ```

3. Install the plugin:

   ```text
   /plugin install precision-enforcer@doshi-precision-tools
   ```

4. Run `/reload-plugins`, or restart Claude Code when the forced output style is not visible in the current session.
5. Confirm the default mode:

   ```text
   /precision-enforcer:precision adaptive
   ```

The explicit HTTPS URL avoids SSH host-key configuration on new Windows installations. Do not escape `@` in the plugin identifier. The correct value is `precision-enforcer@doshi-precision-tools`.

## Temporary evaluation

### From source

```powershell
git clone https://github.com/D0shi-Eng/precision-enforcer-for-claude-code.git
claude --plugin-dir ".\precision-enforcer-for-claude-code\plugins\precision-enforcer"
```

### From the release archive

Download `precision-enforcer-plugin-v1.0.1.zip` from Releases, then run:

```powershell
claude --plugin-dir "C:\path\to\precision-enforcer-plugin-v1.0.1.zip"
```

This trial lasts for the launched Claude Code session and is ideal for A/B comparison.

## Choosing a mode

- Start with `adaptive` for normal engineering work.
- Use `compact` when the output is still longer than useful.
- Use `minimal` only for narrow tasks; it may require the safety override to exceed 100 words.
- Use `budget N` when a team or workflow has a specific prose limit.
- Use `off` for long-form documents or to compare baseline Claude behavior.

## Upgrade

Refresh the marketplace and update the plugin from Claude Code's `/plugin` interface. Review `CHANGELOG.md` and `SECURITY.md` before adopting a major version.

## Disable or remove

Open `/plugin`, select `precision-enforcer`, then disable or uninstall it. Restart Claude Code to remove the forced output style from a current session.

Session state contains no conversation content. If you choose to remove it manually after uninstalling, it is located under:

```text
$CLAUDE_CONFIG_DIR/.precision-enforcer/sessions/
```

Do not delete this directory while Claude Code is actively processing a request.

## Troubleshooting

### The command is not found

- Confirm the plugin is enabled under `/plugin`.
- Restart Claude Code after installation.
- Use the fully qualified command: `/precision-enforcer:precision adaptive`.

### Responses are still long

- Select `compact` or a custom budget.
- Check whether another plugin forces a competing output style.
- Remember that fenced code and requested artifacts are intentionally excluded from the conversational prose budget.

### Too many correction attempts

The gate allows only one correction for each response. If behavior looks repetitive, disable other Stop hooks and retest this plugin alone.

### Hooks do not start

Confirm `node --version` works in the same terminal used to start Claude Code. Then run the repository tests and validation commands from the main README.
