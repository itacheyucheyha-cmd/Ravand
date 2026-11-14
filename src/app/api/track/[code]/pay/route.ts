import { NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";
import { apiError, apiNotFound } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** پرداخت پیش‌پرداخت پروژه از مسیر پیگیری — درگاه نمونه */
export async function POST(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const body = await req.json().catch(() => ({}));
  const { paymentCode } = (body ?? {}) as { paymentCode?: string };

  const request = await db.projectRequest.findUnique({
    where: { code: code.toUpperCase().trim() },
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

  const token = crypto.randomBytes(16).toString("hex");
  await db.payment.update({ where: { id: payment.id }, data: { providerRef: token, provider: "mock" } });
  return NextResponse.json({ ok: true, payment: { code: payment.code, amount: payment.amount, token } });
}
