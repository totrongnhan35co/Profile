import Link from 'next/link';
import {
  ArrowUpRight,
  Briefcase,
  CircleUser,
  Mail,
  MonitorPlay,
  Palette,
  PencilLine,
  Plus,
  Sparkles,
} from 'lucide-react';
import { PageHeader } from '@/components/admin/PageHeader';
import { getAdminOverview, getContactMessages, listProjects } from '@/lib/admin-queries';
import { SITE, formatDateRange } from '@/lib/site';
import { Badge } from '@/components/ui/Badge';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const [overview, projects, messages] = await Promise.all([
    getAdminOverview(),
    listProjects(),
    getContactMessages(),
  ]);

  const cards = [
    {
      label: 'Sản phẩm công khai',
      value: overview.publishedProjects,
      icon: Briefcase,
      href: '/admin/projects?publication=published',
    },
    {
      label: 'Bản nháp',
      value: overview.draftProjects,
      icon: PencilLine,
      href: '/admin/projects?publication=draft',
    },
    {
      label: 'Live Demo',
      value: overview.demos,
      icon: MonitorPlay,
      href: '/admin/demos',
    },
    {
      label: `Tin nhắn (${overview.newInquiries} mới)`,
      value: overview.inquiries,
      icon: Mail,
      href: '/admin/contact',
    },
  ];

  const quickActions = [
    { href: '/admin/projects/new', label: 'Thêm sản phẩm mới', icon: Plus, primary: true },
    { href: '/admin/profile', label: 'Hồ sơ & Zalo/FB/Tele', icon: CircleUser },
    { href: '/admin/skills', label: 'Cập nhật kỹ năng', icon: Sparkles },
    { href: '/admin/settings', label: 'Đổi tông màu web', icon: Palette },
  ];

  return (
    <>
      <PageHeader
        title="Tổng quan"
        description="Quản lý nhanh sản phẩm, kỹ năng, hồ sơ và tin nhắn khách hàng."
        action={
          <Link href="/" target="_blank" className="btn btn-outline btn-sm">
            Xem trang công khai <ArrowUpRight size={14} />
          </Link>
        }
      />

      {/* Quick Actions */}
      <div className="mb-6 flex flex-wrap gap-2.5">
        {quickActions.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={item.primary ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm'}
            >
              <Icon size={15} />
              {item.label}
            </Link>
          );
        })}
      </div>

      {/* Overview Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} href={card.href} className="card card-hover p-4">
              <div className="flex items-center justify-between">
                <Icon size={18} className="text-accent" />
                <ArrowUpRight size={14} className="text-subtle" />
              </div>
              <p className="mt-3 font-mono text-2xl font-bold text-fg">{card.value}</p>
              <p className="mt-0.5 text-xs text-muted">{card.label}</p>
            </Link>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-fg">Sản phẩm cập nhật gần đây</h2>
            <Link href="/admin/projects" className="text-xs font-medium text-accent hover:underline">
              Xem tất cả
            </Link>
          </div>
          {projects.length ? (
            <ul className="divide-y divide-line">
              {projects.slice(0, 6).map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <Link
                      href={`/admin/projects/${p.id}/edit`}
                      className="block truncate text-sm font-medium text-fg hover:text-accent"
                    >
                      {p.title}
                    </Link>
                    <p className="truncate font-mono text-[11px] text-subtle">
                      {formatDateRange(p.start_date, p.end_date) || `/${p.slug}`}
                    </p>
                  </div>
                  <Badge
                    tone={
                      p.publication_status === 'published'
                        ? 'success'
                        : p.publication_status === 'private'
                          ? 'violet'
                          : 'warning'
                    }
                  >
                    {SITE.publication[p.publication_status]}
                  </Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">Chưa có sản phẩm nào.</p>
          )}
        </section>

        <section className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-fg">Yêu cầu khách hàng gần đây</h2>
            <Link href="/admin/contact" className="text-xs font-medium text-accent hover:underline">
              Mở hộp thư
            </Link>
          </div>
          {messages.length ? (
            <ul className="divide-y divide-line">
              {messages.slice(0, 6).map((m) => (
                <li key={m.id} className="py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium text-fg">{m.name}</p>
                    <Badge tone={m.status === 'new' ? 'accent' : m.status === 'replied' ? 'success' : 'neutral'}>
                      {SITE.message[m.status] ?? m.status}
                    </Badge>
                  </div>
                  <p className="truncate text-xs text-muted">{m.email}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">Chưa có tin nhắn nào.</p>
          )}
        </section>
      </div>
    </>
  );
}
