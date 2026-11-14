import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** رسید سفارش — دسترسی با مالکیت کاربر یا توکن سبد */
export async function GET(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const url = new URL(req.url);
  const token = url.searchParams.get("t");

  const order = await db.order.findUnique({
    where: { code: code.toUpperCase().trim() },
    include: {
      items: true,
      addons: { include: { service: true } },
      payments: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!order) {
    return NextResponse.json({ error: "سفارش یافت نشد." }, { status: 404 });
  }

  const user = await getSessionUser();
  const customer = user ? await db.customer.findFirst({ where: { userId: user.id } }) : null;
  const isOwner =
    (user && (order.userId === user.id || (customer && order.customerId === customer.id))) ||
    (token && order.cartToken === token);

  if (!isOwner) {
    return NextResponse.json({ error: "سفارش یافت نشد." }, { status: 404 });
  }

  return NextResponse.json({ order });
}
