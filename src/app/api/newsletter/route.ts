import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError } from "@/lib/auth";

export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return apiError("درخواست نامعتبر است.");
  const { email, fullName } = body as { email?: string; fullName?: string };
  if (!email || !EMAIL_RE.test(email)) return apiError("ایمیل معتبر نیست.");

  const existing = await db.newsletterSubscriber.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) {
    if (!existing.isActive) {
      await db.newsletterSubscriber.update({ where: { id: existing.id }, data: { isActive: true } });
    }
    return NextResponse.json({ ok: true, already: true });
  }
  await db.newsletterSubscriber.create({
    data: { email: email.toLowerCase(), fullName: (fullName ?? "").trim().slice(0, 150), confirmedAt: new Date() },
  });
  return NextResponse.json({ ok: true });
}
