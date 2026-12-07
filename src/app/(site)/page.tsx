import Link from 'next/link';
import { ArrowRight, Download, ExternalLink, Mail, MapPin } from 'lucide-react';
import { SectionHeading } from '@/components/site/SectionHeading';
import { HomeProjectsSection } from '@/components/site/HomeProjectsSection';
import { getQuickContactChannels, QuickChannelIcon } from '@/components/site/SocialIcons';
import { MediaImage, mediaUrl } from '@/components/ui/MediaImage';
import {
  getExperiences,
  getProfile,
  getPublicStats,
  getPublishedProjects,
  getServices,
  getSkillsGrouped,
  hydrateProjects,
} from '@/lib/queries';
import { formatDateRange } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [profile, allPublished, stats, skillGroups, services, experiences] = await Promise.all([
    getProfile(),
    getPublishedProjects({ limit: 6 }),
    getPublicStats(),
    getSkillsGrouped(),
    getServices(),
    getExperiences(true),
  ]);

  const projects = await hydrateProjects(allPublished);
  const latestExperiences = experiences.slice(0, 4);
  const quickChannels = getQuickContactChannels(profile);

  const socials = profile?.social_links ?? {};
  const socialLinks = [
    { label: 'GitHub', href: socials.github },
    { label: 'LinkedIn', href: socials.linkedin },
    { label: 'X', href: socials.x },
    { label: 'Website', href: socials.website },
  ].filter((l): l is { label: string; href: string } => Boolean(l.href));

  const statItems = [
    stats.projects ? { value: `${stats.projects}`, label: 'Sản phẩm' } : null,
    stats.demos ? { value: `${stats.demos}`, label: 'Live Demo' } : null,
    stats.years ? { value: `${stats.years}+`, label: 'Năm kinh nghiệm' } : null,
  ].filter(Boolean) as Array<{ value: string; label: string }>;

  const initials = (profile?.name || 'PF')
    .replace(/^\[SAMPLE\]\s*/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <>
      {/* 1. Compact Profile Hero */}
      <section className="border-b border-line bg-surface-subtle/50">
        <div className="container-x py-12 md:py-16">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4 sm:items-center sm:gap-5">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-line bg-surface sm:h-20 sm:w-20">
                {profile?.avatar_path ? (
                  <MediaImage storagePath={profile.avatar_path} alt={profile.name} sizes="80px" priority />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-accent-soft-bg font-mono text-lg font-semibold text-accent-soft-fg">
                    {initials || 'PF'}
                  </div>
                )}
              </div>

              <div className="min-w-0 space-y-1.5">
                {profile?.availability ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--tone-success-border)] bg-[var(--tone-success-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--tone-success-fg)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                    {profile.availability}
                  </span>
                ) : null}
                <h1 className="text-balance text-2xl font-bold tracking-tight text-fg sm:text-4xl">
                  {profile?.name || 'Freelancer Portfolio'}
                </h1>
                <p className="text-base font-medium text-accent sm:text-lg">
                  {profile?.headline || 'Freelance Developer'}
                </p>
              </div>
            </div>

            {statItems.length ? (
              <dl className="flex flex-wrap gap-3 sm:gap-4 md:shrink-0">
                {statItems.map((stat) => (
                  <div key={stat.label} className="card min-w-[96px] px-4 py-2.5 text-center">
                    <dd className="font-mono text-xl font-bold text-fg">{stat.value}</dd>
                    <dt className="text-xs text-muted">{stat.label}</dt>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>

          <p className="mt-5 max-w-2xl text-pretty text-sm leading-relaxed text-muted sm:text-base">
            {profile?.short_bio ||
              profile?.bio ||
              'Thiết kế và phát triển sản phẩm web gọn gàng, ổn định — từ ý tưởng đến triển khai thực tế.'}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <a href="#san-pham" className="btn btn-primary">
              Xem sản phẩm <ArrowRight size={15} />
            </a>
            <Link href="/contact" className="btn btn-outline">
              <Mail size={15} /> Liên hệ hợp tác
            </Link>
            {profile?.cv_path ? (
              <a
                href={mediaUrl(profile.cv_path) ?? '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline"
              >
                <Download size={15} /> Tải CV
              </a>
            ) : null}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
            {profile?.location ? (
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={13} className="text-accent" />
                {profile.location}
              </span>
            ) : null}
            {profile?.email ? (
              <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-1 hover:text-accent">
                {profile.email}
              </a>
            ) : null}
            {socialLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-accent"
              >
                {link.label}
                <ExternalLink size={11} />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Product / Project Showcase (Primary Focus) */}
      <section id="san-pham" className="container-x scroll-mt-20 py-14 md:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="Sản phẩm"
            title="Dự án đã thực hiện"
            description="Các sản phẩm thực tế kèm bản demo trực tiếp (khi có) để bạn đánh giá nhanh năng lực."
          />
          <Link href="/projects" className="btn btn-outline btn-sm">
            Tất cả sản phẩm <ArrowRight size={14} />
          </Link>
        </div>

        <HomeProjectsSection projects={projects} />
      </section>

      {/* 3. Skills & Services */}
      <section id="ky-nang" className="scroll-mt-20 border-y border-line bg-surface-subtle/50 py-14 md:py-16">
        <div className="container-x space-y-10">
          <div>
            <SectionHeading
              eyebrow="Kỹ năng"
              title="Công nghệ & chuyên môn"
              description="Các công cụ và kỹ năng sử dụng thường xuyên trong dự án thực tế."
            />

            {skillGroups.length ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {skillGroups.map((group) => (
                  <div key={group.id} className="card p-5">
                    <h3 className="mb-3 text-sm font-semibold text-fg">{group.name}</h3>
                    <ul className="flex flex-wrap gap-1.5">
                      {group.skills.map((skill) => (
                        <li key={skill.id} className="chip" title={skill.description ?? undefined}>
                          {skill.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-6 text-sm text-muted">Chưa cập nhật kỹ năng.</p>
            )}
          </div>

          {services.length ? (
            <div className="pt-2">
              <p className="eyebrow mb-4">Dịch vụ nhận làm</p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {services.map((service) => (
                  <div key={service.id} className="card p-5">
                    <h3 className="text-sm font-semibold text-fg">{service.title}</h3>
                    {service.description ? (
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">{service.description}</p>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* 4. Experience Preview (Compact) */}
      {latestExperiences.length ? (
        <section className="container-x py-14 md:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow="Kinh nghiệm" title="Quá trình làm việc" />
            <Link href="/experience" className="btn btn-outline btn-sm">
              Xem chi tiết <ArrowRight size={14} />
            </Link>
          </div>

          <ol className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
            {latestExperiences.map((exp) => (
              <li key={exp.id} className="flex flex-col gap-1.5 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-fg sm:text-base">
                    {exp.role}
                    {exp.organization ? <span className="font-normal text-muted"> · {exp.organization}</span> : null}
                  </h3>
                  {exp.description ? <p className="mt-1 line-clamp-2 text-sm text-muted">{exp.description}</p> : null}
                </div>
                <span className="shrink-0 font-mono text-xs text-subtle">
                  {formatDateRange(exp.start_date, exp.end_date)}
                </span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {/* 5. Quick Contact CTA */}
      <section className="container-x pb-16 pt-2 md:pb-20">
        <div className="card p-7 md:p-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <p className="eyebrow">Hợp tác</p>
              <h2 className="mt-2 text-2xl font-semibold text-fg sm:text-3xl">Có dự án cần triển khai?</h2>
              <p className="mt-2 text-sm text-muted">
                Nhắn trực tiếp qua Zalo, Facebook, Telegram hoặc gửi mô tả ngắn — tôi sẽ phản hồi sớm nhất.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {quickChannels.map((ch) => (
                <a
                  key={ch.id}
                  href={ch.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm text-white"
                  style={{ backgroundColor: ch.brandBg }}
                >
                  <QuickChannelIcon id={ch.id} size={16} />
                  {ch.label}
                </a>
              ))}
              <Link href="/contact" className="btn btn-primary btn-sm">
                <Mail size={15} /> Gửi yêu cầu
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
