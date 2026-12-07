import type { Metadata } from 'next';
import Link from 'next/link';
import { Download, Mail } from 'lucide-react';
import { SectionHeading } from '@/components/site/SectionHeading';
import { RichText } from '@/components/site/RichText';
import { getQuickContactChannels, QuickChannelIcon } from '@/components/site/SocialIcons';
import { MediaImage, mediaUrl } from '@/components/ui/MediaImage';
import { getProfile, getServices, getSkillsGrouped } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Giới thiệu',
  description: 'Hồ sơ chuyên môn, kỹ năng, dịch vụ và kênh liên hệ.',
};

export default async function AboutPage() {
  const [profile, services, skillGroups] = await Promise.all([
    getProfile(),
    getServices(),
    getSkillsGrouped(),
  ]);

  const quickChannels = getQuickContactChannels(profile);
  const socials = profile?.social_links ?? {};
  const socialList = [
    { label: 'GitHub', href: socials.github },
    { label: 'LinkedIn', href: socials.linkedin },
    { label: 'X / Twitter', href: socials.x },
    { label: 'Website', href: socials.website },
  ].filter((s): s is { label: string; href: string } => Boolean(s.href));

  return (
    <div className="pb-16 md:pb-20">
      <section className="border-b border-line bg-surface-subtle/50">
        <div className="container-x grid gap-8 py-12 md:grid-cols-[180px_minmax(0,1fr)] md:items-center md:py-16">
          <div className="relative aspect-square w-36 overflow-hidden rounded-2xl border border-line bg-surface md:w-full">
            {profile?.avatar_path ? (
              <MediaImage storagePath={profile.avatar_path} alt={profile.name} sizes="180px" priority />
            ) : (
              <div className="flex h-full items-center justify-center bg-accent-soft-bg font-mono text-2xl font-semibold text-accent-soft-fg">
                {(profile?.name || 'PF')
                  .replace(/^\[SAMPLE\]\s*/i, '')
                  .split(/\s+/)
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((w) => w[0]?.toUpperCase() ?? '')
                  .join('')}
              </div>
            )}
          </div>

          <div className="space-y-3">
            <p className="eyebrow">Hồ sơ cá nhân</p>
            <h1 className="text-3xl font-bold tracking-tight text-fg sm:text-4xl">
              {profile?.name || 'Freelancer Portfolio'}
            </h1>
            {profile?.headline ? <p className="text-base font-medium text-accent sm:text-lg">{profile.headline}</p> : null}
            {profile?.short_bio ? <p className="max-w-2xl text-sm text-muted sm:text-base">{profile.short_bio}</p> : null}

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <Link href="/contact" className="btn btn-primary btn-sm">
                <Mail size={15} /> Liên hệ hợp tác
              </Link>
              {quickChannels.map((ch) => (
                <a
                  key={ch.id}
                  href={ch.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm text-white"
                  style={{ backgroundColor: ch.brandBg }}
                >
                  <QuickChannelIcon id={ch.id} size={15} /> {ch.label}
                </a>
              ))}
              {profile?.cv_path ? (
                <a
                  href={mediaUrl(profile.cv_path) ?? '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-sm"
                >
                  <Download size={15} /> Tải CV
                </a>
              ) : null}
            </div>

            {socialList.length ? (
              <ul className="flex flex-wrap gap-4 pt-1 text-xs text-muted">
                {socialList.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </section>

      <div className="container-x grid gap-10 py-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section>
          <SectionHeading eyebrow="Giới thiệu" title="Tổng quan chuyên môn" />
          <div className="mt-5">
            <RichText value={profile?.bio} />
          </div>

          {skillGroups.length ? (
            <div className="mt-10">
              <h2 className="mb-4 text-base font-semibold text-fg">Kỹ năng</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {skillGroups.map((group) => (
                  <div key={group.id} className="card p-4">
                    <h3 className="mb-2.5 text-sm font-semibold text-fg">{group.name}</h3>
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
            </div>
          ) : null}
        </section>

        <aside className="space-y-4">
          <div className="card p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">Thông tin liên hệ</h2>
            <dl className="mt-3 space-y-3 text-sm">
              {profile?.location ? (
                <div>
                  <dt className="text-xs text-muted">Địa điểm</dt>
                  <dd className="font-medium text-fg">{profile.location}</dd>
                </div>
              ) : null}
              {profile?.availability ? (
                <div>
                  <dt className="text-xs text-muted">Tình trạng</dt>
                  <dd className="font-medium text-[var(--tone-success-fg)]">{profile.availability}</dd>
                </div>
              ) : null}
              {profile?.email ? (
                <div>
                  <dt className="text-xs text-muted">Email</dt>
                  <dd>
                    <a href={`mailto:${profile.email}`} className="font-medium text-fg hover:text-accent">
                      {profile.email}
                    </a>
                  </dd>
                </div>
              ) : null}
              {profile?.phone ? (
                <div>
                  <dt className="text-xs text-muted">Điện thoại</dt>
                  <dd>
                    <a href={`tel:${profile.phone}`} className="font-medium text-fg hover:text-accent">
                      {profile.phone}
                    </a>
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>

          {services.length ? (
            <div className="card p-5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">Dịch vụ nhận làm</h2>
              <ul className="mt-3 space-y-4">
                {services.map((service) => (
                  <li key={service.id}>
                    <h3 className="text-sm font-semibold text-fg">{service.title}</h3>
                    {service.description ? (
                      <p className="mt-1 text-sm text-muted">{service.description}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
