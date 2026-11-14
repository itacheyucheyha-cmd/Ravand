import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const [courses, regs] = await Promise.all([
    db.course.findMany({ orderBy: { startDate: "asc" } }),
    db.courseRegistration.groupBy({ by: ["courseId"], _count: { _all: true } }),
  ]);
  const countMap: Record<string, number> = {};
  for (const r of regs) countMap[r.courseId] = r._count._all;
  return NextResponse.json({
    courses: courses.map((c) => ({ ...c, registrations: countMap[c.id] ?? 0 })),
  });
}
