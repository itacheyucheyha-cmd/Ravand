import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = await db.caseStudy.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { order: "asc" } },
      service: { select: { title: true, slug: true } },
    },
  });
  if (!item || !item.isPublished) {
    return NextResponse.json({ error: "نمونه‌کار یافت نشد." }, { status: 404 });
  }
  const more = await db.caseStudy.findMany({
    where: { isPublished: true, slug: { not: slug } },
    take: 2,
    select: { slug: true, title: true, industry: true, cover: true },
  });
  return NextResponse.json({ item, more });
}
