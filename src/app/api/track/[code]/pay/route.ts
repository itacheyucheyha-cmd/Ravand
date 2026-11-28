import { NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";
import { apiError, apiNotFound } from "@/lib/auth";
import { text, type JsonBody } from "@/lib/form";
import { formLimit } from "@/lib/form-limit";

export const dynamic = "force-dynamic";

/**
 * شروع پرداخت از مسیر پیگیری — درگاه نمونه.
 * دو مسیر: پیش‌پرداخت پروژه (REQ-…) و سفارش فروشگاه (ORD-…).
 */
export async function POST(req: Request, { params }: { params: Promise<{ code: string }> }) {
  // این روت بدون ورود قابل صدا زدن است و هر بار providerRef پرداخت را
  // می‌چرخاند؛ سقف جلوی چرخاندن پیاپی توکن یک سفارش واقعی را می‌گیرد.
  const limited = formLimit(req, "track-pay", 30);
  if (limited) return limited;

  const { code } = await params;
  const c = code.toUpperCase().trim();
  const body = await req.json().catch(() => ({}));
  // ورودی نامطمئن: paymentCode عددی قبلاً به Prisma می‌رسید و ۵۰۰ می‌داد.
  const paymentCode = text((body as JsonBody | null)?.paymentCode, 64);

  const token = crypto.randomBytes(16).toString("hex");

  /* ── سفارش فروشگاه ── */
  if (c.startsWith("ORD")) {
    const order = await db.order.findUnique({ where: { code: c } });
    if (!order) return apiNotFound();
    if (order.status !== "PENDING_PAYMENT") {
      return apiError("این سفارش در انتظار پرداخت نیست.");
    }
    const payment = await db.payment.findFirst({
      where: {
        OR: [{ id: paymentCode ?? "" }, { code: paymentCode ?? "" }],
        orderId: order.id,
        status: "PENDING",
      },
    });
    if (!payment) return apiError("پرداخت در انتظاری برای این سفارش یافت نشد.");
    await db.payment.update({ where: { id: payment.id }, data: { providerRef: token, provider: "mock" } });
    return NextResponse.json({ ok: true, kind: "ORDER", payment: { code: payment.code, amount: payment.amount, token } });
  }

  /* ── پیش‌پرداخت پروژه ── */
  const request = await db.projectRequest.findUnique({
    where: { code: c },
  });
  if (!request) return apiNotFound();

  const payment = await db.payment.findFirst({
    where: {
      OR: [{ id: paymentCode ?? "" }, { code: paymentCode ?? "" }],
      requestId: request.id,
      status: "PENDING",
    },
  });
  if (!payment) return apiError("پرداخت در انتظاری برای این درخواست یافت نشد.");

  await db.payment.update({ where: { id: payment.id }, data: { providerRef: token, provider: "mock" } });
  return NextResponse.json({ ok: true, kind: "REQUEST", payment: { code: payment.code, amount: payment.amount, token } });
}
