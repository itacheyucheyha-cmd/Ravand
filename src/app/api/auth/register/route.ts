import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError, createSession, SESSION_COOKIE, getClientIp } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { logAction, nextCode } from "@/lib/services";
import { text, type JsonBody } from "@/lib/form";
import { rateLimit } from "@/lib/rate-limit";
import { isSecureRequest } from "@/lib/url";

export const dynamic = "force-dynamic";

const MOBILE_RE = /^09\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return apiError("درخواست نامعتبر است.");

  // ضدسوءاستفاده: ۵ ثبت‌نام در ساعت به ازای هر IP.
  const ip = getClientIp(req) || "unknown";
  const rl = rateLimit(`register:${ip}`, 5, 60 * 60_000);
  if (!rl.ok) {
    const res = apiError("تعداد ثبت‌نام از این دستگاه زیاد بود. بعداً تلاش کنید.", 429);
    res.headers.set("Retry-After", String(rl.retryAfterSec));
    return res;
  }
  // ورودی نامطمئن: قبلاً cast به Record<string,string> و .trim() روی عدد ۵۰۰ می‌داد.
  // رمز trim نمی‌شود (فاصله می‌تواند بخشی از رمز باشد).
  const raw = body as JsonBody;
  const fullName = text(raw.fullName, 120);
  const mobile = text(raw.mobile, 20);
  const email = text(raw.email, 190).toLowerCase();
  const password = typeof raw.password === "string" ? raw.password : "";

  if (fullName.length < 3) return apiError("نام و نام خانوادگی را کامل وارد کنید.");
  if (!MOBILE_RE.test(mobile)) return apiError("شمارهٔ همراه باید ۱۱ رقم و با ۰۹ شروع شود.");
  if (!EMAIL_RE.test(email)) return apiError("ایمیل معتبر نیست.");
  if (password.length < 8) return apiError("رمز عبور باید حداقل ۸ کاراکتر باشد.");

  const dupEmail = await db.user.findFirst({ where: { email } });
  if (dupEmail) return apiError("این ایمیل قبلاً ثبت شده است.");

  // نام کاربری از ایمیل ساخته می‌شود
  let base = email.split("@")[0].replace(/[^a-zA-Z0-9._-]/g, "").slice(0, 24) || "user";
  let username = base;
  for (let i = 0; i < 20; i++) {
    const exists = await db.user.findUnique({ where: { username } });
    if (!exists) break;
    username = `${base}${i + 1}`;
  }

  const user = await db.user.create({
    data: {
      username,
      email: email.trim().toLowerCase(),
      passwordHash: hashPassword(password),
      role: "CUSTOMER",
      fullName: fullName.trim().slice(0, 150),
      mobile: mobile.trim(),
    },
  });
  const code = await nextCode(db, "Customer");
  await db.customer.create({
    data: {
      code,
      userId: user.id,
      displayName: fullName.trim().slice(0, 200),
      kind: "PERSONAL",
      email: email.trim().toLowerCase(),
      mobile: mobile.trim(),
    },
  });
  await logAction(db, {
    actorId: user.id,
    actorEmail: user.email ?? "",
    action: "auth.register",
    entityType: "User",
    entityId: user.id,
    ip: getClientIp(req),
  });

  const token = await createSession(user.id);
  const res = NextResponse.json({ ok: true, user: { id: user.id, username: user.username, fullName: user.fullName, role: user.role } });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureRequest(req),
    path: "/",
    maxAge: 14 * 86400,
  });
  return res;
}
