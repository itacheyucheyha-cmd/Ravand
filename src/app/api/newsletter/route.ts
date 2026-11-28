import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError } from "@/lib/auth";
import { text, type JsonBody } from "@/lib/form";
import { formLimit } from "@/lib/form-limit";

export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  const limited = formLimit(req, "newsletter", 30);
  if (limited) return limited;

  const body = (await req.json().catch(() => null)) as JsonBody | null;
  if (!body) return apiError("درخواست نامعتبر است.");
  const email = text(body.email).toLowerCase();
  const fullName = text(body.fullName, 150);
  if (!email || !EMAIL_RE.test(email)) return apiError("ایمیل معتبر نیست.");

  const existing = await db.newsletterSubscriber.findUnique({ where: { email } });
  if (existing) {
    if (!existing.isActive) {
      await db.newsletterSubscriber.update({ where: { id: existing.id }, data: { isActive: true } });
    }
    return NextResponse.json({ ok: true, already: true });
  }
  await db.newsletterSubscriber.create({
    data: { email, fullName, confirmedAt: new Date() },
  });
  return NextResponse.json({ ok: true });
}
