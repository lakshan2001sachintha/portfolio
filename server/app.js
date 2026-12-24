import { compose, builtin, problems } from '../shared/compose.js';
import { DOCUMENTS, KINDS, validate } from '../shared/schema.js';
import { changePassword, expiredCookie, login, logout, provisioned, requireAdmin, requireSameOrigin } from './auth.js';
import * as cloudinary from './cloudinary.js';
import { configured, log, query, readDraft, transaction, writeDraft } from './db.js';
import { Problem, readBody, send } from './http.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const TAG = 'portfolio-content';
const plain = (runner) => ({ query: runner?.query ? (...a) => runner.query(...a) : async (...a) => ({ rows: await query(...a) }) });

/** Turns `media:<id>` into an address, using only files we hold a record of. */
async function pictures(runner) {
  const { rows } = await plain(runner).query("select * from portfolio.media where status = 'ready'");
  const byId = new Map(rows.map((m) => [`media:${m.id}`, m]));
  return (reference, use) => builtin(reference) ?? (byId.has(reference) && cloudinary.enabled() ? cloudinary.deliver(byId.get(reference), use) : null);
}
const latest = async (runner) => (await plain(runner).query('select id, content, draft, published_at from portfolio.publications order by id desc limit 1')).rows[0];
// key order differs between jsonb and fresh objects
const stable = (value) => JSON.stringify(value, (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));
const same = (a, b) => stable(a) === stable(b);

const live = ({ documents, entries }) => ({
  ...documents, ...Object.fromEntries(Object.entries(entries).map(([kind, rows]) => [kind, rows.filter((r) => r.visible).map((r) => r.data)])),
});
function changes(draft, published) {
  const now = live(draft); const before = published ? live(published) : null;
  return Object.keys(now).filter((section) => !before || !same(now[section], before[section]));
}

async function refreshPublicPage() {
  if (!process.env.VERCEL && !process.env.VERCEL_URL) return;
  try { const { dangerouslyDeleteByTag } = await import('@vercel/functions'); await dangerouslyDeleteByTag(TAG); } catch (error) { console.error('cache purge failed:', error.message); }
}

const usedIn = (draft, reference) => [
  ...Object.entries(DOCUMENTS).flatMap(([s, d]) => d.fields.filter((f) => f.type === 'image' && draft?.documents?.[s]?.[f.name] === reference).map(() => d.title)),
  ...Object.entries(KINDS).flatMap(([k, d]) => (draft?.entries?.[k] ?? []).filter((e) => d.image && e.data[d.image] === reference).map((e) => d.name(e.data))),
];

async function checkImages(fields, data) {
  for (const f of fields.filter((x) => x.type === 'image')) {
    if (data[f.name]?.startsWith('media:') && !(await query("select 1 from portfolio.media where id = $1 and status = 'ready'", [data[f.name].slice(6)])).length) throw new Problem(422, 'That image is no longer in the library.', { errors: { [f.name]: 'Pick another image.' } });
  }
}
async function cleaned(fields, input) {
  const { data, errors, ok } = validate(fields, input);
  if (!ok) throw new Problem(422, 'Some fields need attention.', { errors });
  await checkImages(fields, data); return data;
}
const kindOf = (kind) => { if (!Object.hasOwn(KINDS, kind)) throw new Problem(404, 'Not found.'); return KINDS[kind]; };
const idOf = (id) => { if (!UUID.test(id)) throw new Problem(404, 'Not found.'); return id; };
const versionOf = (id) => { if (!/^\d{1,15}$/.test(id)) throw new Problem(404, 'Not found.'); return id; };

// [method, path, handler]. `:name` matches one segment.
const ADMIN = [
  ['GET', 'session', async ({ admin }) => ({ email: admin.email, expiresAt: admin.expires_at, uploads: cloudinary.enabled() })],
  ['POST', 'password', async ({ admin, req, body }) => { const cookie = await changePassword(req, admin, body); return { data: { ok: true }, headers: { 'Set-Cookie': cookie } }; }],

  ['GET', 'state', async () => {
    const [draft, published, image, media, activity] = await Promise.all([readDraft(), latest(), pictures(), query("select * from portfolio.media where status = 'ready' order by created_at desc"), query('select id, actor, action, section, detail, at from portfolio.activity order by id desc limit 12')]);
    return { draft, media: media.map(cloudinary.present), activity, changed: changes(draft, published?.draft), problems: problems(draft, image), publishedAt: published?.published_at ?? null, uploads: cloudinary.enabled(), inUse: published ? media.map((m) => `media:${m.id}`).filter((r) => usedIn(published.draft, r).length) : [] };
  }],
  ['GET', 'preview', async () => ({ content: compose(await readDraft(), await pictures()) })],

  ['PUT', 'documents/:section', async ({ admin, body, params }) => {
    if (!Object.hasOwn(DOCUMENTS, params.section)) throw new Problem(404, 'Not found.');
    const definition = DOCUMENTS[params.section]; const data = await cleaned(definition.fields, body.data);
    await query('update portfolio.documents set data = $2, updated_at = now() where section = $1', [params.section, data]);
    await log(admin.email, 'saved', params.section, definition.title); return { data };
  }],
  ['POST', 'entries/:kind', async ({ admin, body, params }) => {
    const definition = kindOf(params.kind); const data = await cleaned(definition.fields, body.data);
    const row = await transaction(async (client) => {
      await client.query('select pg_advisory_xact_lock(724002)');
      const { rows: [{ total }] } = await client.query('select count(*)::int as total from portfolio.entries where kind = $1', [params.kind]);
      if (total >= 60) throw new Problem(422, 'This list is full.');
      const { rows: [made] } = await client.query('insert into portfolio.entries (kind, position, visible, data) select $1, coalesce(max(position) + 1, 0), $2, $3 from portfolio.entries where kind = $1 returning id, visible, data', [params.kind, body.visible !== false, data]);
      await log(admin.email, 'added', params.kind, definition.name(data), client); return made;
    });
    return { status: 201, data: row };
  }],
  ['PUT', 'entries/:kind/:id', async ({ admin, body, params }) => {
    const definition = kindOf(params.kind); const data = await cleaned(definition.fields, body.data);
    const [row] = await query('update portfolio.entries set data = $3, visible = coalesce($4, visible), updated_at = now() where kind = $1 and id = $2 returning id, visible, data', [params.kind, idOf(params.id), data, typeof body.visible === 'boolean' ? body.visible : null]);
    if (!row) throw new Problem(404, 'This was deleted in another window.');
    await log(admin.email, 'saved', params.kind, definition.name(data)); return row;
  }],
  ['PUT', 'visibility/:kind/:id', async ({ admin, body, params }) => {
    const definition = kindOf(params.kind); if (typeof body.visible !== 'boolean') throw new Problem(422, 'Choose shown or hidden.');
    const [row] = await query('update portfolio.entries set visible = $3, updated_at = now() where kind = $1 and id = $2 returning id, visible, data', [params.kind, idOf(params.id), body.visible]);
    if (!row) throw new Problem(404, 'This was deleted in another window.');
    await log(admin.email, body.visible ? 'showed' : 'hid', params.kind, definition.name(row.data)); return row;
  }],
  ['DELETE', 'entries/:kind/:id', async ({ admin, params }) => {
    const definition = kindOf(params.kind);
    const [row] = await query('delete from portfolio.entries where kind = $1 and id = $2 returning data', [params.kind, idOf(params.id)]);
    if (!row) throw new Problem(404, 'This was already deleted.');
    await log(admin.email, 'deleted', params.kind, definition.name(row.data)); return { ok: true };
  }],
  ['PUT', 'order/:kind', async ({ admin, body, params }) => {
    const definition = kindOf(params.kind); const ids = Array.isArray(body.ids) ? body.ids : [];
    await transaction(async (client) => {
      const { rows } = await client.query('select id from portfolio.entries where kind = $1 for update', [params.kind]);
      if (rows.length !== ids.length || new Set(ids).size !== ids.length || !rows.every((r) => ids.includes(r.id))) throw new Problem(409, 'This list changed in another window. Reload and try again.');
      await client.query('update portfolio.entries e set position = o.position from unnest($1::uuid[]) with ordinality as o(id, position) where e.id = o.id', [ids]);
      await log(admin.email, 'reordered', params.kind, definition.title, client);
    });
    return { ok: true };
  }],

  ['POST', 'publish', async ({ admin }) => {
    const row = await transaction(async (client) => {
      await client.query('select pg_advisory_xact_lock(724003)');
      const draft = await readDraft(client); const image = await pictures(client); const found = problems(draft, image);
      if (found.length) throw new Problem(422, 'A few things need fixing before this can go live.', { problems: found });
      const { rows: [made] } = await client.query('insert into portfolio.publications (content, draft, published_by) values ($1, $2, $3) returning id, published_at', [compose(draft, image), draft, admin.email]);
      await client.query('delete from portfolio.publications where id > 1 and id not in (select id from portfolio.publications order by id desc limit 30)');
      await log(admin.email, 'published', null, `version ${made.id}`, client); return made;
    });
    await refreshPublicPage(); return { id: row.id, publishedAt: row.published_at };
  }],
  ['POST', 'discard', async ({ admin }) => {
    await transaction(async (client) => {
      const published = await latest(client); if (!published) throw new Problem(409, 'Nothing has been published yet, so there is nothing to go back to.');
      await writeDraft(client, published.draft); await log(admin.email, 'discarded changes', null, `and went back to version ${published.id}`, client);
    });
    return { ok: true };
  }],
  ['GET', 'publications', async () => query('select id, published_at, published_by from portfolio.publications order by id desc limit 31')],
  ['POST', 'publications/:id/restore', async ({ admin, params }) => {
    await transaction(async (client) => {
      const { rows: [version] } = await client.query('select id, draft from portfolio.publications where id = $1', [versionOf(params.id)]);
      if (!version) throw new Problem(404, 'That version no longer exists.');
      await writeDraft(client, version.draft); await log(admin.email, 'restored', null, `version ${version.id} into the draft`, client);
    });
    return { ok: true };
  }],
  ['GET', 'activity', async ({ url }) => { const before = url.searchParams.get('before'); return query('select id, actor, action, section, detail, at from portfolio.activity where ($1::bigint is null or id < $1) order by id desc limit 40', [before ? versionOf(before) : null]); }],
  ['GET', 'export', async () => ({ exportedAt: new Date().toISOString(), draft: await readDraft(), published: (await latest())?.content ?? null, media: await query("select id, public_id, version, name, format, width, height, bytes from portfolio.media where status = 'ready'") })],

  ['POST', 'media/ticket', async ({ body }) => {
    const name = typeof body.name === 'string' ? body.name.replace(/[^\p{L}\p{N} ._()-]/gu, '').trim().slice(0, 100) || 'image' : 'image';
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(body.type)) throw new Problem(422, 'Use a JPG, PNG, WebP or AVIF image.');
    if (!(body.size > 0 && body.size <= cloudinary.MAX_BYTES)) throw new Problem(422, 'Use an image under 10 MB.');
    const issued = cloudinary.ticket(); const [row] = await query('insert into portfolio.media (public_id, name) values ($1, $2) returning id', [issued.publicId, name]);
    await sweep(); return { id: row.id, url: issued.url, fields: issued.fields };
  }],
  ['POST', 'media/:id/finish', async ({ admin, body, params }) => {
    const [row] = await query("select * from portfolio.media where id = $1 and status = 'pending'", [idOf(params.id)]);
    if (!row || body.public_id !== row.public_id || !cloudinary.receiptIsGenuine(body)) throw new Problem(422, 'That upload could not be verified.');
    const real = await cloudinary.inspect(row.public_id);
    if (!real) throw new Problem(422, 'The upload did not arrive. Try again.');
    if (!cloudinary.FORMATS.includes(real.format) || real.bytes > cloudinary.MAX_BYTES || !(real.width >= 50 && real.height >= 50)) {
      await cloudinary.destroy(row.public_id); await query('delete from portfolio.media where id = $1', [row.id]);
      throw new Problem(422, 'Use a JPG, PNG, WebP or AVIF image under 10 MB, at least 50 pixels each way.');
    }
    const [done] = await query("update portfolio.media set status = 'ready', version = $2, format = $3, width = $4, height = $5, bytes = $6 where id = $1 returning *", [row.id, real.version, real.format === 'jpeg' ? 'jpg' : real.format, real.width, real.height, real.bytes]);
    await log(admin.email, 'uploaded', 'media', done.name); return { status: 201, data: cloudinary.present(done) };
  }],
  ['PUT', 'media/:id', async ({ body, params }) => {
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 100) : ''; if (!name) throw new Problem(422, 'Give the image a name.');
    const [row] = await query("update portfolio.media set name = $2 where id = $1 and status = 'ready' returning *", [idOf(params.id), name]);
    if (!row) throw new Problem(404, 'That image no longer exists.'); return cloudinary.present(row);
  }],
  ['DELETE', 'media/:id', async ({ admin, params }) => {
    const [row] = await query("select * from portfolio.media where id = $1 and status = 'ready'", [idOf(params.id)]); if (!row) throw new Problem(404, 'That image no longer exists.');
    const reference = `media:${row.id}`; const places = [...new Set([...usedIn(await readDraft(), reference), ...usedIn((await latest())?.draft, reference)])];
    if (places.length) throw new Problem(409, `Still used by ${places.join(', ')}. Replace it there and publish first.`);
    await cloudinary.destroy(row.public_id); await query('delete from portfolio.media where id = $1', [row.id]);
    await log(admin.email, 'deleted', 'media', row.name); return { ok: true };
  }],
];

/** Uploads that were started and abandoned leave nothing behind. */
async function sweep() {
  const old = await query("select id, public_id from portfolio.media where status = 'pending' and created_at < now() - interval '2 hours' limit 3");
  for (const row of old) try { await cloudinary.destroy(row.public_id); await query('delete from portfolio.media where id = $1', [row.id]); } catch { /* next time */ }
}

function find(method, path) {
  const parts = path.split('/'); let known = false;
  for (const [verb, pattern, handler] of ADMIN) {
    const wanted = pattern.split('/'); if (wanted.length !== parts.length) continue;
    const params = {}; if (!wanted.every((w, i) => (w[0] === ':' ? (params[w.slice(1)] = parts[i]) : w === parts[i]))) continue;
    if (verb === method) return { handler, params };
    known = true;
  }
  throw known ? new Problem(405, 'Not allowed.') : new Problem(404, 'Not found.');
}

async function route(req, res) {
  const url = new URL(req.url, 'http://local'); // a rewrite may hand over the path as a query instead
  const path = (url.pathname.replace(/^\/api(\/index)?\/?/, '') || url.searchParams.get('path') || '').replace(/\/$/, ''); const { method } = req;

  if (path === 'content') {
    if (method !== 'GET' && method !== 'HEAD') throw new Problem(405, 'Not allowed.');
    // no database yet: the page simply keeps its built-in content
    const published = configured() ? await latest() : null;
    return send(res, 200, { content: published?.content ?? null }, { 'Cache-Control': 'public, max-age=0, must-revalidate', 'Vercel-CDN-Cache-Control': 'max-age=60, stale-while-revalidate=86400', 'Vercel-Cache-Tag': TAG });
  }
  if (!path.startsWith('admin/')) throw new Problem(404, 'Not found.');
  const action = path.slice(6);
  if (method !== 'GET') requireSameOrigin(req);
  if (!configured()) throw new Problem(503, 'The database is not connected yet. Add DATABASE_URL on the server.', { setup: true });

  if (action === 'login' && method === 'POST') { const { email, cookie } = await login(req, await readBody(req)); return send(res, 200, { email }, { 'Set-Cookie': cookie }); }
  if (action === 'logout' && method === 'POST') { await logout(req); return send(res, 200, { ok: true }, { 'Set-Cookie': expiredCookie() }); }
  if (action === 'status' && method === 'GET') return send(res, 200, { ready: await provisioned() });

  const admin = await requireAdmin(req); // nothing below runs without a valid session
  const { handler, params } = find(method, action);
  const body = method === 'POST' || method === 'PUT' ? await readBody(req) : undefined;
  const result = await handler({ req, admin, body, params, url });
  const wrapped = result && !Array.isArray(result) && typeof result === 'object' && ('status' in result || 'headers' in result) && 'data' in result;
  return wrapped ? send(res, result.status ?? 200, result.data, result.headers) : send(res, 200, result);
}

export async function handle(req, res) {
  try { await route(req, res); } catch (error) {
    if (error instanceof Problem) { const { retryAfter, ...extra } = error.extra; send(res, error.status, { error: error.message, ...extra }, retryAfter ? { 'Retry-After': String(retryAfter) } : {}); return; }
    console.error(error); send(res, 500, { error: 'Something went wrong on the server. Nothing was changed.' });
  }
}
