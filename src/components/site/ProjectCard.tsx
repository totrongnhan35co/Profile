import Link from 'next/link';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import type { Project } from '@/lib/types';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { MediaImage } from '@/components/ui/MediaImage';
import { SITE, formatDateRange } from '@/lib/site';

const statusTone: Record<Project['lifecycle_status'], BadgeTone> = {
  in_progress: 'warning',
  completed: 'success',
  maintenance: 'violet',
  archived: 'muted',
};

export function ProjectCard({ project, priority = false }: { project: Project; priority?: boolean }) {
  const hasDemo = Boolean(project.demo_url) && project.demo_status === 'available';
  const techs = project.technologies ?? [];
  const visibleTechs = techs.slice(0, 4);
  const extraCount = techs.length - visibleTechs.length;

  return (
    <article className="card card-hover group flex flex-col overflow-hidden">
      <Link
        href={`/projects/${project.slug}`}
        className="relative block aspect-[16/10] overflow-hidden border-b border-line bg-surface-subtle"
      >
        {project.cover_path ? (
          <MediaImage
            storagePath={project.cover_path}
            alt={project.title}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            priority={priority}
            className="transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-1.5 bg-surface-subtle p-6 text-center">
            <span className="font-mono text-xs uppercase tracking-widest text-accent">
              {project.category_name || 'Sản phẩm'}
            </span>
            <span className="line-clamp-2 max-w-[220px] text-sm font-medium text-muted">
              {project.title}
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-2">
          {project.category_name ? <Badge tone="accent">{project.category_name}</Badge> : null}
          {project.lifecycle_status !== 'completed' ? (
            <Badge tone={statusTone[project.lifecycle_status]}>{SITE.status[project.lifecycle_status]}</Badge>
          ) : null}
          <span className="ml-auto font-mono text-xs text-subtle">
            {formatDateRange(project.start_date, project.end_date)}
          </span>
        </div>

        <h3 className="text-base font-semibold leading-snug text-fg">
          <Link href={`/projects/${project.slug}`} className="transition-colors hover:text-accent">
            {project.title}
          </Link>
        </h3>

        {project.summary ? (
          <p className="line-clamp-2 text-sm leading-relaxed text-muted">{project.summary}</p>
        ) : null}

        {visibleTechs.length ? (
          <ul className="flex flex-wrap gap-1.5 pt-0.5">
            {visibleTechs.map((tech) => (
              <li key={tech} className="chip">
                {tech}
              </li>
            ))}
            {extraCount > 0 ? <li className="chip text-muted">+{extraCount}</li> : null}
          </ul>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-3.5 text-sm">
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1 font-medium text-fg transition-colors hover:text-accent"
          >
            {SITE.labels.readCaseStudy}
            <ArrowUpRight size={15} />
          </Link>
          {hasDemo ? (
            <a
              href={project.demo_url ?? '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg bg-accent-soft-bg px-2.5 py-1 text-xs font-semibold text-accent-soft-fg transition-opacity hover:opacity-85"
            >
              {SITE.labels.liveDemo}
              <ExternalLink size={12} />
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
