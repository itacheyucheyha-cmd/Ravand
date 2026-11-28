import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError, createSession, SESSION_COOKIE, getClientIp } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { logAction } from "@/lib/services";
import { text, type JsonBody } from "@/lib/form";
import { rateLimit, resetLimit } from "@/lib/rate-limit";
import { isSecureRequest } from "@/lib/url";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return apiError("درخواست نامعتبر است.");
  // ورودی نامطمئن: username می‌تواند عدد/آرایه/آبجکت باشد. قبلاً `username.trim()`
  // روی همان ورودی ۵۰۰ می‌داد (با curl تأیید شد).
  // رمز عمداً trim نمی‌شود — فاصله می‌تواند بخشی از رمز باشد.
  const raw = body as JsonBody;
  const username = text(raw.username, 190);
  const password = typeof raw.password === "string" ? raw.password : "";
  if (!username || !password) return apiError("نام کاربری و رمز عبور الزامی است.");

  // ضدحملهٔ حدس رمز: ۱۰ تلاش در ۱۵ دقیقه به ازای هر IP.
  const ip = getClientIp(req) || "unknown";
  const rlKey = `login:${ip}`;
  const rl = rateLimit(rlKey, 10, 15 * 60_000);
  if (!rl.ok) {
    const res = apiError("تلاش‌های ورود زیاد بود. چند دقیقه بعد دوباره امتحان کنید.", 429);
    res.headers.set("Retry-After", String(rl.retryAfterSec));
    return res;
  }

  const user = await db.user.findFirst({
    where: { OR: [{ username }, { email: username }] },
  });
  if (!user || !user.isActive || !verifyPassword(password, user.passwordHash)) {
    return apiError("نام کاربری یا رمز عبور درست نیست.");
  }
  resetLimit(rlKey);
  const token = await createSession(user.id);
  await logAction(db, {
    actorId: user.id,
    actorEmail: user.email ?? "",
    action: "auth.login",
    entityType: "User",
    entityId: user.id,
    ip: getClientIp(req),
    userAgent: req.headers.get("user-agent") ?? "",
  });
  const res = NextResponse.json({
    ok: true,
    user: { id: user.id, username: user.username, fullName: user.fullName, role: user.role },
  });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    // روی TLS پرچم secure لازم است؛ وگرنه کوکی روی http هم فرستاده می‌شود.
    secure: isSecureRequest(req),
    path: "/",
    maxAge: 14 * 86400,
  });
  return res;
}
