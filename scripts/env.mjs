/**
 * Minimal .env loader for standalone Node scripts (no extra dependency).
 * Loads .env.local first, then .env. Existing process env wins.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';

function parse(contents) {
  const out = {};
  for (const rawLine of contents.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

export async function loadEnv() {
  for (const file of ['.env.local', '.env']) {
    try {
      const contents = await readFile(path.join(process.cwd(), file), 'utf8');
      const parsed = parse(contents);
      for (const [key, value] of Object.entries(parsed)) {
        if (process.env[key] === undefined) process.env[key] = value;
      }
    } catch {
      /* file optional */
    }
  }
}

export function getMysqlSsl() {
  const flag = (process.env.MYSQL_SSL ?? '').trim().toLowerCase();
  if (flag === 'true' || flag === '1' || flag === 'required') {
    return {
      minVersion: 'TLSv1.2',
      rejectUnauthorized: process.env.MYSQL_SSL_REJECT_UNAUTHORIZED !== 'false',
    };
  }
  return undefined;
}
