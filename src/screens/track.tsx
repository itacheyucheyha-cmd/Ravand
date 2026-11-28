"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { PageHead, Section, Field, CodeChip, Money, StatusChip, Loading, ErrorBox, LinkButton, Reveal } from "@/components/site/ui";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { api, post } from "@/lib/client";
import { navigate, useRoute } from "@/lib/router";
import { useToast } from "@/hooks/use-toast";
import { formatDate, formatDateTime } from "@/lib/format";
import { EVENT_KIND, REQUEST_STAGES, ORDER_STATUS } from "@/lib/labels";
import { useApp } from "@/store/app";
import {
  Search, PackageSearch, CreditCard, BadgeCheck, Cog, Truck, CheckCircle,
  Check, AlertCircle, Clock3, Box, MapPin, Receipt,
} from "@/components/site/icons";

/* ───────────────────────── صفحهٔ جست‌وجوی کد ───────────────────────── */

type DemoData = {
  orders: { code: string; status: string; buyerName: string; total: number }[];
  requests: { code: string; stage: string; title: string }[];
};

export function TrackPage() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const { data: demo } = useQuery({
    queryKey: ["track-demo"],
    queryFn: () => api<DemoData>("/api/track/demo"),
  });

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const value = code.trim().toUpperCase();
    if (!value) {
      setError("کد پیگیری را وارد کنید.");
      return;
    }
    navigate(`/track/${encodeURIComponent(value)}`);
  };

  return (
    <>
      <PageHead
        variant="track"
        kicker="پیگیری"
        title="پیگیری سفارش و درخواست"
        lead="کد پیگیری را وارد کنید؛ وضعیت سفارش فروشگاه یا درخواست ساخت — همراه با رویدادها و پرداخت‌ها — بدون نیاز به ورود نمایش داده می‌شود."
      />
      <Section>
        <div className="mx-auto max-w-xl">
          <Reveal>
            <form onSubmit={submit} noValidate className="card-base p-5 shadow-md md:p-7">
              <Field label="کد پیگیری" error={error} hint="کد سفارش مانند ORD-1405-0005 یا کد درخواست مانند REQ-1405-0002 است.">
                <div className="relative">
                  <Search size={17} className="absolute inset-y-0 start-3.5 my-auto text-muted-foreground" />
                  <Input
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value);
                      if (error) setError("");
                    }}
                    placeholder="ORD-1405-0005"
                    dir="ltr"
                    className="h-12 ps-10 text-start font-mono text-[14px] tracking-wide"
                    aria-label="کد پیگیری"
                  />
                </div>
              </Field>
              <Button type="submit" className="btn-primary mt-5 h-12 w-full px-6 text-[14px]">
                <PackageSearch size={17} />
                پیگیری
              </Button>
            </form>
          </Reveal>

          {/* ── کدهای آزمایشی — همهٔ حالت‌ها ── */}
          {demo && (demo.orders.length > 0 || demo.requests.length > 0) && (
            <Reveal delay={0.12} className="mt-8">
              <div className="card-base p-5 md:p-6">
                <p className="flex items-center gap-2 text-[13.5px] font-extrabold text-heading">
                  <Clock3 size={16} className="text-brand" /> کدهای آزمایشی — برای تست هر وضعیت
                </p>
                <p className="mt-1.5 text-[11.5px] leading-5 text-muted-foreground">
                  روی هر کد کلیک کنید تا صفحهٔ پیگیری همان حالت را ببینید.
                </p>

                {demo.orders.length > 0 && (
                  <div className="mt-4">
                    <p className="mb-2.5 text-[11.5px] font-bold text-muted-foreground">سفارش فروشگاه</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {demo.orders.map((o) => (
                        <button
                          key={o.code}
                          type="button"
                          onClick={() => navigate(`/track/${o.code}`)}
                          className="group flex items-center justify-between gap-2 rounded-xl border border-line bg-surface-2/60 px-3.5 py-2.5 text-start transition-all hover:border-brand/40 hover:bg-brand-subtle/50 hover:shadow-sm"
                        >
                          <span className="font-mono text-[12px] font-bold text-foreground" dir="ltr">{o.code}</span>
                          <StatusChip value={o.status} kind="order" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {demo.requests.length > 0 && (
                  <div className="mt-5">
                    <p className="mb-2.5 text-[11.5px] font-bold text-muted-foreground">درخواست ساخت</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {demo.requests.map((r) => (
                        <button
                          key={r.code}
                          type="button"
                          onClick={() => navigate(`/track/${r.code}`)}
                          className="group flex items-center justify-between gap-2 rounded-xl border border-line bg-surface-2/60 px-3.5 py-2.5 text-start transition-all hover:border-brand/40 hover:bg-brand-subtle/50 hover:shadow-sm"
                        >
                          <span className="font-mono text-[12px] font-bold text-foreground" dir="ltr">{r.code}</span>
                          <StatusChip value={r.stage} kind="request" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Reveal>
          )}

          <Reveal delay={0.2} className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              ["وضعیت لحظه‌ای", "سفارش در کدام ایستگاه است: پرداخت، آماده‌سازی، ارسال یا تحویل — با نوار پیشرفت.", Box],
              ["رویدادهای ثبت‌شده", "هر تغییر مرحله و یادداشتی که برای شما ثبت شده با تاریخ و ساعت.", Clock3],
              ["پرداخت‌ها", "وضعیت پرداخت‌ها؛ اقساط در انتظار همین‌جا قابل پرداخت آنلاین است.", Receipt],
            ].map(([title, desc, Icon]) => {
              const I = Icon as typeof Box;
              return (
                <div key={title as string} className="card-base p-4">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-subtle text-brand"><I size={17} /></span>
                  <p className="mt-3 text-[13px] font-extrabold text-heading">{title as string}</p>
                  <p className="mt-1.5 text-[11.5px] leading-5.5 text-muted-foreground">{desc as string}</p>
                </div>
              );
            })}
          </Reveal>
        </div>
      </Section>
    </>
  );
}

/* ───────────────────────── جزئیات پیگیری ───────────────────────── */

type TrackData =
  | {
      kind: "ORDER";
      order: {
        code: string; status: string; createdAt: string; buyerName: string | null;
        items: { title: string; sku: string; unitPrice: number; quantity: number; unit: string; lineTotal: number; isDigital: boolean }[];
        subtotal: number; servicesTotal: number; shippingCost: number; taxPercent: number; taxAmount: number; total: number;
        freightMethod: string; trackingNo: string; shipProvince: string | null; shipCity: string | null; shippedAt: string | null; deliveredAt: string | null;
      };
      events: TrackEvent[];
      payments: { code: string; amount: number; status: string; milestone: string; description: string; createdAt: string }[];
    }
  | {
      kind: "REQUEST";
      request: {
        code: string; title: string; stage: string; createdAt: string; deadline: string | null;
        service: { title: string; slug: string } | null;
        project: { code: string; title: string; status: string; progressPercent: number; deadline: string | null } | null;
        quantity: number; material: string;
      };
      events: TrackEvent[];
      payments: { code: string; amount: number; status: string; milestone: string; description: string; createdAt: string }[];
    };

export type TrackEvent = {
  id: string;
  actorName: string;
  actorRole: string;
  kind: string;
  fromStage: string;
  toStage: string;
  fromAssigneeName: string;
  toAssigneeName: string;
  message: string;
  payload: string;
  createdAt: string;
};

/** رندر متن تک‌رویداد — مشترک بین پیگیری و کنسول */
export function EventBody({ ev, stages = REQUEST_STAGES }: { ev: TrackEvent; stages?: Record<string, string> }) {
  let payload: Record<string, unknown> = {};
  try {
    payload = ev.payload ? JSON.parse(ev.payload) : {};
  } catch {
    payload = {};
  }
  const amount = Number(payload.amount);

  return (
    <div className="mt-1.5 space-y-1.5 text-[13px] leading-7 text-foreground">
      {ev.kind === "STAGE" && (ev.fromStage || ev.toStage) && (
        <p className="text-[12.5px] text-muted-foreground">
          {stages[ev.fromStage] ?? "—"}
          <span className="mx-2 text-line-strong" aria-hidden="true">→</span>
          {stages[ev.toStage] ?? "—"}
        </p>
      )}
      {ev.kind === "QUOTE" && amount > 0 && (
        <p className="text-[12.5px] text-muted-foreground">
          مبلغ: <Money value={amount} className="font-bold text-foreground" />
          {payload.valid_days ? <span> · اعتبار {new Intl.NumberFormat("fa-IR").format(Number(payload.valid_days))} روز</span> : null}
        </p>
      )}
      {ev.kind === "ASSIGNED" && ev.toAssigneeName && (
        <p className="text-[12.5px] text-muted-foreground">
          مسئول پیگیری: <span className="font-bold text-foreground">{ev.toAssigneeName}</span>
        </p>
      )}
      {ev.message && <p>{ev.message}</p>}
    </div>
  );
}

/** خط زمانی عمودی */
export function Timeline({ children }: { children: React.ReactNode }) {
  return <ol className="border-s-2 border-line">{children}</ol>;
}

export function TimelineItem({ children, accent = false }: { children: React.ReactNode; accent?: boolean }) {
  return (
    <li className="relative ps-6 pb-8 last:pb-0">
      <span
        className={`absolute -start-[9px] top-[7px] h-4 w-4 rounded-full border-2 border-background ${
          accent ? "bg-brand shadow-[0_0_0_4px_var(--brand-subtle)]" : "bg-line-strong"
        }`}
        aria-hidden="true"
      />
      {children}
    </li>
  );
}

/* ── نوار پیشرفت وضعیت سفارش ── */
const ORDER_STEPS: { key: string; label: string; icon: typeof CreditCard }[] = [
  { key: "PENDING_PAYMENT", label: "ثبت و پرداخت", icon: CreditCard },
  { key: "PAID", label: "تأیید پرداخت", icon: BadgeCheck },
  { key: "PROCESSING", label: "آماده‌سازی", icon: Cog },
  { key: "SHIPPED", label: "ارسال", icon: Truck },
  { key: "DELIVERED", label: "تحویل", icon: CheckCircle },
];

function OrderStepper({ status }: { status: string }) {
  if (status === "CANCELED") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-err/30 bg-err-subtle px-5 py-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-err/15 text-err"><AlertCircle size={22} /></span>
        <div>
          <p className="text-[14px] font-extrabold text-err">این سفارش لغو شده است.</p>
          <p className="mt-0.5 text-[12px] text-err/80">جزئیات لغو در رویدادهای پایین ثبت شده است.</p>
        </div>
      </div>
    );
  }

  const currentIdx = Math.max(0, ORDER_STEPS.findIndex((s) => s.key === status));

  return (
    <div className="relative px-2 py-2">
      <div className="absolute start-[10%] end-[10%] top-7 h-1.5 rounded-full bg-surface-3" aria-hidden="true" />
      <motion.div
        className="absolute start-[10%] top-7 h-1.5 rounded-full"
        style={{ background: "linear-gradient(to left, var(--brand), var(--brand-2))" }}
        initial={{ width: 0 }}
        whileInView={{ width: `${(currentIdx / (ORDER_STEPS.length - 1)) * 80}%` }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, ease: "easeOut" }}
        aria-hidden="true"
      />
      <ol className="relative grid grid-cols-5">
        {ORDER_STEPS.map((s, i) => {
          const done = i < currentIdx;
          const current = i === currentIdx;
          return (
            <li key={s.key} className="flex flex-col items-center gap-2.5">
              <motion.span
                initial={{ scale: 0.4, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.15 + i * 0.12, type: "spring", stiffness: 300, damping: 20 }}
                className={`flex h-14 w-14 items-center justify-center rounded-2xl border-2 transition-colors ${
                  done
                    ? "border-brand bg-brand text-primary-foreground shadow-md"
                    : current
                      ? "animate-[rv-pulse-ring_2.2s_ease-out_infinite] border-brand bg-brand-subtle text-brand shadow-lg"
                      : "border-line bg-card text-muted-foreground"
                }`}
              >
                {done ? <Check size={22} /> : <s.icon size={22} />}
              </motion.span>
              <span className={`text-center text-[10px] font-bold leading-4 sm:text-[11.5px] ${current ? "text-brand" : done ? "text-foreground" : "text-muted-foreground"}`}>
                {s.label}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ── صفحهٔ جزئیات ── */
export function TrackDetailPage({ code }: { code: string }) {
  const route = useRoute();
  const { toast } = useToast();
  const { user } = useApp();
  const [paying, setPaying] = useState<string | null>(null);
  const state = route.query.get("state");

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["track", code],
    queryFn: () => api<TrackData>(`/api/track/${encodeURIComponent(code)}`),
    refetchOnMount: "always",
  });

  const pay = async (paymentCode: string) => {
    if (paying) return;
    setPaying(paymentCode);
    try {
      const res = await post<{ ok: boolean; kind: string; payment: { code: string; amount: number; token: string } }>(
        `/api/track/${encodeURIComponent(code)}/pay`,
        { paymentCode },
      );
      navigate(`/gateway?token=${res.payment.token}&amount=${res.payment.amount}&code=${res.payment.code}&back=/track/${code}`);
    } catch (err) {
      toast({ title: "شروع پرداخت ناموفق بود.", description: err instanceof Error ? err.message : "دوباره تلاش کنید." });
    } finally {
      setPaying(null);
    }
  };

  if (isLoading) return <Loading />;
  if (isError || !data) {
    return (
      <Section>
        <div className="mx-auto max-w-2xl">
          <ErrorBox message={error instanceof Error ? error.message : "خطا در دریافت اطلاعات پیگیری."} retry={() => refetch()} />
          <div className="mt-6 text-center">
            <LinkButton to="/track" variant="outline">جست‌وجوی کد دیگر</LinkButton>
          </div>
        </div>
      </Section>
    );
  }

  const payments = data.payments;
  const pendingPayments = payments.filter((p) => p.status === "PENDING");

  const stateBanner = state === "paid" ? (
    <div className="mt-5 flex items-center gap-2.5 rounded-2xl border border-ok/30 bg-ok-subtle px-4 py-3 text-[13px] font-extrabold text-ok" role="status">
      <CheckCircle size={18} /> پرداخت با موفقیت انجام شد.
    </div>
  ) : state === "fail" ? (
    <div className="mt-5 flex items-center gap-2.5 rounded-2xl border border-err/30 bg-err-subtle px-4 py-3 text-[13px] font-extrabold text-err" role="alert">
      <AlertCircle size={18} /> پرداخت ناموفق بود یا لغو شد.
    </div>
  ) : null;

  /* ═══ سفارش فروشگاه ═══ */
  if (data.kind === "ORDER") {
    const o = data.order;
    const fa = (n: number) => new Intl.NumberFormat("fa-IR").format(n);
    return (
      <>
        <PageHead variant="order" kicker={`پیگیری سفارش ${o.code}`} title={o.buyerName ? `سفارش ${o.buyerName}` : "پیگیری سفارش"}>
          {stateBanner}
        </PageHead>

        <Section>
          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            <div className="space-y-6">
              {/* وضعیت */}
              <div className="card-base p-5 shadow-md md:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-[16px] font-extrabold text-heading">وضعیت سفارش</h2>
                  <StatusChip value={o.status} kind="order" live={o.status === "PROCESSING"} />
                </div>
                <div className="mt-7">
                  <OrderStepper status={o.status} />
                </div>
                {o.status === "SHIPPED" && o.trackingNo && (
                  <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-info/30 bg-info-subtle px-4 py-3 text-[13px] font-bold text-info">
                    <Truck size={17} /> کد رهگیری مرسوله: <span className="font-mono" dir="ltr">{o.trackingNo}</span>
                  </div>
                )}
                {o.status === "DELIVERED" && (
                  <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-ok/30 bg-ok-subtle px-4 py-3 text-[13px] font-bold text-ok">
                    <CheckCircle size={17} /> سفارش در تاریخ {formatDate(o.deliveredAt)} تحویل داده شد.
                  </div>
                )}
              </div>

              {/* اقلام */}
              <div className="card-base p-5 md:p-6">
                <h2 className="text-[16px] font-extrabold text-heading">اقلام سفارش</h2>
                <div className="mt-5 overflow-x-auto">
                  <table className="data-table min-w-[520px]">
                    <thead>
                      <tr>
                        <th>کالا</th>
                        <th>تعداد</th>
                        <th>فی واحد</th>
                        <th>جمع</th>
                      </tr>
                    </thead>
                    <tbody>
                      {o.items.map((it, i) => (
                        <tr key={i}>
                          <td>
                            <span className="font-bold text-heading">{it.title}</span>
                            {it.sku && <span className="code-chip ms-2">{it.sku}</span>}
                          </td>
                          <td className="num">{fa(it.quantity)} {it.unit}</td>
                          <td><Money value={it.unitPrice} /></td>
                          <td><Money value={it.lineTotal} className="font-bold" /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <dl className="mt-5 space-y-2 border-t border-line pt-4 text-[13px]">
                  <div className="flex justify-between"><dt className="text-muted-foreground">جمع اقلام</dt><dd><Money value={o.subtotal} /></dd></div>
                  {o.servicesTotal > 0 && <div className="flex justify-between"><dt className="text-muted-foreground">خدمات جانبی</dt><dd><Money value={o.servicesTotal} /></dd></div>}
                  <div className="flex justify-between"><dt className="text-muted-foreground">هزینهٔ ارسال</dt><dd><Money value={o.shippingCost} /></dd></div>
                  <div className="flex justify-between"><dt className="text-muted-foreground">مالیات ({fa(o.taxPercent)}٪)</dt><dd><Money value={o.taxAmount} /></dd></div>
                  <div className="flex justify-between border-t border-line pt-2.5 text-[15px] font-black text-heading"><dt>مبلغ کل</dt><dd className="text-brand"><Money value={o.total} /></dd></div>
                </dl>
              </div>

              {/* رویدادها */}
              <div className="card-base p-5 md:p-6">
                <h2 className="text-[16px] font-extrabold text-heading">روند سفارش</h2>
                <p className="mt-1 text-[12.5px] text-muted-foreground">رویدادهای ثبت‌شده برای این سفارش — به ترتیب وقوع.</p>
                {data.events.length === 0 ? (
                  <p className="mt-6 text-[13px] text-muted-foreground">هنوز رویدادی ثبت نشده است.</p>
                ) : (
                  <div className="mt-6">
                    <Timeline>
                      {[...data.events].reverse().map((ev, i) => (
                        <TimelineItem key={ev.id} accent={i === 0}>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span className="text-[12px] text-muted-foreground">{formatDateTime(ev.createdAt)}</span>
                            <span className="chip">{EVENT_KIND[ev.kind] ?? ev.kind}</span>
                          </div>
                          {ev.actorName && <p className="mt-1 text-[12.5px] font-bold text-heading">{ev.actorName}</p>}
                          <EventBody ev={ev} stages={ORDER_STATUS} />
                        </TimelineItem>
                      ))}
                    </Timeline>
                  </div>
                )}
              </div>

              {/* پرداخت‌ها */}
              <div className="card-base p-5 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-[16px] font-extrabold text-heading">پرداخت‌ها</h2>
                  {pendingPayments.length > 0 && (
                    <span className="chip border-warn/30 bg-warn-subtle text-warn">{fa(pendingPayments.length)} پرداخت در انتظار</span>
                  )}
                </div>
                {payments.length === 0 ? (
                  <p className="mt-5 text-[13px] text-muted-foreground">برای این سفارش پرداختی ثبت نشده است.</p>
                ) : (
                  <div className="mt-5 overflow-x-auto">
                    <table className="data-table min-w-[560px]">
                      <thead>
                        <tr>
                          <th>کد</th>
                          <th>شرح</th>
                          <th>مبلغ</th>
                          <th>وضعیت</th>
                          <th>تاریخ</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {payments.map((p) => (
                          <tr key={p.code}>
                            <td><CodeChip code={p.code} /></td>
                            <td className="max-w-56">{p.milestone || p.description || "—"}</td>
                            <td><Money value={p.amount} className="font-bold" /></td>
                            <td><StatusChip value={p.status} kind="payment" /></td>
                            <td className="text-muted-foreground">{formatDate(p.createdAt)}</td>
                            <td>
                              {p.status === "PENDING" && o.status === "PENDING_PAYMENT" && (
                                <Button
                                  size="sm"
                                  className="btn-primary h-9 px-4 text-[12.5px]"
                                  disabled={paying === p.code}
                                  onClick={() => pay(p.code)}
                                >
                                  {paying === p.code ? "در حال انتقال…" : "پرداخت آنلاین"}
                                </Button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* ستون کنار */}
            <aside className="space-y-6">
              <div className="card-base p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusChip value={o.status} kind="order" live={o.status === "PROCESSING"} />
                  <CodeChip code={o.code} />
                </div>
                <dl className="mt-4 space-y-2.5 text-[13px]">
                  <div className="flex justify-between gap-3 border-b border-line pb-2.5">
                    <dt className="text-muted-foreground">تاریخ ثبت</dt>
                    <dd>{formatDate(o.createdAt)}</dd>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-line pb-2.5">
                    <dt className="text-muted-foreground">خریدار</dt>
                    <dd className="font-bold">{o.buyerName || "—"}</dd>
                  </div>
                  {(o.shipCity || o.shipProvince) && (
                    <div className="flex justify-between gap-3 border-b border-line pb-2.5">
                      <dt className="text-muted-foreground">مقصد ارسال</dt>
                      <dd className="flex items-center gap-1.5 font-bold"><MapPin size={13} className="text-brand" />{o.shipCity || o.shipProvince}</dd>
                    </div>
                  )}
                  {o.freightMethod && (
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted-foreground">شیوهٔ ارسال</dt>
                      <dd className="max-w-[180px] text-end">{o.freightMethod}</dd>
                    </div>
                  )}
                </dl>
              </div>

              {o.status === "PENDING_PAYMENT" && pendingPayments.length > 0 && (
                <div className="rounded-2xl border border-brand/30 bg-brand-subtle p-5">
                  <p className="text-[13.5px] font-extrabold text-brand">این سفارش در انتظار پرداخت است.</p>
                  <p className="mt-2 text-[12.5px] leading-6 text-muted-foreground">
                    برای ورود سفارش به صف آماده‌سازی، مبلغ را از بخش پرداخت‌ها تسویه کنید.
                  </p>
                </div>
              )}

              <div className="rounded-2xl border border-dashed border-line-strong px-5 py-4 text-[12.5px] leading-6 text-muted-foreground">
                سؤالی دربارهٔ این سفارش دارید؟ با کارگاه تماس بگیرید و کد
                <CodeChip code={o.code} /> را بگویید.
              </div>
            </aside>
          </div>
        </Section>
      </>
    );
  }

  /* ═══ درخواست ساخت ═══ */
  const r = data.request;
  return (
    <>
      <PageHead variant="request" kicker={`پیگیری ${r.code}`} title={r.title}>
        {stateBanner}
      </PageHead>

      <Section>
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div>
            <div className="card-base p-5 shadow-md md:p-6">
              <h2 className="text-[16px] font-extrabold text-heading">روند رسیدگی</h2>
              <p className="mt-1 text-[12.5px] text-muted-foreground">رویدادهایی که برای شما ثبت شده‌اند — به ترتیب وقوع.</p>
              {data.events.length === 0 ? (
                <p className="mt-6 text-[13px] text-muted-foreground">هنوز رویدادی ثبت نشده است.</p>
              ) : (
                <div className="mt-6">
                  <Timeline>
                    {[...data.events].reverse().map((ev, i) => (
                      <TimelineItem key={ev.id} accent={i === 0}>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="text-[12px] text-muted-foreground">{formatDateTime(ev.createdAt)}</span>
                          <span className="chip">{EVENT_KIND[ev.kind] ?? ev.kind}</span>
                        </div>
                        {ev.actorName && (
                          <p className="mt-1 text-[12.5px] font-bold text-heading">{ev.actorName}</p>
                        )}
                        <EventBody ev={ev} />
                      </TimelineItem>
                    ))}
                  </Timeline>
                </div>
              )}
            </div>

            <div className="card-base mt-6 p-5 md:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[16px] font-extrabold text-heading">پرداخت‌ها</h2>
                {pendingPayments.length > 0 && (
                  <span className="chip border-warn/30 bg-warn-subtle text-warn">{new Intl.NumberFormat("fa-IR").format(pendingPayments.length)} پرداخت در انتظار</span>
                )}
              </div>
              {payments.length === 0 ? (
                <p className="mt-5 text-[13px] text-muted-foreground">برای این درخواست پرداختی ثبت نشده است.</p>
              ) : (
                <div className="mt-5 overflow-x-auto">
                  <table className="data-table min-w-[560px]">
                    <thead>
                      <tr>
                        <th>کد</th>
                        <th>شرح</th>
                        <th>مبلغ</th>
                        <th>وضعیت</th>
                        <th>تاریخ</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.map((p) => (
                        <tr key={p.code}>
                          <td><CodeChip code={p.code} /></td>
                          <td className="max-w-56">{p.milestone || p.description || "—"}</td>
                          <td><Money value={p.amount} className="font-bold" /></td>
                          <td><StatusChip value={p.status} kind="payment" /></td>
                          <td className="text-muted-foreground">{formatDate(p.createdAt)}</td>
                          <td>
                            {p.status === "PENDING" && (
                              <Button
                                size="sm"
                                className="btn-primary h-9 px-4 text-[12.5px]"
                                disabled={paying === p.code}
                                onClick={() => pay(p.code)}
                              >
                                {paying === p.code ? "در حال انتقال…" : "پرداخت آنلاین"}
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <aside className="space-y-6">
            <div className="card-base p-5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusChip value={r.stage} kind="request" />
                <CodeChip code={r.code} />
              </div>
              <dl className="mt-4 space-y-2.5 text-[13px]">
                <div className="flex justify-between gap-3 border-b border-line pb-2.5">
                  <dt className="text-muted-foreground">تاریخ ثبت</dt>
                  <dd>{formatDate(r.createdAt)}</dd>
                </div>
                {r.deadline && (
                  <div className="flex justify-between gap-3 border-b border-line pb-2.5">
                    <dt className="text-muted-foreground">مهلت تحویل</dt>
                    <dd>{formatDate(r.deadline)}</dd>
                  </div>
                )}
                {r.service && (
                  <div className="flex justify-between gap-3 border-b border-line pb-2.5">
                    <dt className="text-muted-foreground">خدمت</dt>
                    <dd className="text-end">{r.service.title}</dd>
                  </div>
                )}
                {r.material && (
                  <div className="flex justify-between gap-3 border-b border-line pb-2.5">
                    <dt className="text-muted-foreground">متریال</dt>
                    <dd>{r.material}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">تعداد</dt>
                  <dd className="num">{new Intl.NumberFormat("fa-IR").format(r.quantity)}</dd>
                </div>
              </dl>
            </div>

            {r.project && (
              <div className="rounded-2xl border border-brand/30 bg-brand-subtle p-5">
                <p className="text-[13px] font-extrabold text-brand">این درخواست به پروژهٔ ساخت تبدیل شده است.</p>
                <p className="mt-2 text-[14px] font-extrabold text-heading">{r.project.title}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <StatusChip value={r.project.status} kind="project" />
                  <CodeChip code={r.project.code} />
                </div>
                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-[12px] text-muted-foreground">
                    <span>درصد پیشرفت</span>
                    <span className="num font-black text-foreground">{new Intl.NumberFormat("fa-IR").format(r.project.progressPercent)}٪</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full border border-line bg-surface-2">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${r.project.progressPercent}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className="h-full rounded-full"
                      style={{ background: "linear-gradient(to left, var(--brand), var(--brand-2))" }}
                    />
                  </div>
                </div>
                {user && (
                  <LinkButton to={`/portal/projects/${r.project.code}`} variant="outline" className="mt-4 w-full">
                    مشاهده در پرتال
                  </LinkButton>
                )}
              </div>
            )}

            <div className="rounded-2xl border border-dashed border-line-strong px-5 py-4 text-[12.5px] leading-6 text-muted-foreground">
              سؤالی دربارهٔ این درخواست دارید؟ با کارگاه تماس بگیرید و کد
              <CodeChip code={r.code} /> را بگویید.
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
