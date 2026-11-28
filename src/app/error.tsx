"use client";

/**
 * مرز خطا برای مسیر `/`.
 *
 * چرا لازم بود: هیچ error boundary نداشتیم. هر خطای زمان اجرا در یکی از
 * صفحه‌ها (مثلاً دادهٔ ناقص از API) کل صفحه را سفید می‌کرد و کاربر هیچ
 * راهی برای بازگشت نداشت. اینجا یک پیام فارسی + «تلاش دوباره» می‌دهیم.
 *
 * عمداً بدون وابستگی: نه LinkButton، نه هوک‌های پروژه، نه react-query —
 * این کامپوننت باید حتی وقتی بقیهٔ اپ خراب است کار کند.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="container-site flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-md rounded-2xl border border-line bg-card p-8 text-center shadow-sm">
        <div
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-err/30 bg-err/10 text-err"
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v5M12 16.5v.01" />
          </svg>
        </div>

        <h1 className="mt-5 text-[19px] font-extrabold text-heading">خطایی رخ داد</h1>
        <p className="mt-3 text-[13.5px] leading-7 text-muted-foreground">
          این بخش درست بارگذاری نشد. می‌توانید دوباره تلاش کنید؛ اگر تکرار شد،
          صفحه را تازه کنید یا با کارگاه تماس بگیرید.
        </p>

        {error.digest && (
          <p className="mt-3 font-mono text-[10.5px] text-muted-foreground/60" dir="ltr">
            {error.digest}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={reset}
            className="rounded-xl bg-brand px-5 py-2.5 text-[13px] font-bold text-brand-foreground transition-opacity hover:opacity-90"
          >
            تلاش دوباره
          </button>
          <a
            href="/#/"
            className="rounded-xl border border-line px-5 py-2.5 text-[13px] font-bold text-foreground transition-colors hover:border-line-strong"
          >
            بازگشت به خانه
          </a>
        </div>
      </div>
    </div>
  );
}
