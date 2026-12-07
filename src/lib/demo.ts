/**
 * In-memory demo data — used ONLY when DEMO_MODE=true.
 *
 * This lets the UI be reviewed without a MySQL connection. All content is
 * clearly synthetic and must never be treated as the owner's real portfolio.
 * Writes are not persisted in demo mode; the admin is read-only for review.
 */
import type {
  Category,
  ContactMessage,
  Demo,
  Experience,
  MediaItem,
  Profile,
  Project,
  ProjectMedia,
  Service,
  Skill,
  SkillCategory,
  Technology,
} from './types';

export const DEMO_MODE = process.env.DEMO_MODE === 'true';

export const DEMO_ADMIN = { id: 'demo-admin', email: 'demo@example.com' };

const now = new Date('2026-01-01T00:00:00.000Z').toISOString().slice(0, 19).replace('T', ' ');

const profile: Profile = {
  id: 'profile-1',
  name: '[SAMPLE] Nguyễn Văn Demo',
  headline: 'Full-stack Developer · Next.js & Node.js',
  short_bio:
    'Lập trình viên full-stack tập trung vào sản phẩm web hiện đại, hiệu năng cao và trải nghiệm chỉn chu.',
  bio: 'Đây là **nội dung mẫu** dùng để duyệt giao diện. Thay bằng thông tin thật trong trang quản trị Profile.\n\nTôi xây dựng ứng dụng web từ database đến UI, ưu tiên kiến trúc rõ ràng, bảo mật và khả năng bảo trì lâu dài.',
  avatar_path: null,
  availability: 'Đang nhận dự án mới',
  location: 'TP. Hồ Chí Minh, Việt Nam',
  email: 'demo@example.com',
  phone: '+84 000 000 000',
  social_links: {
    github: 'https://github.com/example',
    linkedin: 'https://linkedin.com/in/example',
    website: 'https://example.com',
    zalo: 'https://zalo.me/0900000000',
    facebook: 'https://facebook.com/example',
    telegram: 'https://t.me/example',
  },
  cv_path: null,
};

const categories: Category[] = [
  { id: 'cat-1', name: 'Web App', slug: 'web-app', sort_order: 1 },
  { id: 'cat-2', name: 'E-commerce', slug: 'ecommerce', sort_order: 2 },
  { id: 'cat-3', name: 'Dashboard', slug: 'dashboard', sort_order: 3 },
];

const technologies: Technology[] = [
  { id: 'tech-1', name: 'Next.js', icon: null, category: 'frontend' },
  { id: 'tech-2', name: 'TypeScript', icon: null, category: 'language' },
  { id: 'tech-3', name: 'MySQL', icon: null, category: 'database' },
  { id: 'tech-4', name: 'Tailwind CSS', icon: null, category: 'frontend' },
  { id: 'tech-5', name: 'Node.js', icon: null, category: 'backend' },
  { id: 'tech-6', name: 'React', icon: null, category: 'frontend' },
];

const projects: Project[] = [
  {
    id: 'prj-1',
    slug: 'sample-saas-dashboard',
    title: '[SAMPLE] Bảng điều khiển SaaS',
    summary:
      'Bảng điều khiển quản trị với phân quyền, biểu đồ doanh thu và quản lý người dùng theo thời gian thực.',
    description:
      'Đây là dự án mẫu. Ứng dụng SaaS đa người dùng với dashboard phân tích, quản lý gói dịch vụ và luồng thanh toán.',
    problem:
      'Đội ngũ vận hành thiếu một nơi tập trung để theo dõi doanh thu, người dùng và trạng thái hệ thống, dẫn đến xử lý chậm và nhiều lỗi thủ công.',
    objectives:
      '- Tập trung hoá dữ liệu vận hành\n- Phân quyền theo vai trò\n- Giảm thời gian xử lý báo cáo xuống dưới 1 phút',
    solution:
      'Xây dựng dashboard Next.js với server actions, lớp truy vấn SQL tối ưu và các thành phần biểu đồ tái sử dụng.',
    role: 'Full-stack Developer — phụ trách kiến trúc, API và toàn bộ UI.',
    process:
      '1. Khảo sát yêu cầu\n2. Thiết kế schema\n3. Phát triển API\n4. Xây dựng UI\n5. Kiểm thử và bàn giao',
    features:
      '- Quản lý người dùng theo vai trò\n- Báo cáo doanh thu theo tháng\n- Nhật ký hoạt động\n- Cài đặt hệ thống',
    results: 'Giảm 40% thời gian tạo báo cáo thủ công (số liệu mẫu).',
    lessons_learned:
      'Cần chốt mô hình phân quyền ngay từ đầu để tránh sửa schema nhiều lần.',
    category_id: 'cat-3',
    category_name: 'Dashboard',
    project_type: 'web_app',
    start_date: '2025-01-15',
    end_date: '2025-06-30',
    lifecycle_status: 'completed',
    publication_status: 'published',
    cover_path: null,
    cover_media_id: null,
    video_url: null,
    source_url: null,
    featured: 1,
    sort_order: 1,
    seo_title: '[SAMPLE] Bảng điều khiển SaaS',
    seo_description: 'Dự án mẫu: dashboard SaaS với Next.js và MySQL.',
    created_at: now,
    updated_at: now,
    deleted_at: null,
    technologies: ['Next.js', 'TypeScript', 'MySQL', 'Tailwind CSS'],
    demo_url: 'https://example.com/demo/saas-dashboard',
    demo_status: 'available',
  },
  {
    id: 'prj-2',
    slug: 'sample-commerce-storefront',
    title: '[SAMPLE] Cửa hàng thương mại điện tử',
    summary:
      'Storefront tối ưu tốc độ với tìm kiếm, lọc sản phẩm và giỏ hàng phía server.',
    description:
      'Dự án mẫu mô phỏng một cửa hàng trực tuyến hiện đại, tập trung vào tốc độ tải và khả năng mở rộng.',
    problem: 'Trang cũ tải chậm, tỷ lệ bỏ giỏ hàng cao và khó cập nhật danh mục sản phẩm.',
    objectives: '- Cải thiện tốc độ tải\n- Tăng khả năng tìm thấy sản phẩm\n- Đơn giản hoá quản lý danh mục',
    solution: 'Áp dụng rendering phía server, cache dữ liệu và thành phần lọc tái sử dụng.',
    role: 'Frontend Lead và phối hợp backend.',
    process: 'Thiết kế, phát triển, tối ưu hiệu năng, kiểm thử A/B.',
    features: '- Tìm kiếm tức thì\n- Bộ lọc theo thuộc tính\n- Giỏ hàng phía server\n- Trang sản phẩm tối ưu SEO',
    results: 'Thời gian tải trang giảm 55% (dữ liệu mẫu).',
    lessons_learned: 'Cache có kiểm soát giúp giảm tải DB đáng kể khi mùa cao điểm.',
    category_id: 'cat-2',
    category_name: 'E-commerce',
    project_type: 'web_app',
    start_date: '2024-08-01',
    end_date: '2024-12-20',
    lifecycle_status: 'completed',
    publication_status: 'published',
    cover_path: null,
    cover_media_id: null,
    video_url: null,
    source_url: 'https://github.com/example/sample-storefront',
    featured: 1,
    sort_order: 2,
    seo_title: '[SAMPLE] E-commerce storefront',
    seo_description: 'Dự án mẫu: storefront tối ưu hiệu năng.',
    created_at: now,
    updated_at: now,
    deleted_at: null,
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js'],
    demo_url: 'https://example.com/demo/storefront',
    demo_status: 'available',
  },
  {
    id: 'prj-3',
    slug: 'sample-booking-platform',
    title: '[SAMPLE] Nền tảng đặt lịch',
    summary: 'Hệ thống đặt lịch với quản lý khung giờ, xác nhận email và báo cáo sử dụng.',
    description: 'Dự án mẫu cho phép khách đặt lịch trực tuyến và quản trị viên theo dõi lịch hẹn.',
    problem: 'Việc đặt lịch qua điện thoại gây trùng lặp và thất lạc thông tin.',
    objectives: '- Tự động hoá đặt lịch\n- Tránh trùng khung giờ\n- Gửi xác nhận tự động',
    solution: 'Xây dựng API đặt lịch với kiểm tra xung đột thời gian ở tầng DB.',
    role: 'Backend và tích hợp.',
    process: 'Phân tích, thiết kế, phát triển, kiểm thử tải.',
    features: '- Chọn khung giờ trống\n- Xác nhận qua email\n- Quản lý lịch hẹn\n- Báo cáo sử dụng',
    results: 'Giảm 70% lịch trùng (dữ liệu mẫu).',
    lessons_learned: 'Ràng buộc dữ liệu ở DB quan trọng hơn kiểm tra ở UI.',
    category_id: 'cat-1',
    category_name: 'Web App',
    project_type: 'web_app',
    start_date: '2023-05-01',
    end_date: '2023-09-15',
    lifecycle_status: 'maintenance',
    publication_status: 'published',
    cover_path: null,
    cover_media_id: null,
    video_url: null,
    source_url: null,
    featured: 0,
    sort_order: 3,
    seo_title: '[SAMPLE] Booking platform',
    seo_description: 'Dự án mẫu: nền tảng đặt lịch.',
    created_at: now,
    updated_at: now,
    deleted_at: null,
    technologies: ['Next.js', 'Node.js', 'MySQL'],
    demo_url: null,
    demo_status: null,
  },
  {
    id: 'prj-4',
    slug: 'sample-draft-project',
    title: '[SAMPLE] Dự án nháp (không công khai)',
    summary: 'Bản nháp chỉ hiển thị trong trang quản trị.',
    description: 'Nội dung mẫu cho trạng thái draft — không xuất hiện trên website công khai.',
    problem: null,
    objectives: null,
    solution: null,
    role: null,
    process: null,
    features: null,
    results: null,
    lessons_learned: null,
    category_id: 'cat-1',
    category_name: 'Web App',
    project_type: 'web_app',
    start_date: '2025-11-01',
    end_date: null,
    lifecycle_status: 'in_progress',
    publication_status: 'draft',
    cover_path: null,
    cover_media_id: null,
    video_url: null,
    source_url: null,
    featured: 0,
    sort_order: 4,
    seo_title: null,
    seo_description: null,
    created_at: now,
    updated_at: now,
    deleted_at: null,
    technologies: ['Next.js'],
    demo_url: null,
    demo_status: null,
  },
];

const projectMedia: ProjectMedia[] = [];

const experiences: Experience[] = [
  {
    id: 'exp-1',
    role: 'Freelance Full-stack Developer',
    organization: 'Tự do',
    work_type: 'freelance',
    start_date: '2022-01-01',
    end_date: null,
    description: 'Nhận thiết kế và phát triển website cho doanh nghiệp nhỏ.',
    responsibilities: '- Tư vấn giải pháp\n- Thiết kế kiến trúc\n- Phát triển và bảo trì',
    achievements: '- Hoàn thành nhiều dự án đúng hạn (nội dung mẫu)\n- Tối ưu hiệu năng hệ thống',
    technologies: 'Next.js, TypeScript, MySQL, Node.js',
    publication_status: 'published',
    sort_order: 1,
  },
  {
    id: 'exp-2',
    role: 'Frontend Developer',
    organization: '[SAMPLE] Công ty ABC',
    work_type: 'full_time',
    start_date: '2020-03-01',
    end_date: '2021-12-31',
    description: 'Xây dựng giao diện cho sản phẩm SaaS nội bộ.',
    responsibilities: '- Phát triển UI component\n- Phối hợp thiết kế và backend',
    achievements: '- Chuẩn hoá design system\n- Giảm thời gian phát triển UI',
    technologies: 'React, TypeScript, Tailwind CSS',
    publication_status: 'published',
    sort_order: 2,
  },
];

const skillCategories: SkillCategory[] = [
  { id: 'skc-1', name: 'Frontend', sort_order: 1 },
  { id: 'skc-2', name: 'Backend', sort_order: 2 },
  { id: 'skc-3', name: 'Database & Tools', sort_order: 3 },
];

const skills: Skill[] = [
  { id: 'sk-1', category_id: 'skc-1', name: 'Next.js', icon: null, description: null, sort_order: 1 },
  { id: 'sk-2', category_id: 'skc-1', name: 'React', icon: null, description: null, sort_order: 2 },
  { id: 'sk-3', category_id: 'skc-1', name: 'TypeScript', icon: null, description: null, sort_order: 3 },
  { id: 'sk-4', category_id: 'skc-1', name: 'Tailwind CSS', icon: null, description: null, sort_order: 4 },
  { id: 'sk-5', category_id: 'skc-2', name: 'Node.js', icon: null, description: null, sort_order: 1 },
  { id: 'sk-6', category_id: 'skc-3', name: 'MySQL', icon: null, description: null, sort_order: 1 },
  { id: 'sk-7', category_id: 'skc-3', name: 'Git', icon: null, description: null, sort_order: 2 },
];

const demos: Demo[] = [
  {
    id: 'demo-1',
    project_id: 'prj-1',
    project_title: '[SAMPLE] Bảng điều khiển SaaS',
    project_slug: 'sample-saas-dashboard',
    title: '[SAMPLE] Demo bảng điều khiển',
    description: 'Bản demo tương tác của dashboard quản trị.',
    url: 'https://example.com/demo/saas-dashboard',
    preview_path: null,
    preview_media_id: null,
    instructions: 'Đăng nhập bằng tài khoản demo được cung cấp trong email.',
    status: 'available',
    publication_status: 'published',
    sort_order: 1,
  },
  {
    id: 'demo-2',
    project_id: 'prj-2',
    project_title: '[SAMPLE] Cửa hàng thương mại điện tử',
    project_slug: 'sample-commerce-storefront',
    title: '[SAMPLE] Demo storefront',
    description: 'Bản demo cửa hàng trực tuyến.',
    url: 'https://example.com/demo/storefront',
    preview_path: null,
    preview_media_id: null,
    instructions: null,
    status: 'available',
    publication_status: 'published',
    sort_order: 2,
  },
  {
    id: 'demo-3',
    project_id: null,
    project_title: null,
    project_slug: null,
    title: '[SAMPLE] Demo đang bảo trì',
    description: 'Ví dụ về demo ở trạng thái bảo trì.',
    url: null,
    preview_path: null,
    preview_media_id: null,
    instructions: null,
    status: 'maintenance',
    publication_status: 'published',
    sort_order: 3,
  },
];

const services: Service[] = [
  { id: 'svc-1', title: 'Thiết kế website doanh nghiệp', description: 'Website giới thiệu hiện đại, tối ưu SEO.', icon: null },
  { id: 'svc-2', title: 'Phát triển ứng dụng web', description: 'Ứng dụng web theo yêu cầu với Next.js và MySQL.', icon: null },
  { id: 'svc-3', title: 'Tối ưu hiệu năng', description: 'Cải thiện tốc độ tải và trải nghiệm người dùng.', icon: null },
];

const contactMessages: ContactMessage[] = [
  {
    id: 'msg-1',
    name: '[SAMPLE] Trần Thị Khách',
    email: 'khach@example.com',
    company: '[SAMPLE] Công ty XYZ',
    project_type: 'website',
    budget: '10-25tr',
    message: 'Tôi cần một website giới thiệu công ty. Vui lòng liên hệ tư vấn.',
    status: 'new',
    created_at: now,
  },
  {
    id: 'msg-2',
    name: '[SAMPLE] Lê Văn Khách',
    email: 'levan@example.com',
    company: null,
    project_type: 'web_app',
    budget: '25-50tr',
    message: 'Cần phát triển ứng dụng quản lý nội bộ.',
    status: 'read',
    created_at: now,
  },
];

const mediaLibrary: MediaItem[] = [];

const siteSettings: Record<string, string> = {
  site_title: '[SAMPLE] Freelancer Portfolio',
  site_description: 'Portfolio cá nhân của freelancer (dữ liệu mẫu).',
  site_url: 'http://localhost:3000',
  seo_keywords: 'freelancer, portfolio, web development',
  og_image_path: '',
  footer_note: '© 2026 [SAMPLE] Freelancer Portfolio',
  theme_mode: 'dark',
  theme_accent: 'cyan',
  theme_allow_toggle: '1',
};

/* ------------------------------------------------------------------ helpers */

export const demo = {
  profile,
  categories,
  technologies,
  projects,
  projectMedia,
  experiences,
  skillCategories,
  skills,
  demos,
  services,
  contactMessages,
  mediaLibrary,
  siteSettings,
};
