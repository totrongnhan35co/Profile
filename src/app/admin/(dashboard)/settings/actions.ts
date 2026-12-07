'use server';

import { revalidatePath } from 'next/cache';
import { assertAdmin } from '@/lib/auth';
import { execute } from '@/lib/db';
import { parseThemeAccent, parseThemeMode } from '@/lib/theme';

export type FormResult = { ok: boolean; message: string };

const TEXT_KEYS = [
  'site_title',
  'site_description',
  'site_url',
  'seo_keywords',
  'og_image_path',
  'footer_note',
] as const;

export async function saveSettings(_prev: FormResult, formData: FormData): Promise<FormResult> {
  await assertAdmin();

  const entries: Array<[string, string]> = [];
  for (const key of TEXT_KEYS) {
    const value = String(formData.get(key) ?? '').trim().slice(0, 2000);
    entries.push([key, value]);
  }

  const themeMode = parseThemeMode(String(formData.get('theme_mode') ?? ''));
  const themeAccent = parseThemeAccent(String(formData.get('theme_accent') ?? ''));
  const themeAllowToggle = formData.get('theme_allow_toggle') === 'on' ? '1' : '0';

  entries.push(['theme_mode', themeMode]);
  entries.push(['theme_accent', themeAccent]);
  entries.push(['theme_allow_toggle', themeAllowToggle]);

  for (const [key, value] of entries) {
    await execute(
      `INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      [key, value || null]
    );
  }

  revalidatePath('/', 'layout');
  revalidatePath('/');
  revalidatePath('/admin/settings');
  return { ok: true, message: 'Đã lưu cài đặt giao diện và website.' };
}
