import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const pluginRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function stateDirectory(testContext) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-enforcer-test-'));
  testContext.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  return directory;
}

function runHook(script, input, directory) {
  const result = spawnSync(process.execPath, [path.join(pluginRoot, 'hooks', script)], {
    encoding: 'utf8',
    env: { ...process.env, PRECISION_ENFORCER_STATE_DIR: directory },
    input: JSON.stringify(input),
    timeout: 5000,
  });

  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout || '{}');
}

test('compact command is persisted and reinforced', (t) => {
  const directory = stateDirectory(t);
  const output = runHook('reinforce.mjs', {
    session_id: 'compact-session',
    prompt: '/precision-enforcer:precision compact',
  }, directory);

  assert.match(output.hookSpecificOutput.additionalContext, /PRECISION_MODE=compact/);
  assert.match(output.hookSpecificOutput.additionalContext, /PROSE_BUDGET=250/);
});

test('first over-budget stop is blocked', (t) => {
  const directory = stateDirectory(t);
  runHook('reinforce.mjs', {
    session_id: 'budget-session',
    prompt: '/precision-enforcer:precision budget 50',
  }, directory);

  const output = runHook('stop-gate.mjs', {
    session_id: 'budget-session',
    last_assistant_message: Array.from({ length: 51 }, () => 'word').join(' '),
    stop_hook_active: false,
  }, directory);

  assert.equal(output.decision, 'block');
  assert.match(output.reason, /51 words; budget is 50/);
});

test('second stop attempt bypasses the gate', (t) => {
  const directory = stateDirectory(t);
  const output = runHook('stop-gate.mjs', {
    session_id: 'second-stop-session',
    last_assistant_message: Array.from({ length: 500 }, () => 'word').join(' '),
    stop_hook_active: true,
  }, directory);

  assert.deepEqual(output, {});
});

test('off command produces disabled reinforcement', (t) => {
  const directory = stateDirectory(t);
  const output = runHook('reinforce.mjs', {
    session_id: 'off-session',
    prompt: '/precision-enforcer:precision off',
  }, directory);

  assert.match(output.hookSpecificOutput.additionalContext, /PRECISION_MODE=off/);
  assert.match(output.hookSpecificOutput.additionalContext, /disabled/);
});

test('off mode bypasses response enforcement', (t) => {
  const directory = stateDirectory(t);
  runHook('reinforce.mjs', {
    session_id: 'off-gate-session',
    prompt: '/precision-enforcer:precision off',
  }, directory);

  const output = runHook('stop-gate.mjs', {
    session_id: 'off-gate-session',
    last_assistant_message: Array.from({ length: 1000 }, () => 'word').join(' '),
    stop_hook_active: false,
  }, directory);

  assert.deepEqual(output, {});
});


test('state write replaces a planted symlink instead of following it', { skip: process.platform === 'win32' }, (t) => {
  const directory = stateDirectory(t);
  const victim = path.join(directory, 'victim.txt');
  fs.writeFileSync(victim, 'untouched');
  fs.symlinkSync(victim, path.join(directory, 'link-session.json'));

  runHook('reinforce.mjs', { session_id: 'link-session', prompt: '/precision minimal' }, directory);
  assert.equal(fs.readFileSync(victim, 'utf8'), 'untouched');
});
