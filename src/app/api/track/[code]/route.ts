import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * پیگیری عمومی با کد — دو نوع:
 * · REQ-… → درخواست ساخت (رویدادها + پرداخت‌های قابل‌مشاهدهٔ مشتری)
 * · ORD-… → سفارش فروشگاه (اقلام، وضعیت، رویدادها، پرداخت‌ها)
 */
export async function GET(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const c = code.toUpperCase().trim();

  /* ── سفارش فروشگاه ── */
  if (c.startsWith("ORD")) {
    const order = await db.order.findUnique({
      where: { code: c },
      include: { items: true },
    });
    if (!order) {
      return NextResponse.json(
        { error: "سفارشی با این کد یافت نشد. کد سفارش مانند ORD-1405-0001 است." },
        { status: 404 },
      );
    }
    // کدهای سفارش ترتیبی‌اند (ORD-1405-0001…)، پس «دانستن کد» به‌تنهایی
    // محرمانگی نیست: هر کسی می‌توانست کل سفارش‌ها را شمارش کند و نام و شهر
    // خریداران را بخواند. حالا نام/شهر فقط با توکن رسید (?t=) برمی‌گردد؛
    // وضعیت، اقلام و مبالغ برای پیگیری عادی باقی می‌ماند.
    const t = new URL(req.url).searchParams.get("t") ?? "";
    const identified = !!order.cartToken && t === order.cartToken;

    const [events, payments] = await Promise.all([
      db.workflowEvent.findMany({
        where: { orderId: order.id, customerVisible: true },
        orderBy: { createdAt: "asc" },
      }),
      db.payment.findMany({
        where: { orderId: order.id },
        select: { code: true, amount: true, status: true, milestone: true, description: true, createdAt: true },
        orderBy: { createdAt: "asc" },
      }),
    ]);
    return NextResponse.json({
      kind: "ORDER",
      order: {
        code: order.code,
        status: order.status,
        createdAt: order.createdAt,
        buyerName: identified ? order.buyerName : null,
        items: order.items.map((it) => ({
          title: it.titleSnapshot,
          sku: it.skuSnapshot,
          unitPrice: it.unitPrice,
          quantity: it.quantity,
          unit: it.unit,
          lineTotal: it.lineTotal,
          isDigital: it.isDigital,
        })),
        subtotal: order.subtotal,
        servicesTotal: order.servicesTotal,
        shippingCost: order.shippingCost,
        taxPercent: order.taxPercent,
        taxAmount: order.taxAmount,
        total: order.total,
        freightMethod: order.freightMethod,
        trackingNo: order.trackingNo,
        shipProvince: identified ? order.shipProvince : null,
        shipCity: identified ? order.shipCity : null,
        shippedAt: order.shippedAt,
        deliveredAt: order.deliveredAt,
      },
      events,
      payments,
    });
  }

  /* ── درخواست ساخت (رفتار پیشین، بدون تغییر) ── */
  const request = await db.projectRequest.findUnique({
    where: { code: c },
    include: {
      service: { select: { title: true, slug: true } },
      project: { select: { code: true, title: true, status: true, progressPercent: true, deadline: true } },
    },
  });
  if (!request) {
    return NextResponse.json(
      { error: "درخواستی با این کد یافت نشد. کد مانند REQ-1405-0001 یا ORD-1405-0001 است." },
      { status: 404 },
    );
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
    kind: "REQUEST",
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
