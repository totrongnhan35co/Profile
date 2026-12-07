'use server';

import { revalidatePath } from 'next/cache';
import { assertAdmin } from '@/lib/auth';
import { execute } from '@/lib/db';
import { emptyToNull, experienceSchema, toDateOrNull } from '@/lib/validation';

export type FormResult = { ok: boolean; message: string; fieldErrors?: Record<string, string> };

function read(formData: FormData) {
  return experienceSchema.safeParse({
    role: formData.get('role'),
    organization: formData.get('organization'),
    work_type: formData.get('work_type'),
    start_date: formData.get('start_date'),
    end_date: formData.get('end_date'),
    description: formData.get('description'),
    responsibilities: formData.get('responsibilities'),
    achievements: formData.get('achievements'),
    technologies: formData.get('technologies'),
    publication_status: formData.get('publication_status'),
    sort_order: formData.get('sort_order') ?? 0,
  });
}

function revalidateAll() {
  revalidatePath('/experience');
  revalidatePath('/');
  revalidatePath('/admin/experience');
}

export async function createExperience(_prev: FormResult, formData: FormData): Promise<FormResult> {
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
    `INSERT INTO experiences (role, organization, work_type, start_date, end_date, description,
       responsibilities, achievements, technologies, publication_status, sort_order)
     VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
    [
      d.role, emptyToNull(d.organization), emptyToNull(d.work_type), toDateOrNull(d.start_date),
      toDateOrNull(d.end_date), emptyToNull(d.description), emptyToNull(d.responsibilities),
      emptyToNull(d.achievements), emptyToNull(d.technologies), d.publication_status, d.sort_order,
    ]
  );
  revalidateAll();
  return { ok: true, message: 'Đã thêm kinh nghiệm.' };
}

export async function updateExperience(id: string, _prev: FormResult, formData: FormData): Promise<FormResult> {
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
    `UPDATE experiences SET role=?, organization=?, work_type=?, start_date=?, end_date=?,
       description=?, responsibilities=?, achievements=?, technologies=?, publication_status=?, sort_order=?
     WHERE id = ?`,
    [
      d.role, emptyToNull(d.organization), emptyToNull(d.work_type), toDateOrNull(d.start_date),
      toDateOrNull(d.end_date), emptyToNull(d.description), emptyToNull(d.responsibilities),
      emptyToNull(d.achievements), emptyToNull(d.technologies), d.publication_status, d.sort_order, id,
    ]
  );
  revalidateAll();
  return { ok: true, message: 'Đã lưu thay đổi.' };
}

export async function deleteExperience(id: string): Promise<void> {
  await assertAdmin();
  await execute(`DELETE FROM experiences WHERE id = ?`, [id]);
  revalidateAll();
}
