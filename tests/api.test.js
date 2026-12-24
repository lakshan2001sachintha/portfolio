// Runs against a real Postgres. Set TEST_DATABASE_URL to an empty, disposable
// database: its `portfolio` schema is dropped at the start.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { after, before, test } from 'node:test';
import pg from 'pg';
import * as defaults from '../shared/defaults.js';
import { compose } from '../shared/compose.js';
import { fakeCloudinary, PNG } from './fake-cloudinary.js';

const DB = process.env.TEST_DATABASE_URL; const only = { skip: DB ? false : 'TEST_DATABASE_URL is not set' };
const EMAIL = 'owner@example.com'; const PASSWORD = 'correct horse battery';
let base; let server; let cloud; let db; let handle; let close; let cookie = '';

async function call(method, path, body, { as = cookie, origin = base, headers = {} } = {}) {
  const response = await fetch(`${base}/api/${path}`, { method, headers: { ...(as && { cookie: as }), ...(method !== 'GET' && { origin, 'x-requested-with': 'admin' }), ...(body !== undefined || method === 'POST' || method === 'PUT' ? { 'content-type': 'application/json' } : {}), ...headers }, body: method === 'POST' || method === 'PUT' ? (typeof body === 'string' ? body : JSON.stringify(body ?? {})) : undefined });
  return { status: response.status, data: await response.json(), headers: response.headers };
}
const signIn = async (password = PASSWORD, email = EMAIL) => { const r = await call('POST', 'admin/login', { email, password }, { as: '' }); return { ...r, cookie: r.headers.get('set-cookie')?.split(';')[0] }; };
const calm = () => db.query('delete from portfolio.login_attempts');

before(async () => {
  if (!DB) return;
  const fake = fakeCloudinary({ key: 'key', secret: 'secret' }); cloud = fake; await new Promise((r) => { fake.server.listen(0, r); });
  const at = `http://localhost:${fake.server.address().port}`;
  Object.assign(process.env, { DATABASE_URL: DB, ADMIN_EMAIL: EMAIL, ADMIN_PASSWORD: PASSWORD, CLOUDINARY_CLOUD_NAME: 'demo', CLOUDINARY_API_KEY: 'key', CLOUDINARY_API_SECRET: 'secret', CLOUDINARY_API_BASE: at, CLOUDINARY_DELIVERY_BASE: at });
  db = new pg.Client(DB); await db.connect(); await db.query('drop schema if exists portfolio cascade');
  ({ handle } = await import('../server/app.js')); ({ close } = await import('../server/db.js'));
  server = createServer(handle); await new Promise((r) => { server.listen(0, r); }); base = `http://localhost:${server.address().port}`;
});
after(async () => { if (!DB) return; server.close(); cloud.server.close(); await close(); await db.end(); });

test('a new database starts out identical to the original page', only, async () => {
  const r = await call('GET', 'content'); assert.equal(r.status, 200); assert.deepEqual(r.data.content, compose(defaults));
  const url = process.env.DATABASE_URL; delete process.env.DATABASE_URL; assert.equal((await call('GET', 'content')).data.content, null); assert.equal((await call('GET', 'admin/session')).status, 503); process.env.DATABASE_URL = url;
});

test('nothing in the admin answers without a session', only, async () => {
  const id = '00000000-0000-0000-0000-000000000000';
  for (const [m, p] of [['GET', 'session'], ['GET', 'state'], ['GET', 'preview'], ['GET', 'export'], ['GET', 'activity'], ['GET', 'publications'], ['POST', 'publish'], ['POST', 'discard'], ['POST', 'password'], ['PUT', 'documents/about'], ['POST', 'entries/skill'], ['PUT', `entries/skill/${id}`], ['DELETE', `entries/skill/${id}`], ['PUT', 'order/skill'], ['PUT', `visibility/skill/${id}`], ['POST', 'media/ticket'], ['POST', `media/${id}/finish`], ['DELETE', `media/${id}`], ['GET', 'anything']]) {
    for (const as of ['', 'admin=forged', 'admin=']) assert.equal((await call(m, `admin/${p}`, undefined, { as })).status, 401, `${m} ${p}`);
  }
});

test('signing in', only, async () => {
  const wrong = await signIn('not the password'); assert.equal(wrong.status, 401); assert.equal(wrong.cookie, undefined);
  const stranger = await signIn(PASSWORD, 'someone@example.com'); assert.equal(stranger.status, 401); assert.equal(stranger.data.error, wrong.data.error);
  assert.equal((await call('POST', 'admin/login', { email: { $ne: 1 }, password: ['x'] }, { as: '' })).status, 422);
  const good = await signIn(); assert.equal(good.status, 200); assert.match(good.headers.get('set-cookie'), /HttpOnly; SameSite=Strict/); cookie = good.cookie;
  assert.equal((await call('GET', 'admin/session')).data.email, EMAIL);
  const { rows } = await db.query('select password_hash from portfolio.admin_users'); assert.match(rows[0].password_hash, /^scrypt\$/);
  const { rows: s } = await db.query('select token_hash from portfolio.sessions'); assert.ok(!s.some((x) => cookie.includes(x.token_hash)));
});

test('guessing is stopped, even in parallel', only, async () => {
  await calm(); const tries = await Promise.all(Array.from({ length: 12 }, () => signIn('guess guess guess')));
  assert.equal(tries.filter((t) => t.status === 401).length, 6); assert.equal(tries.filter((t) => t.status === 429).length, 6);
  const right = await signIn(); assert.equal(right.status, 429); assert.ok(Number(right.headers.get('retry-after')) > 0);
  const forged = await call('POST', 'admin/login', { email: EMAIL, password: PASSWORD }, { as: '', headers: { 'x-forwarded-for': '9.9.9.9', 'x-real-ip': '9.9.9.9' } }); assert.equal(forged.status, 429); await calm();
});

test('changes from other sites are refused', only, async () => {
  assert.equal((await call('POST', 'admin/publish', {}, { origin: 'https://evil.example' })).status, 403);
  assert.equal((await call('POST', 'admin/publish', {}, { headers: { 'x-requested-with': '' } })).status, 403);
  assert.equal((await call('POST', 'admin/publish', 'a=1', { headers: { 'content-type': 'text/plain' } })).status, 415);
  assert.equal((await call('PUT', 'admin/documents/about', '{bad')).status, 400);
});

test('the seed publishes exactly the original page', only, async () => {
  const state = (await call('GET', 'admin/state')).data; assert.deepEqual(state.problems, []); assert.deepEqual(state.changed, []);
  assert.equal((await call('POST', 'admin/publish')).status, 200);
  assert.deepEqual((await call('GET', 'content', undefined, { as: '' })).data.content, compose(defaults));
  assert.deepEqual((await call('GET', 'admin/state')).data.changed, []);
});

test('create, read, update, order, hide and delete, for every kind', only, async () => {
  for (const kind of Object.keys(defaults.entries)) {
    const data = { ...defaults.entries[kind][0].data }; const key = 'title' in data ? 'title' : 'name' in data ? 'name' : 'role'; data[key] = 'Brand new';
    const made = await call('POST', `admin/entries/${kind}`, { data }); assert.equal(made.status, 201); const { id } = made.data;
    const rows = async () => (await call('GET', 'admin/state')).data.draft.entries[kind];
    assert.equal((await rows()).at(-1).data[key], 'Brand new');
    assert.equal((await call('PUT', `admin/entries/${kind}/${id}`, { data: { ...data, [key]: 'Renamed' } })).status, 200); assert.equal((await rows()).at(-1).data[key], 'Renamed');
    const ids = (await rows()).map((r) => r.id).reverse(); assert.equal((await call('PUT', `admin/order/${kind}`, { ids })).status, 200); assert.equal((await rows())[0].id, id);
    assert.equal((await call('PUT', `admin/order/${kind}`, { ids: ids.slice(1) })).status, ids.length > 1 ? 409 : 200);
    assert.equal((await call('PUT', `admin/visibility/${kind}/${id}`, { visible: false })).data.visible, false);
    assert.equal((await call('DELETE', `admin/entries/${kind}/${id}`)).status, 200); assert.equal((await call('DELETE', `admin/entries/${kind}/${id}`)).status, 404); assert.ok(!(await rows()).some((r) => r.id === id));
  }
  assert.ok((await call('GET', 'admin/state')).data.changed.length > 0);
  assert.equal((await call('POST', 'admin/discard')).status, 200); assert.deepEqual((await call('GET', 'admin/state')).data.changed, []);
});

test('bad input is refused field by field and saves nothing', only, async () => {
  const r = await call('POST', 'admin/entries/project', { data: { title: '', demo: 'javascript:alert(1)', color: 'red', art: '__proto__', placement: 'island', image: 'builtin:constructor' } });
  assert.equal(r.status, 422); assert.deepEqual(Object.keys(r.data.errors).sort(), ['art', 'color', 'demo', 'image', 'title']);
  assert.equal((await call('POST', 'admin/entries/project', { data: { ...defaults.entries.project[0].data, image: 'media:00000000-0000-0000-0000-000000000000' } })).status, 422);
  assert.equal((await call('POST', 'admin/entries/constructor', { data: {} })).status, 404); assert.equal((await call('PUT', "admin/entries/skill/x' or 1=1", { data: defaults.entries.skill[0].data })).status, 404);
  const saved = await call('PUT', 'admin/documents/about', { data: { ...defaults.documents.about, evil: 1 } }); assert.equal(saved.data.data.evil, undefined);
});

test('drafts stay private until published, and can be taken back', only, async () => {
  const about = { ...defaults.documents.about, intro: 'A new line.' }; await call('PUT', 'admin/documents/about', { data: about });
  const seen = async () => (await call('GET', 'content', undefined, { as: '' })).data.content.profile.intro;
  assert.notEqual(await seen(), 'A new line.'); assert.equal((await call('GET', 'admin/preview')).data.content.profile.intro, 'A new line.');
  assert.deepEqual((await call('GET', 'admin/state')).data.changed, ['about']);
  await call('POST', 'admin/publish'); assert.equal(await seen(), 'A new line.');
  const first = (await call('GET', 'admin/publications')).data.at(-1).id; assert.equal((await call('POST', `admin/publications/${first}/restore`)).status, 200);
  assert.equal(await seen(), 'A new line.'); await call('POST', 'admin/publish'); assert.equal(await seen(), defaults.documents.about.intro);
});

test('an unfinished project cannot go live', only, async () => {
  const made = await call('POST', 'admin/entries/project', { data: { title: 'Half done', placement: 'further', art: 'paths', color: '#ffffff' } }); assert.equal(made.status, 201);
  const r = await call('POST', 'admin/publish'); assert.equal(r.status, 422); assert.equal(r.data.problems.length, 2);
  await call('PUT', `admin/visibility/project/${made.data.id}`, { visible: false }); assert.equal((await call('POST', 'admin/publish')).status, 200);
  assert.ok(!JSON.stringify((await call('GET', 'content')).data).includes('Half done')); await call('DELETE', `admin/entries/project/${made.data.id}`);
});

const big = () => { const b = Buffer.from(PNG); b.writeUInt32BE(1200, 16); b.writeUInt32BE(600, 20); return b; };
async function upload(data = big()) {
  const ticket = (await call('POST', 'admin/media/ticket', { name: 'shot.png', type: 'image/png', size: data.length })).data;
  const form = new FormData(); Object.entries(ticket.fields).forEach(([k, v]) => form.append(k, v)); form.append('file', new Blob([data], { type: 'image/png' }), 'shot.png');
  const response = await fetch(ticket.url, { method: 'POST', body: form }); return { ticket, response, receipt: await response.json() };
}
test('images: upload, replace, publish and delete', only, async () => {
  assert.equal((await call('POST', 'admin/media/ticket', { name: 'x.svg', type: 'image/svg+xml', size: 10 })).status, 422); assert.equal((await call('POST', 'admin/media/ticket', { name: 'x.png', type: 'image/png', size: 2e7 })).status, 422);
  const { ticket, receipt } = await upload(); assert.ok(!JSON.stringify(ticket).includes('"secret"'));
  assert.equal((await call('POST', `admin/media/${ticket.id}/finish`, { ...receipt, signature: 'x'.repeat(40) })).status, 422);
  const done = await call('POST', `admin/media/${ticket.id}/finish`, receipt); assert.equal(done.status, 201); assert.equal(done.data.width, 1200);
  assert.equal((await call('POST', `admin/media/${ticket.id}/finish`, receipt)).status, 422);

  const project = (await call('GET', 'admin/state')).data.draft.entries.project[0]; await call('PUT', `admin/entries/project/${project.id}`, { data: { ...project.data, image: done.data.reference } }); await call('POST', 'admin/publish');
  const live = (await call('GET', 'content')).data.content.projects[0]; assert.match(live.image, /c_fill,g_north,w_1400,h_700\/f_auto,q_auto\/v\d+\/portfolio\//); assert.equal(live.ratio, 0.5); assert.equal((await fetch(live.image)).status, 200);
  assert.equal((await call('DELETE', `admin/media/${ticket.id}`)).status, 409);
  await call('PUT', `admin/entries/project/${project.id}`, { data: project.data }); assert.equal((await call('DELETE', `admin/media/${ticket.id}`)).status, 409, 'still live');
  await call('POST', 'admin/publish'); assert.equal((await call('DELETE', `admin/media/${ticket.id}`)).status, 200); assert.equal(cloud.state.files.size, 0);
});
test('uploads follow the preset settings', only, async () => {
  assert.equal((await call('POST', 'admin/media/ticket', { name: 'x.avif', type: 'image/avif', size: 1000 })).status, 422);
  const plain = await upload(); assert.equal(plain.response.status, 200); assert.equal(plain.ticket.fields.transformation, 'c_limit,h_2000,w_2000'); assert.equal(plain.ticket.fields.allowed_formats, 'jpg,jpeg,png,webp'); assert.ok(!('upload_preset' in plain.ticket.fields));
  process.env.CLOUDINARY_UPLOAD_PRESET = 'my-preset';
  try { const named = await upload(); assert.equal(named.response.status, 200); assert.equal(named.ticket.fields.upload_preset, 'my-preset'); } finally { delete process.env.CLOUDINARY_UPLOAD_PRESET; }
  cloud.state.files.clear();
});
test('files that are too small are removed again, and outages are reported', only, async () => {
  const { ticket, receipt } = await upload(PNG); assert.equal((await call('POST', `admin/media/${ticket.id}/finish`, receipt)).status, 422); assert.equal(cloud.state.files.size, 0);
  assert.equal((await upload(Buffer.from('not an image'))).response.status, 400);
  const next = await upload(); cloud.state.fail = true; assert.equal((await call('POST', `admin/media/${next.ticket.id}/finish`, next.receipt)).status, 502); cloud.state.fail = false;
  assert.equal((await call('POST', `admin/media/${next.ticket.id}/finish`, next.receipt)).status, 201);
});

test('sessions end: idle, expired, signed out, password changed', only, async () => {
  const other = (await signIn()).cookie; const status = async (as) => (await call('GET', 'admin/session', undefined, { as })).status; assert.equal(await status(other), 200);
  await db.query("update portfolio.sessions set seen_at = now() - interval '3 hours'"); assert.equal(await status(other), 401);
  await db.query("update portfolio.sessions set seen_at = now(), expires_at = now() - interval '1 second'"); assert.equal(await status(other), 401);
  const a = (await signIn()).cookie; const b = (await signIn()).cookie;
  assert.equal((await call('POST', 'admin/logout', {}, { as: a })).status, 200); assert.equal(await status(a), 401); assert.equal(await status(b), 200);
  const c = (await signIn()).cookie; assert.equal((await call('POST', 'admin/password', { current: 'nope', next: 'a much longer one' }, { as: b })).status, 422); assert.equal((await call('POST', 'admin/password', { current: PASSWORD, next: 'short' }, { as: b })).status, 422);
  const changed = await call('POST', 'admin/password', { current: PASSWORD, next: 'a much longer one' }, { as: b }); assert.equal(changed.status, 200); assert.equal(await status(c), 401); assert.equal(await status(b), 401); assert.equal(await status(changed.headers.get('set-cookie').split(';')[0]), 200);
  assert.equal((await signIn()).status, 401); assert.equal((await signIn('a much longer one')).status, 200);
});
