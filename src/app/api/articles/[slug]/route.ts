import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await db.article.findUnique({
    where: { slug },
    include: {
      category: { select: { slug: true, title: true } },
      comments: { where: { isApproved: true }, orderBy: { createdAt: "asc" } },
    },
  });
  if (!article || !article.isPublished) {
    return NextResponse.json({ error: "مقاله یافت نشد." }, { status: 404 });
  }
  await db.article.update({ where: { id: article.id }, data: { viewCount: { increment: 1 } } });
  const more = await db.article.findMany({
    where: { isPublished: true, slug: { not: slug } },
    take: 2,
    select: { slug: true, title: true, cover: true, readMinutes: true },
  });
  return NextResponse.json({ article, more });
}
