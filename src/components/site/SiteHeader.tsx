'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { clsx } from '@/lib/clsx';
import { SITE } from '@/lib/site';
import { ThemeToggle } from './ThemeToggle';

export function SiteHeader({
  brandName,
  allowThemeToggle = true,
}: {
  brandName: string;
  allowThemeToggle?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const initials = brandName
    .replace(/^\[SAMPLE\]\s*/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <header
      className="sticky top-0 z-40 border-b border-line backdrop-blur-md"
      style={{ backgroundColor: 'var(--theme-header-bg)' }}
    >
      <nav className="container-x flex h-16 items-center justify-between gap-4" aria-label="Điều hướng chính">
        <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label={brandName}>
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-accent-soft-border bg-accent-soft-bg font-mono text-xs font-semibold text-accent-soft-fg">
            {initials || 'PF'}
          </span>
          <span className="truncate text-sm font-semibold tracking-tight text-fg">
            {brandName}
            <span className="text-accent">.</span>
          </span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {SITE.nav.map((item) => {
            const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={clsx(
                    'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    active ? 'bg-accent-soft-bg text-accent-soft-fg' : 'text-muted hover:text-fg'
                  )}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          {allowThemeToggle ? <ThemeToggle /> : null}
          <Link href="/contact" className="btn btn-primary btn-sm hidden md:inline-flex">
            {SITE.labels.contactCta}
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Đóng menu' : 'Mở menu'}
            className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-surface text-fg md:hidden"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {open ? (
        <div id="mobile-nav" className="border-t border-line bg-surface md:hidden">
          <ul className="container-x flex flex-col py-2">
            {SITE.nav.map((item) => {
              const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={clsx(
                      'block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      active ? 'bg-accent-soft-bg text-accent-soft-fg' : 'text-muted hover:bg-surface-subtle hover:text-fg'
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </header>
  );
}
