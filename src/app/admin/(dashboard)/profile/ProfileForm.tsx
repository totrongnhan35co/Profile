'use client';

import { useActionState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Save } from 'lucide-react';
import type { MediaItem, Profile } from '@/lib/types';
import { MediaField } from '@/components/admin/MediaField';
import { FacebookIcon, TelegramIcon, ZaloIcon } from '@/components/site/SocialIcons';
import { saveProfile, type FormResult } from './actions';

export function ProfileForm({
  profile,
  mediaLibrary,
}: {
  profile: Profile | null;
  mediaLibrary: MediaItem[];
}) {
  const [state, action, pending] = useActionState<FormResult, FormData>(saveProfile, { ok: false, message: '' });
  const social = profile?.social_links ?? {};
  const err = (name: string) => state.fieldErrors?.[name];

  return (
    <form action={action} className="space-y-6">
      {state.message ? (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm ${
            state.ok ? 'alert-success' : 'alert-danger'
          }`}
        >
          {state.ok ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          {state.message}
        </div>
      ) : null}

      <section className="card space-y-4 p-5">
        <h2 className="text-sm font-semibold text-fg">Thông tin cơ bản</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="name">
              Tên hiển thị *
            </label>
            <input id="name" name="name" defaultValue={profile?.name ?? ''} className="input" required />
            {err('name') ? <p className="mt-1 text-xs text-[var(--tone-danger-fg)]">{err('name')}</p> : null}
          </div>
          <div>
            <label className="label" htmlFor="headline">
              Chức danh / chuyên môn
            </label>
            <input
              id="headline"
              name="headline"
              defaultValue={profile?.headline ?? ''}
              className="input"
              placeholder="Full-stack Developer · Next.js & Mobile"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="short_bio">
              Giới thiệu ngắn (hiển thị ngay đầu trang chủ)
            </label>
            <textarea
              id="short_bio"
              name="short_bio"
              rows={2}
              defaultValue={profile?.short_bio ?? ''}
              className="textarea"
              placeholder="2-3 câu ngắn gọn nêu rõ bạn giúp khách hàng làm sản phẩm gì…"
            />
          </div>
          <div>
            <label className="label" htmlFor="availability">
              Trạng thái nhận dự án
            </label>
            <input
              id="availability"
              name="availability"
              defaultValue={profile?.availability ?? ''}
              className="input"
              placeholder="Sẵn sàng nhận dự án mới"
            />
          </div>
          <div>
            <label className="label" htmlFor="location">
              Khu vực làm việc
            </label>
            <input
              id="location"
              name="location"
              defaultValue={profile?.location ?? ''}
              className="input"
              placeholder="TP. Hồ Chí Minh · Remote"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="bio">
              Tiểu sử chi tiết (trang Giới thiệu)
            </label>
            <textarea id="bio" name="bio" rows={4} defaultValue={profile?.bio ?? ''} className="textarea" />
          </div>
        </div>
      </section>

      <section className="card space-y-4 p-5">
        <h2 className="text-sm font-semibold text-fg">Ảnh đại diện & CV</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <MediaField
            name="avatar_path"
            label="Ảnh đại diện"
            defaultValue={profile?.avatar_path}
            accept="image"
            mediaLibrary={mediaLibrary}
            helperText="Khuyên dùng ảnh vuông (PNG/JPG/WebP)."
          />
          <MediaField
            name="cv_path"
            label="Tệp CV (PDF)"
            defaultValue={profile?.cv_path}
            accept="pdf"
            mediaLibrary={mediaLibrary}
            helperText="Khách hàng có thể tải trực tiếp nếu bạn tải lên."
          />
        </div>
      </section>

      {/* Quick corner contact channels: Zalo, Facebook, Telegram */}
      <section className="card space-y-4 p-5">
        <div>
          <h2 className="text-sm font-semibold text-fg">Liên hệ nhanh góc màn hình (Zalo · Facebook · Telegram)</h2>
          <p className="mt-0.5 text-xs text-muted">
            Các kênh có dữ liệu sẽ hiển thị dạng icon nổi ở góc dưới bên phải toàn trang để khách nhắn ngay. Để trống nếu muốn ẩn.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label flex items-center gap-1.5" htmlFor="zalo">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#0068FF] text-white">
                <ZaloIcon size={13} />
              </span>
              Zalo
            </label>
            <input
              id="zalo"
              name="zalo"
              defaultValue={social.zalo ?? ''}
              className="input"
              placeholder="0912345678 hoặc https://zalo.me/..."
            />
            {err('zalo') ? <p className="mt-1 text-xs text-[var(--tone-danger-fg)]">{err('zalo')}</p> : null}
          </div>

          <div>
            <label className="label flex items-center gap-1.5" htmlFor="facebook">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1877F2] text-white">
                <FacebookIcon size={13} />
              </span>
              Facebook / Messenger
            </label>
            <input
              id="facebook"
              name="facebook"
              defaultValue={social.facebook ?? ''}
              className="input"
              placeholder="https://m.me/... hoặc facebook.com/..."
            />
            {err('facebook') ? <p className="mt-1 text-xs text-[var(--tone-danger-fg)]">{err('facebook')}</p> : null}
          </div>

          <div>
            <label className="label flex items-center gap-1.5" htmlFor="telegram">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#229ED9] text-white">
                <TelegramIcon size={13} />
              </span>
              Telegram
            </label>
            <input
              id="telegram"
              name="telegram"
              defaultValue={social.telegram ?? ''}
              className="input"
              placeholder="@username hoặc https://t.me/..."
            />
            {err('telegram') ? <p className="mt-1 text-xs text-[var(--tone-danger-fg)]">{err('telegram')}</p> : null}
          </div>
        </div>
      </section>

      <section className="card space-y-4 p-5">
        <h2 className="text-sm font-semibold text-fg">Email, Điện thoại & Liên kết khác</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="email">
              Email
            </label>
            <input id="email" name="email" type="email" defaultValue={profile?.email ?? ''} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="phone">
              Số điện thoại
            </label>
            <input id="phone" name="phone" defaultValue={profile?.phone ?? ''} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="github">
              GitHub
            </label>
            <input id="github" name="github" defaultValue={social.github ?? ''} className="input" placeholder="https://github.com/..." />
          </div>
          <div>
            <label className="label" htmlFor="linkedin">
              LinkedIn
            </label>
            <input id="linkedin" name="linkedin" defaultValue={social.linkedin ?? ''} className="input" placeholder="https://linkedin.com/in/..." />
          </div>
          <div>
            <label className="label" htmlFor="x">
              X / Twitter
            </label>
            <input id="x" name="x" defaultValue={social.x ?? ''} className="input" placeholder="https://x.com/..." />
          </div>
          <div>
            <label className="label" htmlFor="website">
              Website cá nhân
            </label>
            <input id="website" name="website" defaultValue={social.website ?? ''} className="input" placeholder="https://..." />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          Lưu hồ sơ
        </button>
      </div>
    </form>
  );
}
