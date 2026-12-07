import type { Metadata } from 'next';
import { PageHeader } from '@/components/admin/PageHeader';
import { getMediaLibrary } from '@/lib/admin-queries';
import { getProfile } from '@/lib/queries';
import { ProfileForm } from './ProfileForm';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Hồ sơ cá nhân' };

export default async function AdminProfilePage() {
  const [profile, mediaLibrary] = await Promise.all([getProfile(), getMediaLibrary()]);

  return (
    <>
      <PageHeader
        title="Hồ sơ cá nhân"
        description="Cập nhật tên, ảnh đại diện, giới thiệu, CV và các kênh liên hệ nhanh Zalo / Facebook / Telegram."
      />
      <ProfileForm profile={profile} mediaLibrary={mediaLibrary} />
    </>
  );
}
