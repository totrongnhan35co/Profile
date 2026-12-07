import 'server-only';
import { z } from 'zod';
import { normalizeQuickContactUrl } from './site';

export const slugSchema = z
  .string()
  .trim()
  .min(2, 'Slug quá ngắn')
  .max(180)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug chỉ gồm chữ thường, số và dấu gạch nối');

export const safeUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) => v === '' || /^(https?:\/\/|\/)[^\s]*$/i.test(v),
    'Chỉ chấp nhận URL http(s) hoặc đường dẫn nội bộ'
  );

const optionalText = (max = 5000) => z.string().trim().max(max).optional().default('');

export const projectSchema = z.object({
  title: z.string().trim().min(2, 'Tiêu đề là bắt buộc').max(200),
  slug: slugSchema,
  summary: z.string().trim().max(400).optional().default(''),
  description: optionalText(20000),
  problem: optionalText(20000),
  objectives: optionalText(20000),
  solution: optionalText(20000),
  role: optionalText(20000),
  process: optionalText(20000),
  features: optionalText(20000),
  results: optionalText(20000),
  lessons_learned: optionalText(20000),
  category_id: z.string().uuid().nullable().optional(),
  project_type: z.string().trim().max(80).optional().default(''),
  start_date: z.string().trim().max(20).optional().default(''),
  end_date: z.string().trim().max(20).optional().default(''),
  lifecycle_status: z.enum(['in_progress', 'completed', 'maintenance', 'archived']),
  publication_status: z.enum(['draft', 'published', 'private']),
  cover_path: z.string().trim().max(500).optional().default(''),
  video_url: safeUrlSchema.optional().default(''),
  source_url: safeUrlSchema.optional().default(''),
  demo_url: safeUrlSchema.optional().default(''),
  demo_status: z.enum(['available', 'maintenance', 'offline']).optional().default('available'),
  seo_title: z.string().trim().max(200).optional().default(''),
  seo_description: z.string().trim().max(320).optional().default(''),
  featured: z.boolean().optional().default(false),
  sort_order: z.coerce.number().int().min(0).max(100000).optional().default(0),
  technology_ids: z.array(z.string().uuid()).optional().default([]),
});

export type ProjectInput = z.infer<typeof projectSchema>;

export const experienceSchema = z.object({
  role: z.string().trim().min(2).max(200),
  organization: z.string().trim().max(200).optional().default(''),
  work_type: z.string().trim().max(120).optional().default(''),
  start_date: z.string().trim().max(20).optional().default(''),
  end_date: z.string().trim().max(20).optional().default(''),
  description: optionalText(20000),
  responsibilities: optionalText(20000),
  achievements: optionalText(20000),
  technologies: z.string().trim().max(500).optional().default(''),
  publication_status: z.enum(['draft', 'published']),
  sort_order: z.coerce.number().int().min(0).max(100000).optional().default(0),
});

export const demoSchema = z.object({
  title: z.string().trim().min(2).max(200),
  project_id: z.string().uuid().nullable().optional(),
  description: optionalText(8000),
  url: safeUrlSchema.optional().default(''),
  preview_path: z.string().trim().max(500).optional().default(''),
  instructions: optionalText(4000),
  status: z.enum(['available', 'maintenance', 'offline']),
  publication_status: z.enum(['draft', 'published']),
  sort_order: z.coerce.number().int().min(0).max(100000).optional().default(0),
});

export const skillCategorySchema = z.object({
  name: z.string().trim().min(2).max(140),
  sort_order: z.coerce.number().int().min(0).max(100000).optional().default(0),
});

export const skillSchema = z.object({
  name: z.string().trim().min(1).max(140),
  category_id: z.string().uuid().nullable().optional(),
  description: z.string().trim().max(320).optional().default(''),
  sort_order: z.coerce.number().int().min(0).max(100000).optional().default(0),
});

export const serviceSchema = z.object({
  title: z.string().trim().min(2).max(200),
  description: optionalText(4000),
  sort_order: z.coerce.number().int().min(0).max(100000).optional().default(0),
});

export const profileSchema = z.object({
  name: z.string().trim().min(1, 'Tên là bắt buộc').max(160),
  headline: z.string().trim().max(200).optional().default(''),
  bio: z.string().trim().max(20000).optional().default(''),
  short_bio: z.string().trim().max(320).optional().default(''),
  avatar_path: z.string().trim().max(500).optional().default(''),
  availability: z.string().trim().max(160).optional().default(''),
  location: z.string().trim().max(160).optional().default(''),
  email: z.union([z.string().email(), z.literal('')]).optional().default(''),
  phone: z.string().trim().max(60).optional().default(''),
  cv_path: z.string().trim().max(500).optional().default(''),
  github: safeUrlSchema.optional().default(''),
  linkedin: safeUrlSchema.optional().default(''),
  x: safeUrlSchema.optional().default(''),
  website: safeUrlSchema.optional().default(''),
  zalo: z
    .string()
    .trim()
    .max(300)
    .optional()
    .default('')
    .refine((v) => v === '' || Boolean(normalizeQuickContactUrl('zalo', v)), 'Nhập số Zalo hoặc đường dẫn https://zalo.me/...'),
  facebook: z
    .string()
    .trim()
    .max(300)
    .optional()
    .default('')
    .refine((v) => v === '' || Boolean(normalizeQuickContactUrl('facebook', v)), 'Nhập link https://facebook.com/... hoặc https://m.me/...'),
  telegram: z
    .string()
    .trim()
    .max(300)
    .optional()
    .default('')
    .refine((v) => v === '' || Boolean(normalizeQuickContactUrl('telegram', v)), 'Nhập @username hoặc đường dẫn https://t.me/...'),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Vui lòng nhập tên').max(160),
  email: z.string().trim().email('Email không hợp lệ').max(190),
  company: z.string().trim().max(190).optional().default(''),
  project_type: z.string().trim().max(120).optional().default(''),
  budget: z.string().trim().max(120).optional().default(''),
  message: z.string().trim().min(20, 'Nội dung cần tối thiểu 20 ký tự').max(4000),
  // Honeypot: must stay empty.
  website: z.string().max(0).optional().default(''),
});

export function toDateOrNull(value: string): string | null {
  if (!value) return null;
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}

export function emptyToNull(value: string | undefined | null): string | null {
  const v = (value ?? '').trim();
  return v.length ? v : null;
}
