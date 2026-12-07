import type { Metadata } from 'next';
import { PageHeader } from '@/components/admin/PageHeader';
import {
  getAdminServices,
  getAdminSkillCategories,
  getAdminSkills,
  getAllTechnologies,
} from '@/lib/admin-queries';
import { getCategories } from '@/lib/queries';
import { SkillsManager } from './SkillsManager';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Quản lý kỹ năng' };

export default async function AdminSkillsPage() {
  const [categories, skills, technologies, services, projectCategories] = await Promise.all([
    getAdminSkillCategories(),
    getAdminSkills(),
    getAllTechnologies(),
    getAdminServices(),
    getCategories(),
  ]);

  return (
    <>
      <PageHeader
        title="Kỹ năng & phân loại"
        description="Quản lý nhóm kỹ năng, công nghệ, dịch vụ và danh mục dự án."
      />
      <SkillsManager
        categories={categories}
        skills={skills}
        technologies={technologies}
        services={services}
        projectCategories={projectCategories}
      />
    </>
  );
}
