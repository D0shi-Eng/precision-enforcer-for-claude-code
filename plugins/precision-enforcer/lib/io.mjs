// Reads one JSON hook payload from stdin. Chunks are collected as Buffers and
// decoded once, so multi-byte UTF-8 characters (Arabic, emoji) split across
// pipe chunks are not corrupted. Input over maxBytes is rejected.
export async function readJsonInput(maxBytes, stream = process.stdin) {
  const chunks = [];
  let total = 0;
  for await (const chunk of stream) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), 'utf8');
    total += buffer.length;
    if (total > maxBytes) throw new Error('hook input too large');
    chunks.push(buffer);
  }
  const data = JSON.parse(Buffer.concat(chunks, total).toString('utf8'));
  return data && typeof data === 'object' ? data : {};
}

export function emit(value) {
  process.stdout.write(JSON.stringify(value));
}
