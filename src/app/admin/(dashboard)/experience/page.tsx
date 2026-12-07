import type { Metadata } from 'next';
import { PageHeader } from '@/components/admin/PageHeader';
import { getAdminExperiences } from '@/lib/admin-queries';
import { ExperiencePanel } from './ExperiencePanel';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Quản lý kinh nghiệm' };

export default async function AdminExperiencePage() {
  const experiences = await getAdminExperiences();
  return (
    <>
      <PageHeader title="Kinh nghiệm" description="Timeline kinh nghiệm hiển thị công khai trên /experience." />
      <ExperiencePanel experiences={experiences} />
    </>
  );
}
