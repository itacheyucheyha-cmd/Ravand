import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = await db.service.findUnique({
    where: { slug },
    include: { category: true },
  });
  if (!service || !service.isActive) {
    return NextResponse.json({ error: "خدمت یافت نشد." }, { status: 404 });
  }
  const machines = await db.machine.findMany({
    where: { isActive: true, categoryId: service.categoryId ?? "none" },
    orderBy: { order: "asc" },
  });
  const related = await db.service.findMany({
    where: { isActive: true, categoryId: service.categoryId ?? "none", slug: { not: slug } },
    take: 3,
    select: { slug: true, title: true, summary: true, cover: true },
  });
  return NextResponse.json({ service, machines, related });
}
