import type { Profile } from '@/lib/types';
import { normalizeQuickContactUrl } from '@/lib/site';

export function ZaloIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2.5C6.48 2.5 2 6.46 2 11.35c0 2.58 1.24 4.9 3.22 6.51L4.4 21.5l3.94-1.58c1.14.37 2.38.58 3.66.58 5.52 0 10-3.96 10-8.85S17.52 2.5 12 2.5Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <text
        x="12"
        y="14.4"
        textAnchor="middle"
        fill="currentColor"
        fontSize="6.7"
        fontWeight="800"
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="-0.2"
      >
        Zalo
      </text>
    </svg>
  );
}

export function FacebookIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13.5 21v-8.2h2.76l.41-3.2H13.5V7.56c0-.93.26-1.56 1.59-1.56h1.7V3.14c-.3-.04-1.31-.14-2.49-.14-2.46 0-4.15 1.5-4.15 4.26v2.34H7.4v3.2h2.75V21h3.35Z" />
    </svg>
  );
}

export function TelegramIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M21.42 4.35a1.1 1.1 0 0 0-1.15-.16L3.16 11.02a1.05 1.05 0 0 0 .08 1.98l4.18 1.38 1.62 5.05a.9.9 0 0 0 1.51.34l2.36-2.38 4.28 3.14a1.1 1.1 0 0 0 1.73-.66l2.8-14.44a1.1 1.1 0 0 0-.3-1.08ZM9.65 13.78l8.1-5.17-6.37 6.32-.24 2.71-1.49-3.86Z" />
    </svg>
  );
}

export type QuickContactChannel = {
  id: 'zalo' | 'facebook' | 'telegram';
  label: string;
  actionLabel: string;
  href: string;
  brandBg: string;
};

export function getQuickContactChannels(profile: Profile | null): QuickContactChannel[] {
  const links = profile?.social_links ?? {};
  const channels: QuickContactChannel[] = [];

  const zalo = normalizeQuickContactUrl('zalo', links.zalo);
  if (zalo) {
    channels.push({
      id: 'zalo',
      label: 'Zalo',
      actionLabel: 'Chat Zalo ngay',
      href: zalo,
      brandBg: '#0068FF',
    });
  }

  const facebook = normalizeQuickContactUrl('facebook', links.facebook);
  if (facebook) {
    channels.push({
      id: 'facebook',
      label: 'Facebook',
      actionLabel: 'Nhắn Facebook',
      href: facebook,
      brandBg: '#1877F2',
    });
  }

  const telegram = normalizeQuickContactUrl('telegram', links.telegram);
  if (telegram) {
    channels.push({
      id: 'telegram',
      label: 'Telegram',
      actionLabel: 'Nhắn Telegram',
      href: telegram,
      brandBg: '#229ED9',
    });
  }

  return channels;
}

export function QuickChannelIcon({ id, size = 20 }: { id: QuickContactChannel['id']; size?: number }) {
  if (id === 'zalo') return <ZaloIcon size={size} />;
  if (id === 'facebook') return <FacebookIcon size={size} />;
  return <TelegramIcon size={size} />;
}
