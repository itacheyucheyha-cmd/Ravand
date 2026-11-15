import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await db.product.findUnique({
    where: { slug },
    include: {
      category: true,
      images: { orderBy: { order: "asc" } },
    },
  });
  if (!product || !product.isActive) {
    return NextResponse.json({ error: "محصول یافت نشد." }, { status: 404 });
  }
  const related = await db.product.findMany({
    where: { isActive: true, categoryId: product.categoryId ?? "none", slug: { not: slug } },
    take: 3,
    select: { slug: true, title: true, price: true, unit: true, cover: true },
  });
  return NextResponse.json({ product, related });
}
