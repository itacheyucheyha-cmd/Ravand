import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError } from "@/lib/auth";
import { getCart, recalcCart, serializeCart } from "@/lib/cart";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return apiError("درخواست نامعتبر است.");
  const { itemId } = body as { itemId?: string };

  const { cart } = await getCart(false);
  if (!cart) return NextResponse.json({ cart: null });

  const item = cart.items.find((i) => i.id === itemId);
  if (item) {
    await db.orderItem.delete({ where: { id: item.id } });
  }
  const fresh = await recalcCart(cart.id);
  return NextResponse.json({ ok: true, cart: fresh ? serializeCart(fresh) : null });
}
