#!/usr/bin/env node
/**
 * Provisions (or updates) the single admin account.
 * No public signup exists — this is the only way to create an admin.
 *
 * Usage:
 *   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='strong-password' npm run provision-admin
 *
 * Reads MYSQL_* and optional ADMIN_EMAIL / ADMIN_PASSWORD from env files.
 * If ADMIN_PASSWORD is omitted, you will be prompted (input hidden).
 */
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { randomBytes, scryptSync } from 'node:crypto';
import mysql from 'mysql2/promise';
import { getMysqlSsl, loadEnv } from './env.mjs';

await loadEnv();

const {
  MYSQL_HOST = '127.0.0.1',
  MYSQL_PORT = '3306',
  MYSQL_USER,
  MYSQL_PASSWORD = '',
  MYSQL_DATABASE,
} = process.env;

if (!MYSQL_USER || !MYSQL_DATABASE) {
  console.error('✖ Missing MYSQL_USER or MYSQL_DATABASE. Configure .env.local first.');
  process.exit(1);
}

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

async function resolveCredentials() {
  let email = process.env.ADMIN_EMAIL?.trim();
  let password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    const rl = createInterface({ input: stdin, output: stdout });
    if (!email) email = (await rl.question('Admin email: ')).trim();
    if (!password) password = (await rl.question('Admin password (min 12 chars): ')).trim();
    rl.close();
  }
  return { email, password };
}

const { email, password } = await resolveCredentials();

if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.error('✖ A valid admin email is required.');
  process.exit(1);
}
if (!password || password.length < 12) {
  console.error('✖ Admin password must be at least 12 characters.');
  process.exit(1);
}

const ssl = getMysqlSsl();
let conn;
try {
  conn = await mysql.createConnection({
    host: MYSQL_HOST,
    port: Number(MYSQL_PORT),
    user: MYSQL_USER,
    password: MYSQL_PASSWORD,
    database: MYSQL_DATABASE,
    ...(ssl ? { ssl } : {}),
  });
  const hash = hashPassword(password);
  const [rows] = await conn.execute('SELECT id FROM admins WHERE email = ? LIMIT 1', [email]);

  if (rows.length) {
    await conn.execute('UPDATE admins SET password_hash = ? WHERE email = ?', [hash, email]);
    console.log(`✔ Updated password for existing admin: ${email}`);
  } else {
    await conn.execute('INSERT INTO admins (email, password_hash) VALUES (?, ?)', [email, hash]);
    console.log(`✔ Created admin account: ${email}`);
  }
  console.log('  Sign in at /admin/login.');
} catch (error) {
  console.error('✖ Admin provisioning failed:', error.message);
  process.exitCode = 1;
} finally {
  if (conn) await conn.end();
}
