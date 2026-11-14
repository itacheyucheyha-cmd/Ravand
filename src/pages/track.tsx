"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PageHead, Section, Field, CodeChip, Money, StatusChip, Loading, ErrorBox, LinkButton } from "@/components/site/ui";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { api, post } from "@/lib/client";
import { navigate, useRoute } from "@/lib/router";
import { useToast } from "@/hooks/use-toast";
import { formatDate, formatDateTime } from "@/lib/format";
import { EVENT_KIND, REQUEST_STAGES } from "@/lib/labels";
import { useApp } from "@/store/app";

/* ───────────────────────── صفحهٔ جست‌وجوی کد ───────────────────────── */

export function TrackPage() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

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
        kicker="پیگیری"
        title="پیگیری درخواست"
        lead="کد پیگیری درخواست ساخت را وارد کنید؛ وضعیت مرحله، رویدادها و پرداخت‌ها بدون نیاز به ورود نمایش داده می‌شود."
      />
      <Section>
        <div className="mx-auto max-w-xl">
          <form onSubmit={submit} noValidate className="rounded-[4px] border border-line bg-card p-5 md:p-6">
            <Field label="کد پیگیری" error={error} hint="کد مانند REQ-1405-0001 در پیامک یا ایمیل ثبت درخواست آمده است.">
              <Input
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (error) setError("");
                }}
                placeholder="REQ-1405-0001"
                dir="ltr"
                className="h-11 text-start font-mono text-[14px] tracking-wide"
                aria-label="کد پیگیری درخواست"
              />
            </Field>
            <Button type="submit" className="mt-5 h-11 w-full px-6 text-[14px] font-bold">
              پیگیری
            </Button>
          </form>

          <div className="mt-8 grid gap-px overflow-hidden rounded-[4px] border border-line bg-line sm:grid-cols-3">
            {[
              ["مرحلهٔ درخواست", "می‌بینید درخواست در کدام ایستگاه فرایند است: تماس، بررسی DFM، پیشنهاد قیمت یا ساخت."],
              ["رویدادهای ثبت‌شده", "هر تماس، تغییر مرحله و یادداشتی که برای شما ثبت شده با تاریخ و ساعت."],
              ["پرداخت‌ها", "وضعیت پیش‌پرداخت و اقساط؛ پرداخت‌های در انتظار همین‌جا قابل پرداخت آنلاین است."],
            ].map(([title, desc]) => (
              <div key={title} className="bg-card p-4">
                <p className="text-[13.5px] font-bold text-heading">{title}</p>
                <p className="mt-1.5 text-[12px] leading-6 text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>
    </>
  );
}

/* ───────────────────────── جزئیات پیگیری ───────────────────────── */

type TrackData = {
  request: {
    code: string;
    title: string;
    stage: string;
    createdAt: string;
    deadline: string | null;
    service: { title: string; slug: string } | null;
    project: { code: string; title: string; status: string; progressPercent: number; deadline: string | null } | null;
    quantity: number;
    material: string;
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

/** خط زمانی عمودی با مربع نشانه‌گر */
export function Timeline({ children }: { children: React.ReactNode }) {
  return <ol className="border-s-2 border-line">{children}</ol>;
}

export function TimelineItem({ children, accent = false }: { children: React.ReactNode; accent?: boolean }) {
  return (
    <li className="relative ps-5 pb-7 last:pb-0">
      <span
        className={`absolute -start-[7px] top-[7px] h-[10px] w-[10px] border-2 border-background ${accent ? "bg-brand" : "bg-line-strong"}`}
        aria-hidden="true"
      />
      {children}
    </li>
  );
}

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
      const res = await post<{ ok: boolean; payment: { code: string; amount: number; token: string } }>(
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

  const r = data.request;
  const pendingPayments = data.payments.filter((p) => p.status === "PENDING");

  return (
    <>
      <PageHead kicker={`پیگیری ${r.code}`} title={r.title}>
        {state === "paid" && (
          <div className="mt-5 rounded-[4px] border border-ok/40 bg-ok/10 px-4 py-3 text-[13px] font-bold text-ok" role="status">
            پرداخت با موفقیت انجام شد.
          </div>
        )}
        {state === "fail" && (
          <div className="mt-5 rounded-[4px] border border-err/40 bg-err/5 px-4 py-3 text-[13px] font-bold text-err" role="alert">
            پرداخت ناموفق بود یا لغو شد.
          </div>
        )}
      </PageHead>

      <Section>
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          {/* ── ستون اصلی: رویدادها ── */}
          <div>
            <div className="rounded-[4px] border border-line bg-card p-5 md:p-6">
              <h2 className="text-[16px] font-bold text-heading">روند رسیدگی</h2>
              <p className="mt-1 text-[12.5px] text-muted-foreground">رویدادهایی که برای شما ثبت شده‌اند — از جدیدترین به قدیمی نیست؛ به ترتیب وقوع.</p>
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

            {/* ── پرداخت‌ها ── */}
            <div className="mt-6 rounded-[4px] border border-line bg-card p-5 md:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[16px] font-bold text-heading">پرداخت‌ها</h2>
                {pendingPayments.length > 0 && (
                  <span className="chip"><span className="status-sq bg-warn" />{new Intl.NumberFormat("fa-IR").format(pendingPayments.length)} پرداخت در انتظار</span>
                )}
              </div>
              {data.payments.length === 0 ? (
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
                      {data.payments.map((p) => (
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
                                className="h-9 px-4 text-[12.5px] font-bold"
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

          {/* ── ستون کنار: مشخصات ── */}
          <aside className="space-y-6">
            <div className="rounded-[4px] border border-line bg-card p-5">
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
                    <dd className="text-start">{r.service.title}</dd>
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
              <div className="rounded-[4px] border border-brand/40 bg-brand-subtle p-5">
                <p className="text-[13px] font-bold text-brand">این درخواست به پروژهٔ ساخت تبدیل شده است.</p>
                <p className="mt-2 text-[14px] font-bold text-heading">{r.project.title}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <StatusChip value={r.project.status} kind="project" />
                  <CodeChip code={r.project.code} />
                </div>
                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-[12px] text-muted-foreground">
                    <span>درصد پیشرفت</span>
                    <span className="num font-bold text-foreground">{new Intl.NumberFormat("fa-IR").format(r.project.progressPercent)}٪</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-[4px] border border-line bg-surface-2">
                    <div className="h-full bg-brand" style={{ width: `${r.project.progressPercent}%` }} />
                  </div>
                </div>
                {user && (
                  <LinkButton to={`/portal/projects/${r.project.code}`} variant="outline" className="mt-4 w-full">
                    مشاهده در پرتال
                  </LinkButton>
                )}
              </div>
            )}

            <div className="rounded-[4px] border border-dashed border-line-strong px-5 py-4 text-[12.5px] leading-6 text-muted-foreground">
              سؤالی دربارهٔ این درخواست دارید؟ با کارگاه تماس بگیرید و کد
              <CodeChip code={r.code} /> را بگویید.
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
