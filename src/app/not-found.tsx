import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center gap-4 py-20 text-center">
      <p className="eyebrow">404</p>
      <h1 className="text-3xl font-semibold text-fg">Không tìm thấy trang</h1>
      <p className="max-w-md text-sm text-muted">
        Trang bạn tìm có thể đã bị di chuyển hoặc không còn được xuất bản.
      </p>
      <div className="flex gap-3">
        <Link href="/" className="btn btn-primary">
          Về trang chủ
        </Link>
        <Link href="/projects" className="btn btn-outline">
          Xem sản phẩm
        </Link>
      </div>
    </div>
  );
}
