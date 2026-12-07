'use client';

import { useActionState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowDown, ArrowUp, ImageUp, Loader2, Star, Trash2 } from 'lucide-react';
import type { ProjectMedia } from '@/lib/types';
import { mediaUrl } from '@/components/ui/MediaImage';
import {
  deleteProjectMedia,
  reorderProjectMedia,
  setProjectCover,
  uploadProjectMedia,
  type MediaResult,
} from '../../media-actions';

export function MediaManager({
  projectId,
  media,
  coverPath,
}: {
  projectId: string;
  media: ProjectMedia[];
  coverPath: string | null;
}) {
  const bound = uploadProjectMedia.bind(null, projectId);
  const [state, formAction, pending] = useActionState<MediaResult, FormData>(bound, {
    ok: false,
    message: '',
  });
  const [busy, start] = useTransition();
  const router = useRouter();

  const act = (fn: () => Promise<void>) =>
    start(async () => {
      await fn();
      router.refresh();
    });

  return (
    <section className="card space-y-4 p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-fg">Bộ ảnh chi tiết sản phẩm (Gallery)</h2>
          <p className="text-xs text-muted">Tải thêm ảnh màn hình sản phẩm để khách phóng to xem chi tiết.</p>
        </div>
        <span className="font-mono text-xs text-muted">{media.length} tệp</span>
      </div>

      <form action={formAction} className="space-y-3 rounded-xl border border-dashed border-line bg-surface-subtle/50 p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="files" className="label">
              Chọn ảnh (PNG, JPG, WebP, AVIF, SVG — tối đa 6MB)
            </label>
            <input
              id="files"
              name="files"
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml,application/pdf"
              className="block w-full text-xs text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-accent-soft-bg file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-accent-soft-fg"
            />
          </div>
          <div>
            <label htmlFor="alt_text" className="label">
              Chú thích ảnh (Alt text)
            </label>
            <input id="alt_text" name="alt_text" className="input" placeholder="VD: Màn hình báo cáo doanh thu" />
          </div>
        </div>
        <label className="flex items-center gap-2 text-xs text-muted">
          <input type="checkbox" name="set_as_cover" className="accent-[var(--theme-accent)]" />
          Đặt ảnh đầu tiên làm ảnh bìa
        </label>
        <button type="submit" className="btn btn-outline btn-sm" disabled={pending}>
          {pending ? <Loader2 size={15} className="animate-spin" /> : <ImageUp size={15} />}
          Tải ảnh lên
        </button>
        {state.message ? (
          <p className={`text-xs ${state.ok ? 'text-[var(--tone-success-fg)]' : 'text-[var(--tone-danger-fg)]'}`}>
            {state.message}
          </p>
        ) : null}
      </form>

      {media.length ? (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {media.map((item) => {
            const src = mediaUrl(item.storage_path);
            const isCover = coverPath === item.storage_path;
            return (
              <li key={item.id} className="rounded-xl border border-line bg-surface-subtle p-2.5">
                <div className="relative mb-2 aspect-video overflow-hidden rounded-lg bg-surface">
                  {item.media_type === 'image' && src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={src} alt={item.alt_text ?? ''} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-subtle">
                      {item.media_type.toUpperCase()}
                    </div>
                  )}
                  {isCover ? (
                    <span className="absolute left-2 top-2 rounded-md bg-accent px-1.5 py-0.5 text-[10px] font-bold text-accent-fg">
                      ẢNH BÌA
                    </span>
                  ) : null}
                </div>
                <p className="mb-2 truncate font-mono text-[11px] text-subtle" title={item.storage_path}>
                  {item.alt_text || item.storage_path}
                </p>
                <div className="flex items-center gap-1">
                  {item.media_type === 'image' && !isCover ? (
                    <button
                      type="button"
                      onClick={() => act(() => setProjectCover(projectId, item.storage_path))}
                      className="rounded p-1.5 text-muted hover:text-[var(--tone-warning-fg)]"
                      title="Đặt làm ảnh bìa"
                      disabled={busy}
                    >
                      <Star size={14} />
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => act(() => reorderProjectMedia(item.id, 'up', projectId))}
                    className="rounded p-1.5 text-muted hover:text-fg"
                    title="Đưa lên"
                    disabled={busy}
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => act(() => reorderProjectMedia(item.id, 'down', projectId))}
                    className="rounded p-1.5 text-muted hover:text-fg"
                    title="Đưa xuống"
                    disabled={busy}
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('Xóa tệp này khỏi sản phẩm?')) act(() => deleteProjectMedia(item.id, projectId));
                    }}
                    className="ml-auto rounded p-1.5 text-[var(--tone-danger-fg)] hover:opacity-80"
                    title="Xóa"
                    disabled={busy}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-xs text-muted">Chưa có ảnh chi tiết nào.</p>
      )}
    </section>
  );
}
