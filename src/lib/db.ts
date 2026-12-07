import 'server-only';
import mysql from 'mysql2/promise';

declare global {
  var __portfolioPool: mysql.Pool | undefined;
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function sslOption(): mysql.PoolOptions['ssl'] | undefined {
  const flag = (process.env.MYSQL_SSL ?? '').trim().toLowerCase();
  if (flag === 'true' || flag === '1' || flag === 'required') {
    return {
      minVersion: 'TLSv1.2',
      rejectUnauthorized: process.env.MYSQL_SSL_REJECT_UNAUTHORIZED !== 'false',
    };
  }
  return undefined;
}

export function getPool(): mysql.Pool {
  if (process.env.DEMO_MODE === 'true') {
    throw new Error('DEMO_MODE is enabled — no MySQL pool is created.');
  }
  if (!global.__portfolioPool) {
    const ssl = sslOption();
    global.__portfolioPool = mysql.createPool({
      host: process.env.MYSQL_HOST ?? '127.0.0.1',
      port: Number(process.env.MYSQL_PORT ?? 3306),
      user: required('MYSQL_USER'),
      password: process.env.MYSQL_PASSWORD ?? '',
      database: required('MYSQL_DATABASE'),
      ...(ssl ? { ssl } : {}),
      waitForConnections: true,
      connectionLimit: process.env.VERCEL ? 4 : 8,
      queueLimit: 0,
      charset: 'utf8mb4_unicode_ci',
      dateStrings: true,
      supportBigNumbers: true,
      allowPublicKeyRetrieval: true,
    });
  }
  return global.__portfolioPool;
}

type Row = Record<string, unknown>;

/**
 * mysql2's `execute` overloads are overly narrow about parameter types.
 * We accept a broad `unknown[]` and narrow once here instead of at every call site.
 */
type RunResult = [unknown, unknown];
type Runner = (sql: string, params?: unknown[]) => Promise<RunResult>;

function runner(): Runner {
  return getPool().execute.bind(getPool()) as unknown as Runner;
}

export async function query<T extends Row = Row>(
  sql: string,
  params: unknown[] = []
): Promise<T[]> {
  const [rows] = await runner()(sql, params);
  return rows as T[];
}

export async function queryOne<T extends Row = Row>(
  sql: string,
  params: unknown[] = []
): Promise<T | null> {
  const rows = await query<T>(sql, params);
  return rows[0] ?? null;
}

export async function execute(
  sql: string,
  params: unknown[] = []
): Promise<mysql.ResultSetHeader> {
  if (process.env.DEMO_MODE === 'true') {
    // Demo mode is read-only: pretend the write succeeded with a fake header.
    return {
      affectedRows: 1,
      insertId: 1,
      info: '',
      serverStatus: 0,
      warningStatus: 0,
      changedRows: 1,
      fieldCount: 0,
    } as unknown as mysql.ResultSetHeader;
  }
  const [result] = await runner()(sql, params);
  return result as mysql.ResultSetHeader;
}

export function parseJson<T>(value: unknown, fallback: T): T {
  if (value == null) return fallback;
  if (typeof value === 'object') return value as T;
  try {
    return JSON.parse(String(value)) as T;
  } catch {
    return fallback;
  }
}
