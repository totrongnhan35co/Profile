import { requireAdmin } from '@/lib/auth';
import { getAdminOverview } from '@/lib/admin-queries';
import { AdminSidebar } from '@/components/admin/AdminSidebar';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [session, overview] = await Promise.all([requireAdmin(), getAdminOverview()]);
  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg lg:flex-row">
      <AdminSidebar email={session.email} newInquiries={overview.newInquiries} />
      <div className="min-w-0 flex-1">
        <div className="mx-auto max-w-5xl px-4 py-8 lg:px-8">{children}</div>
      </div>
    </div>
  );
}
