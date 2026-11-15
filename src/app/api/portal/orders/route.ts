import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser, apiNotFound } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return apiNotFound();
  const customer = await db.customer.findFirst({ where: { userId: user.id } });
  if (!customer) return NextResponse.json({ orders: [] });

  const orders = await db.order.findMany({
    where: { customerId: customer.id, status: { not: "DRAFT" } },
    orderBy: { createdAt: "desc" },
    include: {
      items: true,
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });
  return NextResponse.json({ orders });
}
