'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { assertAdmin } from '@/lib/auth';
import { execute, queryOne } from '@/lib/db';
import { projectSchema, toDateOrNull, emptyToNull } from '@/lib/validation';

export type ActionResult = { ok: boolean; message: string; fieldErrors?: Record<string, string> };

function revalidatePublic() {
  revalidatePath('/');
  revalidatePath('/projects');
  revalidatePath('/experience');
  revalidatePath('/demos');
  revalidatePath('/admin/projects');
  revalidatePath('/admin/demos');
}

function readProjectForm(formData: FormData) {
  const technologyIds = formData.getAll('technology_ids').map(String).filter(Boolean);
  return projectSchema.safeParse({
    title: formData.get('title'),
    slug: formData.get('slug'),
    summary: formData.get('summary'),
    description: formData.get('description'),
    problem: formData.get('problem'),
    objectives: formData.get('objectives'),
    solution: formData.get('solution'),
    role: formData.get('role'),
    process: formData.get('process'),
    features: formData.get('features'),
    results: formData.get('results'),
    lessons_learned: formData.get('lessons_learned'),
    category_id: emptyToNull(String(formData.get('category_id') ?? '')),
    project_type: formData.get('project_type'),
    start_date: formData.get('start_date'),
    end_date: formData.get('end_date'),
    lifecycle_status: formData.get('lifecycle_status'),
    publication_status: formData.get('publication_status'),
    cover_path: formData.get('cover_path'),
    video_url: formData.get('video_url'),
    source_url: formData.get('source_url'),
    demo_url: formData.get('demo_url'),
    demo_status: formData.get('demo_status') || 'available',
    seo_title: formData.get('seo_title'),
    seo_description: formData.get('seo_description'),
    featured: formData.get('featured') === 'on',
    sort_order: formData.get('sort_order') ?? 0,
    technology_ids: technologyIds,
  });
}

async function saveProjectTechnologies(projectId: string, technologyIds: string[]) {
  await execute(`DELETE FROM project_technologies WHERE project_id = ?`, [projectId]);
  for (const technologyId of Array.from(new Set(technologyIds))) {
    await execute(
      `INSERT IGNORE INTO project_technologies (project_id, technology_id) VALUES (?, ?)`,
      [projectId, technologyId]
    );
  }
}

async function syncProjectDemo(params: {
  projectId: string;
  title: string;
  summary: string | null;
  coverPath: string | null;
  demoUrl: string | null;
  demoStatus: 'available' | 'maintenance' | 'offline';
  publicationStatus: 'draft' | 'published' | 'private';
}) {
  const existing = await queryOne<{ id: string }>(
    `SELECT id FROM demos WHERE project_id = ? ORDER BY sort_order, title LIMIT 1`,
    [params.projectId]
  );
  const demoPub = params.publicationStatus === 'published' && params.demoUrl ? 'published' : 'draft';

  if (params.demoUrl) {
    if (existing) {
      await execute(
        `UPDATE demos
            SET url = ?, status = ?, preview_path = COALESCE(NULLIF(preview_path, ''), ?),
                publication_status = ?
          WHERE id = ?`,
        [params.demoUrl, params.demoStatus, params.coverPath, demoPub, existing.id]
      );
    } else {
      await execute(
        `INSERT INTO demos (project_id, title, description, url, preview_path, status, publication_status, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0)`,
        [params.projectId, `Demo · ${params.title}`.slice(0, 200), params.summary, params.demoUrl, params.coverPath, params.demoStatus, demoPub]
      );
    }
  } else if (existing) {
    await execute(`UPDATE demos SET url = NULL, publication_status = 'draft' WHERE id = ?`, [existing.id]);
  }
}

export async function createProject(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  await assertAdmin();
  const parsed = readProjectForm(formData);
  if (!parsed.success) {
    const fieldErrors = Object.fromEntries(
      parsed.error.issues.map((i) => [String(i.path[0]), i.message])
    );
    return { ok: false, message: 'Vui lòng kiểm tra lại các trường được đánh dấu.', fieldErrors };
  }
  const d = parsed.data;

  const slugTaken = await queryOne<{ id: string }>(`SELECT id FROM projects WHERE slug = ? LIMIT 1`, [d.slug]);
  if (slugTaken) {
    return { ok: false, message: 'Slug đã tồn tại.', fieldErrors: { slug: 'Slug này đã được dùng' } };
  }

  if (d.start_date && d.end_date && d.end_date < d.start_date) {
    return { ok: false, message: 'Ngày kết thúc phải sau ngày bắt đầu.', fieldErrors: { end_date: 'Ngày không hợp lệ' } };
  }

  const result = await execute(
    `INSERT INTO projects
      (slug, title, summary, description, problem, objectives, solution, role, process,
       features, results, lessons_learned, category_id, project_type, start_date, end_date,
       lifecycle_status, publication_status, cover_path, video_url, source_url, featured,
       sort_order, seo_title, seo_description)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      d.slug, d.title, emptyToNull(d.summary), emptyToNull(d.description), emptyToNull(d.problem),
      emptyToNull(d.objectives), emptyToNull(d.solution), emptyToNull(d.role), emptyToNull(d.process),
      emptyToNull(d.features), emptyToNull(d.results), emptyToNull(d.lessons_learned),
      d.category_id ?? null, emptyToNull(d.project_type), toDateOrNull(d.start_date), toDateOrNull(d.end_date),
      d.lifecycle_status, d.publication_status, emptyToNull(d.cover_path), emptyToNull(d.video_url),
      emptyToNull(d.source_url), d.featured ? 1 : 0, d.sort_order, emptyToNull(d.seo_title),
      emptyToNull(d.seo_description),
    ]
  );

  const id = (result as unknown as { insertId: number }).insertId;
  const created = await queryOne<{ id: string }>(`SELECT id FROM projects WHERE slug = ?`, [d.slug]);
  const projectId = created?.id ?? String(id);
  await saveProjectTechnologies(projectId, d.technology_ids);

  if (emptyToNull(d.demo_url)) {
    await syncProjectDemo({
      projectId,
      title: d.title,
      summary: emptyToNull(d.summary),
      coverPath: emptyToNull(d.cover_path),
      demoUrl: emptyToNull(d.demo_url),
      demoStatus: d.demo_status,
      publicationStatus: d.publication_status,
    });
  }

  revalidatePublic();
  redirect(`/admin/projects/${projectId}/edit?saved=1`);
}

export async function updateProject(
  projectId: string,
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  await assertAdmin();
  const parsed = readProjectForm(formData);
  if (!parsed.success) {
    const fieldErrors = Object.fromEntries(
      parsed.error.issues.map((i) => [String(i.path[0]), i.message])
    );
    return { ok: false, message: 'Vui lòng kiểm tra lại các trường được đánh dấu.', fieldErrors };
  }
  const d = parsed.data;

  const slugTaken = await queryOne<{ id: string }>(
    `SELECT id FROM projects WHERE slug = ? AND id <> ? LIMIT 1`,
    [d.slug, projectId]
  );
  if (slugTaken) {
    return { ok: false, message: 'Slug đã tồn tại.', fieldErrors: { slug: 'Slug này đã được dùng' } };
  }
  if (d.start_date && d.end_date && d.end_date < d.start_date) {
    return { ok: false, message: 'Ngày kết thúc phải sau ngày bắt đầu.', fieldErrors: { end_date: 'Ngày không hợp lệ' } };
  }

  await execute(
    `UPDATE projects SET
       slug=?, title=?, summary=?, description=?, problem=?, objectives=?, solution=?, role=?,
       process=?, features=?, results=?, lessons_learned=?, category_id=?, project_type=?,
       start_date=?, end_date=?, lifecycle_status=?, publication_status=?, cover_path=?,
       video_url=?, source_url=?, featured=?, sort_order=?, seo_title=?, seo_description=?
     WHERE id = ?`,
    [
      d.slug, d.title, emptyToNull(d.summary), emptyToNull(d.description), emptyToNull(d.problem),
      emptyToNull(d.objectives), emptyToNull(d.solution), emptyToNull(d.role), emptyToNull(d.process),
      emptyToNull(d.features), emptyToNull(d.results), emptyToNull(d.lessons_learned),
      d.category_id ?? null, emptyToNull(d.project_type), toDateOrNull(d.start_date), toDateOrNull(d.end_date),
      d.lifecycle_status, d.publication_status, emptyToNull(d.cover_path), emptyToNull(d.video_url),
      emptyToNull(d.source_url), d.featured ? 1 : 0, d.sort_order, emptyToNull(d.seo_title),
      emptyToNull(d.seo_description), projectId,
    ]
  );

  await saveProjectTechnologies(projectId, d.technology_ids);

  if (formData.has('demo_url')) {
    await syncProjectDemo({
      projectId,
      title: d.title,
      summary: emptyToNull(d.summary),
      coverPath: emptyToNull(d.cover_path),
      demoUrl: emptyToNull(d.demo_url),
      demoStatus: d.demo_status,
      publicationStatus: d.publication_status,
    });
  }

  revalidatePublic();
  revalidatePath(`/admin/projects/${projectId}/edit`);
  return { ok: true, message: 'Đã lưu thay đổi sản phẩm.' };
}

export async function setPublicationStatus(projectId: string, status: 'draft' | 'published' | 'private') {
  await assertAdmin();
  await execute(`UPDATE projects SET publication_status = ? WHERE id = ?`, [status, projectId]);
  if (status !== 'published') {
    await execute(`UPDATE demos SET publication_status = 'draft' WHERE project_id = ?`, [projectId]);
  }
  revalidatePublic();
  revalidatePath('/admin/projects');
  revalidatePath(`/admin/projects/${projectId}/edit`);
}

export async function toggleFeatured(projectId: string, featured: boolean) {
  await assertAdmin();
  await execute(`UPDATE projects SET featured = ? WHERE id = ?`, [featured ? 1 : 0, projectId]);
  revalidatePublic();
  revalidatePath('/admin/projects');
}

export async function softDeleteProject(projectId: string) {
  await assertAdmin();
  await execute(`UPDATE projects SET deleted_at = NOW(), publication_status = 'draft' WHERE id = ?`, [projectId]);
  await execute(`UPDATE demos SET publication_status = 'draft' WHERE project_id = ?`, [projectId]);
  revalidatePublic();
  revalidatePath('/admin/projects');
}

export async function restoreProject(projectId: string) {
  await assertAdmin();
  await execute(`UPDATE projects SET deleted_at = NULL WHERE id = ?`, [projectId]);
  revalidatePublic();
  revalidatePath('/admin/projects');
}

export async function permanentlyDeleteProject(projectId: string) {
  await assertAdmin();
  await execute(`DELETE FROM projects WHERE id = ?`, [projectId]);
  revalidatePublic();
  redirect('/admin/projects');
}

export async function duplicateProject(projectId: string) {
  await assertAdmin();
  const source = await queryOne<Record<string, unknown>>(`SELECT * FROM projects WHERE id = ?`, [projectId]);
  if (!source) throw new Error('NOT_FOUND');

  const baseSlug = `${String(source.slug)}-copy`;
  let slug = baseSlug;
  let suffix = 2;
  while (await queryOne(`SELECT 1 FROM projects WHERE slug = ?`, [slug])) {
    slug = `${baseSlug}-${suffix++}`;
  }

  const newTitle = `${String(source.title)} (bản sao)`;
  await execute(
    `INSERT INTO projects
      (slug, title, summary, description, problem, objectives, solution, role, process,
       features, results, lessons_learned, category_id, project_type, start_date, end_date,
       lifecycle_status, publication_status, cover_path, video_url, source_url, featured, sort_order,
       seo_title, seo_description)
     SELECT ?, ?, summary, description, problem, objectives, solution, role, process,
       features, results, lessons_learned, category_id, project_type, start_date, end_date,
       lifecycle_status, 'draft', cover_path, video_url, source_url, 0, sort_order,
       seo_title, seo_description
     FROM projects WHERE id = ?`,
    [slug, newTitle, projectId]
  );

  const created = await queryOne<{ id: string }>(`SELECT id FROM projects WHERE slug = ?`, [slug]);
  if (created) {
    await execute(
      `INSERT IGNORE INTO project_technologies (project_id, technology_id)
       SELECT ?, technology_id FROM project_technologies WHERE project_id = ?`,
      [created.id, projectId]
    );
  }
  revalidatePath('/admin/projects');
  if (created) redirect(`/admin/projects/${created.id}/edit`);
}
