import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/** پیگیری عمومی درخواست با کد — فقط رویدادهای قابل‌مشاهدهٔ مشتری */
export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const request = await db.projectRequest.findUnique({
    where: { code: code.toUpperCase().trim() },
    include: {
      service: { select: { title: true, slug: true } },
      project: { select: { code: true, title: true, status: true, progressPercent: true, deadline: true } },
    },
  });
  if (!request) {
    return NextResponse.json({ error: "درخواستی با این کد یافت نشد. کد مانند REQ-1405-0001 است." }, { status: 404 });
  }
  const events = await db.workflowEvent.findMany({
    where: { requestId: request.id, customerVisible: true },
    orderBy: { createdAt: "asc" },
  });
  const payments = await db.payment.findMany({
    where: { requestId: request.id },
    select: { code: true, amount: true, status: true, milestone: true, description: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({
    request: {
      code: request.code,
      title: request.title,
      stage: request.stage,
      createdAt: request.createdAt,
      deadline: request.deadline,
      service: request.service,
      project: request.project,
      quantity: request.quantity,
      material: request.material,
    },
    events,
    payments,
  });
}
