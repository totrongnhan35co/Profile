'use client';

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center gap-4 py-20 text-center">
      <p className="eyebrow">Lỗi hệ thống</p>
      <h1 className="text-2xl font-semibold text-fg">Đã xảy ra sự cố</h1>
      <p className="max-w-md text-sm text-muted">
        Không thể tải nội dung lúc này. Vui lòng thử lại hoặc kiểm tra kết nối cơ sở dữ liệu.
      </p>
      <button type="button" onClick={reset} className="btn btn-primary">
        Thử lại
      </button>
    </div>
  );
}
