import type { Metadata } from 'next';
import { SectionHeading } from '@/components/site/SectionHeading';
import { RichText } from '@/components/site/RichText';
import { Badge } from '@/components/ui/Badge';
import { getExperiences } from '@/lib/queries';
import { formatDateRange } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Kinh nghiệm',
  description: 'Quá trình làm việc, vai trò, thành tựu và công nghệ sử dụng.',
};

export default async function ExperiencePage() {
  const experiences = await getExperiences(true);

  return (
    <div className="container-x py-12 md:py-16">
      <SectionHeading
        eyebrow="Kinh nghiệm"
        title="Quá trình làm việc"
        description="Các vai trò đã đảm nhận, dự án thực tế và công nghệ sử dụng."
        as="h1"
      />

      {experiences.length ? (
        <ol className="relative mt-10 space-y-5 border-l border-line pl-6 sm:pl-8">
          {experiences.map((exp) => {
            const techs = exp.technologies?.split(',').map((t) => t.trim()).filter(Boolean) ?? [];
            return (
              <li key={exp.id} className="relative">
                <span
                  className="absolute -left-[calc(1.5rem+5px)] top-6 h-2.5 w-2.5 rounded-full bg-accent ring-4 ring-bg sm:-left-[calc(2rem+5px)]"
                  aria-hidden="true"
                />
                <article className="card p-5 md:p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-medium text-accent">
                      {formatDateRange(exp.start_date, exp.end_date)}
                    </span>
                    {exp.work_type ? <Badge tone="neutral">{exp.work_type}</Badge> : null}
                  </div>
                  <h2 className="mt-2 text-lg font-semibold text-fg">
                    {exp.role}
                    {exp.organization ? (
                      <span className="font-normal text-muted"> · {exp.organization}</span>
                    ) : null}
                  </h2>

                  {exp.description ? (
                    <div className="mt-2.5">
                      <RichText value={exp.description} />
                    </div>
                  ) : null}

                  {exp.responsibilities ? (
                    <div className="mt-4">
                      <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
                        Trách nhiệm chính
                      </h3>
                      <RichText value={exp.responsibilities} />
                    </div>
                  ) : null}

                  {exp.achievements ? (
                    <div className="mt-4">
                      <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
                        Thành tựu
                      </h3>
                      <RichText value={exp.achievements} />
                    </div>
                  ) : null}

                  {techs.length ? (
                    <ul className="mt-4 flex flex-wrap gap-1.5">
                      {techs.map((tech) => (
                        <li key={tech} className="chip">
                          {tech}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </article>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="mt-10 rounded-xl border border-dashed border-line p-8 text-center text-sm text-muted">
          Chưa có kinh nghiệm nào được xuất bản.
        </p>
      )}
    </div>
  );
}
