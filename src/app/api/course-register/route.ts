import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError, getSessionUser } from "@/lib/auth";
import { nextCode } from "@/lib/services";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return apiError("درخواست نامعتبر است.");
  const { courseSlug, participantName, participantPhone, participantEmail, organization, note } = body as Record<string, string>;

  if (!courseSlug || !participantName?.trim() || !participantPhone?.trim()) {
    return apiError("نام و شمارهٔ همراه شرکت‌کننده الزامی است.");
  }
  if (!/^09\d{9}$/.test(participantPhone.trim())) {
    return apiError("شمارهٔ همراه باید ۱۱ رقم و با ۰۹ شروع شود.");
  }
  const course = await db.course.findUnique({ where: { slug: courseSlug } });
  if (!course) return apiError("دوره یافت نشد.", 404);
  if (course.status !== "OPEN") return apiError("ثبت‌نام در این دوره بسته است.");

  const user = await getSessionUser();
  const dup = await db.courseRegistration.findFirst({
    where: { courseId: course.id, participantPhone: participantPhone.trim() },
  });
  if (dup) return apiError("این شماره قبلاً برای همین دوره ثبت‌نام کرده است.");

  const confirmed = await db.courseRegistration.count({ where: { courseId: course.id, status: "CONFIRMED" } });
  const status = confirmed >= course.capacity ? "WAITLIST" : "PENDING";

  const code = await nextCode(db, "CourseRegistration");
  await db.courseRegistration.create({
    data: {
      code,
      courseId: course.id,
      userId: user?.id ?? null,
      participantName: participantName.trim().slice(0, 200),
      participantPhone: participantPhone.trim(),
      participantEmail: (participantEmail ?? "").trim().slice(0, 254),
      organization: (organization ?? "").trim().slice(0, 200),
      note: (note ?? "").trim().slice(0, 2000),
      status,
      amount: course.price,
    },
  });
  return NextResponse.json({ ok: true, code, status });
}
