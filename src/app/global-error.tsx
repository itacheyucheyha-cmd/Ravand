"use client";

/**
 * آخرین سد: اگر خودِ RootLayout یا ThemeShell بترکد، error.tsx هم رندر
 * نمی‌شود. این فایل باید <html> و <body> خودش را داشته باشد.
 * عمداً بدون هیچ ایمپورت پروژه‌ای و بدون CSS متغیرهای پالت.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="fa" dir="rtl">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f6f5f0",
          color: "#123b2c",
          fontFamily: "Tahoma, sans-serif",
          padding: "24px",
        }}
      >
        <div style={{ maxWidth: 420, textAlign: "center" }}>
          <h1 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>خطای غیرمنتظره</h1>
          <p style={{ marginTop: 12, fontSize: 13.5, lineHeight: 1.9, color: "#5c6f66" }}>
            صفحه بارگذاری نشد. لطفاً دوباره تلاش کنید.
          </p>
          {error.digest && (
            <p style={{ marginTop: 8, fontFamily: "monospace", fontSize: 10.5, color: "#8a9a92" }} dir="ltr">
              {error.digest}
            </p>
          )}
          <div style={{ marginTop: 20, display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={reset}
              style={{
                border: 0,
                borderRadius: 12,
                background: "#123b2c",
                color: "#f6f5f0",
                padding: "10px 20px",
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              تلاش دوباره
            </button>
            <a
              href="/#/"
              style={{
                borderRadius: 12,
                border: "1px solid #d9ddd6",
                color: "#123b2c",
                padding: "10px 20px",
                fontSize: 13,
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              بازگشت به خانه
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
