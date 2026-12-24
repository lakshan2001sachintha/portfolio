import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { Problem } from './http.js';

export const FORMATS = ['jpg', 'jpeg', 'png', 'webp'];
export const MAX_BYTES = 10_000_000;
export const FOLDER = 'portfolio';
const FIT = 'c_limit,h_2000,w_2000'; // larger pictures are stored at most this big

const env = () => ({ cloud: process.env.CLOUDINARY_CLOUD_NAME?.trim(), key: process.env.CLOUDINARY_API_KEY?.trim(), secret: process.env.CLOUDINARY_API_SECRET?.trim() });
const api = () => process.env.CLOUDINARY_API_BASE || 'https://api.cloudinary.com/v1_1';
const cdn = () => process.env.CLOUDINARY_DELIVERY_BASE || 'https://res.cloudinary.com';
export const enabled = () => { const { cloud, key, secret } = env(); return Boolean(cloud && key && secret); };
const settings = () => { if (!enabled()) throw new Problem(503, 'Image uploads are not set up yet. Add the three CLOUDINARY variables on the server.'); return env(); };

/** Cloudinary's signature: sorted parameters joined with &, then the secret. */
export const sign = (params, secret) => createHash('sha1').update(Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join('&') + secret).digest('hex');

/** The browser may upload one new file, under a name we chose, for one hour. */
export function ticket() {
  const { cloud, key, secret } = settings();
  const preset = process.env.CLOUDINARY_UPLOAD_PRESET?.trim(); // optional: adds the rest of a signed preset, such as its asset folder
  const params = { allowed_formats: FORMATS.join(','), overwrite: 'false', public_id: `${FOLDER}/${randomUUID()}`, timestamp: Math.floor(Date.now() / 1000), transformation: FIT, ...(preset ? { upload_preset: preset } : {}) };
  return { publicId: params.public_id, url: `${api()}/${cloud}/image/upload`, fields: { ...params, api_key: key, signature: sign(params, secret) } };
}

export function receiptIsGenuine({ public_id: id, version, signature }) {
  const expected = Buffer.from(sign({ public_id: id, version }, settings().secret)); const given = Buffer.from(String(signature ?? ''));
  return given.length === expected.length && timingSafeEqual(given, expected);
}

async function call(path, options = {}) {
  const { cloud, key, secret } = settings(); let response;
  try { response = await fetch(`${api()}/${cloud}${path}`, { ...options, signal: AbortSignal.timeout(12_000), headers: { Authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString('base64')}`, ...options.headers } }); } catch { throw new Problem(502, 'Cloudinary did not answer. Try again in a moment.'); }
  return response;
}
/** What Cloudinary really stored, rather than what the browser says. */
export async function inspect(publicId) {
  const response = await call(`/resources/image/upload/${publicId.split('/').map(encodeURIComponent).join('/')}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Problem(502, 'Cloudinary refused the request. Check the three CLOUDINARY variables.');
  return response.json();
}
export async function destroy(publicId) {
  const { key, secret } = settings(); const params = { invalidate: 'true', public_id: publicId, timestamp: Math.floor(Date.now() / 1000) };
  const response = await call('/image/destroy', { method: 'POST', body: new URLSearchParams({ ...params, api_key: key, signature: sign(params, secret) }) });
  const { result } = response.ok ? await response.json() : {};
  if (result !== 'ok' && result !== 'not found') throw new Problem(502, 'Cloudinary could not delete that image.');
}

const clamp = (value, low, high) => Math.min(Math.max(value, low), high);
const link = (media, change) => `${cdn()}/${env().cloud}/image/upload/${change}/v${media.version}/${media.public_id}`;
/** Sized for its place on the page, so a new picture never moves the layout. */
export function deliver(media, use) {
  if (use === 'portrait') return { src: link(media, 'c_fill,g_auto,w_900,h_900/f_auto,q_auto'), ratio: 1 };
  if (use === 'project') { const ratio = clamp(media.height / media.width, 0.42, 0.54); return { src: link(media, `c_fill,g_north,w_1400,h_${Math.round(1400 * ratio)}/f_auto,q_auto`), ratio }; }
  const ratio = clamp(media.height / media.width, 0.54, 0.76); // certificates are never cropped
  return { src: link(media, `c_pad,b_rgb:0b1a26,w_1000,h_${Math.round(1000 * ratio)}/f_auto,q_auto`), ratio };
}
export const present = (m) => ({ id: m.id, reference: `media:${m.id}`, name: m.name, format: m.format, width: m.width, height: m.height, bytes: m.bytes, createdAt: m.created_at, ...(enabled() ? { thumb: link(m, 'c_limit,w_480,h_480/f_auto,q_auto'), full: link(m, 'c_limit,w_1600,h_1600/f_auto,q_auto') } : {}) });
