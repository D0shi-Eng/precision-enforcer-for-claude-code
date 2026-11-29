# Architecture

[العربية](ARCHITECTURE.ar.md) · English

## Design goal

Precision Enforcer makes the parts of concise-response behavior that can be measured deterministic, while leaving semantic judgment to Claude's system-level policy. The design deliberately separates instruction, reinforcement, measurement, and state.

## Components

```mermaid
flowchart TB
    subgraph Claude_Code[Claude Code]
      UP[UserPromptSubmit event]
      SP[System prompt plus forced output style]
      LM[Claude response generation]
      ST[Stop event]
    end

    subgraph Plugin[Precision Enforcer plugin]
      RH[reinforce.mjs]
      SG[stop-gate.mjs]
      PL[policy.mjs]
      SS[state.mjs]
      CMD[precision command]
    end

    CMD --> SS
    UP --> RH
    RH --> SS
    RH --> SP
    SP --> LM
    LM --> ST
    ST --> SG
    SG --> PL
    SG --> SS
    SG -->|pass or second attempt| OUT[User-visible response]
    SG -->|first measurable violation| LM
```

### Forced output style

`output-styles/precision-enforced.md` defines the semantic contract. It tells Claude what must survive compression and uses the `SCOPE → ACQUIRE → COMPOSE → AUDIT → SEND` state graph. `force-for-plugin: true` activates the style with the plugin; `keep-coding-instructions: true` preserves Claude Code's normal engineering behavior.

### Per-turn reinforcement

`hooks/reinforce.mjs` runs on `UserPromptSubmit`. It resolves the active session mode, applies a valid mode command when present, and returns a compact policy reminder containing the precise prose budget. This layer exists because long sessions and context compaction can weaken earlier instructions.

### Deterministic Stop gate

`hooks/stop-gate.mjs` receives the final assistant message from Claude Code. Pure functions in `lib/policy.mjs` inspect only measurable surface properties:

- conversational prose word count, excluding fenced code;
- known filler openings;
- exact duplicated paragraphs.

On the first violation, the hook returns `decision: block` with a correction tailored to the actual violation. When Claude stops again, `stop_hook_active` causes the hook to pass, which prevents an infinite loop.

### Bounded session state

`lib/state.mjs` stores only `mode`, `budget`, and `updatedAt`, keyed by a strictly validated session identifier under `$CLAUDE_CONFIG_DIR/.precision-enforcer/sessions/`. Files have a small size cap and symbolic-link targets are rejected. A corrupt or unreadable state file falls back to the default `adaptive` policy, and session files untouched for 30 days are pruned on the next prompt.

## Trust boundaries

```mermaid
flowchart LR
    A[Claude Code hook JSON] -->|untrusted input| V[Schema and type validation]
    V --> P[Pure local policy checks]
    P --> J[Bounded hook JSON output]
    V -->|validated session ID only| F[(Small local state file)]
    N[Network] -. no path .-> P
    E[Project files] -. no mutation .-> P
    S[Secrets and transcripts] -. not persisted .-> F
```

Hook input, session identifiers, saved state, and final messages are treated as untrusted. Errors fail open to preserve availability. The plugin never treats inspected message content as executable instructions.

## Why a graph plus code?

A graph alone gives the model a deliberate reasoning sequence, but it cannot enforce compliance. Code alone can count words, but it cannot judge which technical meaning is essential. The combined architecture assigns each responsibility to the layer that can perform it reliably:

| Responsibility | Best layer |
|---|---|
| Preserve meaning, evidence, and safety | System-level output policy |
| Resist context drift | Per-turn reinforcement |
| Enforce numeric and structural rules | Deterministic local code |
| Prevent correction loops | Hook lifecycle guard |
| Let the user choose strictness | Session command and bounded state |

## Failure model

- Invalid JSON, invalid state, I/O errors, or internal exceptions pass control back to Claude Code.
- A first measurable violation requests one revision.
- A second Stop event always passes.
- Semantic correctness is never claimed by the surface checker.
- `off` disables reinforcement and gate enforcement for the current session.

