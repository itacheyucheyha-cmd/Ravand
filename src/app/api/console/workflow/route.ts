import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireCapability, apiNotFound } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** نمای گردش کار — سلامت مسیر و درخواست‌های بی‌کارتابل */
export async function GET() {
  const { fail } = await requireCapability("requests.view_all");
  if (fail) return fail ?? apiNotFound();

  const requests = await db.projectRequest.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      workItems: { orderBy: { openedAt: "desc" } },
      payments: true,
      project: { select: { code: true, title: true, status: true } },
    },
  });

  const rows = requests.map((r) => {
    const openItems = r.workItems.filter((w) => w.status === "OPEN" || w.status === "IN_PROGRESS");
    return {
      code: r.code,
      title: r.title,
      stage: r.stage,
      createdAt: r.createdAt,
      owner: r.owner,
      project: r.project,
      paymentsCount: r.payments.length,
      pendingPayments: r.payments.filter((p) => p.status === "PENDING").length,
      paidPayments: r.payments.filter((p) => p.status === "PAID").length,
      openWorkItems: openItems.length,
      latestItem: r.workItems[0]
        ? {
            code: r.workItems[0].code,
            title: r.workItems[0].title,
            status: r.workItems[0].status,
            assigneeId: r.workItems[0].assigneeId,
          }
        : null,
      healthy:
        r.stage === "WON" || r.stage === "LOST"
          ? openItems.length === 0
          : openItems.length === 1,
    };
  });

  return NextResponse.json({
    rows,
    issues: rows.filter((r) => !r.healthy),
  });
}
