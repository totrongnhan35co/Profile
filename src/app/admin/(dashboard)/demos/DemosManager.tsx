'use client';

import { useActionState, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, Loader2, Plus, Trash2 } from 'lucide-react';
import type { Demo, MediaItem, Project } from '@/lib/types';
import { SITE } from '@/lib/site';
import { Badge } from '@/components/ui/Badge';
import { MediaField } from '@/components/admin/MediaField';
import { createDemo, deleteDemo, toggleDemoPublication, updateDemo, type FormResult } from './actions';

type ProjectOption = Pick<Project, 'id' | 'title'>;

function DemoFields({
  demo,
  projects,
  mediaLibrary,
}: {
  demo?: Demo;
  projects: ProjectOption[];
  mediaLibrary: MediaItem[];
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label className="label" htmlFor="title">
          Tiêu đề *
        </label>
        <input id="title" name="title" defaultValue={demo?.title ?? ''} className="input" required />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="description">
          Mô tả
        </label>
        <textarea id="description" name="description" rows={2} defaultValue={demo?.description ?? ''} className="textarea" />
      </div>
      <div>
        <label className="label" htmlFor="project_id">
          Sản phẩm liên kết
        </label>
        <select id="project_id" name="project_id" defaultValue={demo?.project_id ?? ''} className="select">
          <option value="">— Không liên kết —</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="url">
          URL demo
        </label>
        <input id="url" name="url" defaultValue={demo?.url ?? ''} className="input" placeholder="https://..." />
      </div>
      <div className="sm:col-span-2">
        <MediaField
          name="preview_path"
          label="Ảnh xem trước Demo"
          defaultValue={demo?.preview_path}
          accept="image"
          mediaLibrary={mediaLibrary}
        />
      </div>
      <div>
        <label className="label" htmlFor="status">
          Trạng thái hoạt động
        </label>
        <select id="status" name="status" defaultValue={demo?.status ?? 'available'} className="select">
          <option value="available">Đang hoạt động</option>
          <option value="maintenance">Đang bảo trì</option>
          <option value="offline">Ngoại tuyến</option>
        </select>
      </div>
      <div className="flex items-end gap-3">
        <div className="flex-1">
          <label className="label" htmlFor="publication_status">
            Xuất bản
          </label>
          <select id="publication_status" name="publication_status" defaultValue={demo?.publication_status ?? 'draft'} className="select">
            <option value="draft">Bản nháp</option>
            <option value="published">Công khai</option>
          </select>
        </div>
        <div className="w-24">
          <label className="label" htmlFor="sort_order">
            Thứ tự
          </label>
          <input id="sort_order" name="sort_order" type="number" min={0} defaultValue={demo?.sort_order ?? 0} className="input" />
        </div>
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="instructions">
          Hướng dẫn dùng thử (tùy chọn)
        </label>
        <textarea id="instructions" name="instructions" rows={2} defaultValue={demo?.instructions ?? ''} className="textarea" />
      </div>
    </div>
  );
}

export function DemosManager({
  demos,
  projects,
  mediaLibrary,
}: {
  demos: Demo[];
  projects: ProjectOption[];
  mediaLibrary: MediaItem[];
}) {
  return (
    <div className="space-y-6">
      <section className="card p-5">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-fg">
          <Plus size={15} /> Thêm demo mới
        </h2>
        <CreateForm projects={projects} mediaLibrary={mediaLibrary} />
      </section>

      <div className="space-y-3">
        {demos.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">
            Chưa có demo nào.
          </p>
        ) : (
          demos.map((demo) => (
            <DemoItem key={demo.id} demo={demo} projects={projects} mediaLibrary={mediaLibrary} />
          ))
        )}
      </div>
    </div>
  );
}

function CreateForm({ projects, mediaLibrary }: { projects: ProjectOption[]; mediaLibrary: MediaItem[] }) {
  const [state, action, pending] = useActionState<FormResult, FormData>(createDemo, { ok: false, message: '' });
  const [open, setOpen] = useState(false);
  return (
    <form action={action} className="space-y-3">
      {open ? <DemoFields projects={projects} mediaLibrary={mediaLibrary} /> : null}
      {state.message ? (
        <p className={`text-xs ${state.ok ? 'text-[var(--tone-success-fg)]' : 'text-[var(--tone-danger-fg)]'}`}>
          {state.message}
        </p>
      ) : null}
      <div className="flex gap-2">
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setOpen((v) => !v)}>
          {open ? 'Thu gọn' : '+ Mở form thêm demo'}
        </button>
        {open ? (
          <button type="submit" className="btn btn-primary btn-sm" disabled={pending}>
            {pending ? <Loader2 size={14} className="animate-spin" /> : 'Lưu demo'}
          </button>
        ) : null}
      </div>
    </form>
  );
}

function DemoItem({
  demo,
  projects,
  mediaLibrary,
}: {
  demo: Demo;
  projects: ProjectOption[];
  mediaLibrary: MediaItem[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [state, action, saving] = useActionState<FormResult, FormData>(
    (prev, formData) => updateDemo(demo.id, prev, formData),
    { ok: false, message: '' }
  );

  function handleDelete() {
    if (!confirm(`Xoá demo "${demo.title}"?`)) return;
    startTransition(async () => {
      await deleteDemo(demo.id);
      router.refresh();
    });
  }

  function toggle() {
    const next = demo.publication_status === 'published' ? 'draft' : 'published';
    startTransition(async () => {
      await toggleDemoPublication(demo.id, next);
      router.refresh();
    });
  }

  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" className="flex items-center gap-2 text-left" onClick={() => setOpen((v) => !v)}>
          <ChevronDown size={15} className={`text-muted transition ${open ? 'rotate-180 text-accent' : ''}`} />
          <span className="text-sm font-medium text-fg">{demo.title}</span>
          <Badge tone={demo.publication_status === 'published' ? 'success' : 'warning'}>
            {SITE.publication[demo.publication_status]}
          </Badge>
          {demo.project_title ? <span className="text-xs text-muted">· {demo.project_title}</span> : null}
        </button>
        <div className="flex items-center gap-2">
          <button type="button" className="btn btn-ghost btn-sm" onClick={toggle} disabled={pending}>
            {demo.publication_status === 'published' ? 'Ẩn' : 'Xuất bản'}
          </button>
          <button type="button" className="btn btn-danger btn-sm" onClick={handleDelete} disabled={pending} aria-label="Xóa demo">
            {pending ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
          </button>
        </div>
      </div>

      {open ? (
        <form
          action={action}
          className="mt-4 space-y-3 border-t border-line pt-4"
          onSubmit={() => setTimeout(() => router.refresh(), 300)}
        >
          <DemoFields demo={demo} projects={projects} mediaLibrary={mediaLibrary} />
          {state.message ? (
            <p className={`text-xs ${state.ok ? 'text-[var(--tone-success-fg)]' : 'text-[var(--tone-danger-fg)]'}`}>
              {state.message}
            </p>
          ) : null}
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
            {saving ? <Loader2 size={14} className="animate-spin" /> : 'Lưu thay đổi'}
          </button>
        </form>
      ) : null}
    </div>
  );
}
