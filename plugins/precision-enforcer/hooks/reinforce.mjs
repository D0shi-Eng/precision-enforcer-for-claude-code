#!/usr/bin/env node
import { parseModeRequest, reinforcementText } from '../lib/policy.mjs';
import { emit, readJsonInput } from '../lib/io.mjs';
import { pruneStaleStates, readState, validSessionId, writeState } from '../lib/state.mjs';

const MAX_INPUT_BYTES = 1024 * 1024;

try {
  const data = await readJsonInput(MAX_INPUT_BYTES);
  const sessionId = validSessionId(data.session_id);
  let state = readState(sessionId);
  const requested = parseModeRequest(data.prompt);

  if (requested) {
    state = requested;
    try {
      writeState(sessionId, state);
    } catch {
      // Persisting is best-effort: still reinforce the requested mode this turn.
    }
  }

  try {
    pruneStaleStates();
  } catch {
    // Cleanup must never block a prompt.
  }

  emit({
    hookSpecificOutput: {
      hookEventName: 'UserPromptSubmit',
      additionalContext: reinforcementText(state),
    },
  });
} catch {
  emit({});
}

