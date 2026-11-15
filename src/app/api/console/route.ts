import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireCapability, apiNotFound } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** داشبورد کنسول مدیریت — فقط پرسنل */
export async function GET() {
  const { user, fail } = await requireCapability("inbox.claim");
  if (fail || !user) return fail ?? apiNotFound();

  const [requestsByStage, openItems, pendingPayments, recentOrders, unreadContacts, myItems] = await Promise.all([
    db.projectRequest.groupBy({ by: ["stage"], _count: { _all: true } }),
    db.workItem.count({ where: { status: { in: ["OPEN", "IN_PROGRESS"] } } }),
    db.payment.count({ where: { status: "PENDING" } }),
    db.order.findMany({
      where: { status: { in: ["PAID", "PROCESSING", "SHIPPED", "PENDING_PAYMENT"] } },
      orderBy: { createdAt: "desc" },
      take: 6,
      select: { code: true, status: true, total: true, createdAt: true, buyerName: true },
    }),
    db.contactMessage.count({ where: { status: "NEW" } }),
    db.workItem.count({ where: { assigneeId: user.id, status: { in: ["OPEN", "IN_PROGRESS"] } } }),
  ]);

  const stages: Record<string, number> = {};
  for (const r of requestsByStage) stages[r.stage] = r._count._all;

  return NextResponse.json({
    stats: {
      openItems,
      myItems,
      pendingPayments,
      unreadContacts,
      stages,
    },
    recentOrders,
  });
}
