import Link from 'next/link';
import type { Metadata } from 'next';
import { PageHeader, EmptyState } from '@/components/admin/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { listProjects } from '@/lib/admin-queries';
import { SITE, formatDateRange } from '@/lib/site';
import { ProjectRowActions } from './ProjectRowActions';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Quản lý sản phẩm' };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function pick(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? '' : value ?? '';
}

export default async function AdminProjectsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const search = pick(params.q);
  const publication = pick(params.publication);
  const includeDeleted = pick(params.deleted) === '1';

  const projects = await listProjects({
    search: search || undefined,
    publication: publication || undefined,
    includeDeleted,
  });

  return (
    <>
      <PageHeader
        title="Sản phẩm"
        description="Tạo mới, chỉnh sửa, ghim nổi bật và kiểm soát trạng thái hiển thị công khai."
        action={
          <Link href="/admin/projects/new" className="btn btn-primary btn-sm">
            + Thêm sản phẩm
          </Link>
        }
      />

      <form method="get" className="card mb-5 flex flex-wrap items-end gap-3 p-4" role="search">
        <div className="min-w-[200px] flex-1">
          <label htmlFor="q" className="label">
            Tìm kiếm
          </label>
          <input id="q" name="q" defaultValue={search} placeholder="Tên sản phẩm hoặc slug…" className="input" />
        </div>
        <div>
          <label htmlFor="publication" className="label">
            Hiển thị
          </label>
          <select id="publication" name="publication" defaultValue={publication} className="select">
            <option value="">Tất cả</option>
            <option value="published">Công khai</option>
            <option value="draft">Bản nháp</option>
            <option value="private">Riêng tư</option>
          </select>
        </div>
        <label className="flex items-center gap-2 pb-2.5 text-xs text-muted">
          <input type="checkbox" name="deleted" value="1" defaultChecked={includeDeleted} className="accent-[var(--theme-accent)]" />
          Hiện thùng rác
        </label>
        <button type="submit" className="btn btn-outline btn-sm">
          Lọc
        </button>
        <Link href="/admin/projects" className="btn btn-ghost btn-sm">
          Xóa lọc
        </Link>
      </form>

      {projects.length ? (
        <div className="card overflow-visible">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-surface-subtle text-xs text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Sản phẩm</th>
                <th className="hidden px-4 py-3 font-medium sm:table-cell">Thời gian</th>
                <th className="px-4 py-3 font-medium">Trạng thái</th>
                <th className="px-4 py-3 text-right font-medium">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {projects.map((p) => (
                <tr key={p.id} className={p.deleted_at ? 'opacity-55' : undefined}>
                  <td className="px-4 py-3">
                    <Link href={`/admin/projects/${p.id}/edit`} className="font-medium text-fg hover:text-accent">
                      {p.title}
                    </Link>
                    <p className="font-mono text-[11px] text-subtle">
                      /{p.slug}
                      {p.deleted_at ? ' · trong thùng rác' : ''}
                    </p>
                  </td>
                  <td className="hidden px-4 py-3 text-xs text-muted sm:table-cell">
                    {formatDateRange(p.start_date, p.end_date) || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge
                        tone={
                          p.publication_status === 'published'
                            ? 'success'
                            : p.publication_status === 'private'
                              ? 'violet'
                              : 'warning'
                        }
                      >
                        {SITE.publication[p.publication_status]}
                      </Badge>
                      {p.featured ? <Badge tone="accent">Nổi bật</Badge> : null}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <ProjectRowActions
                      id={p.id}
                      publication={p.publication_status}
                      featured={Boolean(p.featured)}
                      deleted={Boolean(p.deleted_at)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          message="Không có sản phẩm nào khớp bộ lọc."
          action={
            <Link href="/admin/projects/new" className="btn btn-primary btn-sm">
              Thêm sản phẩm đầu tiên
            </Link>
          }
        />
      )}
    </>
  );
}
