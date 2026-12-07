-- ===========================================================================
-- Freelancer Portfolio — MySQL schema (MySQL 8.0+)
-- Generated for `npm run db:init`. Safe to re-run (CREATE TABLE IF NOT EXISTS).
-- ===========================================================================

SET NAMES utf8mb4;

-- Admin accounts (single role: admin). Provisioned via script, no public signup.
CREATE TABLE IF NOT EXISTS admins (
  id            CHAR(36)     NOT NULL DEFAULT (UUID()),
  email         VARCHAR(190) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_login_at TIMESTAMP    NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_admins_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Singleton owner profile (hero / about / contact details)
CREATE TABLE IF NOT EXISTS profiles (
  id           CHAR(36)     NOT NULL DEFAULT (UUID()),
  name         VARCHAR(160) NOT NULL DEFAULT '',
  headline     VARCHAR(200) NOT NULL DEFAULT '',
  bio          TEXT         NULL,
  short_bio    VARCHAR(320) NULL,
  avatar_path  VARCHAR(500) NULL,
  availability VARCHAR(160) NULL,
  location     VARCHAR(160) NULL,
  email        VARCHAR(190) NULL,
  phone        VARCHAR(60)  NULL,
  social_links JSON         NULL,
  cv_path      VARCHAR(500) NULL,
  updated_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS categories (
  id         CHAR(36)     NOT NULL DEFAULT (UUID()),
  name       VARCHAR(120) NOT NULL,
  slug       VARCHAR(140) NOT NULL,
  sort_order INT          NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categories_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS technologies (
  id       CHAR(36)     NOT NULL DEFAULT (UUID()),
  name     VARCHAR(120) NOT NULL,
  icon     VARCHAR(120) NULL,
  category VARCHAR(120) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_technologies_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS projects (
  id                 CHAR(36)     NOT NULL DEFAULT (UUID()),
  slug               VARCHAR(180) NOT NULL,
  title              VARCHAR(200) NOT NULL,
  summary            VARCHAR(400) NULL,
  description        MEDIUMTEXT   NULL,
  problem            MEDIUMTEXT   NULL,
  objectives         MEDIUMTEXT   NULL,
  solution           MEDIUMTEXT   NULL,
  role               MEDIUMTEXT   NULL,
  process            MEDIUMTEXT   NULL,
  features           MEDIUMTEXT   NULL,
  results            MEDIUMTEXT   NULL,
  lessons_learned    MEDIUMTEXT   NULL,
  category_id        CHAR(36)     NULL,
  project_type       VARCHAR(80)  NULL,
  start_date         DATE         NULL,
  end_date           DATE         NULL,
  lifecycle_status   ENUM('in_progress','completed','maintenance','archived') NOT NULL DEFAULT 'in_progress',
  publication_status ENUM('draft','published','private') NOT NULL DEFAULT 'draft',
  cover_path         VARCHAR(500) NULL,
  video_url          VARCHAR(500) NULL,
  source_url         VARCHAR(500) NULL,
  cover_media_id     CHAR(36)     NULL,
  featured           TINYINT(1)   NOT NULL DEFAULT 0,
  sort_order         INT          NOT NULL DEFAULT 0,
  seo_title          VARCHAR(200) NULL,
  seo_description    VARCHAR(320) NULL,
  created_at         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at         TIMESTAMP    NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_projects_slug (slug),
  KEY idx_projects_public (publication_status, deleted_at, featured, sort_order),
  KEY idx_projects_category (category_id),
  CONSTRAINT fk_projects_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS project_media (
  id           CHAR(36)     NOT NULL DEFAULT (UUID()),
  project_id   CHAR(36)     NOT NULL,
  storage_path VARCHAR(500) NOT NULL,
  media_type   ENUM('image','video') NOT NULL DEFAULT 'image',
  alt_text     VARCHAR(300) NULL,
  sort_order   INT          NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_project_media_project (project_id, sort_order),
  CONSTRAINT fk_project_media_project FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS project_technologies (
  project_id    CHAR(36) NOT NULL,
  technology_id CHAR(36) NOT NULL,
  PRIMARY KEY (project_id, technology_id),
  CONSTRAINT fk_pt_project FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  CONSTRAINT fk_pt_tech FOREIGN KEY (technology_id) REFERENCES technologies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS experiences (
  id                 CHAR(36)     NOT NULL DEFAULT (UUID()),
  role               VARCHAR(200) NOT NULL,
  organization       VARCHAR(200) NULL,
  work_type          VARCHAR(120) NULL,
  start_date         DATE         NULL,
  end_date           DATE         NULL,
  description        MEDIUMTEXT   NULL,
  responsibilities   MEDIUMTEXT   NULL,
  achievements       MEDIUMTEXT   NULL,
  technologies       VARCHAR(500) NULL,
  publication_status ENUM('draft','published') NOT NULL DEFAULT 'published',
  sort_order         INT          NOT NULL DEFAULT 0,
  created_at         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_experiences_order (publication_status, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS experience_projects (
  experience_id CHAR(36) NOT NULL,
  project_id    CHAR(36) NOT NULL,
  PRIMARY KEY (experience_id, project_id),
  CONSTRAINT fk_ep_exp FOREIGN KEY (experience_id) REFERENCES experiences(id) ON DELETE CASCADE,
  CONSTRAINT fk_ep_project FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS skill_categories (
  id         CHAR(36)     NOT NULL DEFAULT (UUID()),
  name       VARCHAR(140) NOT NULL,
  sort_order INT          NOT NULL DEFAULT 0,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS skills (
  id          CHAR(36)     NOT NULL DEFAULT (UUID()),
  category_id CHAR(36)     NULL,
  name        VARCHAR(140) NOT NULL,
  icon        VARCHAR(120) NULL,
  description VARCHAR(320) NULL,
  sort_order  INT          NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_skills_order (category_id, sort_order),
  CONSTRAINT fk_skills_category FOREIGN KEY (category_id) REFERENCES skill_categories(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS demos (
  id                 CHAR(36)     NOT NULL DEFAULT (UUID()),
  project_id         CHAR(36)     NULL,
  title              VARCHAR(200) NOT NULL,
  description        MEDIUMTEXT   NULL,
  url                VARCHAR(500) NULL,
  preview_path       VARCHAR(500) NULL,
  preview_media_id   CHAR(36)     NULL,
  instructions       MEDIUMTEXT   NULL,
  status             ENUM('available','maintenance','offline') NOT NULL DEFAULT 'available',
  publication_status ENUM('draft','published') NOT NULL DEFAULT 'draft',
  sort_order         INT          NOT NULL DEFAULT 0,
  created_at         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_demos_public (publication_status, sort_order),
  CONSTRAINT fk_demos_project FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS services (
  id          CHAR(36)     NOT NULL DEFAULT (UUID()),
  title       VARCHAR(200) NOT NULL,
  description MEDIUMTEXT   NULL,
  icon        VARCHAR(120) NULL,
  sort_order  INT          NOT NULL DEFAULT 0,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS contact_messages (
  id           CHAR(36)     NOT NULL DEFAULT (UUID()),
  name         VARCHAR(160) NOT NULL,
  email        VARCHAR(190) NOT NULL,
  company      VARCHAR(190) NULL,
  project_type VARCHAR(120) NULL,
  budget       VARCHAR(120) NULL,
  message      TEXT         NOT NULL,
  status       ENUM('new','read','replied','archived') NOT NULL DEFAULT 'new',
  ip_hash      CHAR(64)     NULL,
  created_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_contact_status (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS site_settings (
  setting_key   VARCHAR(120) NOT NULL,
  setting_value TEXT         NULL,
  updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Media library. Files live outside the web root under storage/uploads.
CREATE TABLE IF NOT EXISTS media (
  id            CHAR(36)     NOT NULL DEFAULT (UUID()),
  storage_path  VARCHAR(500) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  mime_type     VARCHAR(120) NOT NULL,
  byte_size     INT UNSIGNED NOT NULL DEFAULT 0,
  alt_text      VARCHAR(300) NULL,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_media_path (storage_path)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
