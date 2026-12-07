import { SiteHeader } from '@/components/site/SiteHeader';
import { SiteFooter } from '@/components/site/SiteFooter';
import { FloatingContact } from '@/components/site/FloatingContact';
import { getProfile, getPublicFooterNote, getPublicTheme } from '@/lib/queries';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [profile, theme, footerNote] = await Promise.all([
    getProfile(),
    getPublicTheme(),
    getPublicFooterNote(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <SiteHeader
        brandName={profile?.name || 'Freelancer Portfolio'}
        allowThemeToggle={theme.allowToggle}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter profile={profile} footerNote={footerNote} />
      <FloatingContact profile={profile} />
    </div>
  );
}
