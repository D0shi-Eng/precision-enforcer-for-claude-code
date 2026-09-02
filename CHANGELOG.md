# Changelog

All notable changes are documented here.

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
