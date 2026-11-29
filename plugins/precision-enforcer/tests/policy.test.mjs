import test from 'node:test';
import assert from 'node:assert/strict';
import {
  auditResponse,
  countProseWords,
  defaultState,
  parseModeRequest,
  reinforcementText,
} from '../lib/policy.mjs';

test('defaults to adaptive when command has no arguments', () => {
  assert.deepEqual(parseModeRequest('/precision'), defaultState());
});

test('parses namespaced command envelope', () => {
  const prompt = '<command-name>/precision-enforcer:precision</command-name>\n<command-args>compact</command-args>';
  assert.deepEqual(parseModeRequest(prompt), { mode: 'compact', budget: 250 });
});

test('accepts bounded custom budget and rejects invalid values', () => {
  assert.deepEqual(parseModeRequest('/precision budget 275'), { mode: 'budget', budget: 275 });
  assert.equal(parseModeRequest('/precision budget 20'), null);
  assert.equal(parseModeRequest('/precision unknown'), null);
});

test('does not react to ordinary prompts', () => {
  assert.equal(parseModeRequest('Please explain precision in floating point.'), null);
});

test('excludes fenced code from prose budget', () => {
  const message = `Result ready.\n\n\`\`\`text\n${'word '.repeat(500)}\n\`\`\``;
  assert.equal(countProseWords(message), 2);
  assert.deepEqual(auditResponse(message, { mode: 'minimal', budget: 100 }), []);
});

test('reports excessive prose', () => {
  const message = 'word '.repeat(101);
  const violations = auditResponse(message, { mode: 'minimal', budget: 100 });
  assert.match(violations[0], /101 words/);
});

test('reports filler openings in English and Arabic', () => {
  assert.ok(auditResponse('Certainly! Result follows.', defaultState()).length > 0);
  assert.ok(auditResponse('بالتأكيد، النتيجة جاهزة.', defaultState()).length > 0);
});

test('reports exact duplicate paragraphs', () => {
  const paragraph = 'This paragraph is intentionally long enough to qualify as duplicate content for the deterministic response gate.';
  const violations = auditResponse(`${paragraph}\n\n${paragraph}`, defaultState());
  assert.ok(violations.some((item) => item.includes('duplicate paragraph')));
});

test('off mode bypasses response checks', () => {
  assert.deepEqual(auditResponse('Certainly! ' + 'word '.repeat(2000), { mode: 'off', budget: null }), []);
  assert.match(reinforcementText({ mode: 'off', budget: null }), /PRECISION_MODE=off/);
});


test('tilde fenced code is excluded from the prose budget', () => {
  assert.equal(countProseWords('one\n~~~\na b c d\n~~~\ntwo'), 2);
});
