import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const cat = url.searchParams.get("cat");
  const q = url.searchParams.get("q")?.trim();
  const sort = url.searchParams.get("sort") ?? "featured";

  const [categories, products] = await Promise.all([
    db.productCategory.findMany({ where: { isActive: true }, orderBy: { order: "asc" } }),
    db.product.findMany({
      where: {
        isActive: true,
        ...(cat ? { category: { slug: cat } } : {}),
        ...(q ? { OR: [{ title: { contains: q } }, { sku: { contains: q } }, { titleEn: { contains: q } }] } : {}),
      },
      orderBy: sort === "price-asc" ? { price: "asc" } : sort === "price-desc" ? { price: "desc" } : [{ isFeatured: "desc" }, { slug: "asc" }],
      include: { category: { select: { slug: true, title: true } } },
    }),
  ]);
  return NextResponse.json({ categories, products });
}
