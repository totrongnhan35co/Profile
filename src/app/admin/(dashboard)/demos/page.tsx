import type { Metadata } from 'next';
import { PageHeader } from '@/components/admin/PageHeader';
import { getAdminDemos, getMediaLibrary, listProjects } from '@/lib/admin-queries';
import { DemosManager } from './DemosManager';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Quản lý demos' };

export default async function AdminDemosPage() {
  const [demos, projects, mediaLibrary] = await Promise.all([
    getAdminDemos(),
    listProjects(),
    getMediaLibrary(),
  ]);

  return (
    <>
      <PageHeader
        title="Demos"
        description="Quản lý sản phẩm demo, hướng dẫn dùng thử và trạng thái hoạt động."
      />
      <DemosManager
        demos={demos}
        projects={projects.map((p) => ({ id: p.id, title: p.title }))}
        mediaLibrary={mediaLibrary}
      />
    </>
  );
}
