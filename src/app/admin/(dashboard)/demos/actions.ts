'use server';

import { revalidatePath } from 'next/cache';
import { assertAdmin } from '@/lib/auth';
import { execute } from '@/lib/db';
import { demoSchema, emptyToNull } from '@/lib/validation';

export type FormResult = { ok: boolean; message: string; fieldErrors?: Record<string, string> };

function read(formData: FormData) {
  return demoSchema.safeParse({
    title: formData.get('title'),
    project_id: emptyToNull(String(formData.get('project_id') ?? '')),
    description: formData.get('description'),
    url: formData.get('url'),
    preview_path: formData.get('preview_path'),
    instructions: formData.get('instructions'),
    status: formData.get('status'),
    publication_status: formData.get('publication_status'),
    sort_order: formData.get('sort_order') ?? 0,
  });
}

function revalidateAll() {
  revalidatePath('/demos');
  revalidatePath('/');
  revalidatePath('/projects');
  revalidatePath('/admin/demos');
}

export async function createDemo(_prev: FormResult, formData: FormData): Promise<FormResult> {
  await assertAdmin();
  const parsed = read(formData);
  if (!parsed.success) {
    return {
      ok: false,
      message: 'Kiểm tra lại thông tin.',
      fieldErrors: Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])),
    };
  }
  const d = parsed.data;
  await execute(
    `INSERT INTO demos (project_id, title, description, url, preview_path, instructions, status, publication_status, sort_order)
     VALUES (?,?,?,?,?,?,?,?,?)`,
    [
      d.project_id ?? null,
      d.title,
      emptyToNull(d.description),
      emptyToNull(d.url),
      emptyToNull(d.preview_path),
      emptyToNull(d.instructions),
      d.status,
      d.publication_status,
      d.sort_order,
    ]
  );
  revalidateAll();
  return { ok: true, message: 'Đã thêm demo.' };
}

export async function updateDemo(id: string, _prev: FormResult, formData: FormData): Promise<FormResult> {
  await assertAdmin();
  const parsed = read(formData);
  if (!parsed.success) {
    return {
      ok: false,
      message: 'Kiểm tra lại thông tin.',
      fieldErrors: Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])),
    };
  }
  const d = parsed.data;
  await execute(
    `UPDATE demos SET project_id=?, title=?, description=?, url=?, preview_path=?, instructions=?,
       status=?, publication_status=?, sort_order=? WHERE id=?`,
    [
      d.project_id ?? null,
      d.title,
      emptyToNull(d.description),
      emptyToNull(d.url),
      emptyToNull(d.preview_path),
      emptyToNull(d.instructions),
      d.status,
      d.publication_status,
      d.sort_order,
      id,
    ]
  );
  revalidateAll();
  return { ok: true, message: 'Đã cập nhật demo.' };
}

export async function deleteDemo(id: string): Promise<void> {
  await assertAdmin();
  await execute(`DELETE FROM demos WHERE id = ?`, [id]);
  revalidateAll();
}

export async function toggleDemoPublication(id: string, next: 'draft' | 'published'): Promise<void> {
  await assertAdmin();
  await execute(`UPDATE demos SET publication_status = ? WHERE id = ?`, [next, id]);
  revalidateAll();
}
