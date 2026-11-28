import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError } from "@/lib/auth";
import { getCart, recalcCart, serializeCart } from "@/lib/cart";
import { text, flag, type JsonBody } from "@/lib/form";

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
  const body = (await req.json().catch(() => null)) as JsonBody | null;
  if (!body) return apiError("درخواست نامعتبر است.");

  const freightMethod = text(body.freightMethod);
  const province = text(body.province, 50);
  const city = text(body.city, 50);
  const address = text(body.address, 2000);
  const postalCode = text(body.postalCode);
  const packagingProtocol = text(body.packagingProtocol, 150);
  const insuranceRequired = flag(body.insuranceRequired);

  const { cart } = await getCart(false);
  if (!cart || cart.items.length === 0) return apiError("سبد خرید خالی است.");

  if (!freightMethod || !FREIGHT_OPTIONS[freightMethod]) return apiError("روش ارسال را انتخاب کنید.");
  const opt = FREIGHT_OPTIONS[freightMethod];
  if (freightMethod !== "pick") {
    if (!province || !city || !address) {
      return apiError("استان، شهر و نشانی تحویل الزامی است.");
    }
    if (postalCode && !/^\d{10}$/.test(postalCode)) {
      return apiError("کد پستی باید ۱۰ رقم باشد.");
    }
  }

  const insurance = insuranceRequired;
  // بیمهٔ حمل: ۱٪ ارزش کالا
  const insuranceCost = insurance ? Math.round(cart.subtotal * 0.01) : 0;

  await db.order.update({
    where: { id: cart.id },
    data: {
      shipProvince: province,
      shipCity: city,
      shipAddress: address,
      shipPostalCode: postalCode,
      freightMethod: opt.title,
      packagingProtocol,
      insuranceRequired: insurance,
      shippingCost: opt.cost,
      insuranceCost,
    },
  });

  const fresh = await recalcCart(cart.id);
  return NextResponse.json({ ok: true, cart: fresh ? serializeCart(fresh) : null });
}
