import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = await db.course.findUnique({ where: { slug } });
  if (!course) {
    return NextResponse.json({ error: "دوره یافت نشد." }, { status: 404 });
  }
  const registrations = await db.courseRegistration.count({ where: { courseId: course.id, status: { in: ["PENDING", "CONFIRMED"] } } });
  return NextResponse.json({ course, registrations });
}
