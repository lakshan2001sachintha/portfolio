export class Problem extends Error {
  constructor(status, message, extra = {}) { super(message); this.status = status; this.extra = extra; }
}

export async function readBody(req, limit = 200_000) {
  if (!/^application\/json\b/.test(req.headers['content-type'] ?? '')) throw new Problem(415, 'Send JSON.');
  let body;
  try { body = req.body; } catch { throw new Problem(400, 'That request could not be read.'); } // Vercel parses on access
  if (body === undefined) {
    const parts = []; let size = 0;
    for await (const part of req) { size += part.length; if (size > limit) throw new Problem(413, 'That is too large to save.'); parts.push(part); }
    body = Buffer.concat(parts).toString('utf8');
  }
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { throw new Problem(400, 'That request could not be read.'); } }
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Problem(400, 'That request could not be read.');
  return body;
}

export function send(res, status, data, headers = {}) {
  res.statusCode = status;
  for (const [name, value] of Object.entries({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers })) res.setHeader(name, value);
  res.end(JSON.stringify(data));
}
