import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError, createSession, SESSION_COOKIE, getClientIp } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { logAction, nextCode } from "@/lib/services";

export const dynamic = "force-dynamic";

const MOBILE_RE = /^09\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return apiError("درخواست نامعتبر است.");
  const { fullName, mobile, email, password } = body as Record<string, string>;

  if (!fullName?.trim() || fullName.trim().length < 3) return apiError("نام و نام خانوادگی را کامل وارد کنید.");
  if (!mobile || !MOBILE_RE.test(mobile.trim())) return apiError("شمارهٔ همراه باید ۱۱ رقم و با ۰۹ شروع شود.");
  if (!email || !EMAIL_RE.test(email.trim())) return apiError("ایمیل معتبر نیست.");
  if (!password || password.length < 8) return apiError("رمز عبور باید حداقل ۸ کاراکتر باشد.");

  const dupEmail = await db.user.findFirst({ where: { email: email.trim().toLowerCase() } });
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
  res.cookies.set(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 14 * 86400 });
  return res;
}
