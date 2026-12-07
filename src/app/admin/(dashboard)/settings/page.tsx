import type { Metadata } from 'next';
import { PageHeader } from '@/components/admin/PageHeader';
import { getMediaLibrary, getSiteSettings } from '@/lib/admin-queries';
import { SettingsForm } from './SettingsForm';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Cài đặt website' };

export default async function AdminSettingsPage() {
  const [settings, mediaLibrary] = await Promise.all([getSiteSettings(), getMediaLibrary()]);

  return (
    <>
      <PageHeader
        title="Cài đặt & Tông màu"
        description="Tùy chỉnh tông màu giao diện (Sáng/Tối, màu nhấn), SEO và thông tin website."
      />
      <SettingsForm settings={settings} mediaLibrary={mediaLibrary} />
    </>
  );
}
