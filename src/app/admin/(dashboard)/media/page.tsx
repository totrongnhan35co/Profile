import type { Metadata } from 'next';
import { PageHeader } from '@/components/admin/PageHeader';
import { getMediaLibrary } from '@/lib/admin-queries';
import { MediaLibrary } from './MediaLibrary';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Thư viện media' };

export default async function AdminMediaPage() {
  const items = await getMediaLibrary();

  return (
    <>
      <PageHeader
        title="Thư viện media"
        description="Tải lên, xem trước và quản lý tệp. Tệp đang được nội dung sử dụng sẽ không thể xoá."
      />
      <MediaLibrary items={items} />
    </>
  );
}
