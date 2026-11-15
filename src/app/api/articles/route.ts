import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const [categories, articles] = await Promise.all([
    db.articleCategory.findMany({ where: { isActive: true }, orderBy: { order: "asc" } }),
    db.article.findMany({
      where: { isPublished: true },
      orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
      include: { category: { select: { slug: true, title: true } } },
    }),
  ]);
  return NextResponse.json({ categories, articles });
}
