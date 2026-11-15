import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError } from "@/lib/auth";
import { getCart, recalcCart, serializeCart } from "@/lib/cart";

export const dynamic = "force-dynamic";

const FREIGHT_OPTIONS: Record<string, { title: string; cost: number }> = {
  post: { title: "پست پیشتاز — قرنطینهٔ بسته", cost: 350000 },
  tipax: { title: "تیپاکس — تحویل ۲ روزه", cost: 480000 },
  pick: { title: "تحویل حضوری در کارگاه", cost: 0 },
  zahedan: { title: "پیک موتوری زاهدان", cost: 150000 },
};

export async function GET() {
  return NextResponse.json({
    options: Object.entries(FREIGHT_OPTIONS).map(([key, v]) => ({ key, title: v.title, cost: v.cost })),
  });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return apiError("درخواست نامعتبر است.");
  const { freightMethod, province, city, address, postalCode, packagingProtocol, insuranceRequired } = body as Record<string, string | boolean>;

  const { cart } = await getCart(false);
  if (!cart || cart.items.length === 0) return apiError("سبد خرید خالی است.");

  if (!freightMethod || !FREIGHT_OPTIONS[freightMethod]) return apiError("روش ارسال را انتخاب کنید.");
  const opt = FREIGHT_OPTIONS[freightMethod];
  if (freightMethod !== "pick") {
    if (!province?.trim() || !city?.trim() || !address?.trim()) {
      return apiError("استان، شهر و نشانی تحویل الزامی است.");
    }
    if (postalCode && !/^\d{10}$/.test(postalCode.trim())) {
      return apiError("کد پستی باید ۱۰ رقم باشد.");
    }
  }

  const insurance = Boolean(insuranceRequired);
  // بیمهٔ حمل: ۱٪ ارزش کالا
  const insuranceCost = insurance ? Math.round(cart.subtotal * 0.01) : 0;

  await db.order.update({
    where: { id: cart.id },
    data: {
      shipProvince: (province ?? "").trim().slice(0, 50),
      shipCity: (city ?? "").trim().slice(0, 50),
      shipAddress: (address ?? "").trim().slice(0, 2000),
      shipPostalCode: (postalCode ?? "").trim(),
      freightMethod: opt.title,
      packagingProtocol: (packagingProtocol ?? "").trim().slice(0, 150),
      insuranceRequired: insurance,
      shippingCost: opt.cost,
      insuranceCost,
    },
  });

  const fresh = await recalcCart(cart.id);
  return NextResponse.json({ ok: true, cart: fresh ? serializeCart(fresh) : null });
}
