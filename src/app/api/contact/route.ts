import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError } from "@/lib/auth";
import { logAction } from "@/lib/services";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return apiError("درخواست نامعتبر است.");
  const { kind, name, email, phone, company, subject, body: message, preferredDate, teamMemberSlug } = body as Record<string, string>;

  if (!name?.trim() || !subject?.trim() || !message?.trim()) {
    return apiError("نام، موضوع و متن پیام الزامی است.");
  }
  if (!email?.trim() && !phone?.trim()) {
    return apiError("برای پاسخ‌گویی، ایمیل یا شمارهٔ تماس لازم است.");
  }
  const kinds = ["GENERAL", "TECHNICAL", "VISIT"];
  if (kind && !kinds.includes(kind)) return apiError("نوع پیام نامعتبر است.");

  const teamMember = teamMemberSlug ? await db.teamMember.findUnique({ where: { slug: teamMemberSlug } }) : null;

  const msg = await db.contactMessage.create({
    data: {
      kind: kind ?? "GENERAL",
      name: name.trim().slice(0, 200),
      email: (email ?? "").trim().slice(0, 254),
      phone: (phone ?? "").trim().slice(0, 20),
      company: (company ?? "").trim().slice(0, 200),
      subject: subject.trim().slice(0, 250),
      body: message.trim().slice(0, 4000),
      preferredDate: preferredDate ? new Date(preferredDate) : null,
      teamMemberId: teamMember?.id ?? null,
    },
  });
  await logAction(db, { action: "contact.create", entityType: "ContactMessage", entityId: msg.id, note: subject.slice(0, 100) });
  return NextResponse.json({ ok: true, id: msg.id });
}
