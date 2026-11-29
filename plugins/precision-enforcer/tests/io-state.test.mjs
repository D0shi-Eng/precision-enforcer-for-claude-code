import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { readJsonInput } from '../lib/io.mjs';

const pluginRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function tempDir(t) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-enforcer-io-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  return directory;
}

function runHook(script, input, directory) {
  const result = spawnSync(process.execPath, [path.join(pluginRoot, 'hooks', script)], {
    encoding: 'utf8',
    env: { ...process.env, PRECISION_ENFORCER_STATE_DIR: directory },
    input,
    timeout: 5000,
  });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout || '{}');
}

test('multi-byte characters split across chunks decode intact', async () => {
  const payload = Buffer.from(JSON.stringify({ text: 'مرحبا بالعالم' }), 'utf8');
  const chunks = [];
  for (let i = 0; i < payload.length; i += 3) chunks.push(payload.subarray(i, i + 3));
  const data = await readJsonInput(1024, Readable.from(chunks));
  assert.equal(data.text, 'مرحبا بالعالم');
});

test('oversized input is rejected', async () => {
  await assert.rejects(readJsonInput(4, Readable.from([Buffer.from('{"a":12345}')])), /too large/);
});

test('corrupt state file falls back to default policy instead of disabling hooks', (t) => {
  const directory = tempDir(t);
  fs.writeFileSync(path.join(directory, 'corrupt-session.json'), '{not json');
  const output = runHook('reinforce.mjs', JSON.stringify({ session_id: 'corrupt-session', prompt: 'hello' }), directory);
  assert.match(output.hookSpecificOutput.additionalContext, /PRECISION_MODE=adaptive/);

  const gate = runHook('stop-gate.mjs', JSON.stringify({
    session_id: 'corrupt-session',
    last_assistant_message: Array.from({ length: 500 }, () => 'word').join(' '),
    stop_hook_active: false,
  }), directory);
  assert.equal(gate.decision, 'block');
});

test('requested mode is still reinforced when state cannot be written', (t) => {
  const directory = tempDir(t);
  const blocker = path.join(directory, 'blocked');
  fs.writeFileSync(blocker, 'a file, not a directory');
  const output = runHook('reinforce.mjs', JSON.stringify({ session_id: 's1', prompt: '/precision minimal' }), blocker);
  assert.match(output.hookSpecificOutput.additionalContext, /PRECISION_MODE=minimal/);
});

test('stale session files are pruned and fresh ones kept', (t) => {
  const directory = tempDir(t);
  const stale = path.join(directory, 'old-session.json');
  const other = path.join(directory, 'notes.txt');
  fs.writeFileSync(stale, '{"mode":"compact"}');
  fs.writeFileSync(other, 'keep');
  const old = new Date(Date.now() - 31 * 24 * 60 * 60 * 1000);
  fs.utimesSync(stale, old, old);
  fs.utimesSync(other, old, old);

  runHook('reinforce.mjs', JSON.stringify({ session_id: 'new-session', prompt: '/precision compact' }), directory);
  assert.equal(fs.existsSync(stale), false);
  assert.equal(fs.existsSync(other), true);
  assert.equal(fs.existsSync(path.join(directory, 'new-session.json')), true);
});

test('malformed JSON input fails open with an empty object', (t) => {
  const directory = tempDir(t);
  assert.deepEqual(runHook('stop-gate.mjs', 'not json', directory), {});
  assert.deepEqual(runHook('reinforce.mjs', 'null', directory).hookSpecificOutput.hookEventName, 'UserPromptSubmit');
});
