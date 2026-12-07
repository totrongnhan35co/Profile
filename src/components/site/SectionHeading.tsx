import { clsx } from '@/lib/clsx';

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  as: Tag = 'h2',
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: string;
  align?: 'left' | 'center';
  as?: 'h1' | 'h2';
}) {
  return (
    <div className={clsx('max-w-2xl space-y-2', align === 'center' && 'mx-auto text-center')}>
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <Tag className="text-balance text-2xl font-semibold leading-tight tracking-tight text-fg sm:text-3xl">
        {title}
      </Tag>
      {description ? <p className="text-pretty text-sm leading-relaxed text-muted sm:text-base">{description}</p> : null}
    </div>
  );
}
