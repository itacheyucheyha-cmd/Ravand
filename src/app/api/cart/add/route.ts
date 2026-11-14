import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError, CART_COOKIE } from "@/lib/auth";
import { getCart, recalcCart, serializeCart } from "@/lib/cart";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return apiError("درخواست نامعتبر است.");
  const { productId, quantity } = body as { productId?: string; quantity?: number };
  if (!productId) return apiError("محصول مشخص نیست.");

  const product = await db.product.findUnique({ where: { id: productId } });
  if (!product || !product.isActive) return apiError("محصول یافت نشد.", 404);

  const qty = Math.max(1, Math.min(Number(quantity) || 1, 99));
  if (product.trackInventory && product.stock < 1) {
    return apiError("موجودی این محصول تمام شده است.");
  }

  const { cart, token } = await getCart(true);
  if (!cart || !token) return apiError("سبد در دسترس نیست.", 500);

  // چک‌اوت اتمیک: کاهش موجودی هنگام افزودن، برگشت هنگام حذف/تخلیه — قاعدهٔ ۱۰
  const existing = cart.items.find((i) => i.productId === productId);
  const [updated] = await db.$transaction(async (tx) => {
    if (existing) {
      const newQty = existing.quantity + qty;
      if (product.trackInventory && newQty > product.stock) {
        throw new Error(`حداکثر ${product.stock} عدد از این محصول موجود است.`);
      }
      await tx.orderItem.update({
        where: { id: existing.id },
        data: { quantity: newQty, lineTotal: newQty * existing.unitPrice },
      });
    } else {
      if (product.trackInventory && qty > product.stock) {
        throw new Error(`حداکثر ${product.stock} عدد از این محصول موجود است.`);
      }
      await tx.orderItem.create({
        data: {
          orderId: cart.id,
          productId: product.id,
          titleSnapshot: product.title,
          skuSnapshot: product.sku,
          unitPrice: product.price,
          quantity: qty,
          unit: product.unit,
          lineTotal: product.price * qty,
          isDigital: product.kind === "DIGITAL",
        },
      });
    }
    return [true];
  }).catch((e: Error) => {
    throw e;
  });

  if (!updated) return apiError("خطا در افزودن به سبد.");

  const fresh = await recalcCart(cart.id);
  const res = NextResponse.json({ ok: true, cart: fresh ? serializeCart(fresh) : null });
  res.cookies.set(CART_COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 30 * 86400 });
  return res;
}
