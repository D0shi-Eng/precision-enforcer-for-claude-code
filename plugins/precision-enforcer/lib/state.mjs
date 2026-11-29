import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { defaultState, normalizeState } from './policy.mjs';

const MAX_STATE_BYTES = 4096;
const SESSION_ID = /^[A-Za-z0-9_-]{1,128}$/;

export function validSessionId(value) {
  return typeof value === 'string' && SESSION_ID.test(value) ? value : null;
}

function stateDirectory() {
  const configured = process.env.PRECISION_ENFORCER_STATE_DIR;
  if (configured && path.isAbsolute(configured)) return configured;

  const configRoot = process.env.CLAUDE_CONFIG_DIR;
  const claudeRoot = configRoot && path.isAbsolute(configRoot) ? configRoot : path.join(os.homedir(), '.claude');
  return path.join(claudeRoot, '.precision-enforcer', 'sessions');
}

function ensureDirectory(directory) {
  if (fs.existsSync(directory)) {
    const stat = fs.lstatSync(directory);
    if (!stat.isDirectory() || stat.isSymbolicLink()) throw new Error('unsafe state directory');
    return;
  }
  fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
}

function sessionPath(sessionId) {
  const safeId = validSessionId(sessionId);
  if (!safeId) return null;
  return path.join(stateDirectory(), `${safeId}.json`);
}

export function readState(sessionId) {
  try {
    return readStateUnsafe(sessionId);
  } catch {
    // A corrupt, unreadable, or raced state file falls back to the default
    // policy instead of silently disabling reinforcement and the gate.
    return defaultState();
  }
}

function readStateUnsafe(sessionId) {
  const filePath = sessionPath(sessionId);
  if (!filePath || !fs.existsSync(filePath)) return defaultState();

  const stat = fs.lstatSync(filePath);
  if (!stat.isFile() || stat.isSymbolicLink() || stat.size > MAX_STATE_BYTES) {
    return defaultState();
  }

  // O_NOFOLLOW closes the race between lstat and open where supported.
  const flags = fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0);
  const fd = fs.openSync(filePath, flags);
  try {
    const raw = fs.readFileSync(fd, 'utf8');
    if (Buffer.byteLength(raw, 'utf8') > MAX_STATE_BYTES) return defaultState();
    return normalizeState(JSON.parse(raw));
  } finally {
    fs.closeSync(fd);
  }
}

export function writeState(sessionId, state) {
  const filePath = sessionPath(sessionId);
  if (!filePath) return false;

  const directory = path.dirname(filePath);
  ensureDirectory(directory);

  if (fs.existsSync(filePath)) {
    const stat = fs.lstatSync(filePath);
    if (!stat.isFile() || stat.isSymbolicLink()) return false;
  }

  const policy = normalizeState(state);
  const payload = JSON.stringify({
    mode: policy.mode,
    budget: policy.budget,
    updatedAt: new Date().toISOString(),
  });

  if (Buffer.byteLength(payload, 'utf8') > MAX_STATE_BYTES) return false;
  // Write to an exclusive temp file, then rename: rename replaces a planted
  // symlink rather than following it, and readers never see partial JSON.
  const tempPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  try {
    fs.writeFileSync(tempPath, payload, { encoding: 'utf8', mode: 0o600, flag: 'wx' });
    fs.renameSync(tempPath, filePath);
  } catch (error) {
    fs.rmSync(tempPath, { force: true });
    throw error;
  }
  return true;
}


const STALE_STATE_MS = 30 * 24 * 60 * 60 * 1000;
const STATE_FILE = /^[A-Za-z0-9_-]{1,128}\.json(?:\.\d+\.\d+\.tmp)?$/;

// Removes session state files untouched for 30 days so the directory does not
// grow without bound. Only regular files matching the plugin's own naming are
// considered; symlinks and anything else are left alone.
export function pruneStaleStates(now = Date.now(), maxAgeMs = STALE_STATE_MS) {
  const directory = stateDirectory();
  if (!fs.existsSync(directory)) return 0;
  const dirStat = fs.lstatSync(directory);
  if (!dirStat.isDirectory() || dirStat.isSymbolicLink()) return 0;

  let removed = 0;
  for (const name of fs.readdirSync(directory)) {
    if (!STATE_FILE.test(name)) continue;
    const filePath = path.join(directory, name);
    try {
      const stat = fs.lstatSync(filePath);
      if (stat.isFile() && !stat.isSymbolicLink() && now - stat.mtimeMs > maxAgeMs) {
        fs.rmSync(filePath, { force: true });
        removed += 1;
      }
    } catch {
      // Another session may have removed or replaced it; ignore.
    }
  }
  return removed;
}
