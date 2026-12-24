// Stands in for Cloudinary: checks signatures the way the real service does.
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
export function fakeCloudinary({ secret, key }) {
  const files = new Map(); const state = { fail: false, files };
  const signed = (fields) => { const { signature, api_key: k, file, ...rest } = fields; void file; return k === key && signature === createHash('sha1').update(Object.keys(rest).sort().map((n) => `${n}=${rest[n]}`).join('&') + secret).digest('hex'); };
  const server = createServer(async (req, res) => {
    const chunks = []; for await (const c of req) chunks.push(c); const body = Buffer.concat(chunks); const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const reply = (status, data) => { res.writeHead(status, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }); res.end(JSON.stringify(data)); };
    if (req.method === 'OPTIONS') { res.writeHead(200, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }); return res.end(); }
    if (state.fail) return reply(500, { error: { message: 'down' } });
    if (path.endsWith('/image/upload') && req.method === 'POST') {
      const form = await new Response(body, { headers: { 'content-type': req.headers['content-type'] } }).formData(); const fields = {}; for (const [k, v] of form) fields[k] = v;
      if (!signed(fields)) return reply(401, { error: { message: 'Invalid Signature' } });
      const data = Buffer.from(await fields.file.arrayBuffer()); const png = data.subarray(1, 4).toString() === 'PNG'; const webp = data.subarray(8, 12).toString() === 'WEBP'; const jpg = data[0] === 0xff;
      const format = png ? 'png' : webp ? 'webp' : jpg ? 'jpg' : null; if (!format) return reply(400, { error: { message: 'Invalid image file' } });
      const size = png ? [data.readUInt32BE(16), data.readUInt32BE(20)] : [1200, 600]; const version = 1700000000 + files.size;
      files.set(fields.public_id, { public_id: fields.public_id, version, format, width: size[0], height: size[1], bytes: data.length, data });
      return reply(200, { public_id: fields.public_id, version, signature: createHash('sha1').update(`public_id=${fields.public_id}&version=${version}${secret}`).digest('hex') });
    }
    if (path.includes('/resources/image/upload/')) {
      if (req.headers.authorization !== `Basic ${Buffer.from(`${key}:${secret}`).toString('base64')}`) return reply(401, {});
      const found = files.get(path.split('/resources/image/upload/')[1]); if (!found) return reply(404, {}); const { data, ...info } = found; void data; return reply(200, info);
    }
    if (path.endsWith('/image/destroy')) { const f = Object.fromEntries(new URLSearchParams(body.toString())); return signed(f) ? reply(200, { result: files.delete(f.public_id) ? 'ok' : 'not found' }) : reply(401, {}); }
    const id = path.match(/\/v\d+\/(.+)$/)?.[1]; const file = files.get(id);
    res.writeHead(file ? 200 : 404, { 'Content-Type': file ? `image/${file.format}` : 'text/plain', 'Access-Control-Allow-Origin': '*' }); return res.end(file?.data ?? '');
  });
  return { server, state };
}
export { PNG };
