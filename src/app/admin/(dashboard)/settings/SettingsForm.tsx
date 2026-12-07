'use client';

import { useActionState, useState } from 'react';
import { Check, CheckCircle2, Loader2, Monitor, Moon, Palette, Save, Sun } from 'lucide-react';
import type { MediaItem } from '@/lib/types';
import { MediaField } from '@/components/admin/MediaField';
import {
  THEME_ACCENTS,
  THEME_MODES,
  parseThemeConfig,
  type ThemeAccent,
  type ThemeMode,
} from '@/lib/theme';
import { saveSettings, type FormResult } from './actions';

export function SettingsForm({
  settings,
  mediaLibrary,
}: {
  settings: Record<string, string>;
  mediaLibrary: MediaItem[];
}) {
  const initialTheme = parseThemeConfig(settings);
  const [mode, setMode] = useState<ThemeMode>(initialTheme.mode);
  const [accent, setAccent] = useState<ThemeAccent>(initialTheme.accent);
  const [allowToggle, setAllowToggle] = useState<boolean>(initialTheme.allowToggle);
  const [state, action, pending] = useActionState<FormResult, FormData>(saveSettings, {
    ok: false,
    message: '',
  });

  const activeAccentMeta = THEME_ACCENTS.find((a) => a.id === accent) ?? THEME_ACCENTS[0];
  const previewIsLight = mode === 'light';
  const previewBg = previewIsLight ? '#f8fafc' : '#080b12';
  const previewCard = previewIsLight ? '#ffffff' : '#111827';
  const previewBorder = previewIsLight ? '#e2e8f0' : '#1e293b';
  const previewFg = previewIsLight ? '#0f172a' : '#f8fafc';
  const previewMuted = previewIsLight ? '#475569' : '#94a3b8';
  const previewAccent = previewIsLight ? activeAccentMeta.lightSwatch : activeAccentMeta.darkSwatch;
  const previewAccentFg = previewIsLight ? '#ffffff' : accent === 'slate' ? '#080b12' : '#041016';

  function applyLivePreview(nextMode: ThemeMode, nextAccent: ThemeAccent) {
    document.documentElement.dataset.accent = nextAccent;
    if (nextMode === 'dark' || nextMode === 'light') {
      document.documentElement.dataset.theme = nextMode;
      document.documentElement.style.colorScheme = nextMode;
    } else {
      const sys = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
      document.documentElement.dataset.theme = sys;
      document.documentElement.style.colorScheme = sys;
    }
  }

  return (
    <form action={action} className="space-y-6">
      {state.message ? (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm ${
            state.ok ? 'alert-success' : 'alert-danger'
          }`}
        >
          {state.ok ? <CheckCircle2 size={16} /> : null}
          {state.message}
        </div>
      ) : null}

      {/* Appearance / Theme Options */}
      <section className="card space-y-5 p-5">
        <div className="flex items-center gap-2">
          <Palette size={17} className="text-accent" />
          <div>
            <h2 className="text-sm font-semibold text-fg">Tông màu giao diện</h2>
            <p className="text-xs text-muted">
              Chọn chế độ Sáng/Tối mặc định và bộ màu nhấn cho toàn bộ portfolio.
            </p>
          </div>
        </div>

        <input type="hidden" name="theme_mode" value={mode} />
        <input type="hidden" name="theme_accent" value={accent} />

        <div>
          <span className="label">Chế độ nền mặc định</span>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {THEME_MODES.map((item) => {
              const selected = mode === item.id;
              const Icon = item.id === 'dark' ? Moon : item.id === 'light' ? Sun : Monitor;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMode(item.id);
                    applyLivePreview(item.id, accent);
                  }}
                  aria-pressed={selected}
                  className={`flex flex-col items-start gap-1 rounded-xl border p-3.5 text-left transition-colors ${
                    selected
                      ? 'border-accent bg-accent-soft-bg'
                      : 'border-line bg-surface-subtle/50 hover:border-accent/50'
                  }`}
                >
                  <span className="flex w-full items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-fg">
                      <Icon size={15} className={selected ? 'text-accent' : 'text-muted'} />
                      {item.label}
                    </span>
                    {selected ? <Check size={15} className="text-accent" /> : null}
                  </span>
                  <span className="text-xs text-muted">{item.description}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="label">Màu nhấn (Accent)</span>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {THEME_ACCENTS.map((item) => {
              const selected = accent === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setAccent(item.id);
                    applyLivePreview(mode, item.id);
                  }}
                  aria-pressed={selected}
                  className={`flex flex-col gap-2 rounded-xl border p-3 text-left transition-colors ${
                    selected
                      ? 'border-accent bg-accent-soft-bg'
                      : 'border-line bg-surface-subtle/50 hover:border-accent/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <span
                        className="h-5 w-5 rounded-full border border-black/15"
                        style={{ backgroundColor: item.darkSwatch }}
                        title="Màu nhấn nền tối"
                      />
                      <span
                        className="h-5 w-5 rounded-full border border-black/15"
                        style={{ backgroundColor: item.lightSwatch }}
                        title="Màu nhấn nền sáng"
                      />
                    </span>
                    {selected ? <Check size={14} className="text-accent" /> : null}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-fg">{item.label}</p>
                    <p className="mt-0.5 text-[11px] leading-snug text-muted">{item.description}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live swatch preview */}
        <div
          className="rounded-xl border p-4 transition-colors"
          style={{ backgroundColor: previewBg, borderColor: previewBorder }}
        >
          <p className="mb-2.5 font-mono text-[11px] uppercase tracking-wider" style={{ color: previewAccent }}>
            Xem trước nhanh ({previewIsLight ? 'Nền sáng' : 'Nền tối'} · {activeAccentMeta.label})
          </p>
          <div
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5"
            style={{ backgroundColor: previewCard, borderColor: previewBorder }}
          >
            <div>
              <p className="text-sm font-semibold" style={{ color: previewFg }}>
                Freelancer Portfolio
              </p>
              <p className="text-xs" style={{ color: previewMuted }}>
                Sản phẩm thực tế, kỹ năng rõ ràng và liên hệ nhanh.
              </p>
            </div>
            <span
              className="inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-semibold"
              style={{ backgroundColor: previewAccent, color: previewAccentFg }}
            >
              Xem sản phẩm
            </span>
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-sm text-fg">
          <input
            type="checkbox"
            name="theme_allow_toggle"
            checked={allowToggle}
            onChange={(e) => setAllowToggle(e.target.checked)}
            className="h-4 w-4 accent-[var(--theme-accent)]"
          />
          <span>Hiển thị nút chuyển Sáng / Tối trên thanh điều hướng cho khách xem</span>
        </label>
      </section>

      {/* General & SEO Settings */}
      <section className="card space-y-4 p-5">
        <h2 className="text-sm font-semibold text-fg">Thông tin website & SEO</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="site_title">
              Tiêu đề website
            </label>
            <input id="site_title" name="site_title" defaultValue={settings.site_title ?? ''} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="site_url">
              URL công khai
            </label>
            <input
              id="site_url"
              name="site_url"
              defaultValue={settings.site_url ?? ''}
              className="input"
              placeholder="https://example.com"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="site_description">
              Mô tả SEO (meta description)
            </label>
            <textarea
              id="site_description"
              name="site_description"
              rows={2}
              maxLength={320}
              defaultValue={settings.site_description ?? ''}
              className="textarea"
            />
          </div>
          <div>
            <label className="label" htmlFor="seo_keywords">
              Từ khoá SEO
            </label>
            <input
              id="seo_keywords"
              name="seo_keywords"
              defaultValue={settings.seo_keywords ?? ''}
              className="input"
              placeholder="freelancer, web developer, ..."
            />
          </div>
          <div>
            <label className="label" htmlFor="footer_note">
              Ghi chú chân trang (Footer)
            </label>
            <input id="footer_note" name="footer_note" defaultValue={settings.footer_note ?? ''} className="input" />
          </div>
          <div className="sm:col-span-2">
            <MediaField
              name="og_image_path"
              label="Ảnh chia sẻ mạng xã hội (Open Graph)"
              defaultValue={settings.og_image_path}
              accept="image"
              mediaLibrary={mediaLibrary}
            />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          Lưu cài đặt
        </button>
      </div>
    </form>
  );
}
