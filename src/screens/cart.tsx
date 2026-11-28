"use client";

import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PageHead, Section, CodeChip, Money, Empty, LinkButton, Loading, ErrorBox } from "@/components/site/ui";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { api, post } from "@/lib/client";
import { navigate } from "@/lib/router";
import { useToast } from "@/hooks/use-toast";
import { useApp } from "@/store/app";
import { ShoppingCart, Plus, Minus, Trash, Sparkles, Box, ArrowLeft, Info } from "@/components/site/icons";

type CartItem = {
  id: string;
  productId: string;
  title: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  unit: string;
  lineTotal: number;
  isDigital: boolean;
  cover: string;
  stock: number;
};

type Cart = {
  id: string;
  code: string;
  items: CartItem[];
  addons: { id: string; serviceId: string; title: string; price: number }[];
  subtotal: number;
  servicesTotal: number;
  shippingCost: number;
  insuranceCost: number;
  discount: number;
  taxPercent: number;
  taxAmount: number;
  total: number;
};

type AddonsData = { addons: { id: string; code: string; title: string; description: string; price: number; order: number }[] };

export function CartPage() {
  const { toast } = useToast();
  const { setCartCount } = useApp();
  const queryClient = useQueryClient();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["cart"],
    queryFn: () => api<{ cart: Cart | null }>("/api/cart"),
  });

  const addons = useQuery({
    queryKey: ["addons"],
    queryFn: () => api<AddonsData>("/api/addons"),
  });

  const cart = data?.cart ?? null;

  // همگام‌سازی شمارندهٔ سبد در هدر
  useEffect(() => {
    if (data?.cart) {
      setCartCount(data.cart.items.reduce((s, i) => s + i.quantity, 0));
    }
  }, [data, setCartCount]);

  const applyCart = (fresh: Cart | null | undefined) => {
    if (fresh === undefined) return;
    queryClient.setQueryData(["cart"], { cart: fresh });
    setCartCount((fresh?.items ?? []).reduce((s, i) => s + i.quantity, 0));
  };

  const mutate = async (path: string, body: Record<string, unknown>, label: string) => {
    try {
      const res = await post<{ ok: boolean; cart: Cart | null }>(path, body);
      applyCart(res.cart);
    } catch (err) {
      toast({ title: label, description: err instanceof Error ? err.message : "دوباره تلاش کنید." });
    }
  };

  const setQty = (item: CartItem, quantity: number) => {
    if (quantity < 1) return;
    void mutate("/api/cart/update", { itemId: item.id, quantity }, "تغییر تعداد ناموفق بود.");
  };

  const fa = (n: number) => new Intl.NumberFormat("fa-IR").format(n);

  if (isLoading) return <Loading />;
  if (isError) {
    return (
      <Section>
        <div className="mx-auto max-w-2xl">
          <ErrorBox message={error instanceof Error ? error.message : "خطا در بارگذاری سبد خرید."} retry={() => refetch()} />
        </div>
      </Section>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <>
        <PageHead variant="cart" kicker="سبد خرید" title="سبد خرید" lead="قیمت‌ها با احتساب مالیات در مرحلهٔ پرداخت نهایی می‌شوند." />
        <Section>
          <div className="mx-auto max-w-xl">
            <Empty
              title="سبد خرید خالی است"
              sub="از فروشگاه متریال و ابزار، محصولات را به سبد اضافه کنید."
              action={<LinkButton to="/shop">رفتن به فروشگاه</LinkButton>}
            />
          </div>
        </Section>
      </>
    );
  }

  const selectedAddonIds = new Set(cart.addons.map((a) => a.serviceId));

  return (
    <>
      <PageHead
        variant="cart"
        kicker="سبد خرید"
        title="سبد خرید"
        lead="قیمت‌ها با احتساب مالیات در مرحلهٔ پرداخت نهایی می‌شوند."
      />
      <Section>
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            {/* ── اقلام سبد ── */}
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2.5 text-[16px] font-extrabold text-heading">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-subtle text-brand" aria-hidden="true">
                    <ShoppingCart size={18} />
                  </span>
                  اقلام سفارش
                  <span className="num text-[12.5px] font-medium text-muted-foreground">({fa(cart.items.length)} قلم)</span>
                </h2>
                <CodeChip code={cart.code} />
              </div>

              <ul className="space-y-3">
                {cart.items.map((item) => (
                  <li key={item.id} className="card-base flex flex-wrap items-center gap-x-5 gap-y-4 p-4 transition-colors hover:border-line-strong">
                    {item.cover ? (
                      <img
                        src={item.cover}
                        alt={item.title}
                        className="h-16 w-16 shrink-0 rounded-xl border border-line object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-line bg-surface-2 text-muted-foreground" aria-hidden="true">
                        <Box size={22} />
                      </span>
                    )}

                    <div className="min-w-[160px] flex-1">
                      <p className="font-bold leading-7 text-heading">{item.title}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11.5px] text-muted-foreground">
                        <CodeChip code={item.sku} />
                        {item.isDigital ? <span className="chip">فایل دیجیتال</span> : <span>هر {item.unit}</span>}
                        <span className="num">فی واحد: <Money value={item.unitPrice} /></span>
                      </div>
                    </div>

                    {/* تعداد */}
                    <div className="inline-flex items-center gap-1 rounded-xl border border-line bg-surface-2/60 p-1" role="group" aria-label={`تعداد ${item.title}`}>
                      <button
                        type="button"
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-card hover:text-brand disabled:opacity-40"
                        onClick={() => setQty(item, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        aria-label={`کاهش تعداد ${item.title}`}
                      >
                        <Minus size={15} />
                      </button>
                      <span className="num w-10 text-center text-[13.5px] font-bold text-heading">
                        {fa(item.quantity)}
                      </span>
                      <button
                        type="button"
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-card hover:text-brand disabled:opacity-40"
                        onClick={() => setQty(item, item.quantity + 1)}
                        disabled={item.stock > 0 && item.quantity >= item.stock}
                        aria-label={`افزایش تعداد ${item.title}`}
                      >
                        <Plus size={15} />
                      </button>
                    </div>

                    {/* مبلغ قلم */}
                    <div className="min-w-28 text-end">
                      <p className="text-[11px] text-muted-foreground">مبلغ کل</p>
                      <Money value={item.lineTotal} className="text-[14.5px] font-extrabold text-heading" />
                    </div>

                    {/* حذف */}
                    <button
                      type="button"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-err transition-colors hover:bg-err-subtle"
                      onClick={() => void mutate("/api/cart/remove", { itemId: item.id }, "حذف قلم ناموفق بود.")}
                      aria-label={`حذف ${item.title} از سبد`}
                    >
                      <Trash size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* ── خدمات تکمیلی ── */}
            <div className="card-base">
              <div className="border-b border-line px-5 py-4">
                <h2 className="flex items-center gap-2 text-[15.5px] font-extrabold text-heading">
                  <Sparkles size={17} className="text-brand-2" /> خدمات تکمیلی سفارش
                </h2>
                <p className="mt-1 text-[12px] text-muted-foreground">در صورت نیاز، به کل سفارش اضافه می‌شوند و در فاکتور جدا دیده می‌شوند.</p>
              </div>
              {addons.isLoading ? (
                <p className="px-5 py-5 text-[13px] text-muted-foreground">در حال بارگذاری خدمات…</p>
              ) : addons.isError ? (
                <p className="px-5 py-5 text-[13px] text-muted-foreground">فهرست خدمات بارگذاری نشد.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {(addons.data?.addons ?? []).map((svc) => {
                    const checked = selectedAddonIds.has(svc.id);
                    return (
                      <li key={svc.id}>
                        <label className="flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 transition-colors hover:bg-surface-2/60">
                          <Checkbox
                            checked={checked}
                            onCheckedChange={() => void mutate("/api/cart/toggle-addon", { serviceId: svc.id }, "تغییر خدمات تکمیلی ناموفق بود.")}
                            aria-label={`افزودن ${svc.title}`}
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block text-[13.5px] font-bold text-heading">{svc.title}</span>
                            <span className="mt-0.5 block text-[12px] leading-6 text-muted-foreground">{svc.description}</span>
                          </span>
                          <Money value={svc.price} className="text-[13.5px] font-bold text-heading" />
                        </label>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* ── جمع‌بندی ── */}
          <aside className="lg:sticky lg:top-32 lg:self-start">
            <div className="card-base p-5 shadow-md">
              <h2 className="text-[15.5px] font-extrabold text-heading">جمع سفارش</h2>
              <dl className="mt-4 space-y-2.5 text-[13px]">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">جمع اقلام</dt>
                  <dd><Money value={cart.subtotal} /></dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">خدمات تکمیلی</dt>
                  <dd>{cart.servicesTotal > 0 ? <Money value={cart.servicesTotal} /> : "—"}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">ارسال</dt>
                  <dd className="text-muted-foreground">
                    {cart.shippingCost > 0 ? <Money value={cart.shippingCost} /> : "در مرحلهٔ بعد"}
                  </dd>
                </div>
                {cart.insuranceCost > 0 && (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">بیمهٔ حمل</dt>
                    <dd><Money value={cart.insuranceCost} /></dd>
                  </div>
                )}
                {cart.discount > 0 && (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">تخفیف</dt>
                    <dd className="text-ok">− <Money value={cart.discount} /></dd>
                  </div>
                )}
                {cart.taxPercent > 0 && (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">مالیات ({fa(cart.taxPercent)}٪)</dt>
                    <dd><Money value={cart.taxAmount} /></dd>
                  </div>
                )}
                <div className="mt-2 flex items-center justify-between gap-3 rounded-xl bg-brand-subtle px-3.5 py-3">
                  <dt className="text-[13.5px] font-extrabold text-heading">جمع کل</dt>
                  <dd><Money value={cart.total} className="text-[16px] font-black text-brand" /></dd>
                </div>
              </dl>

              <div className="mt-5 space-y-3">
                <Button
                  className="btn-primary h-12 w-full text-[14.5px]"
                  onClick={() => navigate("/checkout")}
                  disabled={cart.items.length === 0}
                >
                  ادامهٔ ثبت سفارش
                  <ArrowLeft size={17} />
                </Button>
                <LinkButton to="/shop" variant="outline" className="w-full">ادامهٔ خرید</LinkButton>
              </div>
              <p className="mt-4 flex items-start gap-1.5 text-[11.5px] leading-6 text-muted-foreground">
                <Info size={13} className="mt-1 shrink-0" />
                مبلغ نهایی پس از انتخاب روش ارسال و محاسبهٔ مالیات مشخص می‌شود.
              </p>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
