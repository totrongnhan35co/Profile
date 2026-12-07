export type ThemeMode = 'dark' | 'light' | 'system';
export type ThemeAccent = 'cyan' | 'indigo' | 'emerald' | 'amber' | 'slate';

export type ThemeConfig = {
  mode: ThemeMode;
  accent: ThemeAccent;
  allowToggle: boolean;
};

export const DEFAULT_THEME: ThemeConfig = {
  mode: 'dark',
  accent: 'cyan',
  allowToggle: true,
};

export const THEME_STORAGE_KEY = 'webprofile_theme';

export const THEME_MODES: ReadonlyArray<{
  id: ThemeMode;
  label: string;
  description: string;
}> = [
  { id: 'dark', label: 'Tối (Dark)', description: 'Nền tối công nghệ, nổi bật hình ảnh sản phẩm.' },
  { id: 'light', label: 'Sáng (Light)', description: 'Nền sáng tối giản, gọn gàng và dễ đọc.' },
  { id: 'system', label: 'Theo thiết bị', description: 'Tự động khớp giao diện Sáng/Tối của khách xem.' },
];

export const THEME_ACCENTS: ReadonlyArray<{
  id: ThemeAccent;
  label: string;
  description: string;
  darkSwatch: string;
  lightSwatch: string;
}> = [
  {
    id: 'cyan',
    label: 'Cyan Tech',
    description: 'Hiện đại, công nghệ (mặc định)',
    darkSwatch: '#22d3ee',
    lightSwatch: '#0891b2',
  },
  {
    id: 'indigo',
    label: 'Indigo Minimal',
    description: 'Chuyên nghiệp, sản phẩm số',
    darkSwatch: '#818cf8',
    lightSwatch: '#4f46e5',
  },
  {
    id: 'emerald',
    label: 'Emerald Studio',
    description: 'Tươi mới, rõ ràng',
    darkSwatch: '#34d399',
    lightSwatch: '#059669',
  },
  {
    id: 'amber',
    label: 'Amber Warm',
    description: 'Ấm áp, nổi bật cá tính',
    darkSwatch: '#fbbf24',
    lightSwatch: '#d97706',
  },
  {
    id: 'slate',
    label: 'Monochrome',
    description: 'Đen trắng tối giản tuyệt đối',
    darkSwatch: '#f8fafc',
    lightSwatch: '#0f172a',
  },
];

const VALID_MODES = new Set<string>(['dark', 'light', 'system']);
const VALID_ACCENTS = new Set<string>(['cyan', 'indigo', 'emerald', 'amber', 'slate']);

export function parseThemeMode(value: string | null | undefined): ThemeMode {
  if (value && VALID_MODES.has(value)) return value as ThemeMode;
  return DEFAULT_THEME.mode;
}

export function parseThemeAccent(value: string | null | undefined): ThemeAccent {
  if (value && VALID_ACCENTS.has(value)) return value as ThemeAccent;
  return DEFAULT_THEME.accent;
}

export function parseThemeConfig(settings: Record<string, string | null | undefined>): ThemeConfig {
  const allowRaw = settings.theme_allow_toggle;
  return {
    mode: parseThemeMode(settings.theme_mode),
    accent: parseThemeAccent(settings.theme_accent),
    allowToggle: allowRaw === undefined || allowRaw === null || allowRaw === '' ? DEFAULT_THEME.allowToggle : allowRaw !== '0',
  };
}
