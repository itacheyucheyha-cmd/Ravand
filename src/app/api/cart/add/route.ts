import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError, CART_COOKIE } from "@/lib/auth";
import { getCart, recalcCart, serializeCart } from "@/lib/cart";
import { text, num, type JsonBody } from "@/lib/form";
import { formLimit } from "@/lib/form-limit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  // بدون کوکی سبد، هر درخواست یک سفارش DRAFT جدید می‌سازد و شمارهٔ سفارش
  // مصرف می‌کند. ۱۲۰ در ساعت یعنی میانگین دو افزودن در دقیقه — برای کاربر
  // واقعی (حتی پشت CGNAT مشترک) دست‌نیافتنی است، برای اسکریپت نه.
  const limited = formLimit(req, "cart-add", 120);
  if (limited) return limited;

  const body = await req.json().catch(() => null);
  if (!body) return apiError("درخواست نامعتبر است.");
  // ورودی نامطمئن: productId عددی/آرایه قبلاً به Prisma می‌رسید و ۵۰۰ می‌داد.
  const raw = body as JsonBody;
  const productId = text(raw.productId, 64);
  const quantity = num(raw.quantity, 1);
  if (!productId) return apiError("محصول مشخص نیست.");

  const product = await db.product.findUnique({ where: { id: productId } });
  if (!product || !product.isActive) return apiError("محصول یافت نشد.", 404);

  const qty = Math.max(1, Math.min(quantity || 1, 99));
  if (product.trackInventory && product.stock < 1) {
    return apiError("موجودی این محصول تمام شده است.");
  }

  const { cart, token } = await getCart(true);
  if (!cart || !token) return apiError("سبد در دسترس نیست.", 500);

  // چک‌اوت اتمیک: کاهش موجودی هنگام افزودن، برگشت هنگام حذف/تخلیه — قاعدهٔ ۱۰
  const existing = cart.items.find((i) => i.productId === productId);

  // بدون تراکنش تعاملی: روی SQLite با بار هم‌زمان، تراکنش‌های تعاملی سریال
  // می‌شوند و از سقف ۵ ثانیه رد می‌کنند → P1008 و ۵۰۰ (سنجیده‌شده: ۱۰ سبد
  // هم‌زمان → ۶ خطا). اینجا فقط یک نوشتنِ تک‌دستوری داریم؛ کنترل قطعی موجودی
  // در callback پرداخت انجام می‌شود، پس تراکنش لازم نیست.
  const fresh = await db.product.findUnique({ where: { id: productId } });
  if (!fresh || !fresh.isActive) return apiError("محصول یافت نشد.", 404);

  // خواندن دوبارهٔ قلم سبد، تا مقدار «موجود» تا حد امکان تازه باشد.
  const current = await db.orderItem.findFirst({ where: { orderId: cart.id, productId } });
  const line = current ?? existing;
  const newQty = (line?.quantity ?? 0) + qty;

  if (fresh.trackInventory && newQty > fresh.stock) {
    return apiError(
      fresh.stock === 0
        ? "موجودی این محصول تمام شده است."
        : `حداکثر ${fresh.stock} عدد از این محصول موجود است.`,
    );
  }

  try {
    if (line) {
      await db.orderItem.update({
        where: { id: line.id },
        data: { quantity: newQty, lineTotal: newQty * line.unitPrice },
      });
    } else {
      await db.orderItem.create({
        data: {
          orderId: cart.id,
          productId: fresh.id,
          titleSnapshot: fresh.title,
          skuSnapshot: fresh.sku,
          unitPrice: fresh.price,
          quantity: qty,
          unit: fresh.unit,
          lineTotal: fresh.price * qty,
          isDigital: fresh.kind === "DIGITAL",
        },
      });
    }
  } catch {
    return apiError("خطا در افزودن به سبد.", 500);
  }

  const saved = await recalcCart(cart.id);
  const res = NextResponse.json({ ok: true, cart: saved ? serializeCart(saved) : null });
  res.cookies.set(CART_COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 30 * 86400 });
  return res;
}
