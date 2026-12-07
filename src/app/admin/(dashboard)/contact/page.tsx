import type { Metadata } from 'next';
import { PageHeader } from '@/components/admin/PageHeader';
import { getContactMessages } from '@/lib/admin-queries';
import { InboxManager } from './InboxManager';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Hộp thư liên hệ' };

export default async function AdminContactPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const active = status && ['new', 'read', 'replied', 'archived'].includes(status) ? status : 'all';
  const messages = await getContactMessages(active);

  return (
    <>
      <PageHeader
        title="Hộp thư liên hệ"
        description="Xem và quản lý yêu cầu liên hệ từ khách truy cập."
      />
      <InboxManager messages={messages} active={active} />
    </>
  );
}
