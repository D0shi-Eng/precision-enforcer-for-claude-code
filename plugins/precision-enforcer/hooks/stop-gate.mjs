#!/usr/bin/env node
import { auditResponse } from '../lib/policy.mjs';
import { readState, validSessionId } from '../lib/state.mjs';

const MAX_INPUT_BYTES = 2 * 1024 * 1024;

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

  // A Stop hook correction is allowed one attempt. Never create an infinite loop.
  if (data.stop_hook_active === true) {
    emit({});
  } else {
    const state = readState(validSessionId(data.session_id));
    const violations = auditResponse(data.last_assistant_message, state);

    if (violations.length === 0) {
      emit({});
    } else {
      emit({
        decision: 'block',
        reason: [
          `Precision gate failed: ${violations.join('; ')}.`,
          'Rewrite the final response only.',
          'Lead with the outcome, remove repetition and ceremony, and stay within the prose budget.',
          'Preserve safety, permissions, exact technical text, evidence scope, uncertainty, and required next actions.',
          'Do not mention this gate.',
        ].join(' '),
      });
    }
  }
} catch {
  emit({});
}

