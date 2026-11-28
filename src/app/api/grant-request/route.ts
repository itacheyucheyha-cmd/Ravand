import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError } from "@/lib/auth";
import { nextCode } from "@/lib/services";
import { text, type JsonBody } from "@/lib/form";
import { formLimit } from "@/lib/form-limit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const limited = formLimit(req, "grant-request", 6);
  if (limited) return limited;

  const body = (await req.json().catch(() => null)) as JsonBody | null;
  if (!body) return apiError("درخواست نامعتبر است.");

  const applicantName = text(body.applicantName, 200);
  const affiliation = text(body.affiliation, 250);
  const email = text(body.email, 254);
  const phone = text(body.phone, 20);
  const title = text(body.title, 250);
  const researchArea = text(body.researchArea, 200);
  const abstract = text(body.abstract, 6000);
  const requiredSupport = text(body.requiredSupport, 4000);

  if (!applicantName || !title || !abstract || !email) {
    return apiError("نام متقاضی، عنوان، چکیده و ایمیل الزامی است.");
  }
  const code = await nextCode(db, "GrantRequest");
  const grant = await db.grantRequest.create({
    data: {
      code,
      applicantName,
      affiliation,
      email,
      phone,
      title,
      researchArea,
      abstract,
      requiredSupport,
      status: "REVIEWING",
    },
  });
  return NextResponse.json({ ok: true, code: grant.code });
}
