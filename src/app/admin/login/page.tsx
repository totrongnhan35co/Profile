import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { LoginForm } from './LoginForm';

export const metadata: Metadata = {
  title: 'Đăng nhập quản trị',
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect('/admin');

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-xl border border-accent-soft-border bg-accent-soft-bg font-mono font-semibold text-accent-soft-fg">
            PF
          </div>
          <h1 className="text-xl font-semibold text-fg">Khu vực quản trị</h1>
          <p className="mt-1 text-sm text-muted">Đăng nhập bằng tài khoản chủ sở hữu.</p>
        </div>
        <div className="card p-6">
          <LoginForm />
        </div>
        <p className="mt-6 text-center text-xs text-subtle">
          Không có đăng ký công khai. Tài khoản được tạo bằng script provisioning.
        </p>
      </div>
    </div>
  );
}
