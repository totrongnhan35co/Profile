import type { Metadata } from 'next';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { SectionHeading } from '@/components/site/SectionHeading';
import { getQuickContactChannels, QuickChannelIcon } from '@/components/site/SocialIcons';
import { getProfile } from '@/lib/queries';
import { ContactForm } from './ContactForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Liên hệ',
  description: 'Liên hệ trực tiếp qua Zalo, Facebook, Telegram hoặc gửi yêu cầu dự án.',
};

export default async function ContactPage() {
  const profile = await getProfile();
  const quickChannels = getQuickContactChannels(profile);

  return (
    <div className="container-x py-12 md:py-16">
      <SectionHeading
        eyebrow="Liên hệ"
        title="Trao đổi về dự án của bạn"
        description="Nhắn trực tiếp qua kênh chat bên dưới hoặc để lại lời nhắn ngắn — tôi sẽ phản hồi sớm nhất."
        as="h1"
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <aside className="space-y-4">
          {quickChannels.length ? (
            <div className="card p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Nhắn tin trực tiếp</p>
              <div className="mt-3 flex flex-col gap-2.5">
                {quickChannels.map((ch) => (
                  <a
                    key={ch.id}
                    href={ch.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn w-full justify-start text-white"
                    style={{ backgroundColor: ch.brandBg }}
                  >
                    <QuickChannelIcon id={ch.id} size={18} />
                    <span>{ch.actionLabel}</span>
                  </a>
                ))}
              </div>
            </div>
          ) : null}

          <div className="card space-y-3.5 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Thông tin liên hệ</p>
            {profile?.email ? (
              <a href={`mailto:${profile.email}`} className="flex items-center gap-3 text-sm text-fg hover:text-accent">
                <Mail size={16} className="shrink-0 text-accent" />
                <span className="truncate">{profile.email}</span>
              </a>
            ) : null}
            {profile?.phone ? (
              <a href={`tel:${profile.phone}`} className="flex items-center gap-3 text-sm text-fg hover:text-accent">
                <Phone size={16} className="shrink-0 text-accent" />
                <span>{profile.phone}</span>
              </a>
            ) : null}
            {profile?.location ? (
              <p className="flex items-center gap-3 text-sm text-muted">
                <MapPin size={16} className="shrink-0 text-accent" />
                <span>{profile.location}</span>
              </p>
            ) : null}
            <p className="flex items-center gap-3 text-sm text-muted">
              <Clock size={16} className="shrink-0 text-accent" />
              <span>Phản hồi trong vòng 24 giờ</span>
            </p>
          </div>

          {profile?.availability ? (
            <div className="card p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Tình trạng</p>
              <p className="mt-2 flex items-center gap-2 text-sm font-medium text-[var(--tone-success-fg)]">
                <span className="h-2 w-2 rounded-full bg-current" aria-hidden="true" />
                {profile.availability}
              </p>
            </div>
          ) : null}
        </aside>

        <ContactForm />
      </div>
    </div>
  );
}
