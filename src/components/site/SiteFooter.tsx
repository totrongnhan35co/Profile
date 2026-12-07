import Link from 'next/link';
import type { Profile } from '@/lib/types';
import { SITE } from '@/lib/site';

export function SiteFooter({ profile, footerNote }: { profile: Profile | null; footerNote?: string | null }) {
  const year = new Date().getFullYear();
  const socials = profile?.social_links ?? {};
  const links = [
    { label: 'GitHub', href: socials.github },
    { label: 'LinkedIn', href: socials.linkedin },
    { label: 'X', href: socials.x },
    { label: 'Website', href: socials.website },
  ].filter((l) => l.href);

  return (
    <footer className="border-t border-line bg-surface-subtle">
      <div className="container-x flex flex-col gap-5 py-8 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-fg">
            {profile?.name || 'Freelancer Portfolio'}
            <span className="text-accent">.</span>
          </p>
          <p className="max-w-md text-xs text-muted">
            {footerNote || `© ${year} — Portfolio cá nhân.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
          {SITE.nav.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-accent">
              {item.label}
            </Link>
          ))}
          <Link href="/demos" className="hover:text-accent">
            Demos
          </Link>
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-accent"
            >
              {link.label}
            </a>
          ))}
          <Link href="/admin/login" className="text-subtle hover:text-fg">
            Quản trị
          </Link>
        </div>
      </div>
    </footer>
  );
}
