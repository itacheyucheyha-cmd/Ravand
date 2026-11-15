import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireCapability, apiError, apiNotFound, getClientIp } from "@/lib/auth";
import { logAction, logEvent } from "@/lib/services";

export const dynamic = "force-dynamic";

/** جریان وضعیت سفارش فروشگاه — فقط حرکت رو به جلو + لغو */
const ORDER_FLOW = ["PENDING_PAYMENT", "PAID", "PROCESSING", "SHIPPED", "DELIVERED"] as const;
const ALL_STATUSES = [...ORDER_FLOW, "CANCELED", "DRAFT"] as const;

const STAGE_MESSAGES: Record<string, string> = {
  PAID: "پرداخت سفارش تأیید و ثبت شد.",
  PROCESSING: "سفارش وارد صف آماده‌سازی کارگاه شد.",
  SHIPPED: "سفارش به شرکت حمل تحویل شد.",
  DELIVERED: "سفارش تحویل داده شد. از خرید شما سپاسگزاریم.",
  CANCELED: "سفارش لغو شد.",
};

/** فهرست سفارش‌های فروشگاه — پرسنل با دید کامل */
export async function GET(req: Request) {
  const { user, fail } = await requireCapability("requests.view_all");
  if (!user || fail) return fail ?? apiNotFound();

  const url = new URL(req.url);
  const status = url.searchParams.get("status");

  const orders = await db.order.findMany({
    where: status && (ALL_STATUSES as readonly string[]).includes(status) ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    take: 60,
    select: {
      code: true,
      status: true,
      buyerName: true,
      buyerPhone: true,
      total: true,
      createdAt: true,
      trackingNo: true,
      shippedAt: true,
      deliveredAt: true,
      _count: { select: { items: true, payments: true } },
    },
  });

  return NextResponse.json({ orders });
}

/** پیشبرد وضعیت سفارش — تغییر مرحله + رویداد قابل‌مشاهدهٔ مشتری */
export async function POST(req: Request) {
  const { user, fail } = await requireCapability("requests.view_all");
  if (!user || fail) return fail ?? apiNotFound();

  const body = await req.json().catch(() => null);
  if (!body) return apiError("درخواست نامعتبر است.");
  const { code, status, note, trackingNo } = body as {
    code?: string; status?: string; note?: string; trackingNo?: string;
  };

  if (!code || !status) return apiError("کد سفارش و وضعیت جدید لازم است.");
  if (!(ALL_STATUSES as readonly string[]).includes(status)) return apiError("وضعیت نامعتبر است.");

  const order = await db.order.findUnique({ where: { code: String(code).toUpperCase().trim() } });
  if (!order) return apiNotFound();

  const oldIndex = ORDER_FLOW.indexOf(order.status as (typeof ORDER_FLOW)[number]);
  const newIndex = ORDER_FLOW.indexOf(status as (typeof ORDER_FLOW)[number]);
  const isTerminal = order.status === "DELIVERED" || order.status === "CANCELED";

  if (order.status === status) return apiError("سفارش از قبل در این وضعیت است.");
  if (isTerminal) return apiError("این سفارش در وضعیت پایانی است و قابل تغییر نیست.");
  if (status === "CANCELED") {
    // لغو از هر وضعیت غیرپایانی مجاز است
  } else if (newIndex === -1 || oldIndex === -1 || newIndex < oldIndex) {
    return apiError("حرکت به عقب در جریان سفارش مجاز نیست.");
  }

  const now = new Date();
  const updated = await db.order.update({
    where: { id: order.id },
    data: {
      status,
      ...(typeof trackingNo === "string" && trackingNo.trim() ? { trackingNo: trackingNo.trim() } : {}),
      ...(status === "SHIPPED" && !order.shippedAt ? { shippedAt: now } : {}),
      ...(status === "DELIVERED" && !order.deliveredAt ? { deliveredAt: now } : {}),
    },
  });

  await logEvent(db, {
    orderId: order.id,
    actorId: user.id,
    actorName: user.fullName,
    actorRole: user.role,
    kind: "STAGE",
    fromStage: order.status,
    toStage: status,
    message: [note?.trim() || STAGE_MESSAGES[status], status === "SHIPPED" && (trackingNo ?? updated.trackingNo) ? `کد رهگیری مرسوله: ${trackingNo ?? updated.trackingNo}` : null]
      .filter(Boolean)
      .join(" — "),
    customerVisible: true,
  });

  await logAction(db, {
    actorId: user.id,
    actorEmail: user.email ?? "",
    action: "order.status_change",
    entityType: "Order",
    entityId: order.code,
    note: `${order.status} → ${status}`,
    ip: getClientIp(req),
  });

  return NextResponse.json({ ok: true, order: { code: updated.code, status: updated.status, trackingNo: updated.trackingNo } });
}
