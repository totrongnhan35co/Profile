import Image from 'next/image';
import { clsx } from '@/lib/clsx';

export function mediaUrl(storagePath: string | null | undefined): string | null {
  if (!storagePath) return null;
  const clean = storagePath.replace(/^\/+/, '');
  return `/media/${clean}`;
}

export function MediaImage({
  storagePath,
  alt,
  className,
  sizes = '100vw',
  priority = false,
}: {
  storagePath: string | null | undefined;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const src = mediaUrl(storagePath);
  if (!src) return null;
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={clsx('object-cover', className)}
    />
  );
}

export function MediaThumb({
  storagePath,
  alt,
  className,
}: {
  storagePath: string | null | undefined;
  alt: string;
  className?: string;
}) {
  const src = mediaUrl(storagePath);
  if (!src) return null;
  return (
    <span className={clsx('relative block overflow-hidden rounded-xl border border-line bg-surface-subtle', className)}>
      <Image src={src} alt={alt} width={240} height={160} className="h-full w-full object-cover" />
    </span>
  );
}
