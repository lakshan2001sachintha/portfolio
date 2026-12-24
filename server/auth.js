import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { isEmail } from '../shared/schema.js';
import { log, query } from './db.js';
import { Problem } from './http.js';

const derive = promisify(scrypt);
const COST = { N: 2 ** 15, r: 8, p: 3, maxmem: 2 ** 26 };
const HOUR = 3600;
const LIFETIME = 8 * HOUR; const IDLE = 2 * HOUR;
const hosted = () => Boolean(process.env.VERCEL || process.env.VERCEL_URL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const cookieName = () => (hosted() ? '__Host-admin' : 'admin');
const sha = (value) => createHash('sha256').update(value).digest('hex');

export async function hashPassword(password) {
  const salt = randomBytes(16);
  return `scrypt$${salt.toString('base64')}$${(await derive(password.normalize('NFKC'), salt, 32, COST)).toString('base64')}`;
}
async function matches(password, stored) {
  const [, salt, hash] = stored.split('$'); const expected = Buffer.from(hash, 'base64');
  return timingSafeEqual(await derive(password.normalize('NFKC'), Buffer.from(salt, 'base64'), 32, COST), expected);
}
export function checkPassword(password) {
  if (typeof password !== 'string' || password.length < 12) throw new Problem(422, 'Use at least 12 characters.', { errors: { next: 'Use at least 12 characters.' } });
  if (password.length > 200) throw new Problem(422, 'Use 200 characters at most.', { errors: { next: 'Use 200 characters at most.' } });
}

/** The first admin comes from the server's environment. There is no sign-up. */
async function provision() {
  if ((await query('select 1 from portfolio.admin_users limit 1')).length) return true;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase(); const password = process.env.ADMIN_PASSWORD;
  if (!email || !isEmail(email) || !password || password.length < 12) return false;
  await query('insert into portfolio.admin_users (email, password_hash) values ($1, $2) on conflict do nothing', [email, await hashPassword(password)]);
  return true;
}
export const provisioned = async () => (await query('select 1 from portfolio.admin_users limit 1')).length > 0 || Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD?.length >= 12);

/* Vercel overwrites these headers itself, so visitors cannot forge them.
   Anywhere else only the socket address can be trusted. */
const address = (req) => (hosted() && (req.headers['x-vercel-forwarded-for'] || req.headers['x-real-ip'])) || req.socket?.remoteAddress || 'unknown';

// Counted before the password is checked, so parallel guesses cannot slip past.
async function count(key, limit, seconds) {
  const [row] = await query(`insert into portfolio.login_attempts as a (key, count, resets_at) values ($1, 1, now() + make_interval(secs => $2))
    on conflict (key) do update set count = case when a.resets_at < now() then 1 else a.count + 1 end, resets_at = case when a.resets_at < now() then excluded.resets_at else a.resets_at end
    returning count, ceil(extract(epoch from resets_at - now()))::int as wait`, [key, seconds]);
  if (row.count > limit) throw new Problem(429, `Too many attempts. Try again in ${Math.max(1, Math.ceil(row.wait / 60))} min.`, { retryAfter: row.wait });
}

let decoy;
export async function login(req, { email, password }) {
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password || email.length > 200 || password.length > 200) throw new Problem(422, 'Enter your email and password.');
  if (!(await provision())) throw new Problem(503, 'No admin account exists yet. Set ADMIN_EMAIL and ADMIN_PASSWORD on the server.');
  const who = email.trim().toLowerCase(); const from = `ip:${sha(address(req))}`; const account = `account:${sha(who)}`;
  await count(from, 6, 15 * 60); await count(account, 40, HOUR);
  const [user] = await query('select id, email, password_hash from portfolio.admin_users where email = $1', [who]);
  decoy ??= await hashPassword(randomBytes(12).toString('hex')); // unknown emails take just as long
  if (!(await matches(password, user?.password_hash ?? decoy)) || !user) {
    await log('unknown', 'failed sign-in'); throw new Problem(401, 'That email and password don’t match.');
  }
  await query('delete from portfolio.login_attempts where key = any($1) or resets_at < now()', [[from, account]]);
  await query('delete from portfolio.sessions where expires_at < now()');
  await query('update portfolio.admin_users set last_login_at = now() where id = $1', [user.id]);
  await log(user.email, 'signed in');
  return { email: user.email, cookie: await open(user.id) };
}

async function open(userId) {
  const token = randomBytes(32).toString('base64url');
  await query('insert into portfolio.sessions (token_hash, user_id, expires_at) values ($1, $2, now() + make_interval(secs => $3))', [sha(token), userId, LIFETIME]);
  return cookie(token, LIFETIME);
}
const cookie = (value, age) => `${cookieName()}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${hosted() ? '; Secure' : ''}`;
export const expiredCookie = () => cookie('', 0);

function token(req) {
  const found = (req.headers.cookie ?? '').split(';').map((c) => c.trim()).find((c) => c.startsWith(`${cookieName()}=`));
  return found?.slice(cookieName().length + 1) || null;
}

/** Every admin route goes through here. */
export async function requireAdmin(req) {
  const value = token(req); if (!value) throw new Problem(401, 'Please sign in.');
  const [session] = await query(`select u.id, u.email, s.token_hash, s.expires_at, s.seen_at < now() - interval '5 minutes' as stale from portfolio.sessions s join portfolio.admin_users u on u.id = s.user_id
    where s.token_hash = $1 and s.expires_at > now() and s.seen_at > now() - make_interval(secs => $2)`, [sha(value), IDLE]);
  if (!session) throw new Problem(401, 'Your session has ended. Please sign in again.');
  if (session.stale) await query('update portfolio.sessions set seen_at = now() where token_hash = $1', [session.token_hash]);
  return session;
}

/** Changes must come from our own pages. SameSite cookies are the first guard. */
export function requireSameOrigin(req) {
  const { origin, host } = req.headers; let from = null;
  try { from = new URL(origin).host; } catch { /* missing or malformed */ }
  if (!from || from !== host || req.headers['x-requested-with'] !== 'admin') throw new Problem(403, 'This request did not come from the admin.');
}

export async function logout(req) { const value = token(req); if (value) await query('delete from portfolio.sessions where token_hash = $1', [sha(value)]); }

export async function changePassword(req, admin, { current, next }) {
  await count(`password:${admin.id}`, 6, 15 * 60);
  const [user] = await query('select password_hash from portfolio.admin_users where id = $1', [admin.id]);
  if (typeof current !== 'string' || current.length > 200 || !(await matches(current, user.password_hash))) throw new Problem(422, 'Your current password is not right.', { errors: { current: 'This is not your current password.' } });
  checkPassword(next);
  await query('update portfolio.admin_users set password_hash = $2 where id = $1', [admin.id, await hashPassword(next)]);
  await query('delete from portfolio.sessions where user_id = $1', [admin.id]); // signs out every other device
  await query('delete from portfolio.login_attempts where key = $1', [`password:${admin.id}`]);
  await log(admin.email, 'changed the password');
  return open(admin.id);
}
