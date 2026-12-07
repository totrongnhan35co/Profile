export type SocialLinks = {
  github?: string;
  linkedin?: string;
  x?: string;
  website?: string;
  zalo?: string;
  facebook?: string;
  telegram?: string;
};

export type Profile = {
  id: string;
  name: string;
  headline: string;
  bio: string | null;
  short_bio: string | null;
  avatar_path: string | null;
  availability: string | null;
  location: string | null;
  email: string | null;
  phone: string | null;
  social_links: SocialLinks;
  cv_path: string | null;
};

export type Category = { id: string; name: string; slug: string; sort_order: number };

export type Technology = { id: string; name: string; icon: string | null; category: string | null };

export type Project = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  description: string | null;
  problem: string | null;
  objectives: string | null;
  solution: string | null;
  role: string | null;
  process: string | null;
  features: string | null;
  results: string | null;
  lessons_learned: string | null;
  category_id: string | null;
  category_name: string | null;
  project_type: string | null;
  start_date: string | null;
  end_date: string | null;
  lifecycle_status: 'in_progress' | 'completed' | 'maintenance' | 'archived';
  publication_status: 'draft' | 'published' | 'private';
  cover_path: string | null;
  cover_media_id: string | null;
  video_url: string | null;
  source_url: string | null;
  featured: number;
  sort_order: number;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  technologies?: string[];
  demo_url?: string | null;
  demo_status?: 'available' | 'maintenance' | 'offline' | null;
};

export type ProjectMedia = {
  id: string;
  project_id: string;
  storage_path: string;
  media_type: 'image' | 'video';
  alt_text: string | null;
  sort_order: number;
};

export type Experience = {
  id: string;
  role: string;
  organization: string | null;
  work_type: string | null;
  start_date: string | null;
  end_date: string | null;
  description: string | null;
  responsibilities: string | null;
  achievements: string | null;
  technologies: string | null;
  publication_status: 'draft' | 'published';
  sort_order: number;
};

export type SkillCategory = { id: string; name: string; sort_order: number };
export type Skill = {
  id: string;
  category_id: string | null;
  name: string;
  icon: string | null;
  description: string | null;
  sort_order: number;
};

export type Demo = {
  id: string;
  project_id: string | null;
  project_title: string | null;
  project_slug: string | null;
  title: string;
  description: string | null;
  url: string | null;
  preview_path: string | null;
  preview_media_id: string | null;
  instructions: string | null;
  status: 'available' | 'maintenance' | 'offline';
  publication_status: 'draft' | 'published';
  sort_order: number;
};

export type Service = { id: string; title: string; description: string | null; icon: string | null };

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  company: string | null;
  project_type: string | null;
  budget: string | null;
  message: string;
  status: 'new' | 'read' | 'replied' | 'archived';
  created_at: string;
};

export type MediaItem = {
  id: string;
  storage_path: string;
  original_name: string;
  mime_type: string;
  byte_size: number;
  alt_text: string | null;
  created_at: string;
};
