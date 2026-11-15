import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const [categories, services] = await Promise.all([
    db.serviceCategory.findMany({ where: { isActive: true }, orderBy: { order: "asc" } }),
    db.service.findMany({
      where: { isActive: true },
      orderBy: { order: "asc" },
      include: { category: { select: { slug: true, title: true } } },
    }),
  ]);
  return NextResponse.json({ categories, services });
}
