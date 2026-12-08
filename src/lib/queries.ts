import 'server-only';
import { query, queryOne, parseJson } from './db';
import { DEMO_MODE, demo } from './demo';
import { DEFAULT_THEME, parseThemeConfig, type ThemeConfig } from './theme';
import type {
  Category,
  Demo,
  Experience,
  Profile,
  Project,
  ProjectMedia,
  Service,
  Skill,
  SkillCategory,
  Technology,
} from './types';

/* ------------------------------------------------------------------ profile */

export async function getProfile(): Promise<Profile | null> {
  if (DEMO_MODE) return demo.profile;
  const row = await queryOne<Record<string, unknown>>(
    `SELECT id, name, headline, bio, short_bio, avatar_path, availability, location,
            email, phone, social_links, cv_path
       FROM profiles LIMIT 1`
  );
  if (!row) return null;
  return {
    ...(row as unknown as Profile),
    social_links: parseJson<Profile['social_links']>(row.social_links, {}),
  };
}

/* ---------------------------------------------------------------- categories */

export async function getCategories(): Promise<Category[]> {
  if (DEMO_MODE) return [...demo.categories];
  return query<Category>(`SELECT id, name, slug, sort_order FROM categories ORDER BY sort_order, name`);
}

/* -------------------------------------------------------------- technologies */

export async function getTechnologies(): Promise<Technology[]> {
  if (DEMO_MODE) return [...demo.technologies];
  return query<Technology>(`SELECT id, name, icon, category FROM technologies ORDER BY name`);
}

/* ------------------------------------------------------------------ projects */

const PROJECT_BASE_COLUMNS = `
  p.id, p.slug, p.title, p.summary, p.description, p.problem, p.objectives, p.solution,
  p.role, p.process, p.features, p.results, p.lessons_learned, p.category_id,
  c.name AS category_name, p.project_type, p.start_date, p.end_date,
  p.lifecycle_status, p.publication_status, p.cover_path, p.video_url, p.source_url,
  p.featured, p.sort_order, p.seo_title, p.seo_description, p.created_at, p.updated_at,
  p.deleted_at
`;

export type ProjectFilters = {
  search?: string;
  category?: string;
  technology?: string;
  year?: string;
  projectType?: string;
  lifecycle?: string;
  sort?: 'newest' | 'oldest';
  featuredOnly?: boolean;
  limit?: number;
};

export async function getPublishedProjects(filters: ProjectFilters = {}): Promise<Project[]> {
  if (DEMO_MODE) {
    let rows = demo.projects.filter(
      (p) => p.publication_status === 'published' && p.deleted_at === null
    );
    if (filters.featuredOnly) rows = rows.filter((p) => p.featured === 1);
    if (filters.category) {
      const cat = demo.categories.find(
        (c) => c.slug === filters.category || c.name === filters.category
      );
      rows = rows.filter(
        (p) =>
          (cat && p.category_id === cat.id) ||
          (p.category_name && p.category_name === filters.category)
      );
    }
    if (filters.projectType) rows = rows.filter((p) => p.project_type === filters.projectType);
    if (filters.lifecycle) rows = rows.filter((p) => p.lifecycle_status === filters.lifecycle);
    if (filters.search) {
      const s = filters.search.toLowerCase();
      rows = rows.filter(
        (p) =>
          p.title.toLowerCase().includes(s) ||
          (p.summary ?? '').toLowerCase().includes(s) ||
          (p.description ?? '').toLowerCase().includes(s)
      );
    }
    if (filters.technology) {
      rows = rows.filter((p) => (p.technologies ?? []).includes(filters.technology as string));
    }
    if (filters.year) {
      rows = rows.filter(
        (p) =>
          (p.start_date ?? '').startsWith(filters.year as string) ||
          (p.end_date ?? '').startsWith(filters.year as string)
      );
    }
    const limit = Math.min(Math.max(filters.limit ?? 100, 1), 200);
    return rows
      .sort((a, b) => (b.featured - a.featured) || (a.sort_order - b.sort_order))
      .slice(0, limit);
  }

  const where: string[] = [`p.publication_status = 'published'`, `p.deleted_at IS NULL`];
  const params: unknown[] = [];

  if (filters.featuredOnly) where.push('p.featured = 1');
  if (filters.search) {
    where.push('(p.title LIKE ? OR p.summary LIKE ? OR p.description LIKE ?)');
    const like = `%${filters.search}%`;
    params.push(like, like, like);
  }
  if (filters.category) {
    where.push('c.slug = ?');
    params.push(filters.category);
  }
  if (filters.projectType) {
    where.push('p.project_type = ?');
    params.push(filters.projectType);
  }
  if (filters.lifecycle) {
    where.push('p.lifecycle_status = ?');
    params.push(filters.lifecycle);
  }
  if (filters.year && /^\d{4}$/.test(filters.year)) {
    where.push('(YEAR(p.start_date) = ? OR YEAR(p.end_date) = ? OR YEAR(p.created_at) = ?)');
    params.push(filters.year, filters.year, filters.year);
  }
  if (filters.technology) {
    where.push(
      `EXISTS (SELECT 1 FROM project_technologies pt
                JOIN technologies t ON t.id = pt.technology_id
               WHERE pt.project_id = p.id AND t.name = ?)`
    );
    params.push(filters.technology);
  }

  const order = filters.sort === 'oldest' ? 'ASC' : 'DESC';
  const limit = Math.min(Math.max(filters.limit ?? 100, 1), 200);

  return query<Project>(
    `SELECT ${PROJECT_BASE_COLUMNS}
       FROM projects p
       LEFT JOIN categories c ON c.id = p.category_id
      WHERE ${where.join(' AND ')}
      ORDER BY p.featured DESC, p.sort_order ASC, p.start_date ${order}
      LIMIT ${limit}`,
    params
  );
}

export async function getProjectTechnologies(projectIds: string[]): Promise<Record<string, string[]>> {
  if (!projectIds.length) return {};
  if (DEMO_MODE) {
    const map: Record<string, string[]> = {};
    for (const p of demo.projects) {
      if (projectIds.includes(p.id)) map[p.id] = p.technologies ?? [];
    }
    return map;
  }
  const placeholders = projectIds.map(() => '?').join(',');
  const rows = await query<{ project_id: string; name: string }>(
    `SELECT pt.project_id, t.name
       FROM project_technologies pt
       JOIN technologies t ON t.id = pt.technology_id
      WHERE pt.project_id IN (${placeholders})
      ORDER BY t.name`,
    projectIds
  );
  const map: Record<string, string[]> = {};
  for (const row of rows) {
    (map[row.project_id] ??= []).push(row.name);
  }
  return map;
}

export async function getProjectDemos(projectIds: string[]): Promise<Record<string, { url: string | null; status: Demo['status'] }>> {
  if (!projectIds.length) return {};
  if (DEMO_MODE) {
    const map: Record<string, { url: string | null; status: Demo['status'] }> = {};
    for (const d of demo.demos) {
      if (d.publication_status === 'published' && d.project_id && projectIds.includes(d.project_id) && !map[d.project_id]) {
        map[d.project_id] = { url: d.url, status: d.status };
      }
    }
    return map;
  }
  const placeholders = projectIds.map(() => '?').join(',');
  const rows = await query<{ project_id: string; url: string | null; status: Demo['status'] }>(
    `SELECT project_id, url, status
       FROM demos
      WHERE publication_status = 'published' AND project_id IN (${placeholders})
      ORDER BY sort_order, title`,
    projectIds
  );
  const map: Record<string, { url: string | null; status: Demo['status'] }> = {};
  for (const row of rows) {
    if (!map[row.project_id]) map[row.project_id] = { url: row.url, status: row.status };
  }
  return map;
}

/** Hydrates technologies + first published demo onto project rows. */
export async function hydrateProjects(projects: Project[]): Promise<Project[]> {
  const ids = projects.map((p) => p.id);
  const [technologies, demos] = await Promise.all([getProjectTechnologies(ids), getProjectDemos(ids)]);
  return projects.map((p) => ({
    ...p,
    technologies: technologies[p.id] ?? [],
    demo_url: demos[p.id]?.url ?? null,
    demo_status: demos[p.id]?.status ?? null,
  }));
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  if (DEMO_MODE) {
    const project = demo.projects.find(
      (p) => p.slug === slug && p.publication_status === 'published' && p.deleted_at === null
    );
    return project ?? null;
  }
  const row = await queryOne<Project>(
    `SELECT ${PROJECT_BASE_COLUMNS}
       FROM projects p
       LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.slug = ? AND p.publication_status = 'published' AND p.deleted_at IS NULL
      LIMIT 1`,
    [slug]
  );
  if (!row) return null;
  const [hydrated] = await hydrateProjects([row]);
  return hydrated;
}

export async function getRelatedProjects(project: Project, limit = 3): Promise<Project[]> {
  if (DEMO_MODE) {
    return demo.projects
      .filter(
        (p) =>
          p.id !== project.id &&
          p.publication_status === 'published' &&
          p.deleted_at === null &&
          (!project.category_id || p.category_id === project.category_id || p.category_id === null)
      )
      .slice(0, limit);
  }
  const params: unknown[] = [project.id];
  let categoryClause = '';
  if (project.category_id) {
    categoryClause = `AND (p.category_id = ? OR p.category_id IS NULL)`;
    params.push(project.category_id);
  }
  const safeLimit = Math.min(Math.max(Math.trunc(limit), 1), 20);
  const rows = await query<Project>(
    `SELECT ${PROJECT_BASE_COLUMNS}
       FROM projects p
       LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.publication_status = 'published' AND p.deleted_at IS NULL
        AND p.id <> ? ${categoryClause}
      ORDER BY p.featured DESC, p.created_at DESC
      LIMIT ${safeLimit}`,
    params
  );
  return hydrateProjects(rows);
}

export async function getProjectMedia(projectId: string): Promise<ProjectMedia[]> {
  if (DEMO_MODE) return demo.projectMedia.filter((m) => m.project_id === projectId);
  return query<ProjectMedia>(
    `SELECT id, project_id, storage_path, media_type, alt_text, sort_order
       FROM project_media WHERE project_id = ? ORDER BY sort_order, id`,
    [projectId]
  );
}

/* --------------------------------------------------------------- experience */

export async function getExperiences(onlyPublished = true): Promise<Experience[]> {
  if (DEMO_MODE) {
    return demo.experiences.filter((e) => !onlyPublished || e.publication_status === 'published');
  }
  const filter = onlyPublished ? `WHERE publication_status = 'published'` : '';
  return query<Experience>(
    `SELECT id, role, organization, work_type, start_date, end_date, description,
            responsibilities, achievements, technologies, publication_status, sort_order
       FROM experiences ${filter}
      ORDER BY sort_order ASC, start_date DESC`
  );
}

/* ------------------------------------------------------------------- skills */

export async function getSkillsGrouped(): Promise<Array<SkillCategory & { skills: Skill[] }>> {
  if (DEMO_MODE) {
    const grouped = demo.skillCategories.map((category) => ({
      ...category,
      skills: demo.skills.filter((s) => s.category_id === category.id),
    }));
    return grouped.filter((g) => g.skills.length > 0);
  }
  const categories = await query<SkillCategory>(
    `SELECT id, name, sort_order FROM skill_categories ORDER BY sort_order, name`
  );
  const skills = await query<Skill>(
    `SELECT id, category_id, name, icon, description, sort_order FROM skills ORDER BY sort_order, name`
  );
  const grouped = categories.map((category) => ({
    ...category,
    skills: skills.filter((s) => s.category_id === category.id),
  }));
  const uncategorized = skills.filter((s) => !s.category_id);
  if (uncategorized.length) {
    grouped.push({ id: 'uncategorized', name: 'Khác', sort_order: 9999, skills: uncategorized });
  }
  return grouped.filter((g) => g.skills.length > 0);
}

export async function getAllSkills(): Promise<Skill[]> {
  if (DEMO_MODE) return [...demo.skills];
  return query<Skill>(
    `SELECT id, category_id, name, icon, description, sort_order FROM skills ORDER BY sort_order, name`
  );
}

export async function getSkillCategories(): Promise<SkillCategory[]> {
  if (DEMO_MODE) return [...demo.skillCategories];
  return query<SkillCategory>(`SELECT id, name, sort_order FROM skill_categories ORDER BY sort_order, name`);
}

/* -------------------------------------------------------------------- demos */

export async function getPublishedDemos(): Promise<Demo[]> {
  if (DEMO_MODE) {
    return demo.demos.filter((d) => d.publication_status === 'published');
  }
  return query<Demo>(
    `SELECT d.id, d.project_id, p.title AS project_title, p.slug AS project_slug, d.title,
            d.description, d.url, d.preview_path, d.instructions, d.status,
            d.publication_status, d.sort_order
       FROM demos d
       LEFT JOIN projects p ON p.id = d.project_id
      WHERE d.publication_status = 'published'
        AND (d.project_id IS NULL OR (p.publication_status = 'published' AND p.deleted_at IS NULL))
      ORDER BY d.sort_order, d.title`
  );
}

export async function getAllDemos(): Promise<Demo[]> {
  if (DEMO_MODE) return [...demo.demos];
  return query<Demo>(
    `SELECT d.id, d.project_id, p.title AS project_title, p.slug AS project_slug, d.title,
            d.description, d.url, d.preview_path, d.instructions, d.status,
            d.publication_status, d.sort_order
       FROM demos d
       LEFT JOIN projects p ON p.id = d.project_id
      ORDER BY d.sort_order, d.title`
  );
}

/* ----------------------------------------------------------------- services */

export async function getServices(): Promise<Service[]> {
  if (DEMO_MODE) return [...demo.services];
  return query<Service>(`SELECT id, title, description, icon FROM services ORDER BY sort_order, title`);
}

/* -------------------------------------------------------------------- stats */

export type PublicStats = {
  projects: number;
  demos: number;
  years: number | null;
};

export async function getPublicStats(): Promise<PublicStats> {
  if (DEMO_MODE) {
    const published = demo.projects.filter(
      (p) => p.publication_status === 'published' && p.deleted_at === null
    );
    const years = published
      .map((p) => (p.start_date ? Number(p.start_date.slice(0, 4)) : null))
      .filter((y): y is number => y !== null);
    const firstYear = years.length ? Math.min(...years) : null;
    return {
      projects: published.length,
      demos: demo.demos.filter((d) => d.publication_status === 'published').length,
      years: firstYear ? Math.max(new Date().getFullYear() - firstYear, 1) : null,
    };
  }
  const counts = await queryOne<{ projects: number; demos: number }>(
    `SELECT
       (SELECT COUNT(*) FROM projects WHERE publication_status = 'published' AND deleted_at IS NULL) AS projects,
       (SELECT COUNT(*) FROM demos d LEFT JOIN projects p ON p.id = d.project_id
         WHERE d.publication_status = 'published'
           AND (d.project_id IS NULL OR (p.publication_status = 'published' AND p.deleted_at IS NULL))) AS demos`
  );
  const years = await queryOne<{ first_year: number | null }>(
    `SELECT MIN(YEAR(start_date)) AS first_year FROM projects
      WHERE publication_status = 'published' AND deleted_at IS NULL AND start_date IS NOT NULL`
  );
  const firstYear = years?.first_year ? Number(years.first_year) : null;
  const currentYear = new Date().getFullYear();
  return {
    projects: Number(counts?.projects ?? 0),
    demos: Number(counts?.demos ?? 0),
    years: firstYear ? Math.max(currentYear - firstYear, 1) : null,
  };
}

/* ------------------------------------------------------------- public theme */

/**
 * Reads only the strictly allowlisted public appearance keys from site_settings.
 * Falls back gracefully to DEFAULT_THEME so layout rendering never fails.
 */
export async function getPublicTheme(): Promise<ThemeConfig> {
  if (DEMO_MODE) return parseThemeConfig(demo.siteSettings);
  try {
    const rows = await query<{ setting_key: string; setting_value: string | null }>(
      `SELECT setting_key, setting_value
         FROM site_settings
        WHERE setting_key IN ('theme_mode', 'theme_accent', 'theme_allow_toggle')`
    );
    const map = Object.fromEntries(rows.map((r) => [r.setting_key, r.setting_value ?? '']));
    return parseThemeConfig(map);
  } catch {
    return DEFAULT_THEME;
  }
}

export async function getPublicFooterNote(): Promise<string | null> {
  if (DEMO_MODE) return demo.siteSettings.footer_note || null;
  try {
    const row = await queryOne<{ setting_value: string | null }>(
      `SELECT setting_value FROM site_settings WHERE setting_key = 'footer_note' LIMIT 1`
    );
    return row?.setting_value?.trim() || null;
  } catch {
    return null;
  }
}
