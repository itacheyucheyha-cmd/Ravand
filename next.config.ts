import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // اجازهٔ دسترسی در حالت dev از طریق 127.0.0.1 (وگرنه Next 16 اسکریپت‌های کلاینت را بلاک می‌کند و صفحه سفید می‌ماند)
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  /* config options here */
  reactStrictMode: false,

  /**
   * هدرهای امنیتی پایه — قبلاً هیچ‌کدام ست نمی‌شد.
   * CSP عمداً گذاشته نشد: Next اسکریپت inline دارد و CSP بدون nonce سایت را
   * می‌شکند؛ افزودنش کار جداگانه‌ای است، نه یک خط هدر.
   */
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
