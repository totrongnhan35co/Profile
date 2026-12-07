import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/admin/PageHeader';
import { Badge } from '@/components/ui/Badge';
import {
  getAdminProjectMedia,
  getMediaLibrary,
  getProjectById,
  getProjectPrimaryDemo,
  getProjectTechnologyIds,
} from '@/lib/admin-queries';
import { getCategories, getTechnologies } from '@/lib/queries';
import { SITE } from '@/lib/site';
import { updateProject } from '../../actions';
import { ProjectForm } from '../../ProjectForm';
import { MediaManager } from './MediaManager';
import { DangerZone } from './DangerZone';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Chỉnh sửa sản phẩm' };

type Params = Promise<{ id: string }>;
type SearchParams = Promise<Record<string, string | undefined>>;

export default async function EditProjectPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { id } = await params;
  const query = await searchParams;

  const project = await getProjectById(id);
  if (!project) notFound();

  const [categories, technologies, techIds, media, mediaLibrary, primaryDemo] = await Promise.all([
    getCategories(),
    getTechnologies(),
    getProjectTechnologyIds(id),
    getAdminProjectMedia(id),
    getMediaLibrary(),
    getProjectPrimaryDemo(id),
  ]);

  const bound = updateProject.bind(null, id);

  return (
    <>
      <PageHeader
        title={project.title || 'Chỉnh sửa sản phẩm'}
        description={`/projects/${project.slug}`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              tone={
                project.publication_status === 'published'
                  ? 'success'
                  : project.publication_status === 'private'
                    ? 'violet'
                    : 'warning'
              }
            >
              {SITE.publication[project.publication_status]}
            </Badge>
            {project.deleted_at ? <Badge tone="muted">Đã xóa</Badge> : null}
          </div>
        }
      />

      {query.saved === '1' ? (
        <p className="alert-success mb-4 rounded-xl px-4 py-2.5 text-sm">
          Đã tạo sản phẩm. Bạn có thể thêm bộ ảnh chi tiết bên dưới hoặc chuyển sang Công khai khi sẵn sàng.
        </p>
      ) : null}

      {project.deleted_at ? (
        <p className="alert-danger mb-4 rounded-xl px-4 py-2.5 text-sm">
          Sản phẩm đang ở thùng rác. Khôi phục ở mục Vùng nguy hiểm để hiển thị lại.
        </p>
      ) : null}

      <div className="space-y-6">
        <ProjectForm
          action={bound}
          project={project}
          primaryDemo={primaryDemo}
          categories={categories}
          technologies={technologies}
          selectedTechIds={techIds}
          mediaLibrary={mediaLibrary}
          projectId={id}
        />

        <MediaManager projectId={id} media={media} coverPath={project.cover_path} />

        <DangerZone id={id} deletedAt={project.deleted_at} />
      </div>
    </>
  );
}
