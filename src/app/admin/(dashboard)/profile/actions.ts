'use server';

import { revalidatePath } from 'next/cache';
import { assertAdmin } from '@/lib/auth';
import { execute, queryOne } from '@/lib/db';
import { normalizeQuickContactUrl } from '@/lib/site';
import { emptyToNull, profileSchema } from '@/lib/validation';

export type FormResult = { ok: boolean; message: string; fieldErrors?: Record<string, string> };

export async function saveProfile(_prev: FormResult, formData: FormData): Promise<FormResult> {
  await assertAdmin();
  const parsed = profileSchema.safeParse({
    name: formData.get('name'),
    headline: formData.get('headline'),
    bio: formData.get('bio'),
    short_bio: formData.get('short_bio'),
    avatar_path: formData.get('avatar_path'),
    availability: formData.get('availability'),
    location: formData.get('location'),
    email: formData.get('email'),
    phone: formData.get('phone'),
    cv_path: formData.get('cv_path'),
    github: formData.get('github'),
    linkedin: formData.get('linkedin'),
    x: formData.get('x'),
    website: formData.get('website'),
    zalo: formData.get('zalo'),
    facebook: formData.get('facebook'),
    telegram: formData.get('telegram'),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: 'Vui lòng kiểm tra lại các trường được đánh dấu.',
      fieldErrors: Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])),
    };
  }

  const d = parsed.data;
  const social = {
    github: emptyToNull(d.github) ?? undefined,
    linkedin: emptyToNull(d.linkedin) ?? undefined,
    x: emptyToNull(d.x) ?? undefined,
    website: emptyToNull(d.website) ?? undefined,
    zalo: normalizeQuickContactUrl('zalo', d.zalo) ?? undefined,
    facebook: normalizeQuickContactUrl('facebook', d.facebook) ?? undefined,
    telegram: normalizeQuickContactUrl('telegram', d.telegram) ?? undefined,
  };
  const socialJson = JSON.stringify(
    Object.fromEntries(Object.entries(social).filter(([, v]) => Boolean(v)))
  );

  const existing = await queryOne<{ id: string }>(`SELECT id FROM profiles LIMIT 1`);

  if (existing) {
    await execute(
      `UPDATE profiles SET name=?, headline=?, bio=?, short_bio=?, avatar_path=?, availability=?,
         location=?, email=?, phone=?, social_links=?, cv_path=? WHERE id=?`,
      [
        d.name,
        d.headline,
        emptyToNull(d.bio),
        emptyToNull(d.short_bio),
        emptyToNull(d.avatar_path),
        emptyToNull(d.availability),
        emptyToNull(d.location),
        emptyToNull(d.email),
        emptyToNull(d.phone),
        socialJson,
        emptyToNull(d.cv_path),
        existing.id,
      ]
    );
  } else {
    await execute(
      `INSERT INTO profiles (name, headline, bio, short_bio, avatar_path, availability, location,
         email, phone, social_links, cv_path)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      [
        d.name,
        d.headline,
        emptyToNull(d.bio),
        emptyToNull(d.short_bio),
        emptyToNull(d.avatar_path),
        emptyToNull(d.availability),
        emptyToNull(d.location),
        emptyToNull(d.email),
        emptyToNull(d.phone),
        socialJson,
        emptyToNull(d.cv_path),
      ]
    );
  }

  revalidatePath('/', 'layout');
  revalidatePath('/');
  revalidatePath('/about');
  revalidatePath('/contact');
  revalidatePath('/admin/profile');
  return { ok: true, message: 'Đã lưu hồ sơ cá nhân.' };
}
