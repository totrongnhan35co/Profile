'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  Briefcase,
  CircleUser,
  ExternalLink,
  Gauge,
  Images,
  LayoutGrid,
  Mail,
  Menu,
  MonitorPlay,
  Palette,
  Sparkles,
  X,
} from 'lucide-react';
import { clsx } from '@/lib/clsx';
import { ThemeToggle } from '@/components/site/ThemeToggle';
import { logout } from '@/app/admin/login/actions';

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
  badge?: number;
};

export function AdminSidebar({ email, newInquiries = 0 }: { email: string; newInquiries?: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const primaryLinks: NavItem[] = [
    { href: '/admin', label: 'Tổng quan', icon: Gauge },
    { href: '/admin/projects', label: 'Sản phẩm', icon: Briefcase },
    { href: '/admin/skills', label: 'Kỹ năng & Dịch vụ', icon: Sparkles },
    { href: '/admin/profile', label: 'Hồ sơ & Liên hệ', icon: CircleUser },
    { href: '/admin/contact', label: 'Hộp thư khách', icon: Mail, badge: newInquiries },
  ];

  const secondaryLinks: NavItem[] = [
    { href: '/admin/experience', label: 'Kinh nghiệm', icon: LayoutGrid },
    { href: '/admin/demos', label: 'Demos', icon: MonitorPlay },
    { href: '/admin/media', label: 'Thư viện ảnh', icon: Images },
    { href: '/admin/settings', label: 'Giao diện & SEO', icon: Palette },
  ];

  const renderLink = (link: NavItem) => {
    const active = link.href === '/admin' ? pathname === '/admin' : pathname.startsWith(link.href);
    const Icon = link.icon;
    return (
      <Link
        key={link.href}
        href={link.href}
        onClick={() => setOpen(false)}
        aria-current={active ? 'page' : undefined}
        className={clsx(
          'flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
          active
            ? 'bg-accent-soft-bg text-accent-soft-fg'
            : 'text-muted hover:bg-surface-subtle hover:text-fg'
        )}
      >
        <span className="flex items-center gap-2.5 truncate">
          <Icon size={16} />
          <span className="truncate">{link.label}</span>
        </span>
        {link.badge && link.badge > 0 ? (
          <span className="rounded-full bg-accent px-1.5 py-0.5 font-mono text-[10px] font-bold text-accent-fg">
            {link.badge}
          </span>
        ) : null}
      </Link>
    );
  };

  const nav = (
    <nav className="flex h-full flex-col gap-5">
      <div className="space-y-1">
        <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-subtle">Nội dung chính</p>
        {primaryLinks.map(renderLink)}
      </div>

      <div className="space-y-1">
        <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-subtle">Quản lý mở rộng</p>
        {secondaryLinks.map(renderLink)}
      </div>

      <div className="mt-auto space-y-3 border-t border-line pt-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-muted hover:bg-surface-subtle hover:text-accent"
        >
          <span>Xem trang công khai</span>
          <ExternalLink size={13} />
        </Link>
        <div className="rounded-xl border border-line bg-surface p-3">
          <p className="truncate text-xs text-muted" title={email}>
            {email}
          </p>
          <form action={logout}>
            <button type="submit" className="mt-2 text-xs font-medium text-[var(--tone-danger-fg)] hover:underline">
              Đăng xuất
            </button>
          </form>
        </div>
      </div>
    </nav>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-line bg-surface-subtle p-4 lg:flex lg:flex-col">
        <div className="mb-6 flex items-center justify-between px-2">
          <Link href="/admin" className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg border border-accent-soft-border bg-accent-soft-bg font-mono text-xs font-semibold text-accent-soft-fg">
              PF
            </span>
            <span className="text-sm font-semibold text-fg">Quản trị</span>
          </Link>
          <ThemeToggle />
        </div>
        <div className="flex-1">{nav}</div>
      </aside>

      <div className="flex items-center justify-between border-b border-line bg-surface-subtle px-4 py-3 lg:hidden">
        <Link href="/admin" className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg border border-accent-soft-border bg-accent-soft-bg font-mono text-xs font-semibold text-accent-soft-fg">
            PF
          </span>
          <span className="text-sm font-semibold text-fg">Quản trị</span>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Mở menu quản trị"
            className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-surface text-fg"
          >
            <Menu size={18} />
          </button>
        </div>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="absolute inset-y-0 left-0 flex w-72 flex-col border-r border-line bg-surface-subtle p-4">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-semibold text-fg">Quản trị</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Đóng menu"
                className="rounded-lg p-1 text-muted hover:text-fg"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{nav}</div>
          </div>
        </div>
      ) : null}
    </>
  );
}
