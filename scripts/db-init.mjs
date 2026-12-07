#!/usr/bin/env node
/**
 * Creates the database (if missing) and applies src/db/schema.sql.
 * Safe to re-run: every statement uses CREATE TABLE IF NOT EXISTS.
 *
 * Usage: npm run db:init
 * Requires MYSQL_* variables from .env.local / .env / process env.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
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
  console.error('✖ Missing MYSQL_USER or MYSQL_DATABASE. Copy .env.example to .env.local and fill it in.');
  process.exit(1);
}

if (!/^[A-Za-z0-9_]+$/.test(MYSQL_DATABASE)) {
  console.error('✖ MYSQL_DATABASE may only contain letters, numbers and underscores.');
  process.exit(1);
}

const schemaPath = path.join(process.cwd(), 'src', 'db', 'schema.sql');
const sql = await readFile(schemaPath, 'utf8');

const ssl = getMysqlSsl();
let conn;
try {
  conn = await mysql.createConnection({
    host: MYSQL_HOST,
    port: Number(MYSQL_PORT),
    user: MYSQL_USER,
    password: MYSQL_PASSWORD,
    ...(ssl ? { ssl } : {}),
    multipleStatements: true,
    allowPublicKeyRetrieval: true,
  });
  try {
    await conn.query(
      `CREATE DATABASE IF NOT EXISTS \`${MYSQL_DATABASE}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
  } catch {
    /* Managed cloud DBs may pre-create the database without CREATE DATABASE privilege */
  }
  await conn.changeUser({ database: MYSQL_DATABASE });
  await conn.query(sql);
  console.log(`✔ Schema applied to database "${MYSQL_DATABASE}".`);
} catch (error) {
  console.error('✖ Database initialisation failed:', error.message);
  process.exitCode = 1;
} finally {
  if (conn) await conn.end();
}
