/**
 * خواندن امن فیلدها از بدنهٔ JSON نامطمئن.
 *
 * چرا لازم است: `body as Record<string, string | number>` دروغ می‌گوید —
 * کلاینت می‌تواند هر چیزی بفرستد (boolean، null، آرایه، عدد). این کمک‌تابع‌ها
 * همان رفتار قبلی `String(x).trim()` را حفظ می‌کنند ولی تایپ را صادق نگه می‌دارند.
 */

export type JsonBody = Record<string, unknown>;

/** متن تمیزشده؛ `null`/`undefined` → رشتهٔ خالی. `max` طول را می‌برد. */
export function text(v: unknown, max = 0): string {
  const s =
    typeof v === "string" ? v.trim()
      : v === null || v === undefined ? ""
        : String(v).trim();
  return max > 0 ? s.slice(0, max) : s;
}

/** عدد متناهی؛ در غیر این صورت `fallback`. */
export function num(v: unknown, fallback = 0): number {
  const n = typeof v === "number" ? v : Number(text(v));
  return Number.isFinite(n) ? n : fallback;
}

/** بولین واقعی — رشته‌های "false"/"0" و عدد ۰ هم false حساب می‌شوند. */
export function flag(v: unknown): boolean {
  if (typeof v === "boolean") return v;
  if (typeof v === "number") return v !== 0;
  if (typeof v === "string") {
    const s = v.trim().toLowerCase();
    return s !== "" && s !== "false" && s !== "0" && s !== "off" && s !== "no";
  }
  return false;
}

/** تاریخ معتبر؛ خالی یا نامعتبر → null. */
export function date(v: unknown): Date | null {
  const s = text(v);
  if (!s) return null;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}
