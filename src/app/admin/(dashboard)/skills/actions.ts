'use server';

import { revalidatePath } from 'next/cache';
import { assertAdmin } from '@/lib/auth';
import { execute } from '@/lib/db';
import { emptyToNull, serviceSchema, skillCategorySchema, skillSchema } from '@/lib/validation';

export type FormResult = { ok: boolean; message: string };

function revalidateAll() {
  revalidatePath('/');
  revalidatePath('/about');
  revalidatePath('/admin/skills');
}

export async function createSkillCategory(_prev: FormResult, formData: FormData): Promise<FormResult> {
  await assertAdmin();
  const parsed = skillCategorySchema.safeParse({
    name: formData.get('name'),
    sort_order: formData.get('sort_order') ?? 0,
  });
  if (!parsed.success) return { ok: false, message: 'Tên nhóm không hợp lệ.' };
  await execute(`INSERT INTO skill_categories (name, sort_order) VALUES (?, ?)`, [
    parsed.data.name,
    parsed.data.sort_order,
  ]);
  revalidateAll();
  return { ok: true, message: 'Đã thêm nhóm kỹ năng.' };
}

export async function updateSkillCategory(id: string, formData: FormData): Promise<void> {
  await assertAdmin();
  const parsed = skillCategorySchema.safeParse({
    name: formData.get('name'),
    sort_order: formData.get('sort_order') ?? 0,
  });
  if (!parsed.success) return;
  await execute(`UPDATE skill_categories SET name = ?, sort_order = ? WHERE id = ?`, [
    parsed.data.name,
    parsed.data.sort_order,
    id,
  ]);
  revalidateAll();
}

export async function deleteSkillCategory(id: string): Promise<void> {
  await assertAdmin();
  await execute(`DELETE FROM skill_categories WHERE id = ?`, [id]);
  revalidateAll();
}

export async function createSkill(_prev: FormResult, formData: FormData): Promise<FormResult> {
  await assertAdmin();
  const parsed = skillSchema.safeParse({
    name: formData.get('name'),
    category_id: emptyToNull(String(formData.get('category_id') ?? '')),
    description: formData.get('description'),
    sort_order: formData.get('sort_order') ?? 0,
  });
  if (!parsed.success) return { ok: false, message: 'Thông tin kỹ năng không hợp lệ.' };
  await execute(`INSERT INTO skills (category_id, name, description, sort_order) VALUES (?, ?, ?, ?)`, [
    parsed.data.category_id ?? null,
    parsed.data.name,
    emptyToNull(parsed.data.description),
    parsed.data.sort_order,
  ]);
  revalidateAll();
  return { ok: true, message: 'Đã thêm kỹ năng.' };
}

export async function deleteSkill(id: string): Promise<void> {
  await assertAdmin();
  await execute(`DELETE FROM skills WHERE id = ?`, [id]);
  revalidateAll();
}

export async function createTechnology(_prev: FormResult, formData: FormData): Promise<FormResult> {
  await assertAdmin();
  const name = String(formData.get('name') ?? '').trim();
  const category = String(formData.get('category') ?? '').trim();
  if (name.length < 1 || name.length > 120) return { ok: false, message: 'Tên công nghệ không hợp lệ.' };
  try {
    await execute(`INSERT INTO technologies (name, category) VALUES (?, ?)`, [name, emptyToNull(category)]);
  } catch {
    return { ok: false, message: 'Công nghệ này đã tồn tại.' };
  }
  revalidateAll();
  revalidatePath('/admin/projects');
  return { ok: true, message: 'Đã thêm công nghệ.' };
}

export async function deleteTechnology(id: string): Promise<void> {
  await assertAdmin();
  await execute(`DELETE FROM technologies WHERE id = ?`, [id]);
  revalidateAll();
}

export async function createService(_prev: FormResult, formData: FormData): Promise<FormResult> {
  await assertAdmin();
  const parsed = serviceSchema.safeParse({
    title: formData.get('title'),
    description: formData.get('description'),
    sort_order: formData.get('sort_order') ?? 0,
  });
  if (!parsed.success) return { ok: false, message: 'Thông tin dịch vụ không hợp lệ.' };
  await execute(`INSERT INTO services (title, description, sort_order) VALUES (?, ?, ?)`, [
    parsed.data.title,
    emptyToNull(parsed.data.description),
    parsed.data.sort_order,
  ]);
  revalidateAll();
  revalidatePath('/about');
  return { ok: true, message: 'Đã thêm dịch vụ.' };
}

export async function deleteService(id: string): Promise<void> {
  await assertAdmin();
  await execute(`DELETE FROM services WHERE id = ?`, [id]);
  revalidateAll();
  revalidatePath('/about');
}

export async function createCategory(_prev: FormResult, formData: FormData): Promise<FormResult> {
  await assertAdmin();
  const name = String(formData.get('name') ?? '').trim();
  const slug = String(formData.get('slug') ?? '').trim().toLowerCase();
  if (name.length < 2 || !/^[a-z0-9-]+$/.test(slug)) {
    return { ok: false, message: 'Tên/slug không hợp lệ (slug chỉ gồm chữ thường, số, gạch nối).' };
  }
  try {
    await execute(`INSERT INTO categories (name, slug) VALUES (?, ?)`, [name, slug]);
  } catch {
    return { ok: false, message: 'Slug danh mục đã tồn tại.' };
  }
  revalidatePath('/projects');
  revalidatePath('/admin/projects');
  revalidatePath('/admin/skills');
  return { ok: true, message: 'Đã thêm danh mục.' };
}

export async function deleteCategory(id: string): Promise<void> {
  await assertAdmin();
  await execute(`DELETE FROM categories WHERE id = ?`, [id]);
  revalidatePath('/projects');
  revalidatePath('/admin/projects');
  revalidatePath('/admin/skills');
}
