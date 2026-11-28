import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError, getSessionUser } from "@/lib/auth";
import { getCart, recalcCart, serializeCart } from "@/lib/cart";
import { text, flag, type JsonBody } from "@/lib/form";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as JsonBody | null;
  if (!body) return apiError("درخواست نامعتبر است.");

  const buyerName = text(body.buyerName, 200);
  const buyerPhone = text(body.buyerPhone);
  const buyerEmail = text(body.buyerEmail, 254);
  const buyerType = text(body.buyerType);
  const companyName = text(body.companyName, 200);
  const nationalId = text(body.nationalId, 20);
  const economicCode = text(body.economicCode, 30);
  const registrationNo = text(body.registrationNo, 30);
  const taxpayerId = text(body.taxpayerId, 50);
  const needsOfficialInvoice = flag(body.needsOfficialInvoice);

  const { cart } = await getCart(false);
  if (!cart) return apiError("سبد خرید خالی است.");
  if (cart.items.length === 0) return apiError("سبد خرید خالی است.");

  if (!buyerName) return apiError("نام خریدار الزامی است.");
  if (!buyerPhone || !/^0\d{10}$|^09\d{9}$/.test(buyerPhone)) {
    return apiError("شمارهٔ تماس معتبر نیست.");
  }

  const type = buyerType === "LEGAL" ? "LEGAL" : "PERSONAL";
  if (type === "LEGAL") {
    if (!companyName) return apiError("نام شرکت برای خرید حقوقی الزامی است.");
    if (!nationalId) return apiError("شناسهٔ ملی شرکت الزامی است.");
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
      buyerName,
      buyerPhone,
      buyerEmail,
      buyerType: type,
      companyName,
      nationalId,
      economicCode,
      registrationNo,
      taxpayerId,
      needsOfficialInvoice,
    },
  });

  const fresh = await recalcCart(cart.id);
  return NextResponse.json({ ok: true, cart: fresh ? serializeCart(fresh) : null });
}
