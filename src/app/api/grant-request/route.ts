import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError } from "@/lib/auth";
import { nextCode } from "@/lib/services";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return apiError("درخواست نامعتبر است.");
  const { applicantName, affiliation, email, phone, title, researchArea, abstract, requiredSupport } = body as Record<string, string>;

  if (!applicantName?.trim() || !title?.trim() || !abstract?.trim() || !email?.trim()) {
    return apiError("نام متقاضی، عنوان، چکیده و ایمیل الزامی است.");
  }
  const code = await nextCode(db, "GrantRequest");
  const grant = await db.grantRequest.create({
    data: {
      code,
      applicantName: applicantName.trim().slice(0, 200),
      affiliation: (affiliation ?? "").trim().slice(0, 250),
      email: email.trim().slice(0, 254),
      phone: (phone ?? "").trim().slice(0, 20),
      title: title.trim().slice(0, 250),
      researchArea: (researchArea ?? "").trim().slice(0, 200),
      abstract: abstract.trim().slice(0, 6000),
      requiredSupport: (requiredSupport ?? "").trim().slice(0, 4000),
      status: "REVIEWING",
    },
  });
  return NextResponse.json({ ok: true, code: grant.code });
}
