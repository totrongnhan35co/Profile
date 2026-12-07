'use client';

import { useRef, useState, useTransition } from 'react';
import { FileText, FolderOpen, ImageIcon, Loader2, Trash2, Upload, X } from 'lucide-react';
import type { MediaItem } from '@/lib/types';
import { mediaUrl } from '@/components/ui/MediaImage';
import { quickUploadMedia } from '@/app/admin/(dashboard)/media/actions';

export function MediaField({
  name,
  label,
  defaultValue,
  accept = 'image',
  mediaLibrary,
  helperText,
}: {
  name: string;
  label: string;
  defaultValue?: string | null;
  accept?: 'image' | 'pdf' | 'all';
  mediaLibrary: MediaItem[];
  helperText?: string;
}) {
  const [value, setValue] = useState(defaultValue ?? '');
  const [items, setItems] = useState<MediaItem[]>(mediaLibrary);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [error, setError] = useState('');
  const [uploading, startUpload] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  const acceptAttr =
    accept === 'pdf'
      ? 'application/pdf'
      : accept === 'image'
        ? 'image/png,image/jpeg,image/webp,image/avif,image/svg+xml'
        : 'image/png,image/jpeg,image/webp,image/avif,image/svg+xml,application/pdf';

  const filteredLibrary = items.filter((item) => {
    if (accept === 'pdf') return item.mime_type === 'application/pdf';
    if (accept === 'image') return item.mime_type.startsWith('image/');
    return true;
  });

  const isPdf = value.toLowerCase().endsWith('.pdf') || accept === 'pdf';
  const previewSrc = mediaUrl(value);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    const fd = new FormData();
    fd.append('file', file);
    startUpload(async () => {
      const res = await quickUploadMedia(fd);
      if (!res.ok || !res.item) {
        setError(res.message || 'Tải tệp thất bại.');
      } else {
        setValue(res.item.storage_path);
        setItems((prev) => [res.item!, ...prev.filter((i) => i.storage_path !== res.item!.storage_path)]);
      }
      if (fileRef.current) fileRef.current.value = '';
    });
  }

  return (
    <div className="space-y-2">
      <label className="label">{label}</label>
      <input type="hidden" name={name} value={value} />
      <input
        ref={fileRef}
        type="file"
        accept={acceptAttr}
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface-subtle/60 p-3 sm:flex-row sm:items-center">
        <div className="relative flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-line bg-surface">
          {value && previewSrc && !isPdf ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewSrc} alt={label} className="h-full w-full object-cover" />
          ) : value && isPdf ? (
            <div className="flex flex-col items-center gap-0.5 text-accent">
              <FileText size={20} />
              <span className="font-mono text-[10px]">PDF</span>
            </div>
          ) : (
            <ImageIcon size={20} className="text-subtle" />
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="btn btn-outline btn-sm"
            >
              {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
              {uploading ? 'Đang tải…' : 'Tải lên'}
            </button>
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="btn btn-outline btn-sm"
            >
              <FolderOpen size={14} /> Chọn thư viện ({filteredLibrary.length})
            </button>
            {value ? (
              <button
                type="button"
                onClick={() => setValue('')}
                className="btn btn-ghost btn-sm text-[var(--tone-danger-fg)]"
                title="Gỡ tệp"
              >
                <Trash2 size={14} /> Gỡ
              </button>
            ) : null}
          </div>

          {value ? (
            <p className="truncate font-mono text-[11px] text-muted" title={value}>
              {value}
            </p>
          ) : (
            <p className="text-xs text-subtle">
              {helperText || (accept === 'pdf' ? 'Chưa chọn tệp PDF (tối đa 6MB).' : 'Chưa chọn ảnh (PNG/JPG/WebP, tối đa 6MB).')}
            </p>
          )}
          {error ? <p className="text-xs text-[var(--tone-danger-fg)]">{error}</p> : null}
        </div>
      </div>

      {pickerOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Chọn ${label}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="card flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
              <h3 className="text-sm font-semibold text-fg">Chọn từ thư viện — {label}</h3>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                aria-label="Đóng"
                className="rounded-lg p-1 text-muted hover:bg-surface-subtle hover:text-fg"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {filteredLibrary.length ? (
                <div className="grid gap-3 sm:grid-cols-3">
                  {filteredLibrary.map((item) => {
                    const src = mediaUrl(item.storage_path);
                    const selected = value === item.storage_path;
                    const itemIsImage = item.mime_type.startsWith('image/');
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setValue(item.storage_path);
                          setPickerOpen(false);
                        }}
                        className={`group overflow-hidden rounded-xl border text-left transition-colors ${
                          selected ? 'border-accent ring-2 ring-accent/30' : 'border-line hover:border-accent/60'
                        }`}
                      >
                        <div className="flex h-28 items-center justify-center bg-surface-subtle">
                          {itemIsImage && src ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={src}
                              alt={item.alt_text ?? item.original_name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <FileText size={24} className="text-accent" />
                          )}
                        </div>
                        <div className="p-2">
                          <p className="truncate text-xs font-medium text-fg">{item.original_name}</p>
                          <p className="truncate font-mono text-[10px] text-subtle">{item.storage_path}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-line p-8 text-center">
                  <p className="text-sm text-muted">Chưa có tệp phù hợp trong thư viện.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setPickerOpen(false);
                      fileRef.current?.click();
                    }}
                    className="btn btn-primary btn-sm mt-3"
                  >
                    <Upload size={14} /> Tải tệp mới ngay
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
