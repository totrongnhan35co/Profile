'use client';

import { useMemo, useState } from 'react';
import type { Project } from '@/lib/types';
import { ProjectCard } from './ProjectCard';
import { clsx } from '@/lib/clsx';

export function HomeProjectsSection({ projects }: { projects: Project[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const p of projects) {
      if (p.category_name) unique.add(p.category_name);
    }
    return Array.from(unique);
  }, [projects]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'all') return projects;
    return projects.filter((p) => p.category_name === selectedCategory);
  }, [projects, selectedCategory]);

  if (!projects.length) {
    return (
      <p className="mt-8 rounded-xl border border-dashed border-line p-8 text-center text-sm text-muted">
        Chưa có sản phẩm nào được xuất bản.
      </p>
    );
  }

  return (
    <div className="mt-6">
      {categories.length >= 2 ? (
        <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Lọc nhanh theo danh mục">
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={clsx(
              'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
              selectedCategory === 'all'
                ? 'border-accent bg-accent text-accent-fg'
                : 'border-line bg-surface text-muted hover:border-accent/50 hover:text-fg'
            )}
          >
            Tất cả ({projects.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
              className={clsx(
                'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                selectedCategory === cat
                  ? 'border-accent bg-accent text-accent-fg'
                  : 'border-line bg-surface text-muted hover:border-accent/50 hover:text-fg'
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((project, i) => (
          <ProjectCard key={project.id} project={project} priority={i < 3} />
        ))}
      </div>
    </div>
  );
}
