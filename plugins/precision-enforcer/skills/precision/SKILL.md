---
name: precision
description: Configure enforced response compression. Use when the user invokes this command to select adaptive, compact, minimal, budget, or off mode.
argument-hint: "[adaptive|compact|minimal|off|budget N]"
disable-model-invocation: true
---

# Precision mode control

The UserPromptSubmit hook applies the requested mode before this instruction is read.

Accepted arguments:

- `adaptive`: concise by default; prose budget 420 words.
- `compact`: tighter conversational output; prose budget 250 words.
- `minimal`: smallest safe answer; prose budget 100 words.
- `budget N`: custom prose budget from 50 to 1500 words.
- `off`: disable enforcement for this session.

With no argument, select `adaptive`.

Reply with one short line confirming the selected mode. Do not explain the implementation unless asked.

