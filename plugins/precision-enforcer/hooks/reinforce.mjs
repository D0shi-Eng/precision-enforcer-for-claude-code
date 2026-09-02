#!/usr/bin/env node
import { parseModeRequest, reinforcementText } from '../lib/policy.mjs';
import { readState, validSessionId, writeState } from '../lib/state.mjs';

const MAX_INPUT_BYTES = 1024 * 1024;

async function readInput() {
  let input = '';
  for await (const chunk of process.stdin) {
    input += chunk;
    if (Buffer.byteLength(input, 'utf8') > MAX_INPUT_BYTES) throw new Error('hook input too large');
  }
  return JSON.parse(input);
}

function emit(value) {
  process.stdout.write(JSON.stringify(value));
}

try {
  const data = await readInput();
  const sessionId = validSessionId(data.session_id);
  let state = readState(sessionId);
  const requested = parseModeRequest(data.prompt);

  if (requested) {
    state = requested;
    writeState(sessionId, state);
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

