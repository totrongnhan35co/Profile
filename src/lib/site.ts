export const SITE = {
  nav: [
    { href: '/', label: 'Tổng quan' },
    { href: '/projects', label: 'Sản phẩm' },
    { href: '/experience', label: 'Kinh nghiệm' },
    { href: '/contact', label: 'Liên hệ' },
  ],
  labels: {
    readCaseStudy: 'Xem chi tiết',
    liveDemo: 'Live Demo',
    sourceCode: 'Mã nguồn',
    backToProjects: '← Tất cả sản phẩm',
    empty: 'Chưa có nội dung nào được xuất bản.',
    contactCta: 'Liên hệ ngay',
  },
  status: {
    in_progress: 'Đang thực hiện',
    completed: 'Hoàn thành',
    maintenance: 'Đang bảo trì',
    archived: 'Lưu trữ',
  },
  publication: {
    draft: 'Bản nháp',
    published: 'Công khai',
    private: 'Riêng tư',
  },
  demoStatus: {
    available: 'Đang hoạt động',
    maintenance: 'Bảo trì',
    offline: 'Ngoại tuyến',
  },
  message: {
    new: 'Mới',
    read: 'Đã đọc',
    replied: 'Đã trả lời',
    archived: 'Lưu trữ',
  },
} as const;

export const PROJECT_TYPES = [
  'Web application',
  'Mobile application',
  'Website',
  'Design system',
  'API / Backend',
  'Khác',
] as const;

export const BUDGET_RANGES = [
  'Dưới 20 triệu',
  '20 - 50 triệu',
  '50 - 100 triệu',
  'Trên 100 triệu',
  'Thương lượng',
] as const;

export function formatDate(value: string | null): string {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('vi-VN', { month: '2-digit', year: 'numeric' }).format(d);
}

export function formatDateRange(start: string | null, end: string | null): string {
  const s = formatDate(start);
  const e = end ? formatDate(end) : 'hiện tại';
  if (!s) return e === 'hiện tại' ? '' : e;
  return `${s} — ${e}`;
}

export function formatBytes(bytes: number): string {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

/** Converts Vietnamese / arbitrary titles into a clean URL-safe slug. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 160);
}

/**
 * Safely normalizes quick-contact inputs (Zalo phone/URL, Telegram @user/URL,
 * Facebook handle/URL) into strict http(s) URLs. Returns null for unsafe or empty values.
 */
export function normalizeQuickContactUrl(
  kind: 'zalo' | 'facebook' | 'telegram',
  raw: string | null | undefined
): string | null {
  const v = (raw ?? '').trim();
  if (!v) return null;

  if (/^https?:\/\/[^\s]+$/i.test(v)) {
    return v;
  }

  // Reject any other protocol (e.g. javascript:, data:)
  if (/^[a-z][a-z0-9+.-]*:/i.test(v)) {
    return null;
  }

  if (kind === 'zalo') {
    const digits = v.replace(/[\s().-]+/g, '');
    if (/^\+?\d{8,15}$/.test(digits)) {
      return `https://zalo.me/${digits.replace(/^\+/, '')}`;
    }
    if (/^[a-z0-9._-]{3,60}$/i.test(v)) {
      return `https://zalo.me/${v}`;
    }
    return null;
  }

  if (kind === 'telegram') {
    const handle = v.replace(/^@+/, '');
    if (/^[a-z0-9_]{3,64}$/i.test(handle)) {
      return `https://t.me/${handle}`;
    }
    return null;
  }

  if (kind === 'facebook') {
    const handle = v.replace(/^@+/, '').replace(/^\/+/, '');
    if (/^[a-z0-9._-]{3,80}$/i.test(handle)) {
      return `https://facebook.com/${handle}`;
    }
    return null;
  }

  return null;
}
