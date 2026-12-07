'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Archive, CheckCheck, Loader2, Mail, MailOpen, Reply, Trash2 } from 'lucide-react';
import type { ContactMessage } from '@/lib/types';
import { formatDate, SITE } from '@/lib/site';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { deleteMessage, setMessageStatus, type MessageStatus } from './actions';

const STATUS_TONE: Record<MessageStatus, BadgeTone> = {
  new: 'accent',
  read: 'violet',
  replied: 'success',
  archived: 'muted',
};

export function InboxManager({ messages, active }: { messages: ContactMessage[]; active: string }) {
  const router = useRouter();
  const [expanded, setExpanded] = useState<string | null>(messages[0]?.id ?? null);

  const filters: { value: string; label: string }[] = [
    { value: 'all', label: 'Tất cả' },
    { value: 'new', label: 'Mới' },
    { value: 'read', label: 'Đã đọc' },
    { value: 'replied', label: 'Đã trả lời' },
    { value: 'archived', label: 'Lưu trữ' },
  ];

  function applyFilter(value: string) {
    router.push(value === 'all' ? '/admin/contact' : `/admin/contact?status=${value}`);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => applyFilter(f.value)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              active === f.value
                ? 'border-accent bg-accent text-accent-fg'
                : 'border-line bg-surface text-muted hover:border-accent/50 hover:text-fg'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {messages.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-muted">
          Không có tin nhắn nào.
        </p>
      ) : (
        <div className="space-y-2.5">
          {messages.map((message) => (
            <MessageRow
              key={message.id}
              message={message}
              open={expanded === message.id}
              onToggle={() => setExpanded((cur) => (cur === message.id ? null : message.id))}
              onChanged={() => router.refresh()}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function MessageRow({
  message,
  open,
  onToggle,
  onChanged,
}: {
  message: ContactMessage;
  open: boolean;
  onToggle: () => void;
  onChanged: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const status = message.status as MessageStatus;

  function change(nextStatus: MessageStatus) {
    startTransition(async () => {
      await setMessageStatus(message.id, nextStatus);
      onChanged();
    });
  }

  function remove() {
    if (!confirm(`Xoá tin nhắn từ ${message.name}?`)) return;
    startTransition(async () => {
      await deleteMessage(message.id);
      onChanged();
    });
  }

  return (
    <div className={`card overflow-hidden ${status === 'new' ? 'border-accent/45' : ''}`}>
      <button type="button" onClick={onToggle} className="flex w-full items-center gap-3 p-4 text-left">
        {status === 'new' ? <Mail size={16} className="shrink-0 text-accent" /> : <MailOpen size={16} className="shrink-0 text-muted" />}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-fg">{message.name}</span>
            <Badge tone={STATUS_TONE[status]}>{SITE.message[status] ?? status}</Badge>
          </div>
          <p className="truncate text-xs text-muted">
            {message.email}
            {message.company ? ` · ${message.company}` : ''}
          </p>
        </div>
        <span className="shrink-0 font-mono text-[11px] text-subtle">{formatDate(message.created_at)}</span>
      </button>

      {open ? (
        <div className="border-t border-line p-4">
          <dl className="mb-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
            <div>
              <dt className="text-muted">Loại dự án</dt>
              <dd className="font-medium text-fg">{message.project_type ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-muted">Ngân sách</dt>
              <dd className="font-medium text-fg">{message.budget ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-muted">Email</dt>
              <dd className="truncate font-medium text-fg">{message.email}</dd>
            </div>
            <div>
              <dt className="text-muted">Thời gian</dt>
              <dd className="font-medium text-fg">{formatDate(message.created_at)}</dd>
            </div>
          </dl>
          <p className="whitespace-pre-line rounded-xl border border-line bg-surface-subtle p-3.5 text-sm text-fg">
            {message.message}
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            <a href={`mailto:${message.email}?subject=Re: dự án của bạn`} className="btn btn-primary btn-sm">
              <Reply size={13} /> Trả lời Email
            </a>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => change('read')} disabled={pending}>
              <MailOpen size={13} /> Đã đọc
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => change('replied')} disabled={pending}>
              <CheckCheck size={13} /> Đã trả lời
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => change('archived')} disabled={pending}>
              <Archive size={13} /> Lưu trữ
            </button>
            <button type="button" className="btn btn-danger btn-sm" onClick={remove} disabled={pending}>
              {pending ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />} Xoá
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
