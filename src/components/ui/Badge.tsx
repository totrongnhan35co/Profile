import { clsx } from '@/lib/clsx';

const tones = {
  neutral: 'border-[var(--tone-neutral-border)] bg-[var(--tone-neutral-bg)] text-[var(--tone-neutral-fg)]',
  accent: 'border-[var(--theme-accent-soft-border)] bg-[var(--theme-accent-soft-bg)] text-[var(--theme-accent-soft-fg)]',
  success: 'border-[var(--tone-success-border)] bg-[var(--tone-success-bg)] text-[var(--tone-success-fg)]',
  warning: 'border-[var(--tone-warning-border)] bg-[var(--tone-warning-bg)] text-[var(--tone-warning-fg)]',
  muted: 'border-line bg-surface-subtle text-muted',
  violet: 'border-[var(--tone-violet-border)] bg-[var(--tone-violet-bg)] text-[var(--tone-violet-fg)]',
};

export type BadgeTone = keyof typeof tones;

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
