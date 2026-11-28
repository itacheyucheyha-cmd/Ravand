import type { MetadataRoute } from "next";
import { headers } from "next/headers";

/**
 * sitemap.xml
 *
 * این اپ مسیریابی هش دارد؛ یعنی همهٔ صفحه‌ها در عمل یک URL واحد (`/`) هستند و
 * بخش‌های داخلی (`#/shop`, `#/services`, …) توسط خزنده به‌عنوان URL جدا
 * شناخته نمی‌شوند. پس نقشهٔ سایت صادقانه فقط ریشه را اعلام می‌کند — نه ۱۹
 * آدرس قلابی که در واقع همه یکی هستند.
 *
 * میزبان از هدر درخواست خوانده می‌شود تا روی هر دامنه‌ای (پیش‌نمایش،
 * استیجینگ، دامنهٔ اصلی) آدرس‌ها درست باشند و لازم نباشد دامنهٔ تولیدی را
 * در کد ثابت کنیم.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const base = `${proto}://${host}`;

  return [
    {
      url: `${base}/`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
