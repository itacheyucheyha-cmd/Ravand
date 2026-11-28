/**
 * محدودساز نرخ درخواست — پنجرهٔ لغزان در حافظه.
 *
 * چرا لازم است: `POST /api/auth/login` هیچ محدودیتی نداشت؛ یعنی حدس زدن
 * بی‌پایان رمز. scrypt کند است و سرعت حمله را کم می‌کند، ولی جلویش را
 * نمی‌گیرد. با ۱۰ تلاش در ۱۵ دقیقه به ازای هر IP، حملهٔ آنلاین عملاً بی‌فایده
 * می‌شود بدون آنکه کاربر واقعی اذیت شود.
 *
 * محدودیت آگاهانه: این نگه‌داری در حافظهٔ همان پروسه است. برای استقرار
 * تک‌نمونه‌ای (standalone + Caddy) درست کار می‌کند. اگر روزی چند نمونه
 * پشت لودبالانسر رفت، باید به Redis منتقل شود — این را در گزارش نوشتم.
 */

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

/** سقف تعداد کلیدها تا حافظه با IP های جعلی رشد بی‌رویه نکند. */
const MAX_KEYS = 5000;

function sweep(now: number) {
  for (const [k, b] of buckets) {
    if (b.resetAt <= now) buckets.delete(k);
  }
}

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): { ok: boolean; retryAfterSec: number } {
  const now = Date.now();
  const b = buckets.get(key);

  if (!b || b.resetAt <= now) {
    if (buckets.size >= MAX_KEYS) sweep(now);
    // اگر بعد از پاک‌سازی هم پر بود، قدیمی‌ترین‌ها را رها می‌کنیم (fail-open
    // بهتر از بلاک‌کردن همه به‌خاطر حافظه است).
    if (buckets.size >= MAX_KEYS) buckets.clear();
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterSec: 0 };
  }

  b.count += 1;
  if (b.count > limit) {
    return { ok: false, retryAfterSec: Math.max(1, Math.ceil((b.resetAt - now) / 1000)) };
  }
  return { ok: true, retryAfterSec: 0 };
}

/** بعد از ورود موفق، شمارنده صفر می‌شود تا کاربر واقعی بلاک نماند. */
export function resetLimit(key: string) {
  buckets.delete(key);
}
