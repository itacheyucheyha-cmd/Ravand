import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";
import type { SessionUser, Role } from "@/lib/permissions";
import { can } from "@/lib/permissions";

export const SESSION_COOKIE = "rv_session";
export const CART_COOKIE = "rv_cart";

/** کاربر جاری از روی کوکی نشست — null اگر مهمان */
export async function getSessionUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({
    where: { id: token },
    include: { user: true },
  });
  if (!session || session.expiresAt < new Date()) return null;
  const u = session.user;
  return {
    id: u.id,
    username: u.username,
    fullName: u.fullName,
    role: u.role as Role,
    email: u.email,
    mobile: u.mobile,
    jobTitle: u.jobTitle,
  };
}

export async function createSession(userId: string): Promise<string> {
  const token = crypto.randomBytes(24).toString("hex");
  const expiresAt = new Date(Date.now() + 14 * 86400_000);

  // پاک‌سازی فرصت‌طلبانه: نشست منقضی هیچ‌وقت حذف نمی‌شد (فقط logout حذف
  // می‌کرد)، پس جدول Session بی‌مرز رشد می‌کرد — ۳۰ ردیف از ۳۰ ورود.
  // به‌جای حذف در هر ورود (هزینهٔ کوئری)، یک‌بار از هر ۱۰ ورود.
  if (Math.random() < 0.1) {
    await db.session.deleteMany({ where: { expiresAt: { lt: new Date() } } }).catch(() => {});
  }

  await db.session.create({ data: { id: token, userId, expiresAt } });
  return token;
}

/** پاسخ استاندارد خطا — پیام فارسی و کد درست */
export function apiError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

/**
 * دسترسی غیرمجاز = ۴۰۴ (قاعدهٔ ۵ سند تحویل: جلوگیری از افشای وجود منبع)
 */
export function apiNotFound() {
  return NextResponse.json({ error: "موردی یافت نشد." }, { status: 404 });
}

/** درخواست ورود + قابلیت — در صورت نبود، ۴۰۴ */
export async function requireCapability(capability: string) {
  const user = await getSessionUser();
  if (!user) return { user: null, fail: apiNotFound() };
  const overrides = await db.userCapability.findMany({ where: { userId: user.id } });
  if (!can(user, capability, overrides)) return { user, fail: apiNotFound() };
  return { user, fail: null as null };
}

export function getClientIp(req: Request): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    ""
  );
}

/** خواندن یا ساخت توکن سبد (کوکی) */
export async function getCartToken(create = false): Promise<string | null> {
  const jar = await cookies();
  const existing = jar.get(CART_COOKIE)?.value;
  if (existing) return existing;
  if (!create) return null;
  const token = crypto.randomBytes(16).toString("hex");
  return token;
}
