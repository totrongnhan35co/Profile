'use client';

import { useEffect, useState } from 'react';
import { X, ZoomIn } from 'lucide-react';
import type { ProjectMedia } from '@/lib/types';
import { MediaImage, mediaUrl } from '@/components/ui/MediaImage';

export function ProjectGallery({
  items,
  fallbackAlt,
}: {
  items: ProjectMedia[];
  fallbackAlt: string;
}) {
  const [active, setActive] = useState<ProjectMedia | null>(null);

  useEffect(() => {
    if (!active) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setActive(null);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);

  if (!items.length) return null;

  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => setActive(item)}
              className="group relative block aspect-[16/10] w-full overflow-hidden rounded-xl border border-line bg-surface-subtle text-left"
              aria-label={`Phóng to ảnh: ${item.alt_text || fallbackAlt}`}
            >
              <MediaImage
                storagePath={item.storage_path}
                alt={item.alt_text || fallbackAlt}
                sizes="(min-width: 640px) 420px, 100vw"
                className="transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <span className="absolute bottom-2.5 right-2.5 grid h-8 w-8 place-items-center rounded-lg bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100">
                <ZoomIn size={15} />
              </span>
            </button>
          </li>
        ))}
      </ul>

      {active ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={active.alt_text || fallbackAlt}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setActive(null)}
        >
          <button
            type="button"
            onClick={() => setActive(null)}
            aria-label="Đóng ảnh phóng to"
            className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X size={20} />
          </button>
          <div className="max-h-[90vh] max-w-5xl" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={mediaUrl(active.storage_path) ?? ''}
              alt={active.alt_text || fallbackAlt}
              className="max-h-[82vh] w-auto rounded-xl object-contain"
            />
            {active.alt_text ? (
              <p className="mt-2 text-center text-xs text-white/80">{active.alt_text}</p>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
