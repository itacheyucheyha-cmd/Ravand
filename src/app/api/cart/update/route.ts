import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError } from "@/lib/auth";
import { getCart, recalcCart, serializeCart } from "@/lib/cart";
import { text, num, type JsonBody } from "@/lib/form";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return apiError("درخواست نامعتبر است.");

  // ورودی نامطمئن: quantity="abc" قبلاً Math.min("abc",99)=NaN می‌شد و
  // مستقیم به Prisma می‌رفت → ۵۰۰.
  const raw = body as JsonBody;
  const itemId = text(raw.itemId, 64);
  const qtyNum = num(raw.quantity, Number.NaN);
  if (!Number.isFinite(qtyNum)) return apiError("تعداد نامعتبر است.");

  const { cart } = await getCart(false);
  if (!cart) return NextResponse.json({ cart: null });

  const item = cart.items.find((i) => i.id === itemId);
  if (!item) return apiError("ردیف سبد یافت نشد.", 404);

  if (qtyNum < 1) {
    await db.orderItem.delete({ where: { id: item.id } });
  } else {
    const product = item.productId ? await db.product.findUnique({ where: { id: item.productId } }) : null;
    const qty = Math.min(Math.floor(qtyNum), 99);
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
