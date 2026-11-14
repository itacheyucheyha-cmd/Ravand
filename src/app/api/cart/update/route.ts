import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError } from "@/lib/auth";
import { getCart, recalcCart, serializeCart } from "@/lib/cart";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return apiError("درخواست نامعتبر است.");
  const { itemId, quantity } = body as { itemId?: string; quantity?: number };

  const { cart } = await getCart(false);
  if (!cart) return NextResponse.json({ cart: null });

  const item = cart.items.find((i) => i.id === itemId);
  if (!item) return apiError("ردیف سبد یافت نشد.", 404);

  if (!quantity || quantity < 1) {
    await db.orderItem.delete({ where: { id: item.id } });
  } else {
    const product = item.productId ? await db.product.findUnique({ where: { id: item.productId } }) : null;
    const qty = Math.min(quantity, 99);
    if (product?.trackInventory && qty > product.stock) {
      return apiError(`حداکثر ${product.stock} عدد موجود است.`);
    }
    await db.orderItem.update({
      where: { id: item.id },
      data: { quantity: qty, lineTotal: qty * item.unitPrice },
    });
  }
  const fresh = await recalcCart(cart.id);
  return NextResponse.json({ ok: true, cart: fresh ? serializeCart(fresh) : null });
}
