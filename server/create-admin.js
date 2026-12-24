// npm run admin:create — creates the admin, or resets the password of an existing one.
import { createInterface } from 'node:readline/promises';
import { isEmail } from '../shared/schema.js';
import { checkPassword, hashPassword } from './auth.js';
import { close, configured, log, query } from './db.js';

if (!configured()) { console.error('Set DATABASE_URL first, for example in .env.local'); process.exit(1); }
const ask = createInterface({ input: process.stdin, output: process.stdout });
const email = (process.env.ADMIN_EMAIL || await ask.question('Email: ')).trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || await ask.question('Password (12 characters or more, visible while typing): '); ask.close();
try {
  if (!isEmail(email)) throw new Error('That is not an email address.');
  checkPassword(password);
  const [user] = await query('insert into portfolio.admin_users (email, password_hash) values ($1, $2) on conflict (email) do update set password_hash = excluded.password_hash returning id', [email, await hashPassword(password)]);
  await query('delete from portfolio.sessions where user_id = $1', [user.id]); await log(email, 'password set from the command line');
  console.log(`Ready. Sign in as ${email}.`);
} catch (error) { console.error(error.message); process.exitCode = 1; } finally { await close(); }
