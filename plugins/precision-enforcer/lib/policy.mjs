const MODE_BUDGETS = Object.freeze({
  adaptive: 420,
  compact: 250,
  minimal: 100,
  off: null,
});

const MIN_BUDGET = 50;
const MAX_BUDGET = 1500;

export function defaultState() {
  return { mode: 'adaptive', budget: MODE_BUDGETS.adaptive };
}

function parseArgs(rawArgs) {
  const args = String(rawArgs || '').trim().toLowerCase();
  if (!args) return defaultState();

  if (Object.hasOwn(MODE_BUDGETS, args)) {
    return { mode: args, budget: MODE_BUDGETS[args] };
  }

  const budgetMatch = /^budget(?:\s+|=)(\d{1,4})$/.exec(args);
  if (!budgetMatch) return null;

  const budget = Number(budgetMatch[1]);
  if (!Number.isInteger(budget) || budget < MIN_BUDGET || budget > MAX_BUDGET) {
    return null;
  }

  return { mode: 'budget', budget };
}

function commandFromEnvelope(prompt) {
  const nameMatch = /<command-name>\s*([^<\s]+)\s*<\/command-name>/i.exec(prompt);
  if (!nameMatch) return null;

  const name = nameMatch[1].toLowerCase();
  if (name !== '/precision-enforcer:precision' && name !== '/precision') return null;

  const argsMatch = /<command-args>\s*([^<]*?)\s*<\/command-args>/i.exec(prompt);
  return argsMatch ? argsMatch[1] : '';
}

export function parseModeRequest(rawPrompt) {
  const prompt = String(rawPrompt || '').trim();
  const envelopeArgs = commandFromEnvelope(prompt);
  if (envelopeArgs !== null) return parseArgs(envelopeArgs);

  const direct = /^\/(?:precision-enforcer:)?precision(?:\s+(.*))?$/i.exec(prompt);
  if (direct) return parseArgs(direct[1] || '');

  return null;
}

export function normalizeState(value) {
  if (!value || typeof value !== 'object') return defaultState();

  if (value.mode === 'budget') {
    const budget = Number(value.budget);
    if (Number.isInteger(budget) && budget >= MIN_BUDGET && budget <= MAX_BUDGET) {
      return { mode: 'budget', budget };
    }
    return defaultState();
  }

  if (!Object.hasOwn(MODE_BUDGETS, value.mode)) return defaultState();
  return { mode: value.mode, budget: MODE_BUDGETS[value.mode] };
}

export function reinforcementText(state) {
  const policy = normalizeState(state);
  if (policy.mode === 'off') {
    return 'PRECISION_MODE=off. Compression gate disabled for this session.';
  }

  return [
    `PRECISION_MODE=${policy.mode}; PROSE_BUDGET=${policy.budget}.`,
    'Use graph: SCOPE -> ACQUIRE -> COMPOSE -> AUDIT -> SEND.',
    'Lead with outcome. Preserve evidence, uncertainty, permissions, safety, exact technical text, and required progress updates.',
    'Do not announce the mode or the gate.',
  ].join(' ');
}

export function stripFencedCode(message) {
  return String(message || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/~~~[\s\S]*?~~~/g, ' ');
}

export function countProseWords(message) {
  const prose = stripFencedCode(message);
  return (prose.match(/[\p{L}\p{N}]+(?:[-_'][\p{L}\p{N}]+)*/gu) || []).length;
}

function duplicateParagraphs(message) {
  const seen = new Set();
  const duplicates = [];
  const paragraphs = stripFencedCode(message)
    .split(/\n\s*\n/)
    .map((part) => part.replace(/\s+/g, ' ').trim().toLowerCase())
    .filter((part) => part.length >= 60);

  for (const paragraph of paragraphs) {
    if (seen.has(paragraph)) duplicates.push(paragraph);
    else seen.add(paragraph);
  }
  return duplicates;
}

export function auditResponse(message, state) {
  const policy = normalizeState(state);
  if (policy.mode === 'off') return [];

  const prose = stripFencedCode(message).trim();
  const violations = [];
  const wordCount = countProseWords(message);

  if (wordCount > policy.budget) {
    violations.push(`prose has ${wordCount} words; budget is ${policy.budget}`);
  }

  const fillerOpening = /^(sure|certainly|of course|absolutely|happy to help|بالتأكيد|بالطبع|أكيد|يسعدني)(?:[!,.،\s]|$)/iu;
  if (fillerOpening.test(prose)) {
    violations.push('response starts with a ceremonial or filler opening');
  }

  const modeAnnouncement = /^(?:precision|compression)\s+(?:mode|gate|policy)|^(?:وضع|نمط)\s+(?:الاختصار|الضغط)/iu;
  if (modeAnnouncement.test(prose)) {
    violations.push('response announces the internal precision mode');
  }

  if (duplicateParagraphs(message).length > 0) {
    violations.push('response contains an exact duplicate paragraph');
  }

  return violations;
}

export const limits = Object.freeze({ minBudget: MIN_BUDGET, maxBudget: MAX_BUDGET });

