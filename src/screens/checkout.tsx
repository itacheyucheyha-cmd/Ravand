"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { PageHead, Section, Field, CodeChip, Money, StatusChip, SpecTable, Empty, LinkButton, Loading, ErrorBox, A } from "@/components/site/ui";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { api, post } from "@/lib/client";
import { navigate, useRoute } from "@/lib/router";
import { useToast } from "@/hooks/use-toast";
import { useApp } from "@/store/app";
import { formatDate, formatDateTime } from "@/lib/format";
import { Check, CheckCircle, XCircle, Download, CreditCard, PackageSearch, Store, Lock } from "@/components/site/icons";

type Cart = {
  id: string;
  code: string;
  items: {
    id: string; title: string; sku: string; unitPrice: number; quantity: number; unit: string;
    lineTotal: number; isDigital: boolean; cover: string;
  }[];
  addons: { id: string; serviceId: string; title: string; price: number }[];
  buyerName: string; buyerPhone: string; buyerEmail: string;
  buyerType: "PERSONAL" | "LEGAL";
  companyName: string; nationalId: string; needsOfficialInvoice: boolean;
  shipProvince: string; shipCity: string; shipAddress: string; shipPostalCode: string;
  freightMethod: string; packagingProtocol: string; insuranceRequired: boolean;
  subtotal: number; servicesTotal: number; shippingCost: number; insuranceCost: number;
  discount: number; taxPercent: number; taxAmount: number; total: number;
};

type FreightOption = { key: string; title: string; cost: number };

const fa = (n: number) => new Intl.NumberFormat("fa-IR").format(n);

/* ───────────────────────── ثبت سفارش (۳ مرحله) ───────────────────────── */

export function CheckoutPage() {
  const route = useRoute();
  const { toast } = useToast();
  const { setCartCount } = useApp();
  const queryClient = useQueryClient();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [pending, setPending] = useState(false);

  // مرحلهٔ ۱ — اطلاعات خریدار
  const [legal, setLegal] = useState({
    buyerType: "PERSONAL" as "PERSONAL" | "LEGAL",
    buyerName: "", buyerPhone: "", buyerEmail: "",
    companyName: "", nationalId: "", economicCode: "", registrationNo: "", taxpayerId: "",
    needsOfficialInvoice: false,
  });
  const [legalErrors, setLegalErrors] = useState<Record<string, string>>({});

  // مرحلهٔ ۲ — روش ارسال
  const [freight, setFreight] = useState({
    freightMethod: "",
    province: "", city: "", address: "", postalCode: "",
    packagingProtocol: "", insuranceRequired: false,
  });
  const [freightErrors, setFreightErrors] = useState<Record<string, string>>({});
  const [prefilled, setPrefilled] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["cart"],
    queryFn: () => api<{ cart: Cart | null }>("/api/cart"),
  });

  const freightOptions = useQuery({
    queryKey: ["freight-options"],
    queryFn: () => api<{ options: FreightOption[] }>("/api/checkout/freight"),
  });

  const cart = data?.cart ?? null;

  // پیش‌پر کردن فرم‌ها از سبد سرور
  if (cart && !prefilled) {
    setPrefilled(true);
    setLegal((f) => ({
      ...f,
      buyerType: cart.buyerType ?? f.buyerType,
      buyerName: cart.buyerName || f.buyerName,
      buyerPhone: cart.buyerPhone || f.buyerPhone,
      buyerEmail: cart.buyerEmail || f.buyerEmail,
      companyName: cart.companyName || f.companyName,
      nationalId: cart.nationalId || f.nationalId,
      needsOfficialInvoice: cart.needsOfficialInvoice || f.needsOfficialInvoice,
    }));
    setFreight((f) => ({
      ...f,
      freightMethod: cart.freightMethod || f.freightMethod,
      province: cart.shipProvince || f.province,
      city: cart.shipCity || f.city,
      address: cart.shipAddress || f.address,
      postalCode: cart.shipPostalCode || f.postalCode,
      packagingProtocol: cart.packagingProtocol || f.packagingProtocol,
      insuranceRequired: cart.insuranceRequired || f.insuranceRequired,
    }));
  }

  const applyCart = (fresh: Cart | null | undefined) => {
    if (fresh === undefined) return;
    queryClient.setQueryData(["cart"], { cart: fresh });
    setCartCount((fresh?.items ?? []).reduce((s, i) => s + i.quantity, 0));
  };

  const submitLegal = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (pending) return;
    const errs: Record<string, string> = {};
    if (!legal.buyerName.trim()) errs.buyerName = "نام خریدار الزامی است.";
    if (!legal.buyerPhone.trim() || !/^0\d{10}$/.test(legal.buyerPhone.trim())) errs.buyerPhone = "شمارهٔ تماس معتبر نیست (۱۱ رقم و با ۰).";
    if (legal.buyerType === "LEGAL") {
      if (!legal.companyName.trim()) errs.companyName = "نام شرکت برای خرید حقوقی الزامی است.";
      if (!legal.nationalId.trim()) errs.nationalId = "شناسهٔ ملی شرکت الزامی است.";
    }
    setLegalErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setPending(true);
    try {
      const res = await post<{ ok: boolean; cart: Cart }>("/api/checkout/legal", legal);
      applyCart(res.cart);
      setStep(2);
    } catch (err) {
      toast({ title: "ثبت اطلاعات خریدار ناموفق بود.", description: err instanceof Error ? err.message : "دوباره تلاش کنید." });
    } finally {
      setPending(false);
    }
  };

  const submitFreight = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (pending) return;
    const errs: Record<string, string> = {};
    if (!freight.freightMethod) errs.freightMethod = "یک روش ارسال انتخاب کنید.";
    if (freight.freightMethod && freight.freightMethod !== "pick") {
      if (!freight.province.trim()) errs.province = "استان الزامی است.";
      if (!freight.city.trim()) errs.city = "شهر الزامی است.";
      if (!freight.address.trim()) errs.address = "نشانی پستی الزامی است.";
      if (freight.postalCode.trim() && !/^\d{10}$/.test(freight.postalCode.trim())) errs.postalCode = "کد پستی باید ۱۰ رقم باشد.";
    }
    setFreightErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setPending(true);
    try {
      const res = await post<{ ok: boolean; cart: Cart }>("/api/checkout/freight", {
        freightMethod: freight.freightMethod,
        province: freight.province.trim(),
        city: freight.city.trim(),
        address: freight.address.trim(),
        postalCode: freight.postalCode.trim(),
        packagingProtocol: freight.packagingProtocol.trim(),
        insuranceRequired: freight.insuranceRequired,
      });
      applyCart(res.cart);
      setStep(3);
    } catch (err) {
      toast({ title: "ثبت روش ارسال ناموفق بود.", description: err instanceof Error ? err.message : "دوباره تلاش کنید." });
    } finally {
      setPending(false);
    }
  };

  const startPayment = async () => {
    if (pending) return;
    setPending(true);
    try {
      const res = await post<{ ok: boolean; payment: { code: string; amount: number; token: string } }>("/api/checkout/start");
      navigate(`/gateway?token=${res.payment.token}&amount=${res.payment.amount}&code=${res.payment.code}&back=/checkout`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "دوباره تلاش کنید.";
      toast({ title: "شروع پرداخت ناموفق بود.", description: message });
      if (message.includes("خریدار")) setStep(1);
      else if (message.includes("ارسال")) setStep(2);
    } finally {
      setPending(false);
    }
  };

  const steps: [string, string][] = [
    ["۱", "اطلاعات خریدار"],
    ["۲", "روش ارسال"],
    ["۳", "پرداخت"],
  ];
  const stepState = (n: number) => (n === step ? "active" : n < step ? "done" : "todo");

  return (
    <>
      <PageHead variant="checkout" kicker="ثبت سفارش" title="تکمیل سفارش" lead="در سه مرحله سفارش را نهایی می‌کنید: اطلاعات خریدار، روش ارسال و پرداخت." />
      <Section>
        <div className="mx-auto max-w-4xl">
          {route.query.get("state") === "notfound" && (
            <div className="mb-6">
              <ErrorBox message="نشست پرداخت یافت نشد؛ دوباره تلاش کنید." />
            </div>
          )}

          {isLoading ? (
            <Loading />
          ) : isError ? (
            <ErrorBox message={error instanceof Error ? error.message : "خطا در بارگذاری سبد."} retry={() => refetch()} />
          ) : !cart || cart.items.length === 0 ? (
            <Empty
              title="سبد خرید خالی است"
              sub="پیش از ثبت سفارش، محصولات را از فروشگاه به سبد اضافه کنید."
              action={<LinkButton to="/shop">رفتن به فروشگاه</LinkButton>}
            />
          ) : (
            <div className="grid gap-6 lg:grid-cols-[1fr_330px]">
              <div className="min-w-0">
                {/* ── نشانگر مراحل ── */}
                <ol className="mb-8 flex flex-wrap items-center gap-x-7 gap-y-3 border-b border-line pb-5">
                  {steps.map(([n, label], i) => {
                    const s = stepState(i + 1);
                    return (
                      <li key={label} className="flex items-center gap-2.5">
                        <span
                          className={`num flex h-8 w-8 items-center justify-center rounded-xl border text-[12.5px] font-bold transition-colors ${
                            s === "active"
                              ? "border-brand bg-brand text-primary-foreground shadow-md"
                              : s === "done"
                                ? "border-ok/50 bg-ok-subtle text-ok"
                                : "border-line bg-surface-2 text-muted-foreground"
                          }`}
                        >
                          {s === "done" ? <Check size={15} /> : n}
                        </span>
                        <span
                          className={`text-[13.5px] ${
                            s === "active" ? "font-extrabold text-brand" : s === "done" ? "font-bold text-ok" : "text-muted-foreground"
                          }`}
                        >
                          {label}
                        </span>
                      </li>
                    );
                  })}
                </ol>

                {/* ── مرحلهٔ ۱: اطلاعات خریدار ── */}
                {step === 1 && (
                  <form onSubmit={submitLegal} noValidate className="card-base p-6">
                    <h2 className="text-[16px] font-extrabold text-heading">اطلاعات خریدار</h2>
                    <div className="mt-5">
                      <p className="field-label">نوع خریدار</p>
                      <RadioGroup
                        value={legal.buyerType}
                        onValueChange={(v) => setLegal({ ...legal, buyerType: v as "PERSONAL" | "LEGAL" })}
                        className="mt-2 grid gap-3 sm:grid-cols-2"
                      >
                        {[
                          ["PERSONAL", "حقیقی", "خرید شخصی بدون صورتحساب رسمی"],
                          ["LEGAL", "حقوقی", "شرکت‌ها و نهادها با امکان صورتحساب رسمی"],
                        ].map(([v, t, d]) => (
                          <label
                            key={v}
                            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-all ${
                              legal.buyerType === v ? "border-brand bg-brand-subtle shadow-sm" : "border-line hover:border-line-strong"
                            }`}
                          >
                            <RadioGroupItem value={v} className="mt-1" />
                            <span>
                              <span className="block text-[14px] font-bold text-heading">{t}</span>
                              <span className="mt-0.5 block text-[12px] text-muted-foreground">{d}</span>
                            </span>
                          </label>
                        ))}
                      </RadioGroup>
                    </div>

                    <div className="mt-6 grid gap-5 md:grid-cols-2">
                      <Field label="نام خریدار" required error={legalErrors.buyerName}>
                        <Input
                          value={legal.buyerName}
                          onChange={(e) => setLegal({ ...legal, buyerName: e.target.value })}
                          placeholder="مثلاً: علی رضایی"
                          className="h-11 rounded-xl"
                          autoComplete="name"
                        />
                      </Field>
                      <Field label="شمارهٔ تماس" required error={legalErrors.buyerPhone}>
                        <Input
                          value={legal.buyerPhone}
                          onChange={(e) => setLegal({ ...legal, buyerPhone: e.target.value })}
                          placeholder="09xxxxxxxxx"
                          inputMode="tel"
                          dir="ltr"
                          className="h-11 rounded-xl text-start"
                          autoComplete="tel"
                        />
                      </Field>
                      <div className="md:col-span-2">
                        <Field label="ایمیل" hint="رسید و کد رهگیری به این ایمیل فرستاده می‌شود.">
                          <Input
                            type="email"
                            value={legal.buyerEmail}
                            onChange={(e) => setLegal({ ...legal, buyerEmail: e.target.value })}
                            placeholder="name@example.ir"
                            dir="ltr"
                            className="h-11 rounded-xl text-start"
                            autoComplete="email"
                          />
                        </Field>
                      </div>
                    </div>

                    {legal.buyerType === "LEGAL" && (
                      <div className="mt-6 grid gap-5 border-t border-line pt-6 md:grid-cols-2">
                        <Field label="نام شرکت" required error={legalErrors.companyName}>
                          <Input
                            value={legal.companyName}
                            onChange={(e) => setLegal({ ...legal, companyName: e.target.value })}
                            placeholder="مثلاً: شرکت توسعهٔ صنعت پارس"
                            className="h-11 rounded-xl"
                          />
                        </Field>
                        <Field label="شناسهٔ ملی" required error={legalErrors.nationalId}>
                          <Input
                            value={legal.nationalId}
                            onChange={(e) => setLegal({ ...legal, nationalId: e.target.value })}
                            placeholder="۱۱ رقم"
                            inputMode="numeric"
                            dir="ltr"
                            className="h-11 rounded-xl text-start"
                          />
                        </Field>
                        <Field label="کد اقتصادی">
                          <Input
                            value={legal.economicCode}
                            onChange={(e) => setLegal({ ...legal, economicCode: e.target.value })}
                            dir="ltr"
                            className="h-11 rounded-xl text-start"
                          />
                        </Field>
                        <Field label="شمارهٔ ثبت">
                          <Input
                            value={legal.registrationNo}
                            onChange={(e) => setLegal({ ...legal, registrationNo: e.target.value })}
                            dir="ltr"
                            className="h-11 rounded-xl text-start"
                          />
                        </Field>
                        <div className="md:col-span-2">
                          <Field label="شناسهٔ مالیاتی">
                            <Input
                              value={legal.taxpayerId}
                              onChange={(e) => setLegal({ ...legal, taxpayerId: e.target.value })}
                              dir="ltr"
                              className="h-11 rounded-xl text-start"
                            />
                          </Field>
                        </div>
                      </div>
                    )}

                    <label className="mt-6 flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface-2/50 px-4 py-3.5 transition-colors hover:border-line-strong">
                      <Checkbox
                        checked={legal.needsOfficialInvoice}
                        onCheckedChange={(v) => setLegal({ ...legal, needsOfficialInvoice: v === true })}
                      />
                      <span className="text-[13px] text-foreground">نیازمند صورتحساب رسمی</span>
                    </label>

                    <Button type="submit" disabled={pending} className="btn-primary mt-6 h-12 px-6 text-[14px]">
                      {pending ? "در حال ثبت…" : "مرحلهٔ بعد: روش ارسال"}
                    </Button>
                  </form>
                )}

                {/* ── مرحلهٔ ۲: روش ارسال ── */}
                {step === 2 && (
                  <form onSubmit={submitFreight} noValidate className="card-base p-6">
                    <h2 className="text-[16px] font-extrabold text-heading">روش ارسال</h2>
                    {freightOptions.isLoading ? (
                      <p className="mt-4 text-[13px] text-muted-foreground">در حال دریافت روش‌های ارسال…</p>
                    ) : freightOptions.isError ? (
                      <div className="mt-4">
                        <ErrorBox message="روش‌های ارسال بارگذاری نشد." retry={() => freightOptions.refetch()} />
                      </div>
                    ) : (
                      <RadioGroup
                        value={freight.freightMethod}
                        onValueChange={(v) => setFreight({ ...freight, freightMethod: v })}
                        className="mt-5 grid gap-3 sm:grid-cols-2"
                      >
                        {(freightOptions.data?.options ?? []).map((opt) => (
                          <label
                            key={opt.key}
                            className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-4 transition-all ${
                              freight.freightMethod === opt.key ? "border-brand bg-brand-subtle shadow-sm" : "border-line hover:border-line-strong"
                            }`}
                          >
                            <span className="flex items-center gap-3">
                              <RadioGroupItem value={opt.key} />
                              <span className="text-[13.5px] font-bold text-heading">{opt.title}</span>
                            </span>
                            <span className="text-[13px]">
                              {opt.cost > 0 ? <Money value={opt.cost} className="font-bold text-heading" /> : <span className="font-bold text-ok">رایگان</span>}
                            </span>
                          </label>
                        ))}
                      </RadioGroup>
                    )}
                    {freightErrors.freightMethod && <p className="field-error mt-2">{freightErrors.freightMethod}</p>}

                    {freight.freightMethod && freight.freightMethod !== "pick" && (
                      <div className="mt-6 grid gap-5 border-t border-line pt-6 md:grid-cols-2">
                        <Field label="استان" required error={freightErrors.province}>
                          <Input
                            value={freight.province}
                            onChange={(e) => setFreight({ ...freight, province: e.target.value })}
                            placeholder="مثلاً: سیستان و بلوچستان"
                            className="h-11 rounded-xl"
                          />
                        </Field>
                        <Field label="شهر" required error={freightErrors.city}>
                          <Input
                            value={freight.city}
                            onChange={(e) => setFreight({ ...freight, city: e.target.value })}
                            placeholder="مثلاً: زاهدان"
                            className="h-11 rounded-xl"
                          />
                        </Field>
                        <div className="md:col-span-2">
                          <Field label="نشانی پستی" required error={freightErrors.address}>
                            <Textarea
                              value={freight.address}
                              onChange={(e) => setFreight({ ...freight, address: e.target.value })}
                              placeholder="خیابان، کوچه، پلاک، واحد"
                              rows={2}
                              className="min-h-20 rounded-xl"
                            />
                          </Field>
                        </div>
                        <Field label="کد پستی" error={freightErrors.postalCode} hint="۱۰ رقم">
                          <Input
                            value={freight.postalCode}
                            onChange={(e) => setFreight({ ...freight, postalCode: e.target.value })}
                            placeholder="9813733666"
                            inputMode="numeric"
                            dir="ltr"
                            className="h-11 rounded-xl text-start"
                          />
                        </Field>
                        <Field label="پروتکل بسته‌بندی">
                          <Input
                            value={freight.packagingProtocol}
                            onChange={(e) => setFreight({ ...freight, packagingProtocol: e.target.value })}
                            placeholder="مثلاً: بسته‌بندی ضدضربهٔ دو لایه"
                            className="h-11 rounded-xl"
                          />
                        </Field>
                        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface-2/50 px-4 py-3.5 transition-colors hover:border-line-strong md:col-span-2">
                          <Checkbox
                            checked={freight.insuranceRequired}
                            onCheckedChange={(v) => setFreight({ ...freight, insuranceRequired: v === true })}
                          />
                          <span className="text-[13px] text-foreground">بیمهٔ حمل (۱٪ ارزش کالا)</span>
                        </label>
                      </div>
                    )}

                    {freight.freightMethod === "pick" && (
                      <p className="mt-5 rounded-xl border border-dashed border-line-strong bg-surface-2/50 px-4 py-3 text-[12.5px] leading-6 text-muted-foreground">
                        تحویل حضوری در کارگاه: پارک علم و فناوری سیستان و بلوچستان، زاهدان. پس از آماده‌سازی، با شما هماهنگ می‌کنیم.
                      </p>
                    )}

                    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                      <Button type="submit" disabled={pending} className="btn-primary h-12 px-6 text-[14px]">
                        {pending ? "در حال ثبت…" : "مرحلهٔ بعد: پرداخت"}
                      </Button>
                      <Button type="button" variant="outline" onClick={() => setStep(1)} className="h-12 px-6 text-[14px]">
                        بازگشت
                      </Button>
                    </div>
                  </form>
                )}

                {/* ── مرحلهٔ ۳: بازبینی ── */}
                {step === 3 && (
                  <div className="space-y-6">
                    <div className="card-base p-6">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-[16px] font-extrabold text-heading">بازبینی سفارش</h2>
                        <CodeChip code={cart.code} />
                      </div>

                      <ul className="mt-5 divide-y divide-line">
                        {cart.items.map((it) => (
                          <li key={it.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 text-[13px]">
                            <span className="min-w-0 flex-1">
                              <span className="font-bold text-heading">{it.title}</span>
                              <span className="num ms-2 text-muted-foreground">× {fa(it.quantity)}</span>
                            </span>
                            <Money value={it.lineTotal} className="font-bold" />
                          </li>
                        ))}
                        {cart.addons.map((a) => (
                          <li key={a.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 text-[13px]">
                            <span className="min-w-0 flex-1">
                              <span className="text-foreground">{a.title}</span>
                              <span className="ms-2 text-[11.5px] text-muted-foreground">خدمت تکمیلی</span>
                            </span>
                            <Money value={a.price} className="font-bold" />
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="card-base p-5">
                      <h3 className="text-[14px] font-extrabold text-heading">اطلاعات ثبت‌شده</h3>
                      <div className="mt-3">
                        <SpecTable
                          rows={[
                            ["خریدار", legal.buyerName || cart.buyerName],
                            ["نوع خریدار", cart.buyerType === "LEGAL" ? "حقوقی" : "حقیقی"],
                            ["روش ارسال", freightOptions.data?.options.find((o) => o.key === cart.freightMethod)?.title ?? cart.freightMethod],
                            ["نشانی", cart.freightMethod === "pick" ? "تحویل حضوری در کارگاه" : [cart.shipProvince, cart.shipCity, cart.shipAddress].filter(Boolean).join("، ") || undefined],
                          ]}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ── جمع‌بندی سفارش ── */}
              <aside className="lg:sticky lg:top-32 lg:self-start">
                <div className="card-base p-5 shadow-md">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-[15px] font-extrabold text-heading">جمع سفارش</h2>
                    <CodeChip code={cart.code} />
                  </div>
                  <dl className="mt-4 space-y-2.5 text-[13px]">
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted-foreground">جمع اقلام</dt>
                      <dd><Money value={cart.subtotal} /></dd>
                    </div>
                    {cart.servicesTotal > 0 && (
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">خدمات تکمیلی</dt>
                        <dd><Money value={cart.servicesTotal} /></dd>
                      </div>
                    )}
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted-foreground">هزینهٔ ارسال</dt>
                      <dd className="text-muted-foreground">
                        {cart.shippingCost > 0 ? <Money value={cart.shippingCost} /> : cart.freightMethod ? "رایگان" : "در مرحلهٔ بعد"}
                      </dd>
                    </div>
                    {cart.insuranceCost > 0 && (
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">بیمهٔ حمل</dt>
                        <dd><Money value={cart.insuranceCost} /></dd>
                      </div>
                    )}
                    {cart.discount > 0 && (
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">تخفیف</dt>
                        <dd className="text-ok">− <Money value={cart.discount} /></dd>
                      </div>
                    )}
                    {cart.taxPercent > 0 && (
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">مالیات ({fa(cart.taxPercent)}٪)</dt>
                        <dd><Money value={cart.taxAmount} /></dd>
                      </div>
                    )}
                    <div className="mt-2 flex items-center justify-between gap-3 rounded-xl bg-brand-subtle px-3.5 py-3">
                      <dt className="text-[13.5px] font-extrabold text-heading">جمع کل</dt>
                      <dd><Money value={cart.total} className="text-[17px] font-black text-brand" /></dd>
                    </div>
                  </dl>

                  {step === 3 ? (
                    <>
                      <div className="mt-5 space-y-3">
                        <Button onClick={startPayment} disabled={pending} className="btn-primary h-12 w-full text-[14.5px]">
                          <CreditCard size={17} />
                          {pending ? "در حال انتقال به درگاه…" : "پرداخت و ثبت سفارش"}
                        </Button>
                        <Button type="button" variant="outline" onClick={() => setStep(2)} className="w-full">
                          بازگشت
                        </Button>
                      </div>
                      <p className="mt-4 text-[11.5px] leading-6 text-muted-foreground">
                        پرداخت از طریق درگاه نمونه (شبیه‌ساز) انجام می‌شود؛ هیچ مبلغ واقعی کسر نمی‌شود.
                      </p>
                    </>
                  ) : (
                    <p className="mt-4 text-[11.5px] leading-6 text-muted-foreground">
                      مبلغ نهایی پس از ثبت اطلاعات خریدار و انتخاب روش ارسال محاسبه می‌شود.
                    </p>
                  )}
                </div>
              </aside>
            </div>
          )}
        </div>
      </Section>
    </>
  );
}

/* ───────────────────────── درگاه پرداخت نمونه ───────────────────────── */

export function GatewayPage() {
  const route = useRoute();
  const token = route.query.get("token") ?? "";
  const amount = Number(route.query.get("amount") ?? 0) || 0;
  const code = route.query.get("code") ?? "";
  const back = route.query.get("back") || "/shop";

  return (
    <div className="container-site py-12 md:py-20">
      <div className="mx-auto w-full max-w-md" dir="rtl">
        <div className="overflow-hidden rounded-2xl border border-[#d8d5cc] bg-[#f5f4f0] text-[#1a1a1a] shadow-xl">
          {/* نوار سربرگ درگاه */}
          <div className="relative border-b border-[#d8d5cc] bg-[#ecebe5] px-5 py-4">
            <p className="text-[13.5px] font-bold text-[#1a1a1a]">درگاه پرداخت نمونه — شبیه‌ساز بانکی</p>
            <p className="mt-0.5 text-[11px] text-[#6b6b66]">شبیه‌ساز آزمایشی فبلب روند · SSL</p>
            <span className="absolute end-4 top-4 rounded-full bg-[#1a1a1a] px-2.5 py-1 text-[10.5px] font-bold text-[#f5f4f0]">
              شبیه‌ساز آزمایشی
            </span>
          </div>

          <div className="space-y-5 p-5 md:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-[#d8d5cc] pb-4">
              <div>
                <p className="text-[12px] text-[#6b6b66]">پذیرنده</p>
                <p className="mt-1 text-[13.5px] font-bold">فبلب روند — کارگاه ساخت دیجیتال</p>
              </div>
              <div className="text-end">
                <p className="text-[12px] text-[#6b6b66]">کد پیگیری</p>
                <p className="mt-1 font-mono text-[12.5px]" dir="ltr">{code}</p>
              </div>
            </div>

            <div className="rounded-xl bg-[#ecebe5] px-4 py-4 text-center">
              <p className="text-[12px] text-[#6b6b66]">مبلغ قابل پرداخت</p>
              <p className="num mt-1.5 text-[28px] font-black leading-none">
                {new Intl.NumberFormat("fa-IR").format(amount)}
                <span className="ms-2 text-[14px] font-medium">تومان</span>
              </p>
            </div>

            <div className="rounded-xl border border-[#d8d5cc] bg-[#ecebe5]/60 px-4 py-3 text-[12px] leading-6 text-[#4a4a45]">
              این یک درگاه آزمایشی است؛ هیچ مبلغ واقعی کسر نمی‌شود.
              با انتخاب «پرداخت» تراکنش با وضعیت موفق و با «انصراف» با وضعیت ناموفق ثبت می‌شود.
            </div>

            <div className="grid gap-3">
              <a
                href={`/api/checkout/callback?token=${encodeURIComponent(token)}&status=ok`}
                className="flex h-12 items-center justify-center rounded-xl bg-[#1d7a4f] px-5 text-[14.5px] font-bold text-white shadow-md transition-all hover:brightness-110 active:scale-[0.98]"
              >
                پرداخت
              </a>
              <a
                href={`/api/checkout/callback?token=${encodeURIComponent(token)}&status=fail`}
                className="flex h-12 items-center justify-center rounded-xl bg-[#b3473d] px-5 text-[14.5px] font-bold text-white shadow-md transition-all hover:brightness-110 active:scale-[0.98]"
              >
                انصراف از پرداخت
              </a>
            </div>

            <p className="flex items-center justify-center gap-1.5 border-t border-[#d8d5cc] pt-4 text-[11px] text-[#6b6b66]">
              <Lock size={12} />
              اتصال امن SSL — اطلاعات این شبیه‌ساز جایی ذخیره نمی‌شود.
            </p>
          </div>
        </div>

        <p className="mt-5 text-center text-[12.5px]">
          <A to={back} className="font-bold text-brand transition-colors hover:text-brand-strong">بازگشت به فروشگاه</A>
        </p>
      </div>
    </div>
  );
}

/* ───────────────────────── رسید پرداخت ───────────────────────── */

type ReceiptOrder = {
  code: string;
  status: string;
  buyerName: string; buyerPhone: string; buyerEmail: string;
  buyerType: string; companyName: string;
  shipProvince: string; shipCity: string; shipAddress: string; shipPostalCode: string; freightMethod: string;
  items: { id: string; titleSnapshot: string; skuSnapshot: string; quantity: number; unitPrice: number; lineTotal: number; unit: string }[];
  addons: { id: string; priceSnapshot: number; service: { title: string } | null }[];
  payments: {
    code: string; amount: number; status: string; method: string;
    referenceId: string; cardMask: string; verificationCode: string;
    paidAt: string | null; failedAt: string | null; failReason: string; description: string;
    createdAt: string;
  }[];
  subtotal: number; servicesTotal: number; shippingCost: number; insuranceCost: number;
  taxPercent: number; taxAmount: number; total: number;
  createdAt: string;
};

export function ReceiptPage({ code }: { code: string }) {
  const route = useRoute();
  const t = route.query.get("t") ?? "";
  const state = route.query.get("state");

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["receipt", code, t],
    queryFn: () => api<{ order: ReceiptOrder }>(`/api/checkout/receipt/${encodeURIComponent(code)}?t=${encodeURIComponent(t)}`),
  });

  if (isLoading) return <Loading />;
  if (isError || !data) {
    return (
      <Section>
        <div className="mx-auto max-w-2xl">
          <ErrorBox message={error instanceof Error ? error.message : "دریافت رسید ناموفق بود."} retry={() => refetch()} />
          <div className="mt-6 text-center">
            <LinkButton to="/shop" variant="outline">بازگشت به فروشگاه</LinkButton>
          </div>
        </div>
      </Section>
    );
  }

  const order = data.order;
  const payment =
    order.payments.find((p) => (state === "fail" ? p.status === "FAILED" : p.status === "PAID")) ??
    order.payments[0] ??
    null;
  const failed = state === "fail" || payment?.status === "FAILED";

  if (failed) {
    return (
      <Section>
        <div className="mx-auto max-w-2xl space-y-6">
          <div className="card-base p-6 text-center md:p-8">
            <motion.span
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-err/30 bg-err-subtle text-err"
            >
              <XCircle size={30} />
            </motion.span>
            <p className="mt-4 text-[18px] font-extrabold text-heading">پرداخت انجام نشد</p>
            <div className="mt-4">
              <ErrorBox message={`پرداخت ناموفق بود: ${payment?.failReason || "لغو یا خطای درگاه"}`} />
            </div>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <LinkButton to="/shop">سفارش دوباره از فروشگاه</LinkButton>
              <LinkButton to="/portal" variant="outline">پرتال مشتری</LinkButton>
            </div>
            <p className="mt-5 text-[12.5px] leading-6 text-muted-foreground">
              سبد شما خالی شده است؛ از فروشگاه دوباره سفارش دهید. اگر مبلغی از حساب شما کسر شده، حداکثر تا ۷۲ ساعت بازگشت داده می‌شود.
            </p>
            <p className="mt-3 text-[12px] text-muted-foreground">
              کد سفارش: <CodeChip code={order.code} />
            </p>
          </div>
        </div>
      </Section>
    );
  }

  const freightTitles: Record<string, string> = {
    post: "پست پیشتاز",
    tipax: "تیپاکس",
    pick: "تحویل حضوری در کارگاه",
    zahedan: "پیک موتوری زاهدان",
  };

  return (
    <>
      <PageHead variant="receipt" kicker={`سفارش ${order.code}`} title="رسید پرداخت" lead={`پرداخت سفارش در تاریخ ${formatDateTime(payment?.paidAt ?? order.createdAt)} تأیید شد.`} />
      <Section>
        <div className="mx-auto max-w-3xl space-y-6">
          {/* ── هیرو موفقیت + بلوک تراکنش ── */}
          <div className="card-base overflow-hidden">
            <div className="relative flex flex-col items-center border-b border-line bg-ok-subtle/50 px-6 py-8 text-center">
              <motion.span
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 18 }}
                className="flex h-20 w-20 items-center justify-center rounded-full border border-ok/30 bg-ok-subtle text-ok shadow-lg"
              >
                <CheckCircle size={38} />
              </motion.span>
              <h2 className="mt-4 text-[19px] font-black text-heading">پرداخت موفق</h2>
              <p className="num mt-1 text-[12.5px] text-muted-foreground">{formatDateTime(payment?.paidAt ?? order.createdAt)}</p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                <CodeChip code={order.code} className="!px-3 !py-1.5 !text-[14px] font-bold" />
                <StatusChip value={order.status} kind="order" />
              </div>
            </div>

            {payment && (
              <div className="grid gap-x-8 gap-y-4 p-5 text-[13px] sm:grid-cols-2 md:p-6">
                <div className="flex items-center justify-between gap-3 sm:block">
                  <span className="text-muted-foreground sm:block">مبلغ پرداخت‌شده</span>
                  <Money value={payment.amount} className="text-[16px] font-extrabold text-heading" />
                </div>
                <div className="flex items-center justify-between gap-3 sm:block">
                  <span className="text-muted-foreground sm:block">کد پیگیری بانکی</span>
                  <span className="lnum">{payment.referenceId || "—"}</span>
                </div>
                <div className="flex items-center justify-between gap-3 sm:block">
                  <span className="text-muted-foreground sm:block">شمارهٔ کارت</span>
                  <span className="lnum">{payment.cardMask || "—"}</span>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-xl bg-brand-subtle px-3.5 py-2.5 sm:block sm:rounded-none sm:bg-transparent sm:p-0">
                  <span className="text-muted-foreground sm:block">کد تأیید</span>
                  <span className="code-chip !px-3 !py-1 !text-[14px] font-black !text-brand">{payment.verificationCode || "—"}</span>
                </div>
              </div>
            )}
          </div>

          {/* ── اقلام ── */}
          <div className="card-base p-5 md:p-6">
            <h2 className="text-[15.5px] font-extrabold text-heading">اقلام سفارش</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="data-table min-w-[520px]">
                <thead>
                  <tr>
                    <th className="text-start">محصول</th>
                    <th>تعداد</th>
                    <th>قیمت واحد</th>
                    <th>مبلغ کل</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((it) => (
                    <tr key={it.id}>
                      <td className="font-bold text-heading">{it.titleSnapshot}</td>
                      <td className="num">{fa(it.quantity)}</td>
                      <td><Money value={it.unitPrice} /></td>
                      <td><Money value={it.lineTotal} className="font-bold" /></td>
                    </tr>
                  ))}
                  {order.addons.map((a) => (
                    <tr key={a.id}>
                      <td>
                        <span className="text-heading">{a.service?.title ?? "خدمت تکمیلی"}</span>
                        <span className="ms-2 text-[11.5px] text-muted-foreground">خدمت تکمیلی</span>
                      </td>
                      <td className="num">۱</td>
                      <td><Money value={a.priceSnapshot} /></td>
                      <td><Money value={a.priceSnapshot} className="font-bold" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <dl className="mt-5 space-y-2.5 border-t border-line pt-5 text-[13px]">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">جمع اقلام</dt>
                <dd><Money value={order.subtotal} /></dd>
              </div>
              {order.servicesTotal > 0 && (
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">خدمات تکمیلی</dt>
                  <dd><Money value={order.servicesTotal} /></dd>
                </div>
              )}
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">هزینهٔ ارسال</dt>
                <dd>{order.shippingCost > 0 ? <Money value={order.shippingCost} /> : "رایگان"}</dd>
              </div>
              {order.insuranceCost > 0 && (
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">بیمهٔ حمل</dt>
                  <dd><Money value={order.insuranceCost} /></dd>
                </div>
              )}
              {order.taxPercent > 0 && (
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">مالیات ({fa(order.taxPercent)}٪)</dt>
                  <dd><Money value={order.taxAmount} /></dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-3 rounded-xl bg-brand-subtle px-3.5 py-3">
                <dt className="text-[13.5px] font-extrabold text-heading">جمع کل</dt>
                <dd><Money value={order.total} className="text-[17px] font-black text-brand" /></dd>
              </div>
            </dl>
          </div>

          {/* ── اطلاعات خریدار و ارسال ── */}
          <div className="card-base p-5 md:p-6">
            <h2 className="text-[15.5px] font-extrabold text-heading">اطلاعات خریدار و ارسال</h2>
            <div className="mt-4">
              <SpecTable
                rows={[
                  ["خریدار", order.buyerName],
                  ["نوع خریدار", order.buyerType === "LEGAL" ? "حقوقی" : "حقیقی"],
                  ["شرکت", order.companyName || undefined],
                  ["تلفن", order.buyerPhone || undefined],
                  ["ایمیل", order.buyerEmail || undefined],
                  ["روش ارسال", freightTitles[order.freightMethod] ?? order.freightMethod ?? undefined],
                  [
                    "نشانی",
                    order.freightMethod === "pick"
                      ? "تحویل حضوری در کارگاه"
                      : [order.shipProvince, order.shipCity, order.shipAddress, order.shipPostalCode].filter(Boolean).join("، ") || undefined,
                  ],
                  ["تاریخ سفارش", formatDate(order.createdAt)],
                ]}
              />
            </div>
          </div>

          <div className="no-print flex flex-col justify-center gap-3 sm:flex-row">
            <button type="button" onClick={() => window.print()} className="btn-outline h-11 px-6 text-[14px]">
              <Download size={16} />
              چاپ رسید
            </button>
            <LinkButton to={`/track/${order.code}`} variant="soft">
              <PackageSearch size={16} />
              پیگیری سفارش
            </LinkButton>
            <LinkButton to="/shop">
              <Store size={16} />
              بازگشت به فروشگاه
            </LinkButton>
          </div>
        </div>
      </Section>
    </>
  );
}
