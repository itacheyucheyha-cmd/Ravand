"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PageHead, Section, CodeChip, Money, StatusChip, SpecTable, Empty, LinkButton, Loading, ErrorBox, A, Field, Counter, LiveBar } from "@/components/site/ui";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api, post } from "@/lib/client";
import { useToast } from "@/hooks/use-toast";
import { useApp } from "@/store/app";
import { formatDate, formatDateTime, formatToman, timeAgo, fileSize } from "@/lib/format";
import { ROLE_TITLES } from "@/lib/permissions";
import { Cog, Box, CreditCard, Receipt, Download, Send, UserRound, Truck, PackageSearch } from "@/components/site/icons";

const fa = (n: number) => new Intl.NumberFormat("fa-IR").format(n);

/* ── گارد ورود ── */
function LoginRequired() {
  return (
    <>
      <PageHead
        kicker="حساب من"
        title="پرتال مشتری"
        lead="پیگیری پروژه‌ها، سفارش‌ها و پرداخت‌های شما در یک‌جا."
        variant="portal"
      />
      <Section>
        <div className="mx-auto max-w-md">
          <Empty
            as="h2"
            title="برای دیدن پرتال وارد شوید"
            sub="با حساب کاربری خود وارد شوید تا سفارش‌ها، پروژه‌ها و رسیدهای پرداختتان را ببینید."
            action={<LinkButton to="/auth">ورود / ثبت‌نام</LinkButton>}
          />
        </div>
      </Section>
    </>
  );
}

/* ───────────────────────── پرتال مشتری ───────────────────────── */

type PortalData = {
  customer: { code: string; displayName: string; kind: string; companyName: string | null } | null;
  projects: {
    code: string; title: string; status: string; priority: string; deadline: string | null;
    progressPercent: number; material: string; manager: { fullName: string } | null; createdAt: string;
  }[];
  orders: {
    code: string; status: string; total: number; createdAt: string; trackingNo: string;
    items: { titleSnapshot: string; quantity: number }[];
  }[];
  payments: { code: string; amount: number; status: string; milestone: string; description: string; createdAt: string; paidAt: string | null }[];
};

function ProgressBar({ percent }: { percent: number }) {
  return <LiveBar label="درصد پیشرفت" value={percent} />;
}

export function PortalPage() {
  const { user, loaded } = useApp();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["portal"],
    queryFn: () => api<PortalData>("/api/portal"),
    enabled: Boolean(user),
  });

  if (!loaded) return <Loading />;
  if (!user) return <LoginRequired />;
  if (isLoading) return <Loading />;
  if (isError || !data) {
    return (
      <Section>
        <div className="mx-auto max-w-2xl">
          <ErrorBox message={error instanceof Error ? error.message : "خطا در بارگذاری پرتال."} retry={() => refetch()} />
        </div>
      </Section>
    );
  }

  const { customer, projects, orders, payments } = data;
  const activeProjects = projects.filter((p) => p.status !== "DELIVERED" && p.status !== "CANCELED").length;
  const pendingPayments = payments.filter((p) => p.status === "PENDING").length;

  const stats: { label: string; value: number; unit: string; icon: typeof Cog }[] = [
    { label: "سفارش‌های فروشگاه", value: orders.length, unit: "سفارش", icon: Box },
    { label: "پروژه‌های فعال", value: activeProjects, unit: "پروژه", icon: Cog },
    { label: "پرداخت‌های در انتظار", value: pendingPayments, unit: "پرداخت", icon: CreditCard },
    { label: "کل پرداخت‌ها", value: payments.length, unit: "پرداخت", icon: Receipt },
  ];

  return (
    <>
      <PageHead variant="portal" kicker="پرتال مشتری" title={`سلام، ${user.fullName}`} lead="پروژه‌های ساخت، سفارش‌های فروشگاه و پرداخت‌های شما در یک نما." />

      {customer && (
        <div className="border-b border-line bg-surface-2/30">
          <div className="container-site flex flex-wrap items-center gap-x-6 gap-y-2 py-4 text-[13px]">
            <span className="font-bold text-heading">{customer.displayName}</span>
            <CodeChip code={customer.code} />
            <span className="chip">{customer.kind === "LEGAL" ? "خریدار حقوقی" : "خریدار حقیقی"}</span>
            {customer.companyName && <span className="text-muted-foreground">{customer.companyName}</span>}
          </div>
        </div>
      )}

      <Section>
        <div className="space-y-14">
          {/* ── نمای کلی ── */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="card-base flex items-center gap-4 p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-subtle text-brand" aria-hidden="true">
                  <s.icon size={20} />
                </span>
                <div>
                  <p className="text-[24px] font-black leading-none text-heading">
                    <Counter value={s.value} />
                    <span className="ms-1.5 text-[12px] font-medium text-muted-foreground">{s.unit}</span>
                  </p>
                  <p className="mt-1.5 text-[12.5px] text-muted-foreground">{s.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* ── پروژه‌ها ── */}
          <div>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="kicker">ساخت</p>
                <h2 className="sec-title mt-2">پروژه‌های ساخت</h2>
              </div>
              <LinkButton to="/request" variant="outline">درخواست ساخت جدید</LinkButton>
            </div>
            {projects.length === 0 ? (
              <Empty
                title="هنوز پروژه‌ای ثبت نشده"
                sub="از فرم درخواست ساخت شروع کنید؛ پس از تأیید و پیش‌پرداخت، پروژهٔ شما اینجا دیده می‌شود."
                action={<LinkButton to="/request">درخواست همکاری</LinkButton>}
              />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {projects.map((p) => (
                  <article key={p.code} className="card-hover flex flex-col bg-card p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <h3 className="text-[15.5px] font-bold leading-7 text-heading">{p.title}</h3>
                      <StatusChip value={p.status} kind="project" />
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <CodeChip code={p.code} />
                      <StatusChip value={p.priority} kind="priority" />
                    </div>
                    <div className="mt-4">
                      <ProgressBar percent={p.progressPercent} />
                    </div>
                    <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-line pt-4 text-[12.5px]">
                      <div className="flex justify-between gap-2">
                        <dt className="text-muted-foreground">مهندس مسئول</dt>
                        <dd className="font-medium">{p.manager?.fullName ?? "—"}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-muted-foreground">مهلت تحویل</dt>
                        <dd className="font-medium">{formatDate(p.deadline)}</dd>
                      </div>
                      {p.material && (
                        <div className="col-span-2 flex justify-between gap-2">
                          <dt className="text-muted-foreground">متریال</dt>
                          <dd className="font-medium">{p.material}</dd>
                        </div>
                      )}
                    </dl>
                    <div className="mt-4 border-t border-line pt-4">
                      <A to={`/portal/projects/${p.code}`} className="link-accent text-[13px]">جزئیات و گفت‌وگو ←</A>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* ── سفارش‌ها ── */}
          <div>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="kicker">فروشگاه</p>
                <h2 className="sec-title mt-2">سفارش‌های فروشگاه</h2>
              </div>
              <LinkButton to="/portal/orders" variant="ghost">جزئیات سفارش‌ها ←</LinkButton>
            </div>
            {orders.length === 0 ? (
              <Empty title="سفارشی ثبت نشده" sub="محصولات فروشگاه متریال و ابزار اینجا جمع می‌شوند." action={<LinkButton to="/shop">رفتن به فروشگاه</LinkButton>} />
            ) : (
              <div className="card-base overflow-x-auto">
                <table className="data-table min-w-[680px]">
                  <thead>
                    <tr>
                      <th>کد</th>
                      <th>وضعیت</th>
                      <th className="text-start">اقلام</th>
                      <th>مبلغ</th>
                      <th>تاریخ</th>
                      <th>رهگیری</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.code}>
                        <td>
                          <A to={`/track/${o.code}`} className="link-accent" aria-label={`پیگیری سفارش ${o.code}`}>
                            <CodeChip code={o.code} />
                          </A>
                        </td>
                        <td><StatusChip value={o.status} kind="order" /></td>
                        <td className="max-w-72">
                          <span className="line-clamp-1">
                            {o.items.map((i) => `${i.titleSnapshot} ×${fa(i.quantity)}`).join("، ") || "—"}
                          </span>
                        </td>
                        <td><Money value={o.total} className="font-bold" /></td>
                        <td className="text-muted-foreground">{formatDate(o.createdAt)}</td>
                        <td>{o.trackingNo ? <span className="lnum">{o.trackingNo}</span> : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* ── پرداخت‌ها ── */}
          <div>
            <div className="mb-6">
              <p className="kicker">مالی</p>
              <h2 className="sec-title mt-2">پرداخت‌ها</h2>
            </div>
            {payments.length === 0 ? (
              <Empty title="پرداختی ثبت نشده" sub="پیش‌پرداخت و اقساط پروژه‌ها و پرداخت سفارش‌های فروشگاه اینجا دیده می‌شود." />
            ) : (
              <div className="card-base overflow-x-auto">
                <table className="data-table min-w-[560px]">
                  <thead>
                    <tr>
                      <th>کد</th>
                      <th className="text-start">شرح</th>
                      <th>مبلغ</th>
                      <th>وضعیت</th>
                      <th>تاریخ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((p) => (
                      <tr key={p.code}>
                        <td><CodeChip code={p.code} /></td>
                        <td className="max-w-64">{p.milestone || p.description || "—"}</td>
                        <td><Money value={p.amount} className="font-bold" /></td>
                        <td><StatusChip value={p.status} kind="payment" /></td>
                        <td className="text-muted-foreground">{formatDate(p.paidAt ?? p.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </Section>
    </>
  );
}

/* ───────────────────────── پروژه در پرتال ───────────────────────── */

type PortalProject = {
  code: string; title: string; status: string; priority: string;
  material: string; dimensions: string; tolerance: string; quantity: number;
  deadline: string | null; progressPercent: number; budget: number; createdAt: string;
  service: { title: string; slug: string } | null;
  manager: { fullName: string; jobTitle: string } | null;
  updates: { id: string; title: string; body: string; stage: string; progressPercent: number; isImportant: boolean; occurredAt: string }[];
  files: { id: string; label: string; originalName: string; version: number; sizeBytes: number; file: string; createdAt: string }[];
  messages: { id: string; body: string; createdAt: string; author: { fullName: string; role: string } }[];
};

export function PortalProjectPage({ code }: { code: string }) {
  const { user, loaded } = useApp();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["portal-project", code],
    queryFn: () => api<{ project: PortalProject }>(`/api/portal/projects/${encodeURIComponent(code)}`),
    enabled: Boolean(user),
  });

  if (!loaded) return <Loading />;
  if (!user) return <LoginRequired />;
  if (isLoading) return <Loading />;
  if (isError || !data) {
    return (
      <Section>
        <div className="mx-auto max-w-2xl">
          <ErrorBox message={error instanceof Error ? error.message : "خطا در بارگذاری پروژه."} retry={() => refetch()} />
          <div className="mt-6 text-center">
            <LinkButton to="/portal" variant="outline">بازگشت به پرتال</LinkButton>
          </div>
        </div>
      </Section>
    );
  }

  const p = data.project;

  const sendMessage = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (sending || !message.trim()) return;
    setSending(true);
    try {
      await post(`/api/portal/projects/${encodeURIComponent(code)}/message`, { body: message.trim() });
      setMessage("");
      await queryClient.invalidateQueries({ queryKey: ["portal-project", code] });
      toast({ title: "پیام ارسال شد." });
    } catch (err) {
      toast({ title: "ارسال پیام ناموفق بود.", description: err instanceof Error ? err.message : "دوباره تلاش کنید." });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <PageHead variant="projects" kicker={`پروژه ${p.code}`} title={p.title}>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <StatusChip value={p.status} kind="project" />
          <StatusChip value={p.priority} kind="priority" />
          <CodeChip code={p.code} />
        </div>
      </PageHead>

      <Section>
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div>
            {/* پیشرفت */}
            <div className="card-base p-5">
              <ProgressBar percent={p.progressPercent} />
            </div>

            <div className="mt-6">
              <Tabs defaultValue="updates">
                <TabsList className="mb-6 flex h-auto w-full flex-wrap gap-1 rounded-xl border border-line bg-surface-2 p-1">
                  {[
                    ["updates", `گزارش‌های پیشرفت (${fa(p.updates.length)})`],
                    ["files", `فایل‌ها (${fa(p.files.length)})`],
                    ["messages", `گفت‌وگو (${fa(p.messages.length)})`],
                  ].map(([v, label]) => (
                    <TabsTrigger
                      key={v}
                      value={v}
                      className="h-9 flex-1 rounded-lg px-3 text-[13px] font-bold data-[state=active]:bg-brand data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm"
                    >
                      {label}
                    </TabsTrigger>
                  ))}
                </TabsList>

                {/* ── گزارش‌ها ── */}
                <TabsContent value="updates">
                  {p.updates.length === 0 ? (
                    <Empty title="هنوز گزارشی ثبت نشده" sub="تیم ساخت پس از هر مرحله، گزارش پیشرفت را اینجا می‌نویسد." />
                  ) : (
                    <ol className="border-s-2 border-line">
                      {[...p.updates].reverse().map((u, i) => (
                        <li key={u.id} className="relative ps-6 pb-8 last:pb-0">
                          <span
                            className={`absolute -start-[9px] top-[7px] h-4 w-4 rounded-full border-2 border-background ${
                              i === 0 ? "bg-brand shadow-[0_0_0_4px_var(--brand-subtle)]" : "bg-line-strong"
                            }`}
                            aria-hidden="true"
                          />
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                            <span className="text-[12px] text-muted-foreground">{formatDateTime(u.occurredAt)}</span>
                            <StatusChip value={u.stage} kind="project" />
                            <span className="num chip">پیشرفت {fa(u.progressPercent)}٪</span>
                            {u.isImportant && <span className="chip border-brand/40 font-bold text-brand">نکتهٔ مهم</span>}
                          </div>
                          <p className="mt-2 text-[14px] font-bold text-heading">{u.title}</p>
                          {u.body && <p className="mt-1 text-[13px] leading-7 text-foreground">{u.body}</p>}
                        </li>
                      ))}
                    </ol>
                  )}
                </TabsContent>

                {/* ── فایل‌ها ── */}
                <TabsContent value="files">
                  {p.files.length === 0 ? (
                    <Empty title="فایلی بارگذاری نشده" sub="نقشه‌ها، گزارش‌های اندازه‌گیری و فایل‌های نهایی پروژه اینجا قرار می‌گیرند." />
                  ) : (
                    <ul className="divide-y divide-line card-base">
                      {p.files.map((f) => (
                        <li key={f.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5 transition-colors hover:bg-surface-2/60">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-subtle text-brand" aria-hidden="true">
                            <Download size={17} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-[13.5px] font-bold text-heading">{f.label}</p>
                            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-muted-foreground">
                              <span className="lnum">{f.originalName}</span>
                              <span>نسخهٔ {fa(f.version)}</span>
                              <span className="num">{fileSize(f.sizeBytes)}</span>
                              <span>{formatDate(f.createdAt)}</span>
                            </p>
                          </div>
                          <a href={f.file} target="_blank" rel="noopener noreferrer" download>
                            <Button variant="outline" size="sm" className="h-9 rounded-xl px-4 text-[12.5px] font-bold">دریافت</Button>
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </TabsContent>

                {/* ── گفت‌وگو ── */}
                <TabsContent value="messages">
                  <div className="space-y-4">
                    <form onSubmit={sendMessage} noValidate className="card-base p-5">
                      <Field label="پیام جدید">
                        <Textarea
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="سؤال یا توضیح خود را بنویسید؛ تیم پروژه پاسخ می‌دهد."
                          rows={3}
                          className="min-h-20 rounded-xl"
                        />
                      </Field>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <Button type="submit" disabled={sending || !message.trim()} className="btn-primary h-10 px-5 text-[13px]">
                          <Send size={15} />
                          {sending ? "در حال ارسال…" : "ارسال پیام"}
                        </Button>
                        <p className="text-[11.5px] text-muted-foreground">یادداشت‌های داخلی تیم برای شما نمایش داده نمی‌شود.</p>
                      </div>
                    </form>

                    {p.messages.length === 0 ? (
                      <Empty title="گفت‌وگویی ثبت نشده" sub="اولین پیام را شما بنویسید." />
                    ) : (
                      <ol className="space-y-3">
                        {[...p.messages].reverse().map((m) => (
                          <li key={m.id} className={`rounded-2xl border p-4 ${m.author.role === "CUSTOMER" ? "border-line bg-card" : "border-line bg-surface-2/60"}`}>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                              <span className="flex items-center gap-1.5 text-[13px] font-bold text-heading">
                                <UserRound size={14} className="text-brand" />
                                {m.author.fullName}
                              </span>
                              <span className="chip">{ROLE_TITLES[m.author.role] ?? m.author.role}</span>
                              <span className="text-[11.5px] text-muted-foreground">{timeAgo(m.createdAt)}</span>
                            </div>
                            <p className="mt-2 text-[13px] leading-7 text-foreground">{m.body}</p>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>

          {/* ── مشخصات پروژه ── */}
          <aside className="space-y-6">
            <div className="card-base p-5">
              <h2 className="text-[14px] font-extrabold text-heading">مشخصات پروژه</h2>
              <div className="mt-3">
                <SpecTable
                  rows={[
                    ["خدمت", p.service?.title],
                    ["متریال", p.material],
                    ["ابعاد", p.dimensions],
                    ["تلرانس", p.tolerance],
                    ["تعداد", fa(p.quantity)],
                    ["بودجه", p.budget ? formatToman(p.budget) : undefined],
                    ["مهلت تحویل", formatDate(p.deadline)],
                    ["شروع", formatDate(p.createdAt)],
                  ]}
                />
              </div>
            </div>

            <div className="card-base p-5">
              <h2 className="text-[14px] font-extrabold text-heading">مسئول پروژه</h2>
              {p.manager ? (
                <div className="mt-3 text-[13px]">
                  <p className="font-bold text-heading">{p.manager.fullName}</p>
                  <p className="mt-1 text-[12px] text-muted-foreground">{p.manager.jobTitle}</p>
                </div>
              ) : (
                <p className="mt-3 text-[12.5px] text-muted-foreground">هنوز مسئول مشخص نشده است.</p>
              )}
            </div>

            <LinkButton to="/portal" variant="outline" className="w-full">بازگشت به پرتال</LinkButton>
          </aside>
        </div>
      </Section>
    </>
  );
}

/* ───────────────────────── سفارش‌های پرتال ───────────────────────── */

type PortalOrders = {
  code: string; status: string; total: number; createdAt: string; trackingNo: string;
  items: { titleSnapshot: string; quantity: number; unitPrice: number; lineTotal: number }[];
  payments: { code: string; status: string; amount: number; referenceId: string }[];
}[];

export function PortalOrdersPage() {
  const { user, loaded } = useApp();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["portal-orders"],
    queryFn: () => api<{ orders: PortalOrders }>("/api/portal/orders"),
    enabled: Boolean(user),
  });

  if (!loaded) return <Loading />;
  if (!user) return <LoginRequired />;
  if (isLoading) return <Loading />;
  if (isError || !data) {
    return (
      <Section>
        <div className="mx-auto max-w-2xl">
          <ErrorBox message={error instanceof Error ? error.message : "خطا در بارگذاری سفارش‌ها."} retry={() => refetch()} />
        </div>
      </Section>
    );
  }

  const orders = data.orders;

  return (
    <>
      <PageHead variant="order" kicker="پرتال مشتری" title="سفارش‌های فروشگاه" lead="اقلام هر سفارش، وضعیت پرداخت و کد رهگیری ارسال." />
      <Section>
        {orders.length === 0 ? (
          <Empty title="سفارشی ثبت نشده" sub="از فروشگاه متریال و ابزار سفارش دهید." action={<LinkButton to="/shop">رفتن به فروشگاه</LinkButton>} />
        ) : (
          <div className="space-y-5">
            {orders.map((o) => {
              const paid = o.payments.find((p) => p.status === "PAID") ?? null;
              return (
                <article key={o.code} className="card-base">
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line px-5 py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <A to={`/track/${o.code}`} className="link-accent" aria-label={`پیگیری سفارش ${o.code}`}>
                        <CodeChip code={o.code} />
                      </A>
                      <StatusChip value={o.status} kind="order" />
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-[12.5px] text-muted-foreground">
                      <span>{formatDate(o.createdAt)}</span>
                      <Money value={o.total} className="text-[14px] font-bold text-heading" />
                    </div>
                  </div>

                  <ul className="divide-y divide-line px-5">
                    {o.items.map((it, i) => (
                      <li key={i} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 text-[13px]">
                        <span className="min-w-0 flex-1">
                          <span className="font-bold text-heading">{it.titleSnapshot}</span>
                          <span className="num ms-2 text-muted-foreground">× {fa(it.quantity)}</span>
                        </span>
                        <Money value={it.lineTotal} />
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line px-5 py-3.5 text-[12.5px]">
                    {paid ? (
                      <span className="flex items-center gap-2">
                        <StatusChip value={paid.status} kind="payment" />
                        <span className="text-muted-foreground">مرجع:</span>
                        <span className="lnum">{paid.referenceId || "—"}</span>
                      </span>
                    ) : (
                      <span className="text-muted-foreground">پرداخت ثبت‌شده‌ای ندارد.</span>
                    )}
                    {o.trackingNo && (
                      <span className="flex items-center gap-2">
                        <Truck size={14} className="text-muted-foreground" />
                        <span className="text-muted-foreground">کد رهگیری پست:</span>
                        <span className="lnum">{o.trackingNo}</span>
                      </span>
                    )}
                    <A to={`/track/${o.code}`} className="link-accent ms-auto inline-flex items-center gap-1 text-[12.5px]">
                      <PackageSearch size={14} />
                      پیگیری سفارش
                    </A>
                  </div>
                </article>
              );
            })}
          </div>
        )}
        <div className="mt-8">
          <LinkButton to="/portal" variant="outline">بازگشت به پرتال</LinkButton>
        </div>
      </Section>
    </>
  );
}
