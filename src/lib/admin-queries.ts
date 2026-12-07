import 'server-only';
import { query, queryOne } from './db';
import { DEMO_MODE, demo } from './demo';
import type {
  ContactMessage,
  Demo,
  Experience,
  MediaItem,
  Project,
  ProjectMedia,
  Service,
  Skill,
  SkillCategory,
  Technology,
} from './types';

export type ProjectListRow = Project & { deleted_at: string | null };

export async function listProjects(options: {
  includeDeleted?: boolean;
  search?: string;
  publication?: string;
} = {}): Promise<ProjectListRow[]> {
  if (DEMO_MODE) {
    let rows = demo.projects;
    if (!options.includeDeleted) rows = rows.filter((p) => p.deleted_at === null);
    if (options.publication) rows = rows.filter((p) => p.publication_status === options.publication);
    if (options.search) {
      const s = options.search.toLowerCase();
      rows = rows.filter(
        (p) => p.title.toLowerCase().includes(s) || p.slug.toLowerCase().includes(s)
      );
    }
    return [...rows].sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1));
  }
  const where: string[] = [];
  const params: unknown[] = [];
  if (!options.includeDeleted) where.push('p.deleted_at IS NULL');
  if (options.publication) {
    where.push('p.publication_status = ?');
    params.push(options.publication);
  }
  if (options.search) {
    where.push('(p.title LIKE ? OR p.slug LIKE ?)');
    params.push(`%${options.search}%`, `%${options.search}%`);
  }
  return query<ProjectListRow>(
    `SELECT p.id, p.slug, p.title, p.summary, p.description, p.problem, p.objectives, p.solution,
            p.role, p.process, p.features, p.results, p.lessons_learned, p.category_id,
            c.name AS category_name, p.project_type, p.start_date, p.end_date,
            p.lifecycle_status, p.publication_status, p.cover_path, p.video_url, p.source_url,
            p.featured, p.sort_order, p.seo_title, p.seo_description, p.created_at, p.updated_at,
            p.deleted_at
       FROM projects p
       LEFT JOIN categories c ON c.id = p.category_id
      ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
      ORDER BY p.updated_at DESC
      LIMIT 200`,
    params
  );
}

export async function getProjectById(id: string): Promise<Project | null> {
  if (DEMO_MODE) return demo.projects.find((p) => p.id === id) ?? null;
  return queryOne<Project>(
    `SELECT p.*, c.name AS category_name
       FROM projects p LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.id = ? LIMIT 1`,
    [id]
  );
}

export async function getProjectTechnologyIds(projectId: string): Promise<string[]> {
  if (DEMO_MODE) {
    const project = demo.projects.find((p) => p.id === projectId);
    const names = project?.technologies ?? [];
    return demo.technologies.filter((t) => names.includes(t.name)).map((t) => t.id);
  }
  const rows = await query<{ technology_id: string }>(
    `SELECT technology_id FROM project_technologies WHERE project_id = ?`,
    [projectId]
  );
  return rows.map((r) => r.technology_id);
}

export async function getAdminProjectMedia(projectId: string): Promise<ProjectMedia[]> {
  if (DEMO_MODE) return demo.projectMedia.filter((m) => m.project_id === projectId);
  return query<ProjectMedia>(
    `SELECT id, project_id, storage_path, media_type, alt_text, sort_order
       FROM project_media WHERE project_id = ? ORDER BY sort_order, id`,
    [projectId]
  );
}

export async function getProjectPrimaryDemo(
  projectId: string
): Promise<{ id: string; url: string | null; status: Demo['status'] } | null> {
  if (DEMO_MODE) {
    const found = demo.demos.find((d) => d.project_id === projectId);
    return found ? { id: found.id, url: found.url, status: found.status } : null;
  }
  return queryOne<{ id: string; url: string | null; status: Demo['status'] }>(
    `SELECT id, url, status FROM demos WHERE project_id = ? ORDER BY sort_order, title LIMIT 1`,
    [projectId]
  );
}

export async function getAdminExperiences(): Promise<Experience[]> {
  if (DEMO_MODE) return [...demo.experiences];
  return query<Experience>(
    `SELECT id, role, organization, work_type, start_date, end_date, description,
            responsibilities, achievements, technologies, publication_status, sort_order
       FROM experiences ORDER BY sort_order, start_date DESC`
  );
}

export async function getAdminSkills(): Promise<Skill[]> {
  if (DEMO_MODE) return [...demo.skills];
  return query<Skill>(`SELECT id, category_id, name, icon, description, sort_order FROM skills ORDER BY sort_order, name`);
}

export async function getAdminSkillCategories(): Promise<SkillCategory[]> {
  if (DEMO_MODE) return [...demo.skillCategories];
  return query<SkillCategory>(`SELECT id, name, sort_order FROM skill_categories ORDER BY sort_order, name`);
}

export async function getAdminServices(): Promise<Service[]> {
  if (DEMO_MODE) return [...demo.services];
  return query<Service>(`SELECT id, title, description, icon FROM services ORDER BY sort_order, title`);
}

export async function getAdminDemos(): Promise<Demo[]> {
  if (DEMO_MODE) return [...demo.demos];
  return query<Demo>(
    `SELECT d.id, d.project_id, p.title AS project_title, p.slug AS project_slug, d.title,
            d.description, d.url, d.preview_path, d.instructions, d.status,
            d.publication_status, d.sort_order
       FROM demos d LEFT JOIN projects p ON p.id = d.project_id
      ORDER BY d.sort_order, d.title`
  );
}

export async function getContactMessages(status?: string): Promise<ContactMessage[]> {
  if (DEMO_MODE) {
    return demo.contactMessages.filter((m) => !status || status === 'all' || m.status === status);
  }
  const params: unknown[] = [];
  let where = '';
  if (status && status !== 'all') {
    where = 'WHERE status = ?';
    params.push(status);
  }
  return query<ContactMessage>(
    `SELECT id, name, email, company, project_type, budget, message, status, created_at
       FROM contact_messages ${where}
      ORDER BY created_at DESC LIMIT 200`,
    params
  );
}

export async function getAllTechnologies(): Promise<Technology[]> {
  if (DEMO_MODE) return [...demo.technologies];
  return query<Technology>(`SELECT id, name, icon, category FROM technologies ORDER BY name`);
}

export async function getMediaLibrary(): Promise<MediaItem[]> {
  if (DEMO_MODE) return [...demo.mediaLibrary];
  return query<MediaItem>(
    `SELECT id, storage_path, original_name, mime_type, byte_size, alt_text, created_at
       FROM media ORDER BY created_at DESC LIMIT 200`
  );
}

export type AdminOverview = {
  publishedProjects: number;
  draftProjects: number;
  demos: number;
  inquiries: number;
  newInquiries: number;
};

export async function getAdminOverview(): Promise<AdminOverview> {
  if (DEMO_MODE) {
    const live = demo.projects.filter((p) => p.deleted_at === null);
    return {
      publishedProjects: live.filter((p) => p.publication_status === 'published').length,
      draftProjects: live.filter((p) => p.publication_status === 'draft').length,
      demos: demo.demos.filter((d) => d.publication_status === 'published').length,
      inquiries: demo.contactMessages.length,
      newInquiries: demo.contactMessages.filter((m) => m.status === 'new').length,
    };
  }
  const row = await queryOne<Record<string, unknown>>(
    `SELECT
      (SELECT COUNT(*) FROM projects WHERE publication_status='published' AND deleted_at IS NULL) AS publishedProjects,
      (SELECT COUNT(*) FROM projects WHERE publication_status='draft' AND deleted_at IS NULL) AS draftProjects,
      (SELECT COUNT(*) FROM demos WHERE publication_status='published') AS demos,
      (SELECT COUNT(*) FROM contact_messages) AS inquiries,
      (SELECT COUNT(*) FROM contact_messages WHERE status='new') AS newInquiries`
  );
  return {
    publishedProjects: Number(row?.publishedProjects ?? 0),
    draftProjects: Number(row?.draftProjects ?? 0),
    demos: Number(row?.demos ?? 0),
    inquiries: Number(row?.inquiries ?? 0),
    newInquiries: Number(row?.newInquiries ?? 0),
  };
}

export async function getSiteSettings(): Promise<Record<string, string>> {
  if (DEMO_MODE) return { ...demo.siteSettings };
  const rows = await query<{ setting_key: string; setting_value: string | null }>(
    `SELECT setting_key, setting_value FROM site_settings`
  );
  return Object.fromEntries(rows.map((r) => [r.setting_key, r.setting_value ?? '']));
}
