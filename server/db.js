import pg from 'pg';
import { compose } from '../shared/compose.js';
import { documents, entries } from '../shared/defaults.js';

export const configured = () => Boolean(process.env.DATABASE_URL || process.env.POSTGRES_URL);

// Everything lives in its own schema, so it can share a database with other
// apps and be removed completely with: drop schema portfolio cascade;
const MIGRATIONS = [`
create table portfolio.admin_users (
  id uuid primary key default gen_random_uuid(), email text not null unique check (email = lower(email)),
  password_hash text not null, created_at timestamptz not null default now(), last_login_at timestamptz);
create table portfolio.sessions (
  token_hash text primary key, user_id uuid not null references portfolio.admin_users on delete cascade,
  created_at timestamptz not null default now(), seen_at timestamptz not null default now(), expires_at timestamptz not null);
create table portfolio.login_attempts (key text primary key, count int not null, resets_at timestamptz not null);
create table portfolio.documents (section text primary key check (section in ('about', 'contact', 'groups', 'settings')), data jsonb not null, updated_at timestamptz not null default now());
create table portfolio.entries (
  id uuid primary key default gen_random_uuid(), kind text not null check (kind in ('skill', 'project', 'experience', 'certification', 'education')),
  position int not null, visible boolean not null default true, data jsonb not null, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index entries_order on portfolio.entries (kind, position);
create table portfolio.media (
  id uuid primary key default gen_random_uuid(), public_id text not null unique, status text not null default 'pending' check (status in ('pending', 'ready')),
  name text not null, version bigint, format text, width int, height int, bytes int, created_at timestamptz not null default now());
create table portfolio.publications (
  id bigint generated always as identity primary key, content jsonb not null, draft jsonb not null, published_at timestamptz not null default now(), published_by text not null);
create table portfolio.activity (
  id bigint generated always as identity primary key, actor text not null, action text not null, section text, detail text, at timestamptz not null default now());
`];

let pool; let ready;

function connect() {
  if (pool) return pool;
  pool = new pg.Pool({ connectionString: process.env.DATABASE_URL || process.env.POSTGRES_URL, max: 4, idleTimeoutMillis: 5000, connectionTimeoutMillis: 8000 });
  pool.on('error', (error) => console.error('idle database connection failed:', error.message));
  return pool;
}

async function migrate() {
  const client = await connect().connect();
  try {
    await client.query('begin');
    await client.query('select pg_advisory_xact_lock(724001)'); // one instance migrates, the others wait
    await client.query('create schema if not exists portfolio');
    await client.query('create table if not exists portfolio.migrations (version int primary key, applied_at timestamptz not null default now())');
    const { rows: [{ version }] } = await client.query('select coalesce(max(version), 0) as version from portfolio.migrations');
    for (let i = version; i < MIGRATIONS.length; i += 1) { await client.query(MIGRATIONS[i]); await client.query('insert into portfolio.migrations (version) values ($1)', [i + 1]); }
    // the first run copies the existing portfolio in, unchanged
    if (version === 0) {
      await writeDraft(client, { documents, entries });
      await client.query("insert into portfolio.publications (content, draft, published_by) values ($1, $2, 'original portfolio')", [compose({ documents, entries }), { documents, entries }]);
    }
    await client.query('commit');
  } catch (error) { await client.query('rollback'); throw error; } finally { client.release(); }
}

async function start() {
  ready ??= migrate().catch((error) => { ready = undefined; throw error; });
  await ready;
}

export async function query(sql, values) { await start(); return (await connect().query(sql, values)).rows; }

export async function transaction(work) {
  await start(); const client = await connect().connect();
  try { await client.query('begin'); const result = await work(client); await client.query('commit'); return result; } catch (error) { await client.query('rollback'); throw error; } finally { client.release(); }
}

export async function readDraft(runner = { query: async (sql) => ({ rows: await query(sql) }) }) {
  const docs = (await runner.query('select section, data from portfolio.documents')).rows;
  const rows = (await runner.query('select id, kind, visible, data, updated_at from portfolio.entries order by kind, position, created_at')).rows;
  const grouped = { skill: [], project: [], experience: [], certification: [], education: [] };
  rows.forEach(({ kind, ...row }) => grouped[kind].push(row));
  return { documents: Object.fromEntries(docs.map((d) => [d.section, d.data])), entries: grouped };
}

/** Replaces the whole draft. Keeps entry ids when they are given. */
export async function writeDraft(client, draft) {
  await client.query('delete from portfolio.entries');
  for (const [section, data] of Object.entries(draft.documents)) await client.query('insert into portfolio.documents (section, data) values ($1, $2) on conflict (section) do update set data = excluded.data, updated_at = now()', [section, data]);
  for (const [kind, rows] of Object.entries(draft.entries)) {
    for (const [position, row] of rows.entries()) await client.query('insert into portfolio.entries (id, kind, position, visible, data) values (coalesce($1::uuid, gen_random_uuid()), $2, $3, $4, $5)', [row.id ?? null, kind, position, row.visible, row.data]);
  }
}

export const log = (actor, action, section = null, detail = null, runner = { query }) => runner.query('insert into portfolio.activity (actor, action, section, detail) values ($1, $2, $3, $4)', [actor, action, section, detail && String(detail).slice(0, 200)]);
export const close = async () => { await pool?.end(); pool = undefined; ready = undefined; };
