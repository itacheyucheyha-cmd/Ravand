import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser, apiNotFound } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** داشبورد پرتال مشتری */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return apiNotFound();
  const customer = await db.customer.findFirst({ where: { userId: user.id } });
  if (!customer) {
    return NextResponse.json({ customer: null, projects: [], orders: [], payments: [] });
  }
  const [projects, orders, payments] = await Promise.all([
    db.project.findMany({
      where: { customerId: customer.id },
      orderBy: { createdAt: "desc" },
      select: {
        code: true, title: true, status: true, priority: true, deadline: true,
        progressPercent: true, material: true, manager: { select: { fullName: true } },
        createdAt: true,
      },
    }),
    db.order.findMany({
      where: { customerId: customer.id, status: { not: "DRAFT" } },
      orderBy: { createdAt: "desc" },
      select: { code: true, status: true, total: true, createdAt: true, trackingNo: true, items: { select: { titleSnapshot: true, quantity: true } } },
    }),
    db.payment.findMany({
      where: { OR: [{ customerId: customer.id }, { order: { customerId: customer.id } }] },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: { code: true, amount: true, status: true, milestone: true, description: true, createdAt: true, paidAt: true, requestId: true, orderId: true },
    }),
  ]);
  return NextResponse.json({ customer, projects, orders, payments });
}
