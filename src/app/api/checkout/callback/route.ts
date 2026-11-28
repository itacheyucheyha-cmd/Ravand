import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { CART_COOKIE } from "@/lib/auth";
import { logEvent, nextCode } from "@/lib/services";
import { requestOrigin } from "@/lib/url";

export const dynamic = "force-dynamic";

/**
 * بازگشت درگاه نمونه (mock) — شبیه‌سازی زرین‌پال.
 * توکن در providerRef پرداخت ذخیره شده است.
 * دو مسیر: پرداخت سفارش فروشگاه و پیش‌پرداخت پروژه.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  // مبدأ از هدرها، نه از req.url — وگرنه ریدایرکت به http://0.0.0.0:PORT می‌رود.
  const origin = requestOrigin(req);
  const token = url.searchParams.get("token") ?? "";
  const status = url.searchParams.get("status") === "fail" ? "fail" : "ok";

  // بدون فیلتر وضعیت خوانده می‌شود تا رفرش/بازگشت کاربر از درگاه، رسیدِ
  // سفارشِ قبلاً پرداخت‌شده را ببیند — قبلاً state=notfound می‌گرفت.
  const payment = await db.payment.findFirst({
    where: { providerRef: token, provider: "mock" },
    include: { order: { include: { items: true } }, request: true },
  });

  if (!payment) {
    return NextResponse.redirect(new URL("/#/checkout?state=notfound", origin));
  }

  // پرداخت بسته‌شده (PAID/FAILED/…): فقط هدایت، بدون هیچ اثر جانبی —
  // موجودی دوباره کم نمی‌شود و رویداد/کارتابل تازه ساخته نمی‌شود.
  if (payment.status !== "PENDING") {
    const state = payment.status === "PAID" ? "ok" : "fail";
    if (payment.request) {
      return NextResponse.redirect(new URL(`/#/track/${payment.request.code}?state=${state}`, origin));
    }
    if (payment.order) {
      return NextResponse.redirect(
        new URL(`/#/checkout/receipt/${payment.order.code}?t=${payment.order.cartToken ?? ""}&state=${state}`, origin),
      );
    }
    return NextResponse.redirect(new URL("/#/checkout?state=notfound", origin));
  }

  // ── مسیر ۱: پیش‌پرداخت پروژه (بدون سفارش) ──
  const request = payment.request;
  if (!payment.order && request) {
    if (status === "ok") {
      // تک‌دستور است؛ تراکنش تعاملی فقط ریسک P1008 اضافه می‌کرد.
      await db.payment.update({
        where: { id: payment.id },
        data: {
          status: "PAID",
          paidAt: new Date(),
          referenceId: `MOCK-${Math.floor(Math.random() * 900000 + 100000)}`,
          cardMask: "6037-99**-**-4412",
          verificationCode: `RV-${Math.floor(Math.random() * 900000 + 100000)}`,
        },
      });
      await logEvent(db, {
        requestId: request.id,
        paymentId: payment.id,
        kind: "PAYMENT_PAID",
        message: `پیش‌پرداخت ${payment.code} دریافت شد؛ پروژه وارد مرحلهٔ اجرا می‌شود.`,
        payload: { amount: payment.amount, milestone: payment.milestone },
        customerVisible: true,
      });
      return NextResponse.redirect(new URL(`/#/track/${request.code}?state=paid`, origin));
    }
    await db.payment.update({
      where: { id: payment.id },
      data: { status: "FAILED", failedAt: new Date(), failReason: "لغو توسط کاربر در درگاه" },
    });
    return NextResponse.redirect(new URL(`/#/track/${request.code}?state=fail`, origin));
  }

  // ── مسیر ۲: سفارش فروشگاه ──
  const order = payment.order;
  if (!order) {
    return NextResponse.redirect(new URL("/#/checkout?state=notfound", origin));
  }
  const orderToken = order.cartToken ?? "";

  if (status === "ok") {
    // کاهش موجودی با دستور شرطیِ تک‌مرحله‌ای، نه تراکنش تعاملی.
    // تراکنش تعاملی روی SQLite زیر بار هم‌زمان سریال می‌شد و از سقف ۵ ثانیه
    // رد می‌کرد → P1008؛ catch آن را «موجودی ناکافی» می‌دید و پرداختِ موفق را
    // FAILED می‌کرد. سنجیده‌شده: ۱۰ پرداخت هم‌زمان → ۷ fail + ۳ بی‌وضعیت.
    // updateMany با شرط stock >= qty در سطح یک دستور SQL اتمیک است.
    const applied: { id: string; qty: number }[] = [];
    let short = false;

    for (const item of order.items) {
      if (!item.productId) continue;
      const p = await db.product.findUnique({
        where: { id: item.productId },
        select: { trackInventory: true },
      });
      if (!p?.trackInventory) continue;

      const r = await db.product.updateMany({
        where: { id: item.productId, stock: { gte: item.quantity } },
        data: { stock: { decrement: item.quantity } },
      });
      if (r.count === 0) {
        short = true;
        break;
      }
      applied.push({ id: item.productId, qty: item.quantity });
    }

    if (short) {
      // برگشت کاهش‌های انجام‌شده، تا سبدهای بعدی با موجودی درست ببینند
      for (const a of applied) {
        await db.product
          .update({ where: { id: a.id }, data: { stock: { increment: a.qty } } })
          .catch(() => {});
      }
      await db.payment.update({
        where: { id: payment.id },
        data: { status: "FAILED", failedAt: new Date(), failReason: "موجودی ناکافی هنگام تأیید" },
      });
      // سبد به مشتری برگردد تا بتواند تعداد را کم کند و دوباره تلاش کند
      await db.order.update({ where: { id: order.id }, data: { status: "DRAFT" } });
      return NextResponse.redirect(new URL(`/#/checkout/receipt/${order.code}?t=${orderToken}&state=fail`, origin));
    }

    await db.payment.update({
      where: { id: payment.id },
      data: {
        status: "PAID",
        paidAt: new Date(),
        referenceId: `MOCK-${Math.floor(Math.random() * 900000 + 100000)}`,
        cardMask: "6037-99**-**-4412",
        verificationCode: `RV-${Math.floor(Math.random() * 900000 + 100000)}`,
      },
    });
    await db.order.update({
      where: { id: order.id },
      data: { status: "PROCESSING" },
    });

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

    const res = NextResponse.redirect(new URL(`/#/checkout/receipt/${order.code}?t=${orderToken}&state=ok`, origin));
    res.cookies.set(CART_COOKIE, "", { path: "/", maxAge: 0 });
    return res;
  }

  await db.payment.update({
    where: { id: payment.id },
    data: { status: "FAILED", failedAt: new Date(), failReason: "لغو توسط کاربر در درگاه" },
  });
  // برگرداندن سفارش به DRAFT، وگرنه سبد (که فقط DRAFT را می‌بیند) گم می‌شد و
  // مشتری بعد از لغو در درگاه نمی‌توانست دوباره تلاش کند.
  await db.order.update({ where: { id: order.id }, data: { status: "DRAFT" } });
  return NextResponse.redirect(new URL(`/#/checkout/receipt/${order.code}?t=${orderToken}&state=fail`, origin));
}
