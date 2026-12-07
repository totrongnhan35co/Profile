'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { queryOne, execute } from '@/lib/db';
import { DEMO_ADMIN, DEMO_MODE } from '@/lib/demo';
import { createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE, verifyPassword } from '@/lib/session';

export type LoginState = { error: string };

const attempts = new Map<string, { count: number; first: number }>();
const WINDOW = 10 * 60 * 1000;
const MAX_ATTEMPTS = 8;

function throttled(key: string): boolean {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || now - entry.first > WINDOW) {
    attempts.set(key, { count: 1, first: now });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_ATTEMPTS;
}

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');

  if (!email || !password) return { error: 'Vui lòng nhập email và mật khẩu.' };
  if (throttled(email)) return { error: 'Quá nhiều lần đăng nhập thất bại. Vui lòng thử lại sau.' };

  // Demo mode: accept the public demo account without touching the database.
  if (DEMO_MODE) {
    if (email === DEMO_ADMIN.email && password === 'demo12345678') {
      const token = createSessionToken(DEMO_ADMIN.id, DEMO_ADMIN.email);
      const store = await cookies();
      store.set(SESSION_COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: SESSION_MAX_AGE,
      });
      redirect('/admin');
    }
    return { error: 'Demo mode: dùng demo@example.com / demo12345678.' };
  }

  try {
    const admin = await queryOne<{ id: string; email: string; password_hash: string }>(
      `SELECT id, email, password_hash FROM admins WHERE email = ? LIMIT 1`,
      [email]
    );

    // Constant-ish response regardless of whether the account exists.
    if (!admin || !verifyPassword(password, admin.password_hash)) {
      return { error: 'Email hoặc mật khẩu không đúng.' };
    }

    const token = createSessionToken(admin.id, admin.email);
    const store = await cookies();
    store.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_MAX_AGE,
    });

    await execute(`UPDATE admins SET last_login_at = NOW() WHERE id = ?`, [admin.id]).catch(() => {});
  } catch {
    return { error: 'Không thể đăng nhập lúc này. Kiểm tra kết nối cơ sở dữ liệu.' };
  }

  redirect('/admin');
}

export async function logout(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect('/admin/login');
}
