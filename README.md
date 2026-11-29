<p align="center"><img src="docs/assets/banner.svg" alt="Precision Enforcer for Claude Code" width="100%"></p>

# Precision Enforcer for Claude Code

[العربية](README.ar.md) · English

![Tests](https://img.shields.io/badge/tests-16%2F16_passing-2ea44f)
![Claude Code Plugin](https://img.shields.io/badge/Claude_Code-Plugin-6B4EFF)
![No dependencies](https://img.shields.io/badge/runtime_dependencies-0-2ea44f)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Less ceremony. More signal. Same safety.**

Precision Enforcer is a defense-in-depth Claude Code plugin for teams that need concise responses without losing evidence, constraints, exact errors, safety warnings, or verification scope.

It does not rely on a reminder in a single `SKILL.md`. It combines a forced output style, per-turn policy reinforcement, and a local deterministic Stop gate. This makes the behavior more durable across long sessions and context compaction while keeping enforcement transparent and inspectable.

> [!IMPORTANT]
> Precision Enforcer improves measurable instruction adherence; it cannot make a probabilistic model perfectly deterministic or prove that every important meaning was preserved.

## Why use it?

Long answers are not automatically better answers. In engineering work, filler and repetition can hide the exact decision, evidence, blocker, or risk that matters. Precision Enforcer optimizes for **decision value per token** while explicitly protecting:

- correctness, safety, and authorization boundaries;
- exact commands, paths, identifiers, errors, numbers, and conditions;
- evidence and the honest scope of verification;
- useful progress updates and real blockers;
- requested artifacts such as code, reports, reviews, and documents.

## How it works

```mermaid
flowchart LR
    U[User prompt] --> R[Per-turn reinforcement]
    R --> M[(Session mode and budget)]
    M --> P[Forced system output style]
    P --> C[Claude composes]
    C --> G{Deterministic Stop gate}
    G -->|Pass| O[Deliver response]
    G -->|Violation| X[Precise correction request]
    X --> C
    C -->|Second stop: fail open| O
```

| Layer | Role | Why it exists |
|---|---|---|
| Forced output style | Installs the response policy at system-prompt level while preserving Claude Code's coding instructions | Stronger and more persistent than a user reminder |
| `UserPromptSubmit` hook | Reapplies the active mode and prose budget before every response | Resists instruction drift and context compaction |
| `Stop` hook | Locally checks prose length, filler openings, and duplicated paragraphs | Enforces objective constraints rather than trusting self-evaluation |
| Loop guard | Allows only one correction attempt | Prevents infinite Stop-hook loops |

All checks run locally. The plugin has no package dependencies and makes no network calls.

## Installation

### Recommended: install from the Claude Code marketplace

Choose **one** of the following methods. Commands beginning with `/` work only inside an interactive Claude Code session; do not paste them directly into PowerShell.

#### From PowerShell, Command Prompt, or a terminal

```powershell
claude plugin marketplace add https://github.com/D0shi-Eng/precision-enforcer-for-claude-code.git
claude plugin install precision-enforcer@doshi-precision-tools
```

#### From inside Claude Code

First start Claude Code with `claude`, then enter:

```text
/plugin marketplace add https://github.com/D0shi-Eng/precision-enforcer-for-claude-code.git
/plugin install precision-enforcer@doshi-precision-tools
/reload-plugins
```

The explicit HTTPS URL avoids SSH host-key configuration on new Windows installations. Do not add a backslash before `@`. Restart Claude Code if the new output style is not active in the current session.

### One-session trial

Clone the repository and point Claude Code to the plugin directory:

```powershell
git clone https://github.com/D0shi-Eng/precision-enforcer-for-claude-code.git
claude --plugin-dir ".\precision-enforcer-for-claude-code\plugins\precision-enforcer"
```

You can also download `precision-enforcer-plugin-v1.0.1.zip` from the GitHub Release and run it directly with Claude Code 2.1.128 or newer:

```powershell
claude --plugin-dir "C:\path\to\precision-enforcer-plugin-v1.0.1.zip"
```

See the [complete installation guide](docs/INSTALLATION.md) for upgrades, removal, troubleshooting, and conflict avoidance.

## Modes and commands

```text
/precision-enforcer:precision adaptive
/precision-enforcer:precision compact
/precision-enforcer:precision minimal
/precision-enforcer:precision budget 300
/precision-enforcer:precision off
```

| Mode | Prose budget | Best for |
|---|---:|---|
| `adaptive` | 420 words | Default engineering work |
| `compact` | 250 words | Focused implementation and review |
| `minimal` | 100 words | Short confirmations and narrow questions |
| `budget N` | 50–1500 words | Explicit per-session control |
| `off` | Disabled | Long-form writing or comparison testing |

The budget applies to conversational prose, not fenced code or the requested artifact itself. The selected mode is session-scoped.

## State graph

The enforced response policy uses five deliberate states:

```mermaid
stateDiagram-v2
    [*] --> SCOPE
    SCOPE --> ACQUIRE: define result, risk, evidence
    ACQUIRE --> COMPOSE: enough evidence for next decision
    COMPOSE --> AUDIT: answer is complete
    AUDIT --> COMPOSE: remove noise or restore meaning
    AUDIT --> SEND: precise, safe, evidence-preserving
    SEND --> [*]
```

1. **SCOPE** — identify the result, audience, constraints, evidence threshold, and risk.
2. **ACQUIRE** — collect only information needed for the next safe decision.
3. **COMPOSE** — lead with the result, then decisive evidence and required action.
4. **AUDIT** — remove repetition while preserving exact technical and safety details.
5. **SEND** — stop when another sentence would not change action, confidence, scope, or risk.

See [Architecture](docs/ARCHITECTURE.md) for component boundaries and failure behavior.

## Privacy and security

The plugin:

- reads standard Claude Code hook input from `stdin`;
- reads the final assistant message supplied to the Stop event;
- stores only session ID, mode, numeric budget, and update time;
- does **not** store prompts, responses, transcripts, credentials, secrets, or tool output;
- does **not** access the network, install dependencies, spawn subprocesses, mutate project files, or delete data;
- fails open on malformed input or internal failure, so it does not unexpectedly halt development.

Review the full [Security Policy](SECURITY.md) before enabling any plugin with hooks.

## Verification

Requirements: Node.js 18 or newer. No dependency installation is needed.

```powershell
npm test
npm run check
claude plugin validate .\plugins\precision-enforcer
claude plugin validate .
```

Release `v1.0.2` passed 10 deterministic policy tests, 6 hook-lifecycle checks (including symlink-replacement hardening), JavaScript syntax validation, JSON parsing, and Claude Code plugin validation. See the plugin's [release audit](plugins/precision-enforcer/AUDIT.md).

## Repository map

```text
.
├── .claude-plugin/marketplace.json   # Marketplace catalog
├── plugins/precision-enforcer/
│   ├── .claude-plugin/plugin.json    # Plugin manifest
│   ├── output-styles/                # Forced system-level policy
│   ├── hooks/                        # Reinforcement and Stop gate
│   ├── lib/                          # Pure policy and bounded state logic
│   ├── skills/precision/             # User mode command
│   └── tests/                        # Deterministic tests
├── docs/                             # Architecture and installation
└── .github/                          # CI and contribution templates
```

## Compatibility and conflicts

- Designed for Claude Code on Windows, macOS, and Linux.
- Direct ZIP loading requires Claude Code 2.1.128 or newer.
- Node.js must be available for the local hooks.
- Disable other plugins that force an output style or gate the same Stop event during comparison testing. Competing policies can produce confusing results.

## Contributing

Bug reports and focused pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md), preserve the no-network/no-dependency security posture, and include deterministic tests for policy changes.

## License

Licensed under the [MIT License](LICENSE). Precision Enforcer is an original implementation designed specifically for transparent, local, and measurable Claude Code response enforcement.
