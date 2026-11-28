import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError } from "@/lib/auth";
import { logAction } from "@/lib/services";
import { text, date, type JsonBody } from "@/lib/form";
import { formLimit } from "@/lib/form-limit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const limited = formLimit(req, "contact", 20);
  if (limited) return limited;

  const body = (await req.json().catch(() => null)) as JsonBody | null;
  if (!body) return apiError("درخواست نامعتبر است.");

  const kind = text(body.kind);
  const name = text(body.name, 200);
  const email = text(body.email, 254);
  const phone = text(body.phone, 20);
  const company = text(body.company, 200);
  const subject = text(body.subject, 250);
  const message = text(body.body, 4000);
  const preferredDate = date(body.preferredDate);
  const teamMemberSlug = text(body.teamMemberSlug);

  if (!name || !subject || !message) {
    return apiError("نام، موضوع و متن پیام الزامی است.");
  }
  if (!email && !phone) {
    return apiError("برای پاسخ‌گویی، ایمیل یا شمارهٔ تماس لازم است.");
  }
  const kinds = ["GENERAL", "TECHNICAL", "VISIT"];
  if (kind && !kinds.includes(kind)) return apiError("نوع پیام نامعتبر است.");

  const teamMember = teamMemberSlug ? await db.teamMember.findUnique({ where: { slug: teamMemberSlug } }) : null;

  const msg = await db.contactMessage.create({
    data: {
      kind: kind || "GENERAL",
      name,
      email,
      phone,
      company,
      subject,
      body: message,
      preferredDate,
      teamMemberId: teamMember?.id ?? null,
    },
  });
  await logAction(db, { action: "contact.create", entityType: "ContactMessage", entityId: msg.id, note: subject.slice(0, 100) });
  return NextResponse.json({ ok: true, id: msg.id });
}
