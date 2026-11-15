import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError, getSessionUser } from "@/lib/auth";
import { getCart, recalcCart, serializeCart } from "@/lib/cart";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return apiError("درخواست نامعتبر است.");
  const {
    buyerName, buyerPhone, buyerEmail, buyerType,
    companyName, nationalId, economicCode, registrationNo, taxpayerId, needsOfficialInvoice,
  } = body as Record<string, string | boolean>;

  const { cart } = await getCart(false);
  if (!cart) return apiError("سبد خرید خالی است.");
  if (cart.items.length === 0) return apiError("سبد خرید خالی است.");

  if (!buyerName?.trim()) return apiError("نام خریدار الزامی است.");
  if (!buyerPhone?.trim() || !/^0\d{10}$|^09\d{9}$/.test(buyerPhone.trim())) {
    return apiError("شمارهٔ تماس معتبر نیست.");
  }

  const type = buyerType === "LEGAL" ? "LEGAL" : "PERSONAL";
  if (type === "LEGAL") {
    if (!companyName?.trim()) return apiError("نام شرکت برای خرید حقوقی الزامی است.");
    if (!nationalId?.trim()) return apiError("شناسهٔ ملی شرکت الزامی است.");
  }

  const user = await getSessionUser();
  let customerId = cart.customerId;
  if (user && !customerId) {
    const customer = await db.customer.findFirst({ where: { userId: user.id } });
    if (customer) customerId = customer.id;
  }

  await db.order.update({
    where: { id: cart.id },
    data: {
      customerId,
      userId: user?.id ?? cart.userId,
      buyerName: buyerName.trim().slice(0, 200),
      buyerPhone: buyerPhone.trim(),
      buyerEmail: (buyerEmail ?? "").trim().slice(0, 254),
      buyerType: type,
      companyName: (companyName ?? "").trim().slice(0, 200),
      nationalId: (nationalId ?? "").trim().slice(0, 20),
      economicCode: (economicCode ?? "").trim().slice(0, 30),
      registrationNo: (registrationNo ?? "").trim().slice(0, 30),
      taxpayerId: (taxpayerId ?? "").trim().slice(0, 50),
      needsOfficialInvoice: Boolean(needsOfficialInvoice),
    },
  });

  const fresh = await recalcCart(cart.id);
  return NextResponse.json({ ok: true, cart: fresh ? serializeCart(fresh) : null });
}
