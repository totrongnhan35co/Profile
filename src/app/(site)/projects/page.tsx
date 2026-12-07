import type { Metadata } from 'next';
import Link from 'next/link';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { SectionHeading } from '@/components/site/SectionHeading';
import { ProjectCard } from '@/components/site/ProjectCard';
import { getCategories, getPublishedProjects, getTechnologies, hydrateProjects } from '@/lib/queries';
import { PROJECT_TYPES, SITE } from '@/lib/site';
import { clsx } from '@/lib/clsx';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Sản phẩm',
  description: 'Danh sách sản phẩm và dự án đã thực hiện: tìm kiếm nhanh theo danh mục và công nghệ.',
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function one(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

function buildUrl(current: Record<string, string>, patch: Record<string, string>): string {
  const merged = { ...current, ...patch };
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) {
    if (v && !(k === 'sort' && v === 'newest')) qs.set(k, v);
  }
  const str = qs.toString();
  return str ? `/projects?${str}` : '/projects';
}

export default async function ProjectsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const currentParams = {
    q: one(params.q).slice(0, 100),
    category: one(params.category),
    tech: one(params.tech),
    year: one(params.year),
    type: one(params.type),
    status: one(params.status),
    sort: one(params.sort) === 'oldest' ? 'oldest' : 'newest',
  };

  const [categories, technologies, rows] = await Promise.all([
    getCategories(),
    getTechnologies(),
    getPublishedProjects({
      search: currentParams.q,
      category: currentParams.category,
      technology: currentParams.tech,
      year: currentParams.year,
      projectType: currentParams.type,
      lifecycle: currentParams.status,
      sort: currentParams.sort as 'newest' | 'oldest',
    }),
  ]);
  const projects = await hydrateProjects(rows);

  const years = Array.from(
    new Set(
      rows
        .flatMap((p) => [p.start_date, p.end_date, p.created_at])
        .filter(Boolean)
        .map((d) => String(d).slice(0, 4))
    )
  )
    .filter((y) => /^\d{4}$/.test(y))
    .sort((a, b) => Number(b) - Number(a));

  const extraCount = [
    currentParams.year,
    currentParams.type,
    currentParams.status,
    currentParams.sort === 'oldest' ? 'oldest' : '',
  ].filter(Boolean).length;

  const hasAnyFilter = Boolean(
    currentParams.q || currentParams.category || currentParams.tech || extraCount > 0
  );

  return (
    <div className="container-x py-12 md:py-16">
      <SectionHeading
        eyebrow="Portfolio"
        title="Sản phẩm & Dự án"
        description="Chọn nhanh danh mục hoặc công nghệ để xem các sản phẩm tương ứng."
        as="h1"
      />

      {/* Search + quick chips */}
      <div className="mt-8 space-y-4">
        <form method="get" className="flex flex-col gap-2.5 sm:flex-row" role="search">
          {currentParams.category ? <input type="hidden" name="category" value={currentParams.category} /> : null}
          {currentParams.tech ? <input type="hidden" name="tech" value={currentParams.tech} /> : null}
          <div className="relative flex-1">
            <label htmlFor="q" className="sr-only">
              Tìm kiếm sản phẩm
            </label>
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-subtle"
            />
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={currentParams.q}
              className="input pl-10"
              placeholder="Tìm theo tên hoặc mô tả sản phẩm…"
            />
          </div>
          <button type="submit" className="btn btn-primary sm:w-auto">
            Tìm kiếm
          </button>
        </form>

        {/* Category 1-click chips */}
        {categories.length ? (
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={buildUrl(currentParams, { category: '' })}
              className={clsx(
                'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                !currentParams.category
                  ? 'border-accent bg-accent text-accent-fg'
                  : 'border-line bg-surface text-muted hover:border-accent/50 hover:text-fg'
              )}
            >
              Tất cả danh mục
            </Link>
            {categories.map((cat) => {
              const active = currentParams.category === cat.slug;
              return (
                <Link
                  key={cat.id}
                  href={buildUrl(currentParams, { category: active ? '' : cat.slug })}
                  className={clsx(
                    'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                    active
                      ? 'border-accent bg-accent text-accent-fg'
                      : 'border-line bg-surface text-muted hover:border-accent/50 hover:text-fg'
                  )}
                >
                  {cat.name}
                </Link>
              );
            })}
          </div>
        ) : null}

        {/* Tech chips + optional extra filters */}
        <div className="flex flex-wrap items-center gap-1.5">
          {technologies.slice(0, 12).map((tech) => {
            const active = currentParams.tech === tech.name;
            return (
              <Link
                key={tech.id}
                href={buildUrl(currentParams, { tech: active ? '' : tech.name })}
                className={clsx(
                  'rounded-full border px-2.5 py-1 font-mono text-xs transition-colors',
                  active
                    ? 'border-accent-soft-border bg-accent-soft-bg text-accent-soft-fg'
                    : 'border-line bg-surface-subtle text-muted hover:text-fg'
                )}
              >
                {tech.name}
              </Link>
            );
          })}
        </div>

        <details className="card p-4" open={extraCount > 0}>
          <summary className="flex cursor-pointer list-none items-center gap-2 text-xs font-medium text-muted hover:text-fg [&::-webkit-details-marker]:hidden">
            <SlidersHorizontal size={14} aria-hidden="true" />
            Lọc thêm (Loại dự án, năm, trạng thái, sắp xếp)
            {extraCount > 0 ? (
              <span className="rounded-full bg-accent-soft-bg px-2 py-0.5 text-[11px] font-semibold text-accent-soft-fg">
                {extraCount}
              </span>
            ) : null}
          </summary>
          <form method="get" className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-2 lg:grid-cols-4">
            {currentParams.q ? <input type="hidden" name="q" value={currentParams.q} /> : null}
            {currentParams.category ? <input type="hidden" name="category" value={currentParams.category} /> : null}
            {currentParams.tech ? <input type="hidden" name="tech" value={currentParams.tech} /> : null}

            <div>
              <label htmlFor="filter-type" className="label">
                Loại dự án
              </label>
              <select id="filter-type" name="type" defaultValue={currentParams.type} className="select">
                <option value="">Tất cả</option>
                {PROJECT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-year" className="label">
                Năm thực hiện
              </label>
              <select id="filter-year" name="year" defaultValue={currentParams.year} className="select">
                <option value="">Tất cả</option>
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-status" className="label">
                Trạng thái
              </label>
              <select id="filter-status" name="status" defaultValue={currentParams.status} className="select">
                <option value="">Tất cả</option>
                {Object.entries(SITE.status).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-sort" className="label">
                Sắp xếp
              </label>
              <select id="filter-sort" name="sort" defaultValue={currentParams.sort} className="select">
                <option value="newest">Mới nhất trước</option>
                <option value="oldest">Cũ nhất trước</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-4">
              <button type="submit" className="btn btn-primary btn-sm">
                Áp dụng
              </button>
              <Link href="/projects" className="btn btn-outline btn-sm">
                Đặt lại tất cả
              </Link>
            </div>
          </form>
        </details>
      </div>

      {/* Results header */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          <span className="font-semibold text-fg">{projects.length}</span> sản phẩm
          {hasAnyFilter ? ' phù hợp' : ''}
        </p>
        {hasAnyFilter ? (
          <Link
            href="/projects"
            className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1 text-xs font-medium text-muted transition-colors hover:border-accent/50 hover:text-accent"
          >
            <X size={13} aria-hidden="true" />
            Xóa bộ lọc
          </Link>
        ) : null}
      </div>

      {projects.length ? (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, i) => (
            <ProjectCard key={project.id} project={project} priority={i < 3} />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-line p-12 text-center">
          <p className="text-sm text-muted">Không tìm thấy sản phẩm nào khớp với bộ lọc hiện tại.</p>
          <Link href="/projects" className="btn btn-outline btn-sm mt-4">
            Xem tất cả sản phẩm
          </Link>
        </div>
      )}
    </div>
  );
}
