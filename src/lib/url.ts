/**
 * مبدأ درخواست (origin) برای ساخت آدرس مطلق.
 *
 * چرا لازم است: در حالت standalone، `new URL(req.url).origin` آدرسِ سوکت را
 * برمی‌گرداند (مثلاً `http://0.0.0.0:3000`)، نه دامنه‌ای که کاربر در نوار
 * آدرس دیده. نتیجه: ریدایرکت پس از پرداخت به `http://0.0.0.0:3100/...`
 * می‌رفت — آدرسی که هیچ مرورگری باز نمی‌کند. با curl تأیید شد:
 *   GET /api/checkout/callback?token=bogus
 *   → location: http://0.0.0.0:3100/#/checkout?state=notfound
 *
 * راه درست: هدرهای پروکسی/میزبان. اگر پشت Caddy/Nginx با TLS باشیم،
 * x-forwarded-proto همان https است؛ وگرنه برای میزبان‌های محلی http.
 */
export function requestOrigin(req: Request): string {
  const h = req.headers;
  const host = h.get("x-forwarded-host") ?? h.get("host");

  if (host) {
    const isLocal = /^(localhost|127\.|\[::1\])/.test(host);
    const proto = h.get("x-forwarded-proto") ?? (isLocal ? "http" : "https");
    return `${proto}://${host}`;
  }

  // آخرین چاره: همان رفتار قبلی.
  return new URL(req.url).origin;
}

/**
 * آیا درخواست روی TLS آمده؟ برای پرچم `secure` کوکی نشست.
 * عمداً از هدر پروکسی خوانده می‌شود نه NODE_ENV: اگر با http محلی تست کنیم،
 * کوکی secure اصلاً ارسال نمی‌شد و همه‌چیز می‌شکست.
 */
export function isSecureRequest(req: Request): boolean {
  const proto = req.headers.get("x-forwarded-proto");
  if (proto) return proto.split(",")[0].trim().toLowerCase() === "https";
  try {
    return new URL(req.url).protocol === "https:";
  } catch {
    return false;
  }
}
