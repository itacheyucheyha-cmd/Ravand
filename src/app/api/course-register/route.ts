import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError, getSessionUser } from "@/lib/auth";
import { nextCode } from "@/lib/services";
import { text, type JsonBody } from "@/lib/form";
import { formLimit } from "@/lib/form-limit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const limited = formLimit(req, "course-register", 10);
  if (limited) return limited;

  const body = (await req.json().catch(() => null)) as JsonBody | null;
  if (!body) return apiError("درخواست نامعتبر است.");

  // اسلاگ باید رشته باشد؛ آبجکت/عدد قبلاً به «[object Object]» تبدیل می‌شد و
  // پاسخِ گمراه‌کنندهٔ ۴۰۴ «دوره یافت نشد» می‌داد، نه ۴۰۰ ورودی نامعتبر.
  if (typeof body.courseSlug !== "string") return apiError("دوره مشخص نیست.");

  const courseSlug = text(body.courseSlug);
  const participantName = text(body.participantName, 200);
  const participantPhone = text(body.participantPhone);
  const participantEmail = text(body.participantEmail, 254);
  const organization = text(body.organization, 200);
  const note = text(body.note, 2000);

  if (!courseSlug || !participantName || !participantPhone) {
    return apiError("نام و شمارهٔ همراه شرکت‌کننده الزامی است.");
  }
  if (!/^09\d{9}$/.test(participantPhone)) {
    return apiError("شمارهٔ همراه باید ۱۱ رقم و با ۰۹ شروع شود.");
  }
  const course = await db.course.findUnique({ where: { slug: courseSlug } });
  if (!course) return apiError("دوره یافت نشد.", 404);
  if (course.status !== "OPEN") return apiError("ثبت‌نام در این دوره بسته است.");

  const user = await getSessionUser();
  const dup = await db.courseRegistration.findFirst({
    where: { courseId: course.id, participantPhone },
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
      participantName,
      participantPhone,
      participantEmail,
      organization,
      note,
      status,
      amount: course.price,
    },
  });
  return NextResponse.json({ ok: true, code, status });
}
