import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { CART_COOKIE } from "@/lib/auth";
import { getCart, recalcCart, serializeCart } from "@/lib/cart";

export const dynamic = "force-dynamic";

export async function GET() {
  const { cart } = await getCart(false);
  if (!cart) return NextResponse.json({ cart: null });
  const fresh = await recalcCart(cart.id);
  return NextResponse.json({ cart: fresh ? serializeCart(fresh) : null });
}

export async function POST(req: Request) {
  // بدنهٔ خالی = اطمینان از وجود سبد (مثلاً هنگام شروع چک‌اوت)
  void req;
  const { cart, token } = await getCart(true);
  if (!cart || !token) return NextResponse.json({ error: "سبد ساخته نشد." }, { status: 500 });
  const fresh = await recalcCart(cart.id);
  const res = NextResponse.json({ cart: fresh ? serializeCart(fresh) : null });
  res.cookies.set(CART_COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 30 * 86400 });
  return res;
}

export async function DELETE() {
  const { cart } = await getCart(false);
  if (cart) {
    await db.order.delete({ where: { id: cart.id } });
  }
  return NextResponse.json({ ok: true });
}
