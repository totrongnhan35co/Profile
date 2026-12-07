'use client';

import { useActionState, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import type { Experience } from '@/lib/types';
import { SITE } from '@/lib/site';
import { Badge } from '@/components/ui/Badge';
import { createExperience, deleteExperience, updateExperience, type FormResult } from './actions';

function ExperienceFields({ exp }: { exp?: Experience }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label className="label" htmlFor="role">
          Vai trò *
        </label>
        <input id="role" name="role" defaultValue={exp?.role ?? ''} className="input" required />
      </div>
      <div>
        <label className="label" htmlFor="organization">
          Tổ chức / Công ty
        </label>
        <input id="organization" name="organization" defaultValue={exp?.organization ?? ''} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="work_type">
          Hình thức
        </label>
        <input id="work_type" name="work_type" defaultValue={exp?.work_type ?? ''} className="input" placeholder="Full-time / Freelance" />
      </div>
      <div>
        <label className="label" htmlFor="start_date">
          Bắt đầu
        </label>
        <input id="start_date" name="start_date" type="date" defaultValue={exp?.start_date ?? ''} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="end_date">
          Kết thúc (để trống nếu đang làm)
        </label>
        <input id="end_date" name="end_date" type="date" defaultValue={exp?.end_date ?? ''} className="input" />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="description">
          Mô tả ngắn
        </label>
        <textarea id="description" name="description" rows={2} defaultValue={exp?.description ?? ''} className="textarea" />
      </div>
      <div>
        <label className="label" htmlFor="responsibilities">
          Trách nhiệm (- để tạo danh sách)
        </label>
        <textarea id="responsibilities" name="responsibilities" rows={3} defaultValue={exp?.responsibilities ?? ''} className="textarea" />
      </div>
      <div>
        <label className="label" htmlFor="achievements">
          Thành tựu
        </label>
        <textarea id="achievements" name="achievements" rows={3} defaultValue={exp?.achievements ?? ''} className="textarea" />
      </div>
      <div>
        <label className="label" htmlFor="technologies">
          Công nghệ (phân cách bằng dấu phẩy)
        </label>
        <input id="technologies" name="technologies" defaultValue={exp?.technologies ?? ''} className="input" />
      </div>
      <div className="flex items-end gap-3">
        <div className="w-24">
          <label className="label" htmlFor="sort_order">
            Thứ tự
          </label>
          <input id="sort_order" name="sort_order" type="number" min={0} defaultValue={exp?.sort_order ?? 0} className="input" />
        </div>
        <div className="flex-1">
          <label className="label" htmlFor="publication_status">
            Hiển thị
          </label>
          <select id="publication_status" name="publication_status" defaultValue={exp?.publication_status ?? 'published'} className="select">
            <option value="published">Công khai</option>
            <option value="draft">Bản nháp</option>
          </select>
        </div>
      </div>
    </div>
  );
}

export function ExperiencePanel({ experiences }: { experiences: Experience[] }) {
  return (
    <div className="space-y-6">
      <section className="card p-5">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-fg">
          <Plus size={15} /> Thêm kinh nghiệm
        </h2>
        <CreateForm />
      </section>

      <div className="space-y-3">
        {experiences.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">
            Chưa có kinh nghiệm nào.
          </p>
        ) : (
          experiences.map((exp) => <ExperienceItem key={exp.id} exp={exp} />)
        )}
      </div>
    </div>
  );
}

function CreateForm() {
  const [state, action, pending] = useActionState<FormResult, FormData>(createExperience, { ok: false, message: '' });
  const [open, setOpen] = useState(false);
  return (
    <form action={action} className="space-y-3">
      {open ? (
        <>
          <ExperienceFields />
          {state.message ? (
            <p className={`text-xs ${state.ok ? 'text-[var(--tone-success-fg)]' : 'text-[var(--tone-danger-fg)]'}`}>
              {state.message}
            </p>
          ) : null}
          <div className="flex gap-2">
            <button type="submit" className="btn btn-primary btn-sm" disabled={pending}>
              {pending ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Lưu
            </button>
            <button type="button" onClick={() => setOpen(false)} className="btn btn-outline btn-sm">
              Thu gọn
            </button>
          </div>
        </>
      ) : (
        <button type="button" onClick={() => setOpen(true)} className="btn btn-outline btn-sm">
          <Plus size={15} /> Mở form thêm mới
        </button>
      )}
    </form>
  );
}

function ExperienceItem({ exp }: { exp: Experience }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const action = updateExperience.bind(null, exp.id);
  const [state, formAction, saving] = useActionState<FormResult, FormData>(action, { ok: false, message: '' });

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between gap-3 p-4">
        <button type="button" onClick={() => setOpen((v) => !v)} className="min-w-0 flex-1 text-left">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate text-sm font-medium text-fg">
              {exp.role}
              {exp.organization ? <span className="font-normal text-muted"> · {exp.organization}</span> : null}
            </span>
            <Badge tone={exp.publication_status === 'published' ? 'success' : 'warning'}>
              {SITE.publication[exp.publication_status]}
            </Badge>
          </div>
          <span className="font-mono text-xs text-subtle">
            {exp.start_date ?? '—'} → {exp.end_date ?? 'hiện tại'}
          </span>
        </button>
        <ChevronDown size={16} className={open ? 'rotate-180 text-accent' : 'text-subtle'} />
      </div>

      {open ? (
        <div className="border-t border-line p-4">
          <form action={formAction} className="space-y-3">
            <ExperienceFields exp={exp} />
            {state.message ? (
              <p className={`text-xs ${state.ok ? 'text-[var(--tone-success-fg)]' : 'text-[var(--tone-danger-fg)]'}`}>
                {state.message}
              </p>
            ) : null}
            <div className="flex gap-2">
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />} Lưu thay đổi
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                disabled={pending}
                onClick={() => {
                  if (confirm('Xóa kinh nghiệm này?')) {
                    start(async () => {
                      await deleteExperience(exp.id);
                      router.refresh();
                    });
                  }
                }}
              >
                {pending ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />} Xóa
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
