'use client';

import { useActionState } from 'react';
import { CheckCircle2, ChevronDown, Loader2, Send } from 'lucide-react';
import { submitContact, type ContactState } from './actions';
import { BUDGET_RANGES, PROJECT_TYPES } from '@/lib/site';

const initial: ContactState = { ok: false, message: '' };

export function ContactForm() {
  const [state, formAction, pending] = useActionState(submitContact, initial);

  return (
    <form action={formAction} className="card space-y-4 p-6" noValidate>
      <div>
        <h2 className="text-base font-semibold text-fg">Gửi yêu cầu dự án</h2>
        <p className="mt-0.5 text-xs text-muted">Chỉ cần tên, email và nội dung ngắn — gửi xong trong 1 phút.</p>
      </div>

      {state.message ? (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm ${
            state.ok ? 'alert-success' : 'alert-danger'
          }`}
        >
          {state.ok ? <CheckCircle2 size={16} className="shrink-0" /> : null}
          {state.message}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="label">
            Họ tên *
          </label>
          <input id="name" name="name" className="input" placeholder="Nguyễn Văn A" required autoComplete="name" />
          {state.errors?.name ? <p className="mt-1 text-xs text-[var(--tone-danger-fg)]">{state.errors.name}</p> : null}
        </div>
        <div>
          <label htmlFor="email" className="label">
            Email *
          </label>
          <input
            id="email"
            name="email"
            type="email"
            className="input"
            placeholder="ban@congty.com"
            required
            autoComplete="email"
          />
          {state.errors?.email ? <p className="mt-1 text-xs text-[var(--tone-danger-fg)]">{state.errors.email}</p> : null}
        </div>
      </div>

      <div>
        <label htmlFor="message" className="label">
          Nội dung yêu cầu * (tối thiểu 20 ký tự)
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          className="textarea"
          placeholder="Mô tả ngắn sản phẩm bạn muốn làm, thời gian mong muốn…"
          required
        />
        {state.errors?.message ? <p className="mt-1 text-xs text-[var(--tone-danger-fg)]">{state.errors.message}</p> : null}
      </div>

      <details className="group rounded-xl border border-line bg-surface-subtle/60 p-3.5">
        <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-medium text-muted hover:text-fg [&::-webkit-details-marker]:hidden">
          <span>Thông tin thêm: Công ty, loại dự án, ngân sách (tùy chọn)</span>
          <ChevronDown size={15} className="transition-transform group-open:rotate-180" />
        </summary>
        <div className="mt-3 grid gap-3 border-t border-line pt-3 sm:grid-cols-3">
          <div>
            <label htmlFor="company" className="label">
              Công ty
            </label>
            <input id="company" name="company" className="input" placeholder="Tên công ty" autoComplete="organization" />
          </div>
          <div>
            <label htmlFor="project_type" className="label">
              Loại dự án
            </label>
            <select id="project_type" name="project_type" className="select" defaultValue="">
              <option value="">Chọn loại</option>
              {PROJECT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="budget" className="label">
              Ngân sách
            </label>
            <select id="budget" name="budget" className="select" defaultValue="">
              <option value="">Thương lượng</option>
              {BUDGET_RANGES.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        </div>
      </details>

      {/* Honeypot — hidden from users, filled only by bots */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
        {pending ? 'Đang gửi…' : 'Gửi yêu cầu'}
      </button>
      <p className="text-center text-xs text-subtle">
        Thông tin của bạn chỉ được dùng để phản hồi yêu cầu này.
      </p>
    </form>
  );
}
