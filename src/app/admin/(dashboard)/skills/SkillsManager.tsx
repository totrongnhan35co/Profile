'use client';

import { useActionState, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import type { Category, Service, Skill, SkillCategory, Technology } from '@/lib/types';
import { slugify } from '@/lib/site';
import {
  createCategory,
  createService,
  createSkill,
  createSkillCategory,
  createTechnology,
  deleteCategory,
  deleteService,
  deleteSkill,
  deleteSkillCategory,
  deleteTechnology,
  type FormResult,
} from './actions';

const initial: FormResult = { ok: false, message: '' };

function useRefreshAction(fn: (id: string) => Promise<void>) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return {
    pending,
    run: (id: string) =>
      start(async () => {
        await fn(id);
        router.refresh();
      }),
  };
}

function Toast({ state }: { state: FormResult }) {
  if (!state.message) return null;
  return (
    <p className={`text-xs ${state.ok ? 'text-[var(--tone-success-fg)]' : 'text-[var(--tone-danger-fg)]'}`}>
      {state.message}
    </p>
  );
}

type TabId = 'skills' | 'technologies' | 'services' | 'categories';

export function SkillsManager({
  categories,
  skills,
  technologies,
  services,
  projectCategories,
}: {
  categories: SkillCategory[];
  skills: Skill[];
  technologies: Technology[];
  services: Service[];
  projectCategories: Category[];
}) {
  const [tab, setTab] = useState<TabId>('skills');

  const tabs: Array<{ id: TabId; label: string; count: number }> = [
    { id: 'skills', label: 'Kỹ năng', count: skills.length },
    { id: 'technologies', label: 'Công nghệ sản phẩm', count: technologies.length },
    { id: 'services', label: 'Dịch vụ nhận làm', count: services.length },
    { id: 'categories', label: 'Danh mục sản phẩm', count: projectCategories.length },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2 border-b border-line pb-3" role="tablist">
        {tabs.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                active
                  ? 'border-accent bg-accent text-accent-fg'
                  : 'border-line bg-surface text-muted hover:border-accent/50 hover:text-fg'
              }`}
            >
              {item.label}
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                  active ? 'bg-black/15' : 'bg-surface-subtle text-subtle'
                }`}
              >
                {item.count}
              </span>
            </button>
          );
        })}
      </div>

      {tab === 'skills' ? <SkillSection categories={categories} skills={skills} /> : null}
      {tab === 'technologies' ? <TechnologySection technologies={technologies} /> : null}
      {tab === 'services' ? <ServiceSection services={services} /> : null}
      {tab === 'categories' ? <CategorySection categories={projectCategories} /> : null}
    </div>
  );
}

function SkillSection({ categories, skills }: { categories: SkillCategory[]; skills: Skill[] }) {
  const [catState, catAction, catPending] = useActionState(createSkillCategory, initial);
  const [skillState, skillAction, skillPending] = useActionState(createSkill, initial);
  const catDelete = useRefreshAction(deleteSkillCategory);
  const skillDelete = useRefreshAction(deleteSkill);

  return (
    <section className="card space-y-5 p-5">
      <div>
        <h2 className="text-sm font-semibold text-fg">Nhóm kỹ năng & Kỹ năng hiển thị</h2>
        <p className="mt-0.5 text-xs text-muted">Hiển thị trong khối Kỹ năng ở trang chủ và trang Giới thiệu.</p>
      </div>

      <form action={catAction} className="flex flex-wrap items-end gap-2">
        <div className="min-w-[180px] flex-1">
          <label className="label" htmlFor="cat-name">
            Thêm nhóm kỹ năng
          </label>
          <input id="cat-name" name="name" className="input" placeholder="Frontend, Backend, DevOps…" required />
        </div>
        <div className="w-24">
          <label className="label" htmlFor="cat-order">
            Thứ tự
          </label>
          <input id="cat-order" name="sort_order" type="number" min={0} defaultValue={0} className="input" />
        </div>
        <button type="submit" className="btn btn-outline btn-sm" disabled={catPending}>
          {catPending ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Thêm nhóm
        </button>
      </form>
      <Toast state={catState} />

      <form action={skillAction} className="grid gap-3 rounded-xl border border-line bg-surface-subtle/50 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div>
          <label className="label" htmlFor="skill-name">
            Thêm kỹ năng
          </label>
          <input id="skill-name" name="name" className="input" placeholder="TypeScript, Next.js…" required />
        </div>
        <div>
          <label className="label" htmlFor="skill-cat">
            Thuộc nhóm
          </label>
          <select id="skill-cat" name="category_id" className="select" defaultValue="">
            <option value="">Không nhóm</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-primary btn-sm" disabled={skillPending}>
          {skillPending ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Thêm
        </button>
        <div className="sm:col-span-3">
          <label className="label" htmlFor="skill-desc">
            Ghi chú ngắn (tùy chọn)
          </label>
          <input id="skill-desc" name="description" className="input" placeholder="Hiển thị khi di chuột qua kỹ năng" />
        </div>
      </form>
      <Toast state={skillState} />

      <div className="grid gap-3 sm:grid-cols-2">
        {categories.map((cat) => (
          <div key={cat.id} className="rounded-xl border border-line bg-surface-subtle/60 p-3.5">
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
                {cat.name} ({skills.filter((s) => s.category_id === cat.id).length})
              </h3>
              <button
                type="button"
                onClick={() => confirm(`Xóa nhóm "${cat.name}"?`) && catDelete.run(cat.id)}
                className="text-[var(--tone-danger-fg)] hover:opacity-80"
                aria-label={`Xóa nhóm ${cat.name}`}
              >
                <Trash2 size={13} />
              </button>
            </div>
            <ul className="flex flex-wrap gap-1.5">
              {skills
                .filter((s) => s.category_id === cat.id)
                .map((skill) => (
                  <li key={skill.id} className="chip">
                    {skill.name}
                    <button
                      type="button"
                      onClick={() => skillDelete.run(skill.id)}
                      className="text-subtle hover:text-[var(--tone-danger-fg)]"
                      aria-label={`Xóa ${skill.name}`}
                    >
                      <Trash2 size={11} />
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        ))}
        {skills.filter((s) => !s.category_id).length ? (
          <div className="rounded-xl border border-line bg-surface-subtle/60 p-3.5">
            <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-muted">Không nhóm</h3>
            <ul className="flex flex-wrap gap-1.5">
              {skills
                .filter((s) => !s.category_id)
                .map((s) => (
                  <li key={s.id} className="chip">
                    {s.name}
                    <button
                      type="button"
                      onClick={() => skillDelete.run(s.id)}
                      className="text-subtle hover:text-[var(--tone-danger-fg)]"
                      aria-label={`Xóa ${s.name}`}
                    >
                      <Trash2 size={11} />
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function TechnologySection({ technologies }: { technologies: Technology[] }) {
  const [state, action, pending] = useActionState(createTechnology, initial);
  const del = useRefreshAction(deleteTechnology);
  return (
    <section className="card space-y-4 p-5">
      <div>
        <h2 className="text-sm font-semibold text-fg">Công nghệ gắn cho sản phẩm</h2>
        <p className="mt-0.5 text-xs text-muted">Dùng để gắn tag công nghệ khi tạo sản phẩm và làm chip lọc ở trang Sản phẩm.</p>
      </div>
      <form action={action} className="flex flex-wrap items-end gap-2">
        <div className="min-w-[160px] flex-1">
          <label className="label" htmlFor="tech-name">
            Tên công nghệ
          </label>
          <input id="tech-name" name="name" className="input" placeholder="Next.js" required />
        </div>
        <div className="min-w-[140px] flex-1">
          <label className="label" htmlFor="tech-cat">
            Nhóm (tùy chọn)
          </label>
          <input id="tech-cat" name="category" className="input" placeholder="Frontend" />
        </div>
        <button type="submit" className="btn btn-primary btn-sm" disabled={pending}>
          {pending ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Thêm
        </button>
      </form>
      <Toast state={state} />
      <ul className="flex flex-wrap gap-1.5">
        {technologies.map((t) => (
          <li key={t.id} className="chip">
            {t.name}
            <button
              type="button"
              onClick={() => del.run(t.id)}
              aria-label={`Xóa ${t.name}`}
              className="text-subtle hover:text-[var(--tone-danger-fg)]"
            >
              <Trash2 size={11} />
            </button>
          </li>
        ))}
        {!technologies.length ? <li className="text-xs text-muted">Chưa có công nghệ nào.</li> : null}
      </ul>
    </section>
  );
}

function ServiceSection({ services }: { services: Service[] }) {
  const [state, action, pending] = useActionState(createService, initial);
  const del = useRefreshAction(deleteService);
  return (
    <section className="card space-y-4 p-5">
      <div>
        <h2 className="text-sm font-semibold text-fg">Dịch vụ nhận làm</h2>
        <p className="mt-0.5 text-xs text-muted">Hiển thị ngay dưới khối Kỹ năng ở trang chủ và trang Giới thiệu.</p>
      </div>
      <form action={action} className="space-y-3 rounded-xl border border-line bg-surface-subtle/50 p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_110px]">
          <div>
            <label className="label" htmlFor="service-title">
              Tên dịch vụ
            </label>
            <input id="service-title" name="title" className="input" placeholder="VD: Thiết kế & lập trình Web App" required />
          </div>
          <div>
            <label className="label" htmlFor="service-order">
              Thứ tự
            </label>
            <input id="service-order" name="sort_order" type="number" min={0} defaultValue={0} className="input" />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="service-desc">
            Mô tả ngắn
          </label>
          <textarea id="service-desc" name="description" rows={2} className="textarea" />
        </div>
        <button type="submit" className="btn btn-primary btn-sm" disabled={pending}>
          {pending ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Thêm dịch vụ
        </button>
      </form>
      <Toast state={state} />
      <ul className="space-y-2">
        {services.map((s) => (
          <li key={s.id} className="flex items-start justify-between gap-3 rounded-xl border border-line p-3.5 text-sm">
            <div>
              <p className="font-medium text-fg">{s.title}</p>
              {s.description ? <p className="mt-0.5 text-xs text-muted">{s.description}</p> : null}
            </div>
            <button
              type="button"
              onClick={() => del.run(s.id)}
              aria-label={`Xóa ${s.title}`}
              className="text-subtle hover:text-[var(--tone-danger-fg)]"
            >
              <Trash2 size={14} />
            </button>
          </li>
        ))}
        {!services.length ? <li className="text-xs text-muted">Chưa có dịch vụ nào.</li> : null}
      </ul>
    </section>
  );
}

function CategorySection({ categories }: { categories: Category[] }) {
  const [state, action, pending] = useActionState(createCategory, initial);
  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const del = useRefreshAction(deleteCategory);

  return (
    <section className="card space-y-4 p-5">
      <div>
        <h2 className="text-sm font-semibold text-fg">Danh mục sản phẩm</h2>
        <p className="mt-0.5 text-xs text-muted">Dùng để phân loại sản phẩm và tạo nút lọc nhanh trên trang chủ.</p>
      </div>
      <form action={action} className="flex flex-wrap items-end gap-2">
        <div className="min-w-[160px] flex-1">
          <label className="label" htmlFor="pcat-name">
            Tên danh mục
          </label>
          <input
            id="pcat-name"
            name="name"
            value={catName}
            onChange={(e) => {
              setCatName(e.target.value);
              setCatSlug(slugify(e.target.value));
            }}
            className="input"
            placeholder="Web App, Landing Page…"
            required
          />
        </div>
        <div className="min-w-[160px] flex-1">
          <label className="label" htmlFor="pcat-slug">
            Slug (tự tạo)
          </label>
          <input
            id="pcat-slug"
            name="slug"
            value={catSlug}
            onChange={(e) => setCatSlug(e.target.value)}
            className="input font-mono"
            required
          />
        </div>
        <button type="submit" className="btn btn-primary btn-sm" disabled={pending}>
          {pending ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Thêm
        </button>
      </form>
      <Toast state={state} />
      <ul className="flex flex-wrap gap-1.5">
        {categories.map((c) => (
          <li key={c.id} className="chip">
            {c.name}
            <button
              type="button"
              onClick={() => del.run(c.id)}
              aria-label={`Xóa ${c.name}`}
              className="text-subtle hover:text-[var(--tone-danger-fg)]"
            >
              <Trash2 size={11} />
            </button>
          </li>
        ))}
        {!categories.length ? <li className="text-xs text-muted">Chưa có danh mục nào.</li> : null}
      </ul>
    </section>
  );
}
