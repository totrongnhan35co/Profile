'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Copy, Loader2, MoreHorizontal, RotateCcw, Star, Trash2 } from 'lucide-react';
import {
  duplicateProject,
  restoreProject,
  setPublicationStatus,
  softDeleteProject,
  toggleFeatured,
} from './actions';

export function ProjectRowActions({
  id,
  publication,
  featured,
  deleted,
}: {
  id: string;
  publication: 'draft' | 'published' | 'private';
  featured: boolean;
  deleted: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();

  const run = (fn: () => Promise<unknown>) =>
    start(async () => {
      await fn();
      setOpen(false);
      setConfirmDelete(false);
      router.refresh();
    });

  return (
    <div className="relative flex items-center justify-end gap-1">
      {!deleted ? (
        <button
          type="button"
          title={featured ? 'Bỏ nổi bật' : 'Ghim nổi bật'}
          aria-pressed={featured}
          onClick={() => run(() => toggleFeatured(id, !featured))}
          className={
            featured
              ? 'p-1.5 text-[var(--tone-warning-fg)]'
              : 'p-1.5 text-subtle hover:text-[var(--tone-warning-fg)]'
          }
        >
          <Star size={15} fill={featured ? 'currentColor' : 'none'} />
        </button>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Tùy chọn"
        className="p-1.5 text-muted hover:text-fg"
      >
        {pending ? <Loader2 size={15} className="animate-spin" /> : <MoreHorizontal size={16} />}
      </button>

      {open ? (
        <div className="absolute right-0 top-8 z-20 w-48 overflow-hidden rounded-xl border border-line bg-card py-1 text-left shadow-xl">
          {deleted ? (
            <MenuItem onClick={() => run(() => restoreProject(id))}>
              <RotateCcw size={13} /> Khôi phục sản phẩm
            </MenuItem>
          ) : (
            <>
              {publication !== 'published' ? (
                <MenuItem onClick={() => run(() => setPublicationStatus(id, 'published'))}>Xuất bản công khai</MenuItem>
              ) : (
                <MenuItem onClick={() => run(() => setPublicationStatus(id, 'draft'))}>Chuyển về bản nháp</MenuItem>
              )}
              {publication !== 'private' ? (
                <MenuItem onClick={() => run(() => setPublicationStatus(id, 'private'))}>Đặt riêng tư</MenuItem>
              ) : null}
              <MenuItem onClick={() => run(() => duplicateProject(id))}>
                <Copy size={13} /> Nhân bản
              </MenuItem>
              {confirmDelete ? (
                <MenuItem danger onClick={() => run(() => softDeleteProject(id))}>
                  <Trash2 size={13} /> Xác nhận đưa vào thùng rác
                </MenuItem>
              ) : (
                <MenuItem danger onClick={() => setConfirmDelete(true)}>
                  <Trash2 size={13} /> Xóa sản phẩm
                </MenuItem>
              )}
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}

function MenuItem({
  children,
  onClick,
  danger,
}: {
  children: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-2 px-3 py-2 text-left text-xs transition-colors ${
        danger
          ? 'text-[var(--tone-danger-fg)] hover:bg-[var(--tone-danger-bg)]'
          : 'text-fg hover:bg-surface-subtle'
      }`}
    >
      {children}
    </button>
  );
}
