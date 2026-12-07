'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { AlertCircle, Check, CheckCircle2, ChevronDown, Loader2, Save, Wand2 } from 'lucide-react';
import type { Category, Demo, MediaItem, Project, Technology } from '@/lib/types';
import type { ActionResult } from './actions';
import { PROJECT_TYPES, SITE, slugify } from '@/lib/site';
import { MediaField } from '@/components/admin/MediaField';

const CASE_STUDY_FIELDS: Array<{ name: keyof Project; label: string }> = [
  { name: 'problem', label: 'Bài toán của khách hàng' },
  { name: 'objectives', label: 'Mục tiêu' },
  { name: 'solution', label: 'Giải pháp' },
  { name: 'role', label: 'Vai trò đảm nhận' },
  { name: 'process', label: 'Quy trình triển khai' },
  { name: 'features', label: 'Tính năng chính' },
  { name: 'results', label: 'Kết quả đạt được' },
  { name: 'lessons_learned', label: 'Bài học kinh nghiệm' },
];

export function ProjectForm({
  action,
  project,
  primaryDemo,
  categories,
  technologies,
  selectedTechIds,
  mediaLibrary,
  projectId,
}: {
  action: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
  project?: Project;
  primaryDemo?: { url: string | null; status: Demo['status'] } | null;
  categories: Category[];
  technologies: Technology[];
  selectedTechIds: string[];
  mediaLibrary: MediaItem[];
  projectId?: string;
}) {
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(action, {
    ok: false,
    message: '',
  });
  const [title, setTitle] = useState(project?.title ?? '');
  const [slug, setSlug] = useState(project?.slug ?? '');
  const [slugEdited, setSlugEdited] = useState(Boolean(project?.slug));
  const [techIds, setTechIds] = useState<string[]>(selectedTechIds);

  const err = (name: string) => state.fieldErrors?.[name];

  const filledAdvancedCount = CASE_STUDY_FIELDS.filter((f) => Boolean(project?.[f.name])).length +
    (project?.description ? 1 : 0) +
    (project?.seo_title || project?.seo_description ? 1 : 0);

  function handleTitleChange(next: string) {
    setTitle(next);
    if (!slugEdited) {
      setSlug(slugify(next));
    }
  }

  function toggleTech(id: string) {
    setTechIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  return (
    <form action={formAction} className="space-y-5">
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

      {/* Core Showcase Fields — fast 1-minute publishing */}
      <section className="card space-y-4 p-5">
        <div>
          <h2 className="text-sm font-semibold text-fg">1. Thông tin sản phẩm (cốt lõi)</h2>
          <p className="mt-0.5 text-xs text-muted">
            Chỉ cần điền gọn phần này là đủ hiển thị đẹp trên trang chủ và thư viện sản phẩm.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="title" className="label">
              Tên sản phẩm *
            </label>
            <input
              id="title"
              name="title"
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              className="input"
              placeholder="VD: Hệ thống đặt lịch phòng khám"
              required
            />
            {err('title') ? <p className="mt-1 text-xs text-[var(--tone-danger-fg)]">{err('title')}</p> : null}
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label htmlFor="slug" className="label mb-0">
                Đường dẫn (Slug) *
              </label>
              <button
                type="button"
                onClick={() => {
                  setSlug(slugify(title));
                  setSlugEdited(false);
                }}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:underline"
              >
                <Wand2 size={11} /> Tự tạo
              </button>
            </div>
            <input
              id="slug"
              name="slug"
              value={slug}
              onChange={(e) => {
                setSlug(e.target.value);
                setSlugEdited(true);
              }}
              className="input font-mono text-sm"
              placeholder="he-thong-dat-lich"
              required
            />
            {err('slug') ? <p className="mt-1 text-xs text-[var(--tone-danger-fg)]">{err('slug')}</p> : null}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="summary" className="label">
              Mô tả ngắn (hiển thị trên card)
            </label>
            <textarea
              id="summary"
              name="summary"
              defaultValue={project?.summary ?? ''}
              rows={2}
              maxLength={400}
              className="textarea"
              placeholder="1-2 câu tóm tắt sản phẩm giải quyết vấn đề gì và nổi bật ở điểm nào…"
            />
          </div>

          <div className="sm:col-span-2">
            <MediaField
              name="cover_path"
              label="Ảnh bìa sản phẩm"
              defaultValue={project?.cover_path}
              accept="image"
              mediaLibrary={mediaLibrary}
              helperText="Khuyên dùng tỷ lệ ngang 16:10 hoặc 16:9."
            />
          </div>
        </div>
      </section>

      {/* Links, Category & Technologies */}
      <section className="card space-y-4 p-5">
        <h2 className="text-sm font-semibold text-fg">2. Demo, Danh mục & Công nghệ</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="demo_url" className="label">
              Link Live Demo
            </label>
            <input
              id="demo_url"
              name="demo_url"
              type="url"
              defaultValue={primaryDemo?.url ?? project?.demo_url ?? ''}
              className="input"
              placeholder="https://demo.example.com"
            />
            {err('demo_url') ? <p className="mt-1 text-xs text-[var(--tone-danger-fg)]">{err('demo_url')}</p> : null}
          </div>

          <div>
            <label htmlFor="demo_status" className="label">
              Trạng thái Demo
            </label>
            <select
              id="demo_status"
              name="demo_status"
              defaultValue={primaryDemo?.status ?? project?.demo_status ?? 'available'}
              className="select"
            >
              <option value="available">Đang hoạt động</option>
              <option value="maintenance">Đang bảo trì</option>
              <option value="offline">Tạm ẩn / Ngoại tuyến</option>
            </select>
          </div>

          <div>
            <label htmlFor="category_id" className="label">
              Danh mục
            </label>
            <select id="category_id" name="category_id" defaultValue={project?.category_id ?? ''} className="select">
              <option value="">Không phân loại</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="source_url" className="label">
              Link Mã nguồn (tùy chọn)
            </label>
            <input
              id="source_url"
              name="source_url"
              type="url"
              defaultValue={project?.source_url ?? ''}
              className="input"
              placeholder="https://github.com/..."
            />
            {err('source_url') ? <p className="mt-1 text-xs text-[var(--tone-danger-fg)]">{err('source_url')}</p> : null}
          </div>
        </div>

        {/* Chip-style tech selector */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="label mb-0">Công nghệ sử dụng ({techIds.length} đã chọn)</span>
            <Link href="/admin/skills" className="text-xs text-accent hover:underline">
              + Thêm công nghệ
            </Link>
          </div>
          {techIds.map((id) => (
            <input key={id} type="hidden" name="technology_ids" value={id} />
          ))}
          {technologies.length ? (
            <div className="flex flex-wrap gap-2">
              {technologies.map((tech) => {
                const active = techIds.includes(tech.id);
                return (
                  <button
                    key={tech.id}
                    type="button"
                    onClick={() => toggleTech(tech.id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs transition-colors ${
                      active
                        ? 'border-accent bg-accent text-accent-fg font-semibold'
                        : 'border-line bg-surface-subtle text-muted hover:border-accent/50 hover:text-fg'
                    }`}
                  >
                    {active ? <Check size={12} /> : null}
                    {tech.name}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-muted">
              Chưa có công nghệ nào. <Link href="/admin/skills" className="text-accent hover:underline">Thêm tại Kỹ năng</Link>.
            </p>
          )}
        </div>
      </section>

      {/* Visibility & Publishing */}
      <section className="card space-y-4 p-5">
        <h2 className="text-sm font-semibold text-fg">3. Xuất bản & Hiển thị</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="publication_status" className="label">
              Chế độ hiển thị
            </label>
            <select
              id="publication_status"
              name="publication_status"
              defaultValue={project?.publication_status ?? 'draft'}
              className="select"
            >
              <option value="draft">Bản nháp (chỉ Admin xem)</option>
              <option value="published">Công khai (khách xem được)</option>
              <option value="private">Riêng tư</option>
            </select>
          </div>

          <div>
            <label htmlFor="lifecycle_status" className="label">
              Trạng thái thực hiện
            </label>
            <select
              id="lifecycle_status"
              name="lifecycle_status"
              defaultValue={project?.lifecycle_status ?? 'completed'}
              className="select"
            >
              {Object.entries(SITE.status).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end pb-2">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-fg">
              <input
                type="checkbox"
                name="featured"
                defaultChecked={Boolean(project?.featured)}
                className="h-4 w-4 accent-[var(--theme-accent)]"
              />
              Ghim nổi bật trang chủ
            </label>
          </div>
        </div>
      </section>

      {/* Collapsible Advanced Case Study, Dates, Video & SEO */}
      <details className="card group overflow-hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between p-5 text-sm font-semibold text-fg hover:bg-surface-subtle/50 [&::-webkit-details-marker]:hidden">
          <div className="flex flex-wrap items-center gap-2">
            <span>Chi tiết Case Study, Thời gian & SEO (tùy chọn)</span>
            {filledAdvancedCount > 0 ? (
              <span className="rounded-full bg-accent-soft-bg px-2 py-0.5 text-xs font-medium text-accent-soft-fg">
                Đã điền {filledAdvancedCount} mục
              </span>
            ) : (
              <span className="text-xs font-normal text-muted">Mở khi cần mô tả sâu</span>
            )}
          </div>
          <ChevronDown size={16} className="shrink-0 text-muted transition-transform group-open:rotate-180" />
        </summary>

        <div className="space-y-5 border-t border-line p-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="project_type" className="label">
                Loại sản phẩm
              </label>
              <select id="project_type" name="project_type" defaultValue={project?.project_type ?? ''} className="select">
                <option value="">Không chọn</option>
                {PROJECT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="start_date" className="label">
                Ngày bắt đầu
              </label>
              <input id="start_date" name="start_date" type="date" defaultValue={project?.start_date ?? ''} className="input" />
            </div>
            <div>
              <label htmlFor="end_date" className="label">
                Ngày hoàn thành
              </label>
              <input id="end_date" name="end_date" type="date" defaultValue={project?.end_date ?? ''} className="input" />
              {err('end_date') ? <p className="mt-1 text-xs text-[var(--tone-danger-fg)]">{err('end_date')}</p> : null}
            </div>
            <div>
              <label htmlFor="sort_order" className="label">
                Thứ tự ưu tiên
              </label>
              <input
                id="sort_order"
                name="sort_order"
                type="number"
                min={0}
                defaultValue={project?.sort_order ?? 0}
                className="input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="video_url" className="label">
              Link Video giới thiệu (YouTube / Loom…)
            </label>
            <input
              id="video_url"
              name="video_url"
              type="url"
              defaultValue={project?.video_url ?? ''}
              className="input"
              placeholder="https://..."
            />
            {err('video_url') ? <p className="mt-1 text-xs text-[var(--tone-danger-fg)]">{err('video_url')}</p> : null}
          </div>

          <div>
            <label htmlFor="description" className="label">
              Mô tả tổng quan
            </label>
            <textarea
              id="description"
              name="description"
              defaultValue={project?.description ?? ''}
              rows={3}
              className="textarea"
            />
          </div>

          <div className="space-y-3 border-t border-line pt-4">
            <p className="text-xs text-muted">
              Mục bỏ trống sẽ tự động ẩn trên trang khách xem. Bắt đầu dòng bằng “-” hoặc “1.” để tạo danh sách.
            </p>
            <div className="grid gap-4 md:grid-cols-2">
              {CASE_STUDY_FIELDS.map((field) => (
                <div key={field.name}>
                  <label htmlFor={String(field.name)} className="label">
                    {field.label}
                  </label>
                  <textarea
                    id={String(field.name)}
                    name={String(field.name)}
                    defaultValue={(project?.[field.name] as string | null) ?? ''}
                    rows={3}
                    className="textarea"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
            <div>
              <label htmlFor="seo_title" className="label">
                SEO title
              </label>
              <input id="seo_title" name="seo_title" defaultValue={project?.seo_title ?? ''} className="input" />
            </div>
            <div>
              <label htmlFor="seo_description" className="label">
                SEO description
              </label>
              <input
                id="seo_description"
                name="seo_description"
                defaultValue={project?.seo_description ?? ''}
                maxLength={320}
                className="input"
              />
            </div>
          </div>
        </div>
      </details>

      {/* Sticky Save Bar */}
      <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-card/95 p-3 shadow-lg backdrop-blur">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {pending ? 'Đang lưu…' : projectId ? 'Lưu thay đổi' : 'Tạo sản phẩm'}
        </button>
        <Link href="/admin/projects" className="btn btn-outline">
          Quay lại
        </Link>
        {project?.publication_status === 'published' ? (
          <Link href={`/projects/${project.slug}`} className="btn btn-ghost ml-auto text-xs" target="_blank">
            Xem trang công khai ↗
          </Link>
        ) : null}
      </div>
    </form>
  );
}
