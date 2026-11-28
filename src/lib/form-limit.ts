import { NextResponse } from "next/server";
import { getClientIp } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";

/**
 * سقف درخواست برای فرم‌های عمومی (بدون ورود).
 *
 * چرا لازم بود: `POST /api/contact`، `newsletter`، `project-request`،
 * `grant-request` و `course-register` هیچ محدودیتی نداشتند. هر اسکریپت ساده
 * می‌توانست هزاران ردیف زباله در ContactMessage / NewsletterSubscriber /
 * ProjectRequest / GrantRequest / CourseRegistration بریزد و کارتابل و
 * صندوق ایمیل را غیرقابل استفاده کند. `track/[code]/pay` هم توکن پرداخت را
 * می‌چرخاند و بدون سقف، چرخاندن پیاپی توکن سفارش واقعی ممکن بود.
 *
 * سقف‌ها عمداً سخاوتمندانه‌اند، چون کاربران موبایل ایران پشت CGNAT اپراتور
 * یک IP مشترک دارند و سقف تنگ، کاربر واقعی را بلاک می‌کند:
 *
 *   contact          → ۲۰ در ساعت
 *   newsletter       → ۳۰ در ساعت
 *   project-request  →  ۸ در ساعت
 *   grant-request    →  ۶ در ساعت
 *   course-register  → ۱۰ در ساعت
 *   track-pay        → ۳۰ در ساعت
 *
 * برای تنظیم، فقط عدد هر روت را عوض کنید؛ همه در همان فایل روت هستند.
 *
 * بدون IP قابل‌اتکا محدود نمی‌کنیم (fail-open). اگر هدر پروکسی نباشد همهٔ
 * کاربران در یک سبد «unknown» می‌افتند و بلاک‌کردن دسته‌جمعی از نبودِ
 * محدودیت بدتر است.
 */
export function formLimit(
  req: Request,
  name: string,
  limit = 20,
  windowMs = 60 * 60_000,
): NextResponse | null {
  const ip = getClientIp(req);
  if (!ip) return null;

  const rl = rateLimit(`form:${name}:${ip}`, limit, windowMs);
  if (rl.ok) return null;

  const res = NextResponse.json(
    { error: "تعداد درخواست‌های شما زیاد بود. لطفاً کمی بعد دوباره تلاش کنید." },
    { status: 429 },
  );
  res.headers.set("Retry-After", String(rl.retryAfterSec));
  return res;
}
