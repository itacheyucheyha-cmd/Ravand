import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ user: null });
  const customer = await db.customer.findFirst({ where: { userId: user.id } });
  const cartToken = (await import("next/headers").then((m) => m.cookies())).get("rv_cart")?.value ?? null;
  const cart = cartToken
    ? await db.order.findFirst({
        where: { cartToken, status: "DRAFT" },
        include: { items: true },
      })
    : null;
  return NextResponse.json({
    user,
    customer: customer ? { code: customer.code, displayName: customer.displayName, kind: customer.kind } : null,
    cartCount: cart ? cart.items.reduce((s, i) => s + i.quantity, 0) : 0,
  });
}
