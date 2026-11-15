import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError, getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function PUT(req: Request) {
  const user = await getSessionUser();
  if (!user) return apiError("ابتدا وارد شوید.", 401);
  const body = await req.json().catch(() => null);
  if (!body) return apiError("درخواست نامعتبر است.");
  const { fullName, mobile, jobTitle } = body as Record<string, string>;

  if (!fullName?.trim()) return apiError("نام را خالی نگذارید.");
  if (mobile && !/^09\d{9}$/.test(mobile.trim())) return apiError("شمارهٔ همراه معتبر نیست.");

  await db.user.update({
    where: { id: user.id },
    data: {
      fullName: fullName.trim().slice(0, 150),
      mobile: (mobile ?? "").trim(),
      jobTitle: (jobTitle ?? "").trim().slice(0, 120),
    },
  });
  const customer = await db.customer.findFirst({ where: { userId: user.id } });
  if (customer) {
    await db.customer.update({
      where: { id: customer.id },
      data: { displayName: fullName.trim().slice(0, 200), mobile: (mobile ?? customer.mobile).trim() },
    });
  }
  return NextResponse.json({ ok: true });
}
