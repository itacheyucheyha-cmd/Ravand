import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * کدهای نمونهٔ عمومی برای تست پیگیری —
 * از هر وضعیت/مرحله، جدیدترین رکورد را برمی‌گرداند تا هر حالت قابل آزمایش باشد.
 */
export async function GET() {
  try {
    const [orderStatuses, requestStages] = await Promise.all([
      db.order.groupBy({ by: ["status"] }),
      db.projectRequest.groupBy({ by: ["stage"] }),
    ]);

    const orders = (
      await Promise.all(
        orderStatuses.map((s) =>
          db.order.findFirst({
            where: { status: s.status },
            orderBy: { createdAt: "desc" },
            select: { code: true, status: true, buyerName: true, total: true },
          }),
        ),
      )
    ).filter((o): o is NonNullable<typeof o> => o !== null);

    const requests = (
      await Promise.all(
        requestStages.map((s) =>
          db.projectRequest.findFirst({
            where: { stage: s.stage },
            orderBy: { createdAt: "desc" },
            select: { code: true, stage: true, title: true },
          }),
        ),
      )
    ).filter((r): r is NonNullable<typeof r> => r !== null);

    return NextResponse.json({ orders, requests });
  } catch {
    return NextResponse.json({ orders: [], requests: [] });
  }
}
