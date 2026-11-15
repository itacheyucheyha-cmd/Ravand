import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError, createSession, SESSION_COOKIE, getClientIp } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { logAction } from "@/lib/services";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return apiError("درخواست نامعتبر است.");
  const { username, password } = body as { username?: string; password?: string };
  if (!username?.trim() || !password) return apiError("نام کاربری و رمز عبور الزامی است.");

  const user = await db.user.findFirst({
    where: { OR: [{ username: username.trim() }, { email: username.trim() }] },
  });
  if (!user || !user.isActive || !verifyPassword(password, user.passwordHash)) {
    return apiError("نام کاربری یا رمز عبور درست نیست.");
  }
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
    path: "/",
    maxAge: 14 * 86400,
  });
  return res;
}
