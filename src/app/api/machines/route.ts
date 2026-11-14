import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const machines = await db.machine.findMany({
    where: { isActive: true, showPublicly: true },
    orderBy: { order: "asc" },
    include: { category: { select: { title: true, slug: true } } },
  });
  return NextResponse.json({ machines });
}
