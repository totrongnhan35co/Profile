'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, RotateCcw, Trash2, TriangleAlert } from 'lucide-react';
import { permanentlyDeleteProject, restoreProject, softDeleteProject } from '../../actions';

export function DangerZone({ id, deletedAt }: { id: string; deletedAt: string | null }) {
  const [pending, start] = useTransition();
  const [typing, setTyping] = useState('');
  const [showPermanent, setShowPermanent] = useState(false);
  const router = useRouter();

  const run = (fn: () => Promise<unknown>) =>
    start(async () => {
      await fn();
      router.refresh();
    });

  return (
    <section className="card space-y-3 border-[var(--tone-danger-border)] p-5">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--tone-danger-fg)]">
        <TriangleAlert size={15} /> Vùng nguy hiểm
      </h2>

      {deletedAt ? (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-xs text-muted">Sản phẩm đang nằm trong thùng rác (xóa mềm).</p>
          <button
            type="button"
            onClick={() => run(() => restoreProject(id))}
            className="btn btn-outline btn-sm"
            disabled={pending}
          >
            {pending ? <Loader2 size={13} className="animate-spin" /> : <RotateCcw size={13} />} Khôi phục
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => {
            if (confirm('Chuyển sản phẩm vào thùng rác? Có thể khôi phục sau.')) run(() => softDeleteProject(id));
          }}
          className="btn btn-outline btn-sm"
          disabled={pending}
        >
          <Trash2 size={13} /> Xóa mềm (có thể khôi phục)
        </button>
      )}

      <div className="border-t border-line pt-3">
        {showPermanent ? (
          <div className="space-y-2">
            <label htmlFor="confirm-permanent" className="text-xs text-muted">
              Nhập <span className="font-mono font-semibold text-[var(--tone-danger-fg)]">DELETE</span> để xóa vĩnh viễn:
            </label>
            <input
              id="confirm-permanent"
              value={typing}
              onChange={(e) => setTyping(e.target.value)}
              className="input text-sm"
              placeholder="DELETE"
            />
            <button
              type="button"
              disabled={typing !== 'DELETE' || pending}
              onClick={() => run(() => permanentlyDeleteProject(id))}
              className="btn btn-danger btn-sm"
            >
              {pending ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />} Xóa vĩnh viễn
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowPermanent(true)}
            className="text-xs text-muted hover:text-[var(--tone-danger-fg)]"
          >
            Xóa vĩnh viễn…
          </button>
        )}
      </div>
    </section>
  );
}
