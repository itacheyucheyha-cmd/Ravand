import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { CART_COOKIE } from "@/lib/auth";
import { computeTotals } from "@/lib/services";
import crypto from "crypto";

/** سبد = سفارش با وضعیت DRAFT — منبع واحد محاسبهٔ مالیه: computeTotals */
export async function getCart(create = false) {
  const jar = await cookies();
  let token = jar.get(CART_COOKIE)?.value;
  const user = null; // کاربر از getSessionUser در مسیرها تزریق می‌شود

  let cart = token
    ? await db.order.findFirst({
        where: { cartToken: token, status: "DRAFT" },
        include: {
          items: { include: { product: true } },
          addons: { include: { service: true } },
        },
      })
    : null;

  if (!cart && create) {
    if (!token) {
      token = crypto.randomBytes(16).toString("hex");
    }
    const code = await nextOrderCode();
    cart = await db.order.create({
      data: { code, cartToken: token, status: "DRAFT" },
      include: {
        items: { include: { product: true } },
        addons: { include: { service: true } },
      },
    });
  }
  return { cart, token, user };
}

async function nextOrderCode(): Promise<string> {
  const { nextCode } = await import("@/lib/services");
  return nextCode(db, "Order");
}

export function cartTotals(cart: {
  items: { unitPrice: number; quantity: number }[];
  addons: { priceSnapshot: number }[];
  shippingCost: number;
  insuranceCost: number;
  taxPercent: number;
  discount: number;
}) {
  return computeTotals({
    items: cart.items,
    addons: cart.addons.map((a) => ({ price: a.priceSnapshot })),
    shippingCost: cart.shippingCost,
    insuranceCost: cart.insuranceCost,
    taxPercent: cart.taxPercent,
    discount: cart.discount,
  });
}

/** همگام‌سازی ستون‌های مالی سفارش با computeTotals و بازگشت سبد تازه */
export async function recalcCart(orderId: string) {
  const order = await db.order.findUnique({
    where: { id: orderId },
    include: { items: true, addons: true },
  });
  if (!order) return null;
  const totals = computeTotals({
    items: order.items,
    addons: order.addons.map((a) => ({ price: a.priceSnapshot })),
    shippingCost: order.shippingCost,
    insuranceCost: order.insuranceCost,
    taxPercent: order.taxPercent,
    discount: order.discount,
  });
  await db.order.update({ where: { id: orderId }, data: totals });
  return db.order.findUnique({
    where: { id: orderId },
    include: {
      items: { include: { product: true } },
      addons: { include: { service: true } },
    },
  });
}

export function serializeCart(cart: NonNullable<Awaited<ReturnType<typeof recalcCart>>>) {
  return {
    id: cart.id,
    code: cart.code,
    items: cart.items.map((it) => ({
      id: it.id,
      productId: it.productId,
      title: it.titleSnapshot,
      sku: it.skuSnapshot,
      unitPrice: it.unitPrice,
      quantity: it.quantity,
      unit: it.unit,
      lineTotal: it.lineTotal,
      isDigital: it.isDigital,
      cover: it.product?.cover ?? "",
      stock: it.product?.stock ?? 0,
    })),
    addons: cart.addons.map((a) => ({
      id: a.id,
      serviceId: a.serviceId,
      title: a.service.title,
      price: a.priceSnapshot,
    })),
    buyerName: cart.buyerName,
    buyerPhone: cart.buyerPhone,
    buyerEmail: cart.buyerEmail,
    buyerType: cart.buyerType,
    companyName: cart.companyName,
    nationalId: cart.nationalId,
    needsOfficialInvoice: cart.needsOfficialInvoice,
    shipProvince: cart.shipProvince,
    shipCity: cart.shipCity,
    shipAddress: cart.shipAddress,
    shipPostalCode: cart.shipPostalCode,
    freightMethod: cart.freightMethod,
    packagingProtocol: cart.packagingProtocol,
    insuranceRequired: cart.insuranceRequired,
    subtotal: cart.subtotal,
    servicesTotal: cart.servicesTotal,
    shippingCost: cart.shippingCost,
    insuranceCost: cart.insuranceCost,
    discount: cart.discount,
    taxPercent: cart.taxPercent,
    taxAmount: cart.taxAmount,
    total: cart.total,
  };
}

export type SerializedCart = ReturnType<typeof serializeCart>;
