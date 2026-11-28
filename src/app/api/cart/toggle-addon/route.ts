import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError } from "@/lib/auth";
import { getCart, recalcCart, serializeCart } from "@/lib/cart";
import { text, type JsonBody } from "@/lib/form";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return apiError("درخواست نامعتبر است.");
  const serviceId = text((body as JsonBody).serviceId, 64);
  if (!serviceId) return apiError("خدمت مشخص نیست.");

  const service = await db.addonService.findUnique({ where: { id: serviceId } });
  if (!service || !service.isActive) return apiError("خدمت تکمیلی یافت نشد.", 404);

  const { cart } = await getCart(true);
  if (!cart) return apiError("سبد در دسترس نیست.", 500);

  const existing = cart.addons.find((a) => a.serviceId === serviceId);
  if (existing) {
    await db.orderAddon.delete({ where: { id: existing.id } });
  } else {
    await db.orderAddon.create({
      data: { orderId: cart.id, serviceId, priceSnapshot: service.price },
    });
  }
  const fresh = await recalcCart(cart.id);
  return NextResponse.json({ ok: true, cart: fresh ? serializeCart(fresh) : null });
}
