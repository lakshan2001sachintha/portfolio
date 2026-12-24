let onExpired = () => {};
export const whenExpired = (listener) => { onExpired = listener; };

/** Talks to the server. Errors carry `status` and any per-field `errors`. */
export async function api(method, path, body) {
  let response; let data;
  try {
    response = await fetch(`/api/admin/${path}`, { method, headers: { ...(method !== 'GET' && { 'X-Requested-With': 'admin' }), ...(body !== undefined || method === 'POST' || method === 'PUT' ? { 'Content-Type': 'application/json' } : {}) }, body: method === 'POST' || method === 'PUT' ? JSON.stringify(body ?? {}) : undefined });
    data = await response.json();
  } catch { throw Object.assign(new Error('The server can’t be reached. Check your connection and try again.'), { status: 0 }); }
  if (response.ok) return data;
  if (response.status === 401 && path !== 'login') onExpired();
  throw Object.assign(new Error(data.error), data, { status: response.status, message: data.error });
}

const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
export const ACCEPT = TYPES.join(',');
/** Sends a file straight to Cloudinary with a one-time signature from our server. */
export async function upload(file, onProgress) {
  if (!TYPES.includes(file.type)) throw new Error(`${file.name} is not a JPG, PNG, WebP or AVIF image.`);
  if (file.size > 10_000_000) throw new Error(`${file.name} is over 10 MB.`);
  const ticket = await api('POST', 'media/ticket', { name: file.name, type: file.type, size: file.size });
  const form = new FormData(); Object.entries(ticket.fields).forEach(([k, v]) => form.append(k, v)); form.append('file', file);
  const receipt = await new Promise((resolve, reject) => {
    const request = new XMLHttpRequest(); request.open('POST', ticket.url); request.responseType = 'json'; request.timeout = 120000;
    request.upload.onprogress = (e) => e.lengthComputable && onProgress?.(e.loaded / e.total);
    request.onload = () => (request.status === 200 ? resolve(request.response) : reject(new Error(`Cloudinary refused ${file.name}${request.response?.error?.message ? `: ${request.response.error.message}` : '.'}`)));
    request.onerror = () => reject(new Error(`${file.name} did not reach Cloudinary. Check your connection and try again.`)); request.ontimeout = request.onerror; request.send(form);
  });
  return api('POST', `media/${ticket.id}/finish`, { public_id: receipt.public_id, version: receipt.version, signature: receipt.signature });
}
