import type { Metadata } from 'next';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { SectionHeading } from '@/components/site/SectionHeading';
import { RichText } from '@/components/site/RichText';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { MediaImage } from '@/components/ui/MediaImage';
import { getPublishedDemos } from '@/lib/queries';
import { SITE } from '@/lib/site';
import type { Demo } from '@/lib/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Demos',
  description: 'Các sản phẩm demo đang hoạt động cùng hướng dẫn trải nghiệm.',
};

const statusTone: Record<Demo['status'], BadgeTone> = {
  available: 'success',
  maintenance: 'warning',
  offline: 'muted',
};

export default async function DemosPage() {
  const demos = await getPublishedDemos();

  return (
    <div className="container-x py-12 md:py-16">
      <SectionHeading
        eyebrow="Live Demo"
        title="Trải nghiệm sản phẩm trực tiếp"
        description="Các bản demo đang hoạt động để khách hàng dùng thử trước khi hợp tác."
        as="h1"
      />

      {demos.length ? (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {demos.map((demo) => {
            const usable = Boolean(demo.url) && demo.status === 'available';
            return (
              <article key={demo.id} className="card card-hover flex flex-col overflow-hidden">
                <div className="relative aspect-[16/9] border-b border-line bg-surface-subtle">
                  {demo.preview_path ? (
                    <MediaImage storagePath={demo.preview_path} alt={demo.title} sizes="(min-width: 768px) 540px, 100vw" />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-1 p-6 text-center">
                      <span className="font-mono text-xs uppercase tracking-widest text-accent">Live Demo</span>
                      <span className="text-sm font-medium text-muted">{demo.title}</span>
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-3 p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={statusTone[demo.status]}>{SITE.demoStatus[demo.status]}</Badge>
                    {demo.project_slug ? (
                      <Link href={`/projects/${demo.project_slug}`} className="text-xs text-muted hover:text-accent">
                        {demo.project_title}
                      </Link>
                    ) : null}
                  </div>
                  <h2 className="text-base font-semibold text-fg">{demo.title}</h2>
                  {demo.description ? <RichText value={demo.description} /> : null}

                  {demo.instructions ? (
                    <details className="rounded-xl border border-line bg-surface-subtle p-3 text-sm text-muted">
                      <summary className="cursor-pointer text-xs font-medium text-fg">Hướng dẫn dùng thử</summary>
                      <div className="mt-2">
                        <RichText value={demo.instructions} />
                      </div>
                    </details>
                  ) : null}

                  <div className="mt-auto pt-2">
                    {usable ? (
                      <a href={demo.url ?? '#'} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                        Mở demo <ExternalLink size={14} />
                      </a>
                    ) : (
                      <span className="btn btn-outline btn-sm cursor-not-allowed opacity-60" aria-disabled="true">
                        {demo.status === 'maintenance' ? 'Đang bảo trì' : 'Tạm không khả dụng'}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="mt-8 rounded-xl border border-dashed border-line p-8 text-center text-sm text-muted">
          Chưa có demo nào được xuất bản.
        </p>
      )}
    </div>
  );
}
