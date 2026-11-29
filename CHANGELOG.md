# Changelog

All notable changes are documented here.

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
