import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { CART_COOKIE } from "@/lib/auth";
import { logEvent, nextCode } from "@/lib/services";

export const dynamic = "force-dynamic";

/**
 * بازگشت درگاه نمونه (mock) — شبیه‌سازی زرین‌پال.
 * توکن در providerRef پرداخت ذخیره شده است.
 * دو مسیر: پرداخت سفارش فروشگاه و پیش‌پرداخت پروژه.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token") ?? "";
  const status = url.searchParams.get("status") === "fail" ? "fail" : "ok";

  const payment = await db.payment.findFirst({
    where: { providerRef: token, provider: "mock", status: "PENDING" },
    include: { order: { include: { items: true } }, request: true },
  });

  if (!payment) {
    return NextResponse.redirect(new URL("/#/checkout?state=notfound", url.origin));
  }

  // ── مسیر ۱: پیش‌پرداخت پروژه (بدون سفارش) ──
  if (!payment.order && payment.requestId) {
    const request = payment.request;
    if (status === "ok") {
      await db.$transaction(async (tx) => {
        await tx.payment.update({
          where: { id: payment.id },
          data: {
            status: "PAID",
            paidAt: new Date(),
            referenceId: `MOCK-${Math.floor(Math.random() * 900000 + 100000)}`,
            cardMask: "6037-99**-**-4412",
            verificationCode: `RV-${Math.floor(Math.random() * 900000 + 100000)}`,
          },
        });
      });
      await logEvent(db, {
        requestId: request.id,
        paymentId: payment.id,
        kind: "PAYMENT_PAID",
        message: `پیش‌پرداخت ${payment.code} دریافت شد؛ پروژه وارد مرحلهٔ اجرا می‌شود.`,
        payload: { amount: payment.amount, milestone: payment.milestone },
        customerVisible: true,
      });
      return NextResponse.redirect(new URL(`/#/track/${request.code}?state=paid`, url.origin));
    }
    await db.payment.update({
      where: { id: payment.id },
      data: { status: "FAILED", failedAt: new Date(), failReason: "لغو توسط کاربر در درگاه" },
    });
    return NextResponse.redirect(new URL(`/#/track/${request.code}?state=fail`, url.origin));
  }

  // ── مسیر ۲: سفارش فروشگاه ──
  const order = payment.order;
  if (!order) {
    return NextResponse.redirect(new URL("/#/checkout?state=notfound", url.origin));
  }
  const orderToken = order.cartToken ?? "";

  if (status === "ok") {
    // کاهش اتمیک موجودی (قاعدهٔ ۱۰) + ثبت پرداخت
    try {
      await db.$transaction(async (tx) => {
        for (const item of order.items) {
          if (!item.productId) continue;
          const product = await tx.product.findUnique({ where: { id: item.productId } });
          if (product?.trackInventory) {
            if (product.stock < item.quantity) {
              throw new Error(`موجودی «${item.titleSnapshot}» کافی نیست.`);
            }
            await tx.product.update({
              where: { id: product.id },
              data: { stock: { decrement: item.quantity } },
            });
          }
        }
        await tx.payment.update({
          where: { id: payment.id },
          data: {
            status: "PAID",
            paidAt: new Date(),
            referenceId: `MOCK-${Math.floor(Math.random() * 900000 + 100000)}`,
            cardMask: "6037-99**-**-4412",
            verificationCode: `RV-${Math.floor(Math.random() * 900000 + 100000)}`,
          },
        });
        await tx.order.update({
          where: { id: order.id },
          data: { status: "PROCESSING" },
        });
      });
    } catch {
      await db.payment.update({
        where: { id: payment.id },
        data: { status: "FAILED", failedAt: new Date(), failReason: "موجودی ناکافی هنگام تأیید" },
      });
      return NextResponse.redirect(new URL(`/#/checkout/receipt/${order.code}?t=${orderToken}&state=fail`, url.origin));
    }

    // کارتابل آماده‌سازی سفارش + رویدادها
    const workCode = await nextCode(db, "WorkItem");
    await db.workItem.create({
      data: {
        code: workCode,
        title: `آماده‌سازی سفارش ${order.code}`,
        kind: "ORDER",
        stage: "PROCESSING",
        orderId: order.id,
        paymentId: payment.id,
        priority: "NORMAL",
        instructions: "بسته‌بندی طبق پروتکل و ارسال به آدرس مشتری.",
        status: "OPEN",
      },
    });
    await logEvent(db, {
      orderId: order.id,
      paymentId: payment.id,
      kind: "PAYMENT_PAID",
      message: `پرداخت ${payment.code} تأیید شد؛ سفارش ${order.code} وارد صف آماده‌سازی شد.`,
      payload: { amount: payment.amount, reference: payment.referenceId },
      customerVisible: true,
    });

    const res = NextResponse.redirect(new URL(`/#/checkout/receipt/${order.code}?t=${orderToken}&state=ok`, url.origin));
    res.cookies.set(CART_COOKIE, "", { path: "/", maxAge: 0 });
    return res;
  }

  await db.payment.update({
    where: { id: payment.id },
    data: { status: "FAILED", failedAt: new Date(), failReason: "لغو توسط کاربر در درگاه" },
  });
  return NextResponse.redirect(new URL(`/#/checkout/receipt/${order.code}?t=${orderToken}&state=fail`, url.origin));
}
