'use server';

import { revalidatePath } from 'next/cache';
import { assertAdmin } from '@/lib/auth';
import { execute, queryOne } from '@/lib/db';
import { deleteUpload, saveUpload, UploadError } from '@/lib/media';
import type { MediaItem } from '@/lib/types';

export type MediaResult = { ok: boolean; message: string };
export type QuickUploadResult = { ok: boolean; message: string; item?: MediaItem };

export async function uploadLibraryMedia(_prev: MediaResult, formData: FormData): Promise<MediaResult> {
  await assertAdmin();
  const files = formData.getAll('files').filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) return { ok: false, message: 'Vui lòng chọn ít nhất một tệp.' };

  try {
    for (const file of files) {
      await saveUpload(file);
    }
  } catch (error) {
    if (error instanceof UploadError) return { ok: false, message: error.message };
    return { ok: false, message: 'Không thể tải tệp lên.' };
  }
  revalidatePath('/admin/media');
  return { ok: true, message: `Đã tải lên ${files.length} tệp.` };
}

/** Single-file upload helper invoked directly by MediaField inside Admin forms. */
export async function quickUploadMedia(formData: FormData): Promise<QuickUploadResult> {
  await assertAdmin();
  const file = formData.get('file');
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, message: 'Vui lòng chọn tệp hợp lệ.' };
  }

  try {
    const saved = await saveUpload(file);
    revalidatePath('/admin/media');
    return {
      ok: true,
      message: 'Đã tải tệp lên.',
      item: {
        id: saved.id,
        storage_path: saved.storagePath,
        original_name: file.name,
        mime_type: file.type,
        byte_size: file.size,
        alt_text: null,
        created_at: new Date().toISOString(),
      },
    };
  } catch (error) {
    if (error instanceof UploadError) return { ok: false, message: error.message };
    return { ok: false, message: 'Không thể tải tệp lên.' };
  }
}

export async function updateMediaAlt(id: string, formData: FormData): Promise<void> {
  await assertAdmin();
  const alt = String(formData.get('alt_text') ?? '').trim().slice(0, 300) || null;
  await execute(`UPDATE media SET alt_text = ? WHERE id = ?`, [alt, id]);
  revalidatePath('/admin/media');
}

/** Counts published / draft references so we can protect in-use files. */
async function countReferences(storagePath: string): Promise<number> {
  const row = await queryOne<{ total: number }>(
    `SELECT (
       (SELECT COUNT(*) FROM projects WHERE cover_path = ?)
     + (SELECT COUNT(*) FROM project_media WHERE storage_path = ?)
     + (SELECT COUNT(*) FROM demos WHERE preview_path = ?)
     + (SELECT COUNT(*) FROM profiles WHERE avatar_path = ? OR cv_path = ?)
     + (SELECT COUNT(*) FROM site_settings WHERE setting_key = 'og_image_path' AND setting_value = ?)
     ) AS total`,
    [storagePath, storagePath, storagePath, storagePath, storagePath, storagePath]
  );
  return Number(row?.total ?? 0);
}

export async function deleteLibraryMedia(id: string): Promise<MediaResult> {
  await assertAdmin();
  const item = await queryOne<{ storage_path: string }>(`SELECT storage_path FROM media WHERE id = ?`, [id]);
  if (!item) return { ok: false, message: 'Không tìm thấy tệp.' };

  const refs = await countReferences(item.storage_path);
  if (refs > 0) {
    return { ok: false, message: `Tệp đang được ${refs} nội dung sử dụng. Hãy gỡ liên kết trước khi xoá.` };
  }

  await execute(`DELETE FROM media WHERE id = ?`, [id]);
  await deleteUpload(item.storage_path);
  revalidatePath('/admin/media');
  return { ok: true, message: 'Đã xoá tệp.' };
}
