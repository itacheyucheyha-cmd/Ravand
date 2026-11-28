import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError, getSessionUser } from "@/lib/auth";
import { text, type JsonBody } from "@/lib/form";

export const dynamic = "force-dynamic";

export async function PUT(req: Request) {
  const user = await getSessionUser();
  if (!user) return apiError("ابتدا وارد شوید.", 401);
  const body = await req.json().catch(() => null);
  if (!body) return apiError("درخواست نامعتبر است.");

  // ورودی نامطمئن: `fullName?.trim()` روی عدد/آبجکت TypeError می‌داد → ۵۰۰.
  const raw = body as JsonBody;
  const fullName = text(raw.fullName, 150);
  const mobile = text(raw.mobile);
  const jobTitle = text(raw.jobTitle, 120);

  if (!fullName) return apiError("نام را خالی نگذارید.");
  if (mobile && !/^09\d{9}$/.test(mobile)) return apiError("شمارهٔ همراه معتبر نیست.");

  // فقط همین سه فیلد نوشته می‌شود؛ role/email/isActive هرگز از بدنه خوانده نمی‌شوند.
  await db.user.update({
    where: { id: user.id },
    data: { fullName, mobile, jobTitle },
  });
  const customer = await db.customer.findFirst({ where: { userId: user.id } });
  if (customer) {
    await db.customer.update({
      where: { id: customer.id },
      // `mobile || ...` نه `??`: رشتهٔ خالی نباید موبایل ثبت‌شده را پاک کند.
      data: { displayName: fullName.slice(0, 200), mobile: mobile || customer.mobile },
    });
  }
  return NextResponse.json({ ok: true });
}
