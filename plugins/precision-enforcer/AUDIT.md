# Release Audit

Release: `precision-enforcer` 1.0.3
Date: 2026-11-29

## Verified

- Claude Code plugin manifest validation: passed with Claude Code 2.1.332 (marketplace and plugin).
- JavaScript syntax checks: 8 of 8 files passed.
- Deterministic policy tests: 10 of 10 passed.
- Hook lifecycle integration checks: 6 of 6 passed from `tests/hooks.test.mjs`.
- Verified lifecycle: compact-mode reinforcement, over-budget Stop block, single correction bypass, off-mode reinforcement, and off-mode gate bypass.
- Input/state robustness checks: 6 of 6 passed from `tests/io-state.test.mjs` (UTF-8 split across stdin chunks, oversized input, corrupt state fallback, unwritable state directory, stale-state pruning, malformed JSON).
- Symlink-replacement check: a planted state symlink is replaced, not followed.
- Plugin JSON files parse successfully.
- Skill folder and frontmatter names are valid.
- All referenced local files exist inside the plugin.

## Security inspection

- No network APIs or remote endpoints.
- No subprocess creation from plugin JavaScript.
- No package dependencies or install scripts.
- No project-file mutation.
- The only deletion is pruning this plugin's own session files (strict name pattern, regular files only, untouched for 30 days) inside its state directory.
- State is limited to mode, numeric budget, and timestamp.
- Session IDs use a strict allowlist; state size is bounded; symbolic-link state targets are rejected; writes use exclusive temp files and atomic rename.
- Hook failures allow Claude Code to continue rather than blocking work unexpectedly.
- Stop correction is limited to one attempt to prevent loops.

## Known limits

- A deterministic surface checker cannot prove factual accuracy or semantic completeness.
- The word budget is applied to conversational prose and excludes fenced code; unusual artifact formats may require `off` mode.
- The forced output style affects every response while the plugin is enabled. Disable other plugins that force an output style during comparison testing to prevent competing policies.
- No live model call was made during the audit; runtime verification covered plugin parsing, local policy logic, hook JSON input/output, and lifecycle decisions.
