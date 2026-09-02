# Security

Precision Enforcer runs two local Node.js hooks. Review them before enabling the plugin.

## Capabilities

- Reads Claude Code hook JSON from standard input.
- Reads the final assistant message supplied by the Stop event.
- Stores only session ID, mode, budget, and update time under Claude's configuration directory.
- Returns hook JSON through standard output.

## Explicit non-capabilities

- No network access.
- No subprocess execution from plugin code.
- No dependency installation.
- No prompt, response, transcript, credential, environment-secret, or tool-output storage.
- No project-file mutation.
- No deletion or cleanup commands.

## Failure behavior

Hooks fail open: malformed input, invalid state, unavailable storage, or an internal error allows Claude Code to continue. A Stop violation is blocked at most once because `stop_hook_active` bypasses a second block. This prevents infinite correction loops.

## State safety

Session IDs are accepted only when they match a strict ASCII allowlist. State files have a small size cap, contain a fixed JSON schema, and reject symbolic-link targets. Values are validated again when read.

## Limitations

The deterministic gate measures surface properties such as prose length, filler openings, and duplicate paragraphs. It cannot prove semantic completeness or factual correctness. The system-level policy remains responsible for those judgments.

