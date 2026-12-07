import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLink, Github, Mail, PlayCircle } from 'lucide-react';
import { RichText } from '@/components/site/RichText';
import { ProjectCard } from '@/components/site/ProjectCard';
import { ProjectGallery } from '@/components/site/ProjectGallery';
import { Badge } from '@/components/ui/Badge';
import { MediaImage, mediaUrl } from '@/components/ui/MediaImage';
import { getProjectBySlug, getProjectMedia, getRelatedProjects } from '@/lib/queries';
import { SITE, formatDateRange } from '@/lib/site';
import type { Project } from '@/lib/types';

export const dynamic = 'force-dynamic';

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: 'Không tìm thấy sản phẩm' };
  const title = project.seo_title || project.title;
  const description = project.seo_description || project.summary || undefined;
  const cover = mediaUrl(project.cover_path);
  return {
    title,
    description,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title,
      description,
      type: 'article',
      ...(cover ? { images: [{ url: cover }] } : {}),
    },
  };
}

const SECTIONS: Array<{ key: keyof Project; title: string }> = [
  { key: 'problem', title: 'Bài toán của khách hàng' },
  { key: 'objectives', title: 'Mục tiêu' },
  { key: 'solution', title: 'Giải pháp' },
  { key: 'role', title: 'Vai trò đảm nhận' },
  { key: 'process', title: 'Quy trình triển khai' },
  { key: 'features', title: 'Tính năng chính' },
  { key: 'results', title: 'Kết quả đạt được' },
  { key: 'lessons_learned', title: 'Bài học kinh nghiệm' },
];

export default async function ProjectDetailPage({ params }: { params: Params }) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const [media, related] = await Promise.all([
    getProjectMedia(project.id),
    getRelatedProjects(project, 3),
  ]);

  const demoAvailable = Boolean(project.demo_url) && project.demo_status === 'available';
  const gallery = media.filter((m) => m.media_type === 'image');
  const videos = media.filter((m) => m.media_type === 'video');

  return (
    <article className="pb-16 md:pb-20">
      <div className="border-b border-line bg-surface-subtle/60">
        <div className="container-x py-10 md:py-12">
          <Link href="/projects" className="text-sm font-medium text-muted transition-colors hover:text-accent">
            {SITE.labels.backToProjects}
          </Link>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {project.category_name ? <Badge tone="accent">{project.category_name}</Badge> : null}
            {project.project_type ? <Badge tone="neutral">{project.project_type}</Badge> : null}
            <Badge tone={project.lifecycle_status === 'completed' ? 'success' : 'warning'}>
              {SITE.status[project.lifecycle_status]}
            </Badge>
            <span className="font-mono text-xs text-subtle">
              {formatDateRange(project.start_date, project.end_date)}
            </span>
          </div>

          <h1 className="mt-3 text-balance text-3xl font-bold tracking-tight text-fg sm:text-4xl">
            {project.title}
          </h1>
          {project.summary ? (
            <p className="mt-3 max-w-3xl text-pretty text-base leading-relaxed text-muted">{project.summary}</p>
          ) : null}

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            {demoAvailable ? (
              <a href={project.demo_url ?? '#'} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                {SITE.labels.liveDemo} <ExternalLink size={15} />
              </a>
            ) : project.demo_status === 'maintenance' ? (
              <span className="btn btn-outline cursor-not-allowed opacity-60" aria-disabled="true">
                Demo đang bảo trì
              </span>
            ) : null}
            {project.source_url ? (
              <a href={project.source_url} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                <Github size={15} /> {SITE.labels.sourceCode}
              </a>
            ) : null}
            {project.video_url ? (
              <a href={project.video_url} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                <PlayCircle size={15} /> Video demo
              </a>
            ) : null}
            <Link href="/contact" className="btn btn-ghost text-sm">
              <Mail size={15} /> Đặt làm dự án tương tự
            </Link>
          </div>
        </div>
      </div>

      <div className="container-x grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_270px]">
        <div className="space-y-9">
          {project.cover_path ? (
            <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-line bg-surface-subtle">
              <MediaImage
                storagePath={project.cover_path}
                alt={project.title}
                sizes="(min-width: 1024px) 780px, 100vw"
                priority
              />
            </div>
          ) : null}

          {project.description ? (
            <section>
              <h2 className="mb-3 text-lg font-semibold text-fg">Tổng quan</h2>
              <RichText value={project.description} />
            </section>
          ) : null}

          {SECTIONS.filter((s) => Boolean(project[s.key])).map((section) => (
            <section key={section.key}>
              <h2 className="mb-3 text-lg font-semibold text-fg">{section.title}</h2>
              <RichText value={String(project[section.key] ?? '')} />
            </section>
          ))}

          {gallery.length ? (
            <section>
              <h2 className="mb-3 text-lg font-semibold text-fg">Hình ảnh sản phẩm</h2>
              <ProjectGallery items={gallery} fallbackAlt={project.title} />
            </section>
          ) : null}

          {videos.length ? (
            <section>
              <h2 className="mb-3 text-lg font-semibold text-fg">Video</h2>
              <ul className="space-y-2.5">
                {videos.map((item) => (
                  <li key={item.id}>
                    <a
                      href={mediaUrl(item.storage_path) ?? '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm text-accent hover:underline"
                    >
                      <PlayCircle size={16} /> {item.alt_text || 'Xem video'}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="card p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">Thông tin</h2>
            <dl className="mt-3 space-y-3 text-sm">
              {project.category_name ? (
                <div>
                  <dt className="text-xs text-muted">Danh mục</dt>
                  <dd className="font-medium text-fg">{project.category_name}</dd>
                </div>
              ) : null}
              {project.project_type ? (
                <div>
                  <dt className="text-xs text-muted">Loại sản phẩm</dt>
                  <dd className="font-medium text-fg">{project.project_type}</dd>
                </div>
              ) : null}
              <div>
                <dt className="text-xs text-muted">Thời gian</dt>
                <dd className="font-medium text-fg">{formatDateRange(project.start_date, project.end_date) || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Trạng thái</dt>
                <dd className="font-medium text-fg">{SITE.status[project.lifecycle_status]}</dd>
              </div>
            </dl>
          </div>

          {project.technologies?.length ? (
            <div className="card p-5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">Công nghệ sử dụng</h2>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {project.technologies.map((tech) => (
                  <li key={tech} className="chip">
                    {tech}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="card p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">Cần sản phẩm tương tự?</h2>
            <p className="mt-1.5 text-sm text-muted">Trao đổi nhanh về yêu cầu và chi phí dự kiến.</p>
            <Link href="/contact" className="btn btn-primary btn-sm mt-3 w-full">
              Liên hệ ngay
            </Link>
          </div>
        </aside>
      </div>

      {related.length ? (
        <div className="container-x border-t border-line pt-10">
          <h2 className="mb-5 text-lg font-semibold text-fg">Sản phẩm liên quan</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProjectCard key={item.id} project={item} />
            ))}
          </div>
        </div>
      ) : null}
    </article>
  );
}
