'use server';

import { createHash } from 'node:crypto';
import { headers } from 'next/headers';
import { execute, queryOne } from '@/lib/db';
import { contactSchema } from '@/lib/validation';

type FieldErrors = Partial<Record<'name' | 'email' | 'message' | 'form', string>>;

export type ContactState = { ok: boolean; message: string; errors?: FieldErrors };

// Simple in-memory throttle per IP hash (per server instance).
const recent = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 3;

function checkRate(hash: string): boolean {
  const now = Date.now();
  const hits = (recent.get(hash) ?? []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= MAX_PER_WINDOW) {
    recent.set(hash, hits);
    return false;
  }
  hits.push(now);
  recent.set(hash, hits);
  if (recent.size > 5000) recent.clear();
  return true;
}

export async function submitContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const parsed = contactSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    company: formData.get('company'),
    project_type: formData.get('project_type'),
    budget: formData.get('budget'),
    message: formData.get('message'),
    website: formData.get('website'),
  });

  if (!parsed.success) {
    const errors: FieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      if (key === 'name' || key === 'email' || key === 'message') errors[key] = issue.message;
    }
    if (!Object.keys(errors).length) errors.form = 'Dữ liệu không hợp lệ.';
    return { ok: false, message: 'Vui lòng kiểm tra lại thông tin.', errors };
  }

  const data = parsed.data;
  const headerList = await headers();
  const ip =
    headerList.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    headerList.get('x-real-ip') ||
    'unknown';
  const ipHash = createHash('sha256').update(ip).digest('hex');

  if (!checkRate(ipHash)) {
    return { ok: false, message: 'Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau ít phút.' };
  }

  // Honeypot filled → silently accept without storing.
  if (data.website) {
    return { ok: true, message: 'Cảm ơn bạn! Tôi sẽ phản hồi sớm nhất có thể.' };
  }

  try {
    const duplicate = await queryOne<{ id: string }>(
      `SELECT id FROM contact_messages
        WHERE email = ? AND message = ? AND created_at > (NOW() - INTERVAL 10 MINUTE) LIMIT 1`,
      [data.email, data.message]
    );
    if (duplicate) {
      return { ok: true, message: 'Yêu cầu của bạn đã được ghi nhận.' };
    }

    await execute(
      `INSERT INTO contact_messages (name, email, company, project_type, budget, message, ip_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.name,
        data.email,
        data.company || null,
        data.project_type || null,
        data.budget || null,
        data.message,
        ipHash,
      ]
    );

    return { ok: true, message: 'Cảm ơn bạn! Tôi đã nhận được yêu cầu và sẽ phản hồi trong 24 giờ.' };
  } catch {
    return { ok: false, message: 'Không thể gửi yêu cầu lúc này. Vui lòng thử lại sau.' };
  }
}
