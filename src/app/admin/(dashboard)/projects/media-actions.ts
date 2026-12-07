'use server';

import { revalidatePath } from 'next/cache';
import { assertAdmin } from '@/lib/auth';
import { execute, queryOne } from '@/lib/db';
import { deleteUpload, saveUpload, UploadError } from '@/lib/media';

export type MediaResult = { ok: boolean; message: string };

export async function uploadProjectMedia(
  projectId: string,
  _prev: MediaResult,
  formData: FormData
): Promise<MediaResult> {
  await assertAdmin();
  const project = await queryOne<{ id: string }>(`SELECT id FROM projects WHERE id = ?`, [projectId]);
  if (!project) return { ok: false, message: 'Không tìm thấy dự án.' };

  const files = formData.getAll('files').filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) return { ok: false, message: 'Vui lòng chọn ít nhất một tệp.' };

  const altText = String(formData.get('alt_text') ?? '').slice(0, 300) || null;
  const asCover = formData.get('set_as_cover') === 'on';

  try {
    for (const file of files) {
      const { storagePath } = await saveUpload(file);
      const isImage = file.type.startsWith('image/');
      if (asCover && isImage) {
        await execute(`UPDATE projects SET cover_path = ? WHERE id = ?`, [storagePath, projectId]);
        continue;
      }
      await execute(
        `INSERT INTO project_media (project_id, storage_path, media_type, alt_text, sort_order)
         VALUES (?, ?, ?, ?, 0)`,
        [projectId, storagePath, isImage ? 'image' : 'video', altText]
      );
    }
  } catch (error) {
    return {
      ok: false,
      message: error instanceof UploadError ? error.message : 'Không thể tải tệp lên.',
    };
  }

  revalidatePath(`/admin/projects/${projectId}/edit`);
  revalidatePath('/projects');
  if (!asCover) revalidatePath('/');
  return { ok: true, message: 'Đã tải media lên.' };
}

export async function deleteProjectMedia(mediaId: string, projectId: string): Promise<void> {
  await assertAdmin();
  const row = await queryOne<{ storage_path: string }>(
    `SELECT storage_path FROM project_media WHERE id = ? AND project_id = ?`,
    [mediaId, projectId]
  );
  if (!row) return;
  await execute(`DELETE FROM project_media WHERE id = ?`, [mediaId]);
  await deleteUpload(row.storage_path);
  revalidatePath(`/admin/projects/${projectId}/edit`);
  revalidatePath('/projects');
}

export async function setProjectCover(projectId: string, storagePath: string): Promise<void> {
  await assertAdmin();
  await execute(`UPDATE projects SET cover_path = ? WHERE id = ?`, [storagePath, projectId]);
  revalidatePath(`/admin/projects/${projectId}/edit`);
  revalidatePath('/');
  revalidatePath('/projects');
}

export async function reorderProjectMedia(mediaId: string, direction: 'up' | 'down', projectId: string): Promise<void> {
  await assertAdmin();
  const items = await queryOne<{ sort_order: number }>(
    `SELECT sort_order FROM project_media WHERE id = ? AND project_id = ?`,
    [mediaId, projectId]
  );
  if (!items) return;
  const delta = direction === 'up' ? -1 : 1;
  await execute(`UPDATE project_media SET sort_order = sort_order + ? WHERE id = ?`, [delta, mediaId]);
  revalidatePath(`/admin/projects/${projectId}/edit`);
}
