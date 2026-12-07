'use client';

import { useActionState, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Copy, FileText, Loader2, Trash2, Upload } from 'lucide-react';
import type { MediaItem } from '@/lib/types';
import { formatBytes } from '@/lib/site';
import { mediaUrl } from '@/components/ui/MediaImage';
import { deleteLibraryMedia, updateMediaAlt, uploadLibraryMedia, type MediaResult } from './actions';

export function MediaLibrary({ items }: { items: MediaItem[] }) {
  const router = useRouter();
  const [state, action, pending] = useActionState<MediaResult, FormData>(uploadLibraryMedia, {
    ok: false,
    message: '',
  });

  return (
    <div className="space-y-6">
      <section className="card p-5">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-fg">
          <Upload size={15} /> Tải tệp lên thư viện
        </h2>
        <form action={action} className="space-y-3">
          <input
            type="file"
            name="files"
            accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml,application/pdf"
            multiple
            required
            className="block w-full text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-accent-soft-bg file:px-3 file:py-2 file:text-xs file:font-medium file:text-accent-soft-fg"
          />
          <p className="text-xs text-muted">PNG, JPG, WebP, AVIF, SVG, PDF — tối đa 6MB mỗi tệp.</p>
          {state.message ? (
            <p className={`text-xs ${state.ok ? 'text-[var(--tone-success-fg)]' : 'text-[var(--tone-danger-fg)]'}`}>
              {state.message}
            </p>
          ) : null}
          <button type="submit" className="btn btn-primary btn-sm" disabled={pending}>
            {pending ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />} Tải lên
          </button>
        </form>
      </section>

      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-muted">
          Thư viện đang trống.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <MediaCard key={item.id} item={item} onChanged={() => router.refresh()} />
          ))}
        </div>
      )}
    </div>
  );
}

function MediaCard({ item, onChanged }: { item: MediaItem; onChanged: () => void }) {
  const [pending, startTransition] = useTransition();
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const isImage = item.mime_type.startsWith('image/');
  const src = mediaUrl(item.storage_path);

  function copyPath() {
    navigator.clipboard?.writeText(item.storage_path).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  function remove() {
    if (!confirm(`Xoá tệp "${item.original_name}"?`)) return;
    setError('');
    startTransition(async () => {
      const result = await deleteLibraryMedia(item.id);
      if (!result.ok) setError(result.message);
      else onChanged();
    });
  }

  function saveAlt(formData: FormData) {
    startTransition(async () => {
      await updateMediaAlt(item.id, formData);
      onChanged();
    });
  }

  return (
    <div className="card overflow-hidden">
      <div className="relative flex h-36 items-center justify-center border-b border-line bg-surface-subtle">
        {isImage && src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={item.alt_text ?? item.original_name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex flex-col items-center gap-1 text-accent">
            <FileText size={24} />
            <span className="font-mono text-xs uppercase tracking-widest">PDF</span>
          </div>
        )}
      </div>
      <div className="space-y-2 p-3">
        <p className="truncate text-xs font-medium text-fg" title={item.original_name}>
          {item.original_name}
        </p>
        <p className="text-[11px] text-muted">{formatBytes(item.byte_size)}</p>
        <button type="button" className="btn btn-ghost btn-sm w-full justify-start text-xs" onClick={copyPath}>
          {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? 'Đã sao chép' : 'Sao chép đường dẫn'}
        </button>
        <form action={saveAlt} className="flex gap-1.5">
          <input
            name="alt_text"
            defaultValue={item.alt_text ?? ''}
            placeholder="Alt text"
            className="input min-h-0 py-1.5 text-xs"
            maxLength={300}
          />
          <button type="submit" className="btn btn-outline btn-sm text-xs" disabled={pending}>
            Lưu
          </button>
        </form>
        {error ? <p className="text-xs text-[var(--tone-danger-fg)]">{error}</p> : null}
        <button type="button" className="btn btn-danger btn-sm w-full text-xs" onClick={remove} disabled={pending}>
          {pending ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />} Xoá
        </button>
      </div>
    </div>
  );
}
