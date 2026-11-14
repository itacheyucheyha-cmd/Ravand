import { NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";
import { apiError } from "@/lib/auth";
import { getCart, cartTotals } from "@/lib/cart";
import { nextCode, logEvent } from "@/lib/services";

export const dynamic = "force-dynamic";

/** آغاز پرداخت — وضعیت سفارش به PENDING_PAYMENT و ساخت پرداخت با توکن درگاه نمونه */
export async function POST() {
  const { cart } = await getCart(false);
  if (!cart || cart.items.length === 0) return apiError("سبد خرید خالی است.");
  if (!cart.buyerName || !cart.buyerPhone) return apiError("پیش از پرداخت، اطلاعات خریدار را کامل کنید.");
  if (!cart.freightMethod) return apiError("روش ارسال را انتخاب کنید.");

  const totals = cartTotals(cart);
  if (totals.total <= 0) return apiError("مبلغ سفارش معتبر نیست.");

  const code = await nextCode(db, "Payment");
  const token = crypto.randomBytes(16).toString("hex");
  const payment = await db.payment.create({
    data: {
      code,
      orderId: cart.id,
      customerId: cart.customerId,
      userId: cart.userId,
      amount: totals.total,
      status: "PENDING",
      method: "GATEWAY",
      provider: "mock",
      providerRef: token,
      description: `پرداخت سفارش ${cart.code}`,
    },
  });
  await db.order.update({
    where: { id: cart.id },
    data: { status: "PENDING_PAYMENT", ...totals },
  });
  await logEvent(db, {
    orderId: cart.id,
    paymentId: payment.id,
    kind: "PAYMENT_REQUEST",
    message: `درخواست پرداخت ${code} برای سفارش ${cart.code} صادر شد.`,
    payload: { amount: totals.total, payment: code },
  });
  return NextResponse.json({ ok: true, payment: { code, amount: totals.total, token } });
}
