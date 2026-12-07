#!/usr/bin/env node
/**
 * Seeds CLEARLY-LABELLED sample content so the UI is not empty on first run.
 * All content is fictional placeholder data ("[SAMPLE]"). Replace or remove
 * it from the admin dashboard before publishing the real portfolio.
 *
 * Safe to re-run: existing rows are not duplicated (guarded by slug / name).
 * Pass --reset to delete the sample rows first.
 *
 * Usage: npm run db:seed
 */
import mysql from 'mysql2/promise';
import { getMysqlSsl, loadEnv } from './env.mjs';

await loadEnv();

const {
  MYSQL_HOST = '127.0.0.1',
  MYSQL_PORT = '3306',
  MYSQL_USER,
  MYSQL_PASSWORD = '',
  MYSQL_DATABASE,
} = process.env;

if (!MYSQL_USER || !MYSQL_DATABASE) {
  console.error('✖ Missing MYSQL_USER or MYSQL_DATABASE. Configure .env.local first.');
  process.exit(1);
}

const reset = process.argv.includes('--reset');

const ssl = getMysqlSsl();
const conn = await mysql.createConnection({
  host: MYSQL_HOST,
  port: Number(MYSQL_PORT),
  user: MYSQL_USER,
  password: MYSQL_PASSWORD,
  database: MYSQL_DATABASE,
  ...(ssl ? { ssl } : {}),
});

const SAMPLE_SLUGS = ['sample-saas-dashboard', 'sample-ecommerce-store', 'sample-api-platform'];

try {
  await conn.beginTransaction();

  if (reset) {
    await conn.query(`DELETE FROM projects WHERE slug IN (?)`, [SAMPLE_SLUGS]);
    await conn.query(`DELETE FROM demos WHERE title LIKE '[SAMPLE]%'`);
    await conn.query(`DELETE FROM experiences WHERE role LIKE '[SAMPLE]%'`);
    await conn.query(`DELETE FROM skills WHERE name LIKE '[SAMPLE]%'`);
    await conn.query(`DELETE FROM skill_categories WHERE name LIKE '[SAMPLE]%'`);
    await conn.query(`DELETE FROM services WHERE title LIKE '[SAMPLE]%'`);
    console.log('• Removed previous sample rows.');
  }

  /* ---------------------------------------------------------- site settings */
  const settings = [
    ['site_title', '[SAMPLE] Freelancer Portfolio'],
    ['site_description', '[SAMPLE] Nội dung mẫu — hãy thay bằng thông tin thật trong trang quản trị.'],
    ['footer_note', '[SAMPLE] Dữ liệu mẫu, không phải thành tích thật.'],
  ];
  for (const [key, value] of settings) {
    await conn.execute(
      `INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      [key, value]
    );
  }

  /* --------------------------------------------------------------- profile */
  const [profileRows] = await conn.query('SELECT id FROM profiles LIMIT 1');
  if (!profileRows.length) {
    await conn.execute(
      `INSERT INTO profiles (name, headline, bio, short_bio, availability, location, email, social_links)
       VALUES (?,?,?,?,?,?,?,?)`,
      [
        '[SAMPLE] Tên của bạn',
        '[SAMPLE] Freelance Full-stack Developer',
        '[SAMPLE] Đây là tiểu sử mẫu. Hãy thay bằng giới thiệu thật của bạn trong trang quản trị Hồ sơ.',
        '[SAMPLE] Tôi xây dựng sản phẩm web hiện đại, hiệu năng cao.',
        'Sẵn sàng nhận dự án mới',
        'TP. Hồ Chí Minh, Việt Nam',
        null,
        JSON.stringify({}),
      ]
    );
  }

  /* --------------------------------------------------------- categories + techs */
  const categories = [
    ['[SAMPLE] Web app', 'sample-web-app'],
    ['[SAMPLE] Website', 'sample-website'],
    ['[SAMPLE] API/Backend', 'sample-api-backend'],
  ];
  for (const [name, slug] of categories) {
    await conn.execute(
      `INSERT INTO categories (name, slug, sort_order) VALUES (?, ?, 0)
       ON DUPLICATE KEY UPDATE name = VALUES(name)`,
      [name, slug]
    );
  }

  const techs = ['TypeScript', 'React', 'Next.js', 'Node.js', 'MySQL', 'Tailwind CSS'];
  for (const name of techs) {
    await conn.execute(
      `INSERT INTO technologies (name, category) VALUES (?, 'Sample')
       ON DUPLICATE KEY UPDATE name = VALUES(name)`,
      [name]
    );
  }

  /* ------------------------------------------------------------- sample projects */
  const projects = [
    {
      slug: 'sample-saas-dashboard',
      title: '[SAMPLE] SaaS Dashboard',
      summary: '[SAMPLE] Bảng điều khiển quản trị cho ứng dụng SaaS với biểu đồ và phân quyền.',
      project_type: 'Web application',
      lifecycle_status: 'completed',
      publication_status: 'published',
      featured: 1,
      techs: ['TypeScript', 'React', 'Next.js', 'Tailwind CSS'],
    },
    {
      slug: 'sample-ecommerce-store',
      title: '[SAMPLE] E-commerce Store',
      summary: '[SAMPLE] Cửa hàng trực tuyến với giỏ hàng, thanh toán và quản lý đơn hàng.',
      project_type: 'Website',
      lifecycle_status: 'completed',
      publication_status: 'published',
      featured: 1,
      techs: ['Next.js', 'MySQL', 'Tailwind CSS'],
    },
    {
      slug: 'sample-api-platform',
      title: '[SAMPLE] API Platform',
      summary: '[SAMPLE] Nền tảng API bảo mật với xác thực, rate limiting và tài liệu tự động.',
      project_type: 'API / Backend',
      lifecycle_status: 'in_progress',
      publication_status: 'draft',
      featured: 0,
      techs: ['Node.js', 'TypeScript', 'MySQL'],
    },
  ];

  for (const p of projects) {
    const [existing] = await conn.query('SELECT id FROM projects WHERE slug = ? LIMIT 1', [p.slug]);
    if (existing.length) continue;

    await conn.execute(
      `INSERT INTO projects (slug, title, summary, description, problem, solution, role, results,
         lifecycle_status, publication_status, featured, sort_order, seo_description)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        p.slug,
        p.title,
        p.summary,
        '[SAMPLE] Mô tả dự án mẫu. Hãy thay bằng nội dung case study thực tế.',
        '[SAMPLE] Vấn đề của khách hàng (nội dung mẫu).',
        '[SAMPLE] Giải pháp đã triển khai (nội dung mẫu).',
        '[SAMPLE] Vai trò cá nhân trong dự án (nội dung mẫu).',
        '[SAMPLE] Kết quả đạt được (nội dung mẫu, không phải số liệu thật).',
        p.lifecycle_status,
        p.publication_status,
        p.featured,
        0,
        p.summary,
      ]
    );
    const [row] = await conn.query('SELECT id FROM projects WHERE slug = ? LIMIT 1', [p.slug]);
    const id = row[0]?.id;
    if (!id) continue;

    for (const techName of p.techs) {
      const [t] = await conn.query('SELECT id FROM technologies WHERE name = ? LIMIT 1', [techName]);
      if (t[0]?.id) {
        await conn.execute(
          `INSERT IGNORE INTO project_technologies (project_id, technology_id) VALUES (?, ?)`,
          [id, t[0].id]
        );
      }
    }
  }

  /* ------------------------------------------------------------------ demos */
  const [saas] = await conn.query('SELECT id FROM projects WHERE slug = ? LIMIT 1', ['sample-saas-dashboard']);
  const [demoExists] = await conn.query(`SELECT id FROM demos WHERE title = '[SAMPLE] SaaS Demo' LIMIT 1`);
  if (!demoExists.length) {
    await conn.execute(
      `INSERT INTO demos (project_id, title, description, status, publication_status, sort_order, instructions)
       VALUES (?,?,?,?,?,?,?)`,
      [
        saas[0]?.id ?? null,
        '[SAMPLE] SaaS Demo',
        '[SAMPLE] Bản demo mẫu — hãy thay bằng sản phẩm thực tế.',
        'available',
        'published',
        0,
        '[SAMPLE] Hướng dẫn dùng bản demo mẫu.',
      ]
    );
  }

  /* ------------------------------------------------------------- experience */
  const [expExists] = await conn.query(`SELECT id FROM experiences WHERE role = '[SAMPLE] Freelance Developer' LIMIT 1`);
  if (!expExists.length) {
    await conn.execute(
      `INSERT INTO experiences (role, organization, work_type, start_date, description, responsibilities,
         technologies, publication_status, sort_order)
       VALUES (?,?,?,?,?,?,?,?,?)`,
      [
        '[SAMPLE] Freelance Developer',
        '[SAMPLE] Tự do',
        'Freelance',
        '2022-01-01',
        '[SAMPLE] Mô tả kinh nghiệm mẫu.',
        '[SAMPLE] Danh sách trách nhiệm mẫu.',
        'TypeScript, React, Next.js',
        'published',
        0,
      ]
    );
  }

  /* ----------------------------------------------------------------- skills */
  const [sc] = await conn.query(`SELECT id FROM skill_categories WHERE name = '[SAMPLE] Frontend' LIMIT 1`);
  let skillCategoryId = sc[0]?.id;
  if (!skillCategoryId) {
    const [r] = await conn.execute(
      `INSERT INTO skill_categories (name, sort_order) VALUES ('[SAMPLE] Frontend', 0)`
    );
    const [row] = await conn.query(`SELECT id FROM skill_categories WHERE name = '[SAMPLE] Frontend' LIMIT 1`);
    skillCategoryId = row[0]?.id ?? r.insertId;
  }
  for (const name of ['[SAMPLE] React', '[SAMPLE] TypeScript', '[SAMPLE] CSS']) {
    const [exists] = await conn.query('SELECT id FROM skills WHERE name = ? LIMIT 1', [name]);
    if (!exists.length) {
      await conn.execute(
        `INSERT INTO skills (category_id, name, sort_order) VALUES (?, ?, 0)`,
        [skillCategoryId ?? null, name]
      );
    }
  }

  /* --------------------------------------------------------------- services */
  const [svcExists] = await conn.query(`SELECT id FROM services WHERE title = '[SAMPLE] Web Development' LIMIT 1`);
  if (!svcExists.length) {
    await conn.execute(
      `INSERT INTO services (title, description, sort_order) VALUES (?, ?, 0)`,
      ['[SAMPLE] Web Development', '[SAMPLE] Mô tả dịch vụ mẫu.']
    );
  }

  await conn.commit();
  console.log('✔ Sample data seeded. All rows are prefixed with [SAMPLE] — replace or delete before going live.');
} catch (error) {
  await conn.rollback();
  console.error('✖ Seeding failed:', error.message);
  process.exitCode = 1;
} finally {
  await conn.end();
}
