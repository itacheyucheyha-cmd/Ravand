import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const items = await db.caseStudy.findMany({
    where: { isPublished: true },
    orderBy: [{ isFeatured: "desc" }, { order: "asc" }],
    select: {
      slug: true, title: true, industry: true, material: true, tolerance: true,
      leadTime: true, summary: true, cover: true, isFeatured: true, publishedAt: true,
      service: { select: { title: true, slug: true } },
    },
  });
  return NextResponse.json({ items });
}
