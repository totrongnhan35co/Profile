import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { getPublicTheme } from '@/lib/queries';
import { THEME_STORAGE_KEY } from '@/lib/theme';
import './globals.css';

const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Freelancer Portfolio',
    template: '%s · Freelancer Portfolio',
  },
  description:
    'Portfolio cá nhân của freelancer: sản phẩm thực tế, kỹ năng, kinh nghiệm và liên hệ hợp tác.',
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    siteName: 'Freelancer Portfolio',
  },
  robots: { index: true, follow: true },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const theme = await getPublicTheme();
  const ssrTheme = theme.mode === 'light' ? 'light' : 'dark';
  const initScript = `(function(){try{var d=${JSON.stringify(theme.mode)};var a=${JSON.stringify(theme.allowToggle)};var s=a?localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)}):null;var m=(s==='dark'||s==='light')?s:d;if(m==='system'){m=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';}document.documentElement.dataset.theme=m;document.documentElement.style.colorScheme=m;}catch(e){}})();`;

  return (
    <html
      lang="vi"
      data-theme={ssrTheme}
      data-accent={theme.accent}
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
      </head>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
