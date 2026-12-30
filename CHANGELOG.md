# Changelog

All notable changes are documented here.

## [Unreleased]

### Changed (CI)

- CI actions moved to `checkout@v7` / `setup-node@v7`.

## [1.0.3] - 2026-11-29

### Fixed

- Hook stdin is now collected as raw bytes and decoded once. Previously a multi-byte UTF-8 character (for example Arabic text) split across pipe chunks was corrupted, which could skew word counts and filler detection.
- A corrupt or unreadable state file now falls back to the default policy instead of throwing and silently disabling both reinforcement and the Stop gate.
- A failed state write no longer drops the per-turn reinforcement; the requested mode is still applied for that turn.

### Fixed (CI)

- `npm test` failed on Windows for Node 18 and 20 because PowerShell does not expand `*.test.mjs`; test files are now listed explicitly.
- CI actions moved to `checkout@v5` / `setup-node@v5` (Node 20 action runtime deprecated).

### Added

- Session state files untouched for 30 days are pruned automatically.
- `tests/io-state.test.mjs` with 6 robustness tests; shared `lib/io.mjs` input reader.
- CI covers Node 24; Dependabot keeps GitHub Actions up to date.

### Verified

- 22 of 22 tests passed; 8 of 8 syntax checks passed; `claude plugin validate` passed for the marketplace and plugin.

## [1.0.2] - 2026-11-29

### Security

- State writes now go through an exclusive temp file and atomic rename, closing a symlink race between the check and the write.
- State reads open with `O_NOFOLLOW` where supported and re-check size after reading.
- A relative `CLAUDE_CONFIG_DIR` is ignored instead of resolving state against the working directory.
- CI checkout no longer persists the GitHub token.

### Changed

- `~~~` fenced code is excluded from the prose budget, like ``` fences.
- CI runs on push and pull request to `main` and `develop`, with a timeout and concurrency guard.

### Verified

- 16 of 16 tests passed; 6 of 6 syntax checks passed.

## [1.0.1] - 2026-09-03

### Changed

- Simplified public licensing language and removed obsolete comparison references.
- Clarified HTTPS-first installation instructions for Windows users.

### Verified

- 14 of 14 tests passed.
- Plugin and marketplace manifests passed Claude Code validation.

## [1.0.0] - 2026-09-03

### Added

- Forced Claude Code output style with preserved coding instructions.
- Per-turn adaptive, compact, minimal, custom-budget, and off modes.
- Deterministic Stop gate for prose budget, filler openings, and duplicate paragraphs.
- One-attempt correction guard to prevent Stop-hook loops.
- Bounded, validated, session-scoped local state.
- Nine policy tests and five hook-lifecycle integration checks.
- Claude Code marketplace manifest and bilingual documentation.
