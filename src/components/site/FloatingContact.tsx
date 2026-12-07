import type { Profile } from '@/lib/types';
import { getQuickContactChannels, QuickChannelIcon } from './SocialIcons';

export function FloatingContact({ profile }: { profile: Profile | null }) {
  const channels = getQuickContactChannels(profile);
  if (!channels.length) return null;

  return (
    <aside
      aria-label="Liên hệ nhanh"
      className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-6"
    >
      {channels.map((ch) => (
        <a
          key={ch.id}
          href={ch.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={ch.actionLabel}
          title={ch.actionLabel}
          className="group relative flex h-11 w-11 items-center justify-center rounded-full text-white shadow-lg transition-transform duration-150 hover:scale-105 focus-visible:scale-105 sm:h-12 sm:w-12"
          style={{ backgroundColor: ch.brandBg }}
        >
          <span className="pointer-events-none absolute right-14 hidden whitespace-nowrap rounded-lg border border-line bg-card px-2.5 py-1 text-xs font-medium text-fg opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 sm:block">
            {ch.actionLabel}
          </span>
          <QuickChannelIcon id={ch.id} size={22} />
        </a>
      ))}
    </aside>
  );
}
