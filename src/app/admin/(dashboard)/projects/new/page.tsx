import type { Metadata } from 'next';
import { PageHeader } from '@/components/admin/PageHeader';
import { getMediaLibrary } from '@/lib/admin-queries';
import { getCategories, getTechnologies } from '@/lib/queries';
import { createProject } from '../actions';
import { ProjectForm } from '../ProjectForm';

export const metadata: Metadata = { title: 'Thêm sản phẩm mới' };
export const dynamic = 'force-dynamic';

export default async function NewProjectPage() {
  const [categories, technologies, mediaLibrary] = await Promise.all([
    getCategories(),
    getTechnologies(),
    getMediaLibrary(),
  ]);

  return (
    <>
      <PageHeader
        title="Thêm sản phẩm mới"
        description="Điền nhanh thông tin cốt lõi và tải ảnh bìa. Sản phẩm mới mặc định ở chế độ Bản nháp."
      />
      <ProjectForm
        action={createProject}
        categories={categories}
        technologies={technologies}
        selectedTechIds={[]}
        mediaLibrary={mediaLibrary}
      />
    </>
  );
}
