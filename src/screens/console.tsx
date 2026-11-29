"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PageHead, Section, CodeChip, Money, StatusChip, SpecTable, Empty, LinkButton, Loading, ErrorBox, A, Field, Stagger, StaggerItem, Counter } from "@/components/site/ui";
import { Timeline, TimelineItem, EventBody, type TrackEvent } from "@/screens/track";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { api, post } from "@/lib/client";
import { useRoute } from "@/lib/router";
import { useToast } from "@/hooks/use-toast";
import { useApp } from "@/store/app";
import { usePaletteStore } from "@/store/theme";
import { PALETTES } from "@/lib/palettes";
import { ROLE_TITLES, isStaff } from "@/lib/permissions";
import { formatDate, formatDateTime, formatToman, timeAgo } from "@/lib/format";
import { EVENT_KIND, ORDER_STATUS, PAYMENT_STATUS, PRIORITY, PROJECT_STATUS, REQUEST_STAGES, REQUEST_STAGE_ORDER } from "@/lib/labels";
import {
  CreditCard, Bell, Inbox, Clock, FileText, Workflow, ArrowLeft,
  Palette, Sun, Moon, Check, Users, ShieldCheck, KeyRound, X,
} from "@/components/site/icons";

const fa = (n: number) => new Intl.NumberFormat("fa-IR").format(n);

type StaffMember = { id: string; fullName: string; role: string };

/* ───────────────────────── نگارد و ناوبری مشترک ───────────────────────── */

function NoAccess() {
  return (
    <>
      <PageHead variant="access" kicker="کنسول مدیریت" title="دسترسی محدود" lead="این نما برای پرسنل کارگاه است." />
      <Section>
        <div className="mx-auto max-w-lg">
          <Empty
            as="h2"
            title="دسترسی به این بخش برای نقش شما تعریف نشده است."
            sub="این نما برای پرسنل کارگاه است. اگر نقش شما باید دسترسی داشته باشد، با مدیر سیستم تماس بگیرید."
            action={<LinkButton to="/" variant="outline">صفحهٔ اصلی</LinkButton>}
          />
        </div>
      </Section>
    </>
  );
}

function LoginRequired() {
  return (
    <>
      <PageHead variant="console" kicker="کنسول مدیریت" title="ورود به کنسول" lead="کنسول مدیریت برای پرسنل کارگاه است." />
      <Section>
        <div className="mx-auto max-w-md">
          <Empty
            as="h2"
            title="ابتدا وارد شوید"
            sub="با حساب پرسنلی خود وارد شوید تا کارتابل، درخواست‌ها و گردش کار را ببینید."
            action={<LinkButton to="/auth">ورود / ثبت‌نام</LinkButton>}
          />
        </div>
      </Section>
    </>
  );
}

/** قاب کنسول: نوار ناوبری زیر سربرگ صفحه */
function ConsoleFrame({ children }: { children: React.ReactNode }) {
  const route = useRoute();
  const nav: [string, string][] = [
    ["/console/inbox", "کارتابل"],
    ["/console/requests", "درخواست‌ها"],
    ["/console/orders", "سفارش‌ها"],
    ["/console/workflow", "گردش کار"],
    ["/console", "داشبورد"],
  ];
  const isActive = (to: string) =>
    to === "/console" ? route.path === "/console" || route.path === "/console/" : route.path.startsWith(to);

  return (
    <>
      <nav className="border-b border-line bg-surface-2/40 no-print" aria-label="ناوبری کنسول">
        <div className="container-site flex flex-wrap items-center gap-1.5 py-3">
          {nav.map(([to, label]) => (
            <A
              key={to}
              to={to}
              className={`rounded-full px-4 py-2 text-[13px] font-bold transition-colors ${
                isActive(to)
                  ? "bg-brand-subtle text-brand"
                  : "text-muted-foreground hover:bg-surface-2 hover:text-foreground"
              }`}
            >
              {label}
            </A>
          ))}
        </div>
      </nav>
      {children}
    </>
  );
}

function useStaffGuard() {
  const { user, loaded } = useApp();
  if (!loaded) return { state: "loading" as const };
  if (!user) return { state: "login" as const };
  if (!isStaff(user.role)) return { state: "noaccess" as const };
  return { state: "ok" as const, user };
}

function Guarded({ children }: { children: React.ReactNode }) {
  const g = useStaffGuard();
  if (g.state === "loading") return <Loading />;
  if (g.state === "login") return <LoginRequired />;
  if (g.state === "noaccess") return <NoAccess />;
  return <ConsoleFrame>{children}</ConsoleFrame>;
}

/** سوییچ دامنه/زبانهٔ دوبخشی ساده */
function ScopeToggle({ value, onChange, options }: {
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}) {
  return (
    <div className="inline-flex gap-1 rounded-full border border-line bg-surface-2 p-1" role="tablist">
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          role="tab"
          aria-selected={value === v}
          onClick={() => onChange(v)}
          className={`h-9 rounded-full px-5 text-[13px] font-bold transition-colors ${
            value === v ? "bg-brand text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/* ───────────────────────── داشبورد کنسول ───────────────────────── */

type ConsoleData = {
  stats: {
    openItems: number; myItems: number; pendingPayments: number; unreadContacts: number;
    stages: Record<string, number>;
  };
  recentOrders: { code: string; status: string; total: number; createdAt: string; buyerName: string }[];
};

export function ConsolePage() {
  const { user, loaded } = useApp();
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["console"],
    queryFn: () => api<ConsoleData>("/api/console"),
    enabled: Boolean(user && isStaff(user.role)),
  });

  if (!loaded) return <Loading />;
  if (!user) return <LoginRequired />;
  if (!isStaff(user.role)) return <NoAccess />;
  if (isLoading) return <Loading />;
  if (isError || !data) {
    return (
      <Section>
        <div className="mx-auto max-w-2xl">
          <ErrorBox message={error instanceof Error ? error.message : "خطا در بارگذاری داشبورد."} retry={() => refetch()} />
        </div>
      </Section>
    );
  }

  const { stats, recentOrders } = data;
  const stageStrip = [...REQUEST_STAGE_ORDER, "LOST", "ON_HOLD"].filter((k) => (stats.stages[k] ?? 0) > 0);

  const cards: [string, number, string, typeof Inbox][] = [
    ["کارهای باز", stats.openItems, "/console/inbox", Inbox],
    ["کارهای من", stats.myItems, "/console/inbox", Clock],
    ["پرداخت‌های در انتظار", stats.pendingPayments, "/console/requests", CreditCard],
    ["پیام‌های خوانده‌نشده", stats.unreadContacts, "/console/inbox", Bell],
  ];

  const shortcuts: { to: string; title: string; desc: string; icon: typeof Inbox }[] = [
    { to: "/console/inbox", title: "کارتابل", desc: "کارهای باز روی میز شما و صف عمومی؛ برداشتن، نتیجه‌گذاری و ارجاع.", icon: Inbox },
    { to: "/console/requests", title: "درخواست‌های ساخت", desc: "فهرست درخواست‌ها با فیلتر مرحله و جزئیات کامل هر پرونده.", icon: FileText },
    { to: "/console/orders", title: "سفارش‌های فروشگاه", desc: "پیشبرد وضعیت سفارش‌ها: تأیید پرداخت، آماده‌سازی، ارسال و تحویل.", icon: Workflow },
  ];

  return (
    <>
      <PageHead variant="console" kicker="کنسول مدیریت" title={`کارتابل ${user.fullName}`} lead="نمای کلی از کارهای باز، درخواست‌ها و پرداخت‌های در جریان کارگاه." />
      <Guarded>
        <Section className="pt-8">
          <div className="space-y-10">
            {/* ── کارت‌های آماری ── */}
            <Stagger className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {cards.map(([label, value, to, Icon]) => (
                <StaggerItem key={label} className="h-full">
                  <A to={to} className="card-hover flex h-full items-center gap-4 p-5">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-subtle text-brand" aria-hidden="true">
                      <Icon size={20} />
                    </span>
                    <span className="min-w-0">
                      <Counter value={value} className="block text-[26px] font-black leading-none text-heading" />
                      <span className="mt-1.5 block truncate text-[12px] text-muted-foreground">{label}</span>
                    </span>
                  </A>
                </StaggerItem>
              ))}
            </Stagger>

            {/* ── نوار مراحل ── */}
            {stageStrip.length > 0 && (
              <div>
                <h2 className="mb-4 text-[15.5px] font-extrabold text-heading">درخواست‌ها به تفکیک مرحله</h2>
                <div className="flex flex-wrap gap-2">
                  {stageStrip.map((k) => (
                    <A key={k} to="/console/requests" className="chip transition-colors hover:border-line-strong hover:text-foreground">
                      {REQUEST_STAGES[k]}: <span className="num font-bold text-foreground">{fa(stats.stages[k])}</span>
                    </A>
                  ))}
                </div>
              </div>
            )}

            {/* ── سفارش‌های اخیر ── */}
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[15.5px] font-extrabold text-heading">سفارش‌های اخیر فروشگاه</h2>
                <A to="/console/orders" className="link-accent text-[13px]">مدیریت سفارش‌ها ←</A>
              </div>
              {recentOrders.length === 0 ? (
                <p className="text-[13px] text-muted-foreground">سفارشی ثبت نشده است.</p>
              ) : (
                <div className="card-base overflow-x-auto">
                  <table className="data-table min-w-[560px]">
                    <thead>
                      <tr>
                        <th>کد</th>
                        <th className="text-start">خریدار</th>
                        <th>وضعیت</th>
                        <th>مبلغ</th>
                        <th>تاریخ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentOrders.map((o) => (
                        <tr key={o.code}>
                          <td>
                            <A to={`/track/${o.code}`} className="link-accent">
                              <CodeChip code={o.code} />
                            </A>
                          </td>
                          <td className="font-bold text-heading">{o.buyerName}</td>
                          <td><StatusChip value={o.status} kind="order" /></td>
                          <td><Money value={o.total} className="font-bold" /></td>
                          <td className="text-muted-foreground">{formatDate(o.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* ── دسترسی سریع ── */}
            <div>
              <h2 className="mb-4 text-[15.5px] font-extrabold text-heading">میان‌برها</h2>
              <Stagger className="grid gap-4 sm:grid-cols-3">
                {shortcuts.map((s) => (
                  <StaggerItem key={s.to} className="h-full">
                    <A to={s.to} className="card-hover flex h-full flex-col p-5">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-subtle text-brand" aria-hidden="true">
                        <s.icon size={19} />
                      </span>
                      <p className="mt-3.5 text-[14px] font-extrabold text-heading">{s.title}</p>
                      <p className="mt-2 text-[12.5px] leading-6 text-muted-foreground">{s.desc}</p>
                    </A>
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
          </div>
        </Section>
      </Guarded>
    </>
  );
}

/* ───────────────────────── کارتابل ───────────────────────── */

type WorkItem = {
  id: string; code: string; title: string; kind: string; stage: string;
  status: "OPEN" | "IN_PROGRESS" | "DONE" | "CANCELED";
  priority: string; instructions: string; resultNote: string;
  openedAt: string; closedAt: string | null;
  assigneeId: string | null;
  assignee: { fullName: string; role: string } | null;
  request: { code: string; title: string; stage: string; contactName: string } | null;
  order: { code: string; buyerName: string } | null;
  project: { code: string; title: string } | null;
  payment: { code: string; amount: number; status: string } | null;
};

const KIND_LABEL: Record<string, string> = {
  REQUEST: "درخواست",
  ORDER: "سفارش",
  PAYMENT: "پیگیری پرداخت",
  CONTACT: "پیام",
  PROJECT: "پروژه",
};

function InboxCard({ item, staff, myId, onDone }: {
  item: WorkItem;
  staff: StaffMember[];
  myId: string;
  onDone: () => void;
}) {
  const { toast } = useToast();
  const [result, setResult] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const [handoffOpen, setHandoffOpen] = useState(false);
  const [handoffTo, setHandoffTo] = useState("");
  const [handoffNote, setHandoffNote] = useState("");

  const run = async (body: Record<string, unknown>, label: string) => {
    if (pending) return;
    setPending(label);
    try {
      await post(`/api/console/inbox/${item.id}`, body);
      toast({ title: label === "claim" ? "کار برداشته شد." : label === "answer" ? "نتیجه ثبت شد." : "کار ارجاع شد." });
      setResult("");
      setHandoffOpen(false);
      setHandoffTo("");
      setHandoffNote("");
      onDone();
    } catch (err) {
      toast({ title: "عملیات ناموفق بود.", description: err instanceof Error ? err.message : "دوباره تلاش کنید." });
    } finally {
      setPending(null);
    }
  };

  const mine = item.assigneeId === myId;
  const canClaim = item.status === "OPEN" && !item.assigneeId;
  const canWork = mine && item.status === "IN_PROGRESS";

  return (
    <article className="card-base p-5">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[14.5px] font-bold text-heading">{item.title}</h3>
            <CodeChip code={item.code} />
            <span className="chip">{KIND_LABEL[item.kind] ?? item.kind}</span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusChip value={item.status} kind="work" />
            <StatusChip value={item.priority} kind="priority" />
          </div>
        </div>
        <p className="text-[11.5px] text-muted-foreground">{timeAgo(item.openedAt)}</p>
      </div>

      {(item.request || item.order || item.project || item.payment) && (
        <p className="mt-3 border-s-2 border-line ps-3 text-[13px] leading-6 text-muted-foreground">
          {item.request && (
            <>
              درخواست{" "}
              <A to={`/console/requests/${item.request.code}`} className="link-accent">
                {item.request.code}
              </A>{" "}
              — {item.request.title} ({item.request.contactName})
            </>
          )}
          {item.order && <>سفارش <A to="/console/orders" className="link-accent">{item.order.code}</A> — {item.order.buyerName}</>}
          {item.project && !item.request && <>پروژهٔ {item.project.code} — {item.project.title}</>}
          {item.payment && (
            <span className="ms-2">
              پرداخت <CodeChip code={item.payment.code} /> — <Money value={item.payment.amount} /> ({PAYMENT_STATUS[item.payment.status] ?? item.payment.status})
            </span>
          )}
        </p>
      )}

      {item.instructions && (
        <p className="mt-3 text-[12.5px] leading-6 text-muted-foreground">دستور کار: {item.instructions}</p>
      )}
      {item.resultNote && (
        <p className="mt-2 text-[12.5px] leading-6 text-ok">نتیجه: {item.resultNote}</p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <p className="text-[12px] text-muted-foreground">
          مسئول: <span className="font-bold text-foreground">{item.assignee?.fullName ?? "بی‌صاحب (صف عمومی)"}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {canClaim && (
            <Button size="sm" className="h-9 px-4 text-[12.5px] font-bold" disabled={pending === "claim"} onClick={() => void run({ action: "claim" }, "claim")}>
              {pending === "claim" ? "…" : "برداشتن کار"}
            </Button>
          )}
          {canWork && (
            <>
              <Button size="sm" variant="outline" className="h-9 px-4 text-[12.5px] font-bold" onClick={() => setHandoffOpen(true)}>
                ارجاع
              </Button>
            </>
          )}
        </div>
      </div>

      {canWork && (
        <div className="mt-4 space-y-3 border-t border-line pt-4">
          <Field label="نتیجهٔ کار">
            <Textarea
              value={result}
              onChange={(e) => setResult(e.target.value)}
              placeholder="چه شد؛ خروجی کار را در یک جمله بنویسید."
              rows={2}
              className="min-h-16 rounded-xl"
            />
          </Field>
          <Button
            size="sm"
            className="btn-primary h-9 px-4 text-[12.5px] font-bold"
            disabled={pending === "answer" || !result.trim()}
            onClick={() => void run({ action: "answer", result: result.trim() }, "answer")}
          >
            {pending === "answer" ? "در حال ثبت…" : "ثبت نتیجه و بستن"}
          </Button>
        </div>
      )}

      <Dialog open={handoffOpen} onOpenChange={setHandoffOpen}>
        <DialogContent className="border-line bg-card sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-start text-[15px]">ارجاع کار {item.code}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Field label="پرسنل مقصد" required>
              <Select value={handoffTo} onValueChange={setHandoffTo}>
                <SelectTrigger className="h-11 w-full">
                  <SelectValue placeholder="انتخاب همکار" />
                </SelectTrigger>
                <SelectContent>
                  {staff.filter((s) => s.id !== myId).map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.fullName} — {ROLE_TITLES[s.role] ?? s.role}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="یادداشت ارجاع" hint="اختیاری — دلیل یا توضیح ارجاع.">
              <Input value={handoffNote} onChange={(e) => setHandoffNote(e.target.value)} placeholder="مثلاً: بررسی DFM نیازمند تخصص ساخت است." className="h-11 rounded-xl" />
            </Field>
          </div>
          <div className="mt-5 flex justify-start gap-3">
            <Button
              disabled={!handoffTo || pending === "handoff"}
              onClick={() => void run({ action: "handoff", assigneeId: handoffTo, note: handoffNote.trim() }, "handoff")}
              className="btn-primary font-bold"
            >
              {pending === "handoff" ? "در حال ارجاع…" : "ارجاع"}
            </Button>
            <Button variant="outline" onClick={() => setHandoffOpen(false)} className="font-bold">انصراف</Button>
          </div>
        </DialogContent>
      </Dialog>
    </article>
  );
}

export function InboxPage() {
  const [scope, setScope] = useState<"mine" | "all">("mine");
  const queryClient = useQueryClient();
  const g = useStaffGuard();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["inbox", scope],
    queryFn: () => api<{ items: WorkItem[]; staff: StaffMember[] }>(`/api/console/inbox?scope=${scope}`),
    enabled: g.state === "ok",
  });

  const refresh = () => {
    void refetch();
    void queryClient.invalidateQueries({ queryKey: ["inbox"] });
    void queryClient.invalidateQueries({ queryKey: ["console"] });
  };

  return (
    <>
      <PageHead variant="inbox" kicker="کنسول مدیریت" title="کارتابل" lead="کارهای باز روی میز شما و صف عمومی کارگاه. کار را بردارید، نتیجه را ثبت کنید یا به همکار ارجاع دهید." />
      <Guarded>
        <Section className="pt-8">
          <ScopeToggle
            value={scope}
            onChange={(v) => setScope(v as "mine" | "all")}
            options={[["mine", "میز من"], ["all", "صف عمومی"]]}
          />

          {isLoading ? (
            <Loading />
          ) : isError ? (
            <ErrorBox message={error instanceof Error ? error.message : "خطا در بارگذاری کارتابل."} retry={() => refetch()} />
          ) : !data || data.items.length === 0 ? (
            <Empty
              title={scope === "mine" ? "میز شما خالی است" : "صف عمومی خالی است"}
              sub={scope === "mine" ? "کارهای جدید را از صف عمومی بردارید." : "کار بازی در انتظار رسیدگی نیست."}
            />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {data.items.map((item) => (
                <InboxCard
                  key={item.id}
                  item={item}
                  staff={data.staff}
                  myId={g.state === "ok" ? g.user.id : ""}
                  onDone={refresh}
                />
              ))}
            </div>
          )}
        </Section>
      </Guarded>
    </>
  );
}

/* ───────────────────────── فهرست درخواست‌ها ───────────────────────── */

type RequestRow = {
  code: string; title: string; stage: string; createdAt: string; deadline: string | null;
  contactName: string; companyName: string; quantity: number; material: string;
  service: { title: string } | null;
  customer: { displayName: string; companyName: string } | null;
  workItems: { code: string; title: string; status: string; assignee: { fullName: string } | null }[];
};

export function ConsoleRequestsPage() {
  const [scope, setScope] = useState<"assigned" | "all">("assigned");
  const [stage, setStage] = useState("ALL");
  const g = useStaffGuard();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["console-requests", scope, stage],
    queryFn: () =>
      api<{ items: RequestRow[]; counts: Record<string, number>; scope: string }>(
        `/api/console/requests?scope=${scope}${stage !== "ALL" ? `&stage=${stage}` : ""}`,
      ),
    enabled: g.state === "ok",
  });

  const stageChips = ["ALL", ...REQUEST_STAGE_ORDER, "LOST", "ON_HOLD"];

  return (
    <>
      <PageHead variant="request" kicker="کنسول مدیریت" title="درخواست‌های ساخت" lead="فهرست درخواست‌های رسیده از فرم سایت؛ با فیلتر مرحله و مسئول پیگیری." />
      <Guarded>
        <Section className="pt-8">
          <div className="space-y-5">
            <ScopeToggle
              value={scope}
              onChange={(v) => setScope(v as "assigned" | "all")}
              options={[["assigned", "درخواست‌های من"], ["all", "همهٔ درخواست‌ها"]]}
            />

            {/* فیلتر مرحله */}
            <div className="flex flex-wrap gap-2">
              {stageChips.map((k) => {
                const count = k === "ALL" ? Object.values(data?.counts ?? {}).reduce((s, n) => s + n, 0) : (data?.counts[k] ?? 0);
                const active = stage === k;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setStage(k)}
                    className={`chip transition-colors ${
                      active ? "border-brand bg-brand-subtle text-brand" : "hover:border-line-strong hover:text-foreground"
                    }`}
                  >
                    {k === "ALL" ? "همه" : REQUEST_STAGES[k]}
                    <span className={`num font-bold ${active ? "text-brand" : "text-foreground"}`}>{fa(count)}</span>
                  </button>
                );
              })}
            </div>

            {isLoading ? (
              <Loading />
            ) : isError ? (
              <ErrorBox message={error instanceof Error ? error.message : "خطا در بارگذاری درخواست‌ها."} retry={() => refetch()} />
            ) : !data || data.items.length === 0 ? (
              <Empty title="درخواستی در این نما نیست" sub="فیلتر مرحله یا دامنه را تغییر دهید." />
            ) : (
              <div className="card-base overflow-x-auto">
                <table className="data-table min-w-[820px]">
                  <thead>
                    <tr>
                      <th>کد</th>
                      <th className="text-start">عنوان</th>
                      <th className="text-start">متقاضی</th>
                      <th className="text-start">خدمت</th>
                      <th>مرحله</th>
                      <th>کارِ باز</th>
                      <th>تاریخ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.items.map((r) => {
                      const openItem = r.workItems[0];
                      return (
                        <tr key={r.code}>
                          <td>
                            <A to={`/console/requests/${r.code}`} className="link-accent">
                              <CodeChip code={r.code} />
                            </A>
                          </td>
                          <td className="max-w-64">
                            <A to={`/console/requests/${r.code}`} className="line-clamp-1 font-bold text-heading hover:text-brand">
                              {r.title}
                            </A>
                          </td>
                          <td>
                            <span className="block">{r.contactName}</span>
                            {(r.companyName || r.customer?.companyName) && (
                              <span className="block text-[11.5px] text-muted-foreground">{r.companyName || r.customer?.companyName}</span>
                            )}
                          </td>
                          <td className="max-w-44"><span className="line-clamp-1 text-muted-foreground">{r.service?.title ?? "—"}</span></td>
                          <td><StatusChip value={r.stage} kind="request" /></td>
                          <td>
                            {openItem ? (
                              openItem.assignee?.fullName ? <span className="text-[12.5px]">{openItem.assignee.fullName}</span> : <span className="text-[12.5px] font-bold text-warn">بی‌صاحب</span>
                            ) : (
                              <span className="text-[12.5px] text-muted-foreground">—</span>
                            )}
                          </td>
                          <td className="text-muted-foreground">{formatDate(r.createdAt)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </Section>
      </Guarded>
    </>
  );
}

/* ───────────────────────── جزئیات درخواست ───────────────────────── */

type ConsoleEvent = TrackEvent & {
  internal: boolean;
  actor: { fullName: string; role: string } | null;
};

type RequestDetail = {
  code: string; title: string; stage: string;
  contactName: string; companyName: string; email: string; phone: string;
  problem: string; material: string; dimensions: string; tolerance: string;
  quantity: number; deadline: string | null; budgetEstimate: number;
  notes: string; dfmNote: string; lostReason: string;
  createdAt: string; lastContactAt: string | null;
  service: { title: string; slug: string } | null;
  customer: { code: string; displayName: string; companyName: string; kind: string } | null;
  project: { code: string; title: string; status: string; progressPercent: number } | null;
  payments: {
    code: string; amount: number; status: string; milestone: string; description: string;
    createdAt: string; paidAt: string | null; referenceId: string;
  }[];
  workItems: {
    code: string; title: string; kind: string; stage: string; status: string; priority: string;
    instructions: string; resultNote: string; openedAt: string; closedAt: string | null;
    assignee: { id: string; fullName: string; role: string } | null;
  }[];
};

export function ConsoleRequestDetailPage({ code }: { code: string }) {
  const { toast } = useToast();
  const g = useStaffGuard();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["console-request", code],
    queryFn: () => api<{ request: RequestDetail; events: ConsoleEvent[]; staff: StaffMember[] }>(
      `/api/console/requests/${encodeURIComponent(code)}`,
    ),
    enabled: g.state === "ok",
  });

  // ── فرم‌های اقدام ──
  const [adv, setAdv] = useState({ toStage: "", note: "", assigneeId: "none", taskTitle: "", priority: "NORMAL" });
  const [noteText, setNoteText] = useState("");
  const [quote, setQuote] = useState({ amount: "", validDays: "7", note: "" });
  const [proj, setProj] = useState({ status: "", progress: "", note: "" });
  const [pay, setPay] = useState({ amount: "", milestone: "", description: "" });
  const [pending, setPending] = useState<string | null>(null);

  const runAction = async (action: string, body: Record<string, unknown>, okTitle: string) => {
    if (pending) return;
    setPending(action);
    try {
      const res = await post<{ ok: boolean; paymentCode?: string }>(`/api/console/requests/${encodeURIComponent(code)}/action`, {
        action,
        ...body,
      });
      toast({ title: res.paymentCode ? `${okTitle} ${res.paymentCode}` : okTitle });
      await refetch();
      return true;
    } catch (err) {
      toast({ title: "عملیات ناموفق بود.", description: err instanceof Error ? err.message : "دوباره تلاش کنید." });
      return false;
    } finally {
      setPending(null);
    }
  };

  if (g.state === "loading") return <Loading />;
  if (g.state === "login") return <LoginRequired />;
  if (g.state === "noaccess") return <NoAccess />;
  if (isLoading) return <Loading />;
  if (isError || !data) {
    return (
      <Section>
        <div className="mx-auto max-w-2xl">
          <ErrorBox message={error instanceof Error ? error.message : "خطا در بارگذاری پرونده."} retry={() => refetch()} />
          <div className="mt-6 text-center">
            <LinkButton to="/console/requests" variant="outline">بازگشت به فهرست</LinkButton>
          </div>
        </div>
      </Section>
    );
  }

  const r = data.request;
  const stageOptions = Object.keys(REQUEST_STAGES).filter((k) => k !== r.stage);
  const projectStatusOptions = Object.keys(PROJECT_STATUS);

  return (
    <>
      <PageHead variant="request" kicker={`پروندهٔ ${r.code}`} title={r.title}>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <StatusChip value={r.stage} kind="request" />
          <CodeChip code={r.code} />
          {r.customer && (
            <A to="/console/requests" className="chip">
              {r.customer.displayName} · {r.customer.kind === "LEGAL" ? "حقوقی" : "حقیقی"}
            </A>
          )}
        </div>
      </PageHead>

      <Guarded>
        <Section className="pt-8">
          <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
            {/* ── ستون اصلی ── */}
            <div className="space-y-6">
              {/* مشخصات تماس */}
              <div className="card-base p-5">
                <h2 className="text-[15px] font-extrabold text-heading">اطلاعات پرونده</h2>
                <div className="mt-4">
                  <SpecTable
                    rows={[
                      ["متقاضی", r.contactName],
                      ["شرکت", r.companyName || undefined],
                      ["تلفن", r.phone || undefined],
                      ["ایمیل", r.email || undefined],
                      ["خدمت", r.service?.title],
                      ["متریال", r.material],
                      ["ابعاد", r.dimensions],
                      ["تلرانس", r.tolerance],
                      ["تعداد", fa(r.quantity)],
                      ["بودجهٔ برآوردی", r.budgetEstimate ? formatToman(r.budgetEstimate) : undefined],
                      ["مهلت تحویل", formatDate(r.deadline)],
                      ["ثبت", formatDateTime(r.createdAt)],
                      ["آخرین تماس", r.lastContactAt ? formatDateTime(r.lastContactAt) : "—"],
                    ]}
                  />
                </div>
              </div>

              {/* شرح نیاز */}
              <div className="card-base p-5">
                <h2 className="text-[15px] font-extrabold text-heading">شرح نیاز</h2>
                <p className="mt-3 whitespace-pre-line text-[13.5px] leading-8 text-foreground">{r.problem || "—"}</p>
                {r.notes && (
                  <div className="mt-4 border-t border-line pt-4">
                    <p className="text-[12.5px] font-bold text-muted-foreground">یادداشت مشتری</p>
                    <p className="mt-1.5 whitespace-pre-line text-[13px] leading-7 text-foreground">{r.notes}</p>
                  </div>
                )}
                {r.dfmNote && (
                  <div className="mt-4 border-t border-line pt-4">
                    <p className="text-[12.5px] font-bold text-muted-foreground">یادداشت DFM</p>
                    <p className="mt-1.5 whitespace-pre-line text-[13px] leading-7 text-foreground">{r.dfmNote}</p>
                  </div>
                )}
                {r.lostReason && (
                  <div className="mt-4 rounded-xl border border-err/30 bg-err-subtle px-4 py-3">
                    <p className="text-[12.5px] font-bold text-err">دلیل از دست رفتن: {r.lostReason}</p>
                  </div>
                )}
              </div>

              {/* پروژهٔ متصل */}
              {r.project && (
                <div className="rounded-2xl border border-brand/40 bg-brand-subtle p-5">
                  <p className="text-[13px] font-bold text-brand">درخواست به پروژهٔ ساخت تبدیل شده است.</p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <span className="text-[14.5px] font-bold text-heading">{r.project.title}</span>
                    <CodeChip code={r.project.code} />
                    <StatusChip value={r.project.status} kind="project" />
                    <span className="num chip">پیشرفت {fa(r.project.progressPercent)}٪</span>
                  </div>
                </div>
              )}

              {/* تب‌های اصلی */}
              <div>
                <Tabs defaultValue="events">
                  <TabsList className="mb-6 flex h-auto w-full flex-wrap gap-1 rounded-xl border border-line bg-surface-2 p-1">
                    {[
                      ["events", `گردش کار (${fa(data.events.length)})`],
                      ["tasks", `کارتابل‌ها (${fa(r.workItems.length)})`],
                      ["payments", `پرداخت‌ها (${fa(r.payments.length)})`],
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

                  {/* ── گردش کار ── */}
                  <TabsContent value="events">
                    {data.events.length === 0 ? (
                      <p className="text-[13px] text-muted-foreground">رویدادی ثبت نشده است.</p>
                    ) : (
                      <div className="card-base p-5">
                        <Timeline>
                          {[...data.events].reverse().map((ev, i) => (
                            <TimelineItem key={ev.id} accent={i === 0}>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                                <span className="text-[12px] text-muted-foreground">{formatDateTime(ev.createdAt)}</span>
                                <span className="chip">{EVENT_KIND[ev.kind] ?? ev.kind}</span>
                                {ev.internal && <span className="chip bg-surface-3">داخلی</span>}
                              </div>
                              {(ev.actorName || ev.actor?.fullName) && (
                                <p className="mt-1 text-[12.5px] font-bold text-heading">
                                  {ev.actor?.fullName ?? ev.actorName}
                                  {(ev.actorRole || ev.actor?.role) && (
                                    <span className="ms-2 font-normal text-muted-foreground">
                                      {ROLE_TITLES[ev.actor?.role ?? ev.actorRole] ?? ev.actor?.role ?? ev.actorRole}
                                    </span>
                                  )}
                                </p>
                              )}
                              <EventBody ev={ev} />
                            </TimelineItem>
                          ))}
                        </Timeline>
                      </div>
                    )}
                  </TabsContent>

                  {/* ── کارتابل‌ها ── */}
                  <TabsContent value="tasks">
                    {r.workItems.length === 0 ? (
                      <Empty title="کارتابلی ساخته نشده" sub="از پنل اقدامات، با ارجاع به پرسنل، کارتابل بسازید." />
                    ) : (
                      <ul className="divide-y divide-line card-base">
                        {r.workItems.map((w) => (
                          <li key={w.code} className="p-4 transition-colors hover:bg-surface-2/60">
                            <div className="flex flex-wrap items-center gap-2">
                              <CodeChip code={w.code} />
                              <span className="text-[13.5px] font-bold text-heading">{w.title}</span>
                              <StatusChip value={w.status} kind="work" />
                              <StatusChip value={w.priority} kind="priority" />
                              <span className="chip">{KIND_LABEL[w.kind] ?? w.kind}</span>
                            </div>
                            {w.instructions && <p className="mt-2 text-[12.5px] leading-6 text-muted-foreground">دستور کار: {w.instructions}</p>}
                            {w.resultNote && <p className="mt-1.5 text-[12.5px] leading-6 text-ok">نتیجه: {w.resultNote}</p>}
                            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-muted-foreground">
                              <span>مسئول: <span className="font-bold text-foreground">{w.assignee?.fullName ?? "بی‌صاحب"}</span></span>
                              <span>باز شدن: {formatDateTime(w.openedAt)}</span>
                              {w.closedAt && <span>بسته شدن: {formatDateTime(w.closedAt)}</span>}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </TabsContent>

                  {/* ── پرداخت‌ها ── */}
                  <TabsContent value="payments">
                    <div className="space-y-5">
                      {r.payments.length === 0 ? (
                        <Empty title="پرداختی ثبت نشده" sub="برای پیش‌پرداخت یا اقساط، از فرم پایین درخواست پرداخت صادر کنید." />
                      ) : (
                        <div className="card-base overflow-x-auto">
                          <table className="data-table min-w-[620px]">
                            <thead>
                              <tr>
                                <th>کد</th>
                                <th className="text-start">شرح</th>
                                <th>مبلغ</th>
                                <th>وضعیت</th>
                                <th>تاریخ</th>
                                <th>مرجع</th>
                              </tr>
                            </thead>
                            <tbody>
                              {r.payments.map((p) => (
                                <tr key={p.code}>
                                  <td><CodeChip code={p.code} /></td>
                                  <td className="max-w-56">{p.milestone || p.description || "—"}</td>
                                  <td><Money value={p.amount} className="font-bold" /></td>
                                  <td><StatusChip value={p.status} kind="payment" /></td>
                                  <td className="text-muted-foreground">{formatDate(p.paidAt ?? p.createdAt)}</td>
                                  <td>{p.referenceId ? <span className="lnum">{p.referenceId}</span> : "—"}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {/* صدور درخواست پرداخت */}
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!pay.amount || Number(pay.amount) < 1000) {
                            toast({ title: "مبلغ پرداخت را وارد کنید.", description: "حداقل ۱٬۰۰۰ تومان." });
                            return;
                          }
                          void runAction("payment", {
                            amount: Number(pay.amount),
                            milestone: pay.milestone.trim() || undefined,
                            description: pay.description.trim() || undefined,
                          }, "درخواست پرداخت صادر شد:").then((ok) => {
                            if (ok) setPay({ amount: "", milestone: "", description: "" });
                          });
                        }}
                        noValidate
                        className="card-base p-5"
                      >
                        <h3 className="text-[14px] font-extrabold text-heading">صدور درخواست پرداخت</h3>
                        <div className="mt-4 grid gap-4 md:grid-cols-2">
                          <Field label="مبلغ (تومان)" required hint="حداقل ۱٬۰۰۰ تومان">
                            <Input
                              type="number"
                              min={1000}
                              value={pay.amount}
                              onChange={(e) => setPay({ ...pay, amount: e.target.value })}
                              placeholder="48000000"
                              dir="ltr"
                              className="h-11 rounded-xl text-start"
                            />
                          </Field>
                          <Field label="عنوان مرحله">
                            <Input
                              value={pay.milestone}
                              onChange={(e) => setPay({ ...pay, milestone: e.target.value })}
                              placeholder="مثلاً: پیش‌پرداخت مهندسی"
                              className="h-11 rounded-xl"
                            />
                          </Field>
                          <div className="md:col-span-2">
                            <Field label="توضیح">
                              <Input
                                value={pay.description}
                                onChange={(e) => setPay({ ...pay, description: e.target.value })}
                                placeholder="اختیاری — در صفحهٔ پیگیری مشتری دیده می‌شود."
                                className="h-11 rounded-xl"
                              />
                            </Field>
                          </div>
                        </div>
                        <Button type="submit" disabled={pending === "payment"} className="btn-primary mt-4 h-11 px-6 text-[13.5px] font-bold">
                          {pending === "payment" ? "در حال صدور…" : "صدور درخواست پرداخت"}
                        </Button>
                      </form>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </div>

            {/* ── ستون اقدامات ── */}
            <aside className="space-y-5">
              {/* جلو بردن مرحله */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!adv.toStage) {
                    toast({ title: "مرحلهٔ مقصد را انتخاب کنید." });
                    return;
                  }
                  void runAction("advance", {
                    toStage: adv.toStage,
                    note: adv.note.trim() || undefined,
                    assigneeId: adv.assigneeId !== "none" ? adv.assigneeId : undefined,
                    taskTitle: adv.taskTitle.trim() || undefined,
                    priority: adv.assigneeId !== "none" ? adv.priority : undefined,
                  }, "مرحلهٔ درخواست به‌روزرسانی شد.").then((ok) => {
                    if (ok) setAdv({ toStage: "", note: "", assigneeId: "none", taskTitle: "", priority: "NORMAL" });
                  });
                }}
                noValidate
                className="card-base p-5"
              >
                <h3 className="text-[14px] font-extrabold text-heading">جلو بردن مرحله</h3>
                <div className="mt-4 space-y-4">
                  <Field label="مرحلهٔ مقصد" required>
                    <Select value={adv.toStage} onValueChange={(v) => setAdv({ ...adv, toStage: v })}>
                      <SelectTrigger className="h-11 w-full">
                        <SelectValue placeholder="انتخاب مرحله" />
                      </SelectTrigger>
                      <SelectContent>
                        {stageOptions.map((k) => (
                          <SelectItem key={k} value={k}>{REQUEST_STAGES[k]}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field label="یادداشت رویداد" hint="برای مشتری نمایش داده می‌شود.">
                    <Textarea
                      value={adv.note}
                      onChange={(e) => setAdv({ ...adv, note: e.target.value })}
                      placeholder="مثلاً: تماس گرفته شد؛ نقشهٔ STP دریافت شد."
                      rows={2}
                      className="min-h-16 rounded-xl"
                    />
                  </Field>
                  <Field label="ارجاع به پرسنل" hint="با انتخاب همکار، یک کارتابل برای او ساخته می‌شود.">
                    <Select value={adv.assigneeId} onValueChange={(v) => setAdv({ ...adv, assigneeId: v })}>
                      <SelectTrigger className="h-11 w-full">
                        <SelectValue placeholder="بدون ارجاع" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">بدون ارجاع</SelectItem>
                        {data.staff.map((s) => (
                          <SelectItem key={s.id} value={s.id}>
                            {s.fullName} — {ROLE_TITLES[s.role] ?? s.role}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                  {adv.assigneeId !== "none" && (
                    <>
                      <Field label="عنوان کارتابل">
                        <Input
                          value={adv.taskTitle}
                          onChange={(e) => setAdv({ ...adv, taskTitle: e.target.value })}
                          placeholder="مثلاً: بررسی DFM پروانه"
                          className="h-11 rounded-xl"
                        />
                      </Field>
                      <Field label="اولویت">
                        <Select value={adv.priority} onValueChange={(v) => setAdv({ ...adv, priority: v })}>
                          <SelectTrigger className="h-11 w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.keys(PRIORITY).map((k) => (
                              <SelectItem key={k} value={k}>{PRIORITY[k]}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </Field>
                    </>
                  )}
                </div>
                <Button type="submit" disabled={pending === "advance"} className="btn-primary mt-4 h-11 w-full text-[13.5px] font-bold">
                  {pending === "advance" ? "در حال ثبت…" : "ثبت تغییر مرحله"}
                </Button>
              </form>

              {/* یادداشت داخلی */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!noteText.trim()) return;
                  void runAction("note", { note: noteText.trim() }, "یادداشت داخلی ثبت شد.").then((ok) => {
                    if (ok) setNoteText("");
                  });
                }}
                noValidate
                className="card-base p-5"
              >
                <h3 className="text-[14px] font-extrabold text-heading">ثبت یادداشت داخلی</h3>
                <p className="mt-1 text-[12px] text-muted-foreground">فقط برای تیم کارگاه؛ مشتری آن را نمی‌بیند.</p>
                <div className="mt-4">
                  <Field label="متن یادداشت">
                    <Textarea
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="مثلاً: مشتری اصرار دارد فلنج با روش آب‌کاری کروم سخت شود."
                      rows={3}
                      className="min-h-20 rounded-xl"
                    />
                  </Field>
                </div>
                <Button type="submit" variant="outline" disabled={pending === "note" || !noteText.trim()} className="mt-4 h-11 w-full text-[13.5px] font-bold">
                  {pending === "note" ? "در حال ثبت…" : "ثبت یادداشت"}
                </Button>
              </form>

              {/* پیشنهاد قیمت */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!quote.amount || Number(quote.amount) < 1000) {
                    toast({ title: "مبلغ پیشنهاد معتبر نیست.", description: "حداقل ۱٬۰۰۰ تومان." });
                    return;
                  }
                  void runAction("quote", {
                    amount: Number(quote.amount),
                    validDays: Number(quote.validDays) || 7,
                    note: quote.note.trim() || undefined,
                  }, "پیشنهاد قیمت ثبت شد؛ مرحله به «پیشنهاد قیمت ارسال شد» رفت.").then((ok) => {
                    if (ok) setQuote({ amount: "", validDays: "7", note: "" });
                  });
                }}
                noValidate
                className="card-base p-5"
              >
                <h3 className="text-[14px] font-extrabold text-heading">ارسال پیشنهاد قیمت</h3>
                <p className="mt-1 text-[12px] text-muted-foreground">پس از ثبت، مرحلهٔ درخواست «پیشنهاد قیمت ارسال شد» می‌شود.</p>
                <div className="mt-4 space-y-4">
                  <Field label="مبلغ (تومان)" required>
                    <Input
                      type="number"
                      min={1000}
                      value={quote.amount}
                      onChange={(e) => setQuote({ ...quote, amount: e.target.value })}
                      placeholder="48000000"
                      dir="ltr"
                      className="h-11 rounded-xl text-start"
                    />
                  </Field>
                  <Field label="اعتبار پیشنهاد (روز)">
                    <Input
                      type="number"
                      min={1}
                      value={quote.validDays}
                      onChange={(e) => setQuote({ ...quote, validDays: e.target.value })}
                      dir="ltr"
                      className="h-11 rounded-xl text-start"
                    />
                  </Field>
                  <Field label="یادداشت">
                    <Textarea
                      value={quote.note}
                      onChange={(e) => setQuote({ ...quote, note: e.target.value })}
                      placeholder="مثلاً: شامل آب‌کاری و بازرسی CMM."
                      rows={2}
                      className="min-h-16 rounded-xl"
                    />
                  </Field>
                </div>
                <Button type="submit" disabled={pending === "quote"} className="btn-primary mt-4 h-11 w-full text-[13.5px] font-bold">
                  {pending === "quote" ? "در حال ثبت…" : "ثبت پیشنهاد قیمت"}
                </Button>
              </form>

              {/* به‌روزرسانی پروژه */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!r.project) return;
                  if (!proj.status) {
                    toast({ title: "وضعیت پروژه را انتخاب کنید." });
                    return;
                  }
                  void runAction("project-status", {
                    status: proj.status,
                    progress: proj.progress ? Number(proj.progress) : undefined,
                    note: proj.note.trim() || undefined,
                  }, "وضعیت پروژه به‌روزرسانی شد.").then((ok) => {
                    if (ok) setProj({ status: "", progress: "", note: "" });
                  });
                }}
                noValidate
                className="card-base p-5"
              >
                <h3 className="text-[14px] font-extrabold text-heading">به‌روزرسانی پروژه</h3>
                {r.project ? (
                  <>
                    <div className="mt-4 space-y-4">
                      <Field label="وضعیت پروژه" required>
                        <Select value={proj.status} onValueChange={(v) => setProj({ ...proj, status: v })}>
                          <SelectTrigger className="h-11 w-full">
                            <SelectValue placeholder="انتخاب وضعیت" />
                          </SelectTrigger>
                          <SelectContent>
                            {projectStatusOptions.map((k) => (
                              <SelectItem key={k} value={k}>{PROJECT_STATUS[k]}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </Field>
                      <Field label="درصد پیشرفت (۰ تا ۱۰۰)">
                        <Input
                          type="number"
                          min={0}
                          max={100}
                          value={proj.progress}
                          onChange={(e) => setProj({ ...proj, progress: e.target.value })}
                          dir="ltr"
                          className="h-11 rounded-xl text-start"
                        />
                      </Field>
                      <Field label="یادداشت گزارش" hint="برای مشتری در پرتال نمایش داده می‌شود.">
                        <Textarea
                          value={proj.note}
                          onChange={(e) => setProj({ ...proj, note: e.target.value })}
                          placeholder="مثلاً: برنامه‌نویسی مسیر ابزار تمام شد."
                          rows={2}
                          className="min-h-16 rounded-xl"
                        />
                      </Field>
                    </div>
                    <Button type="submit" disabled={pending === "project-status"} className="btn-primary mt-4 h-11 w-full text-[13.5px] font-bold">
                      {pending === "project-status" ? "در حال ثبت…" : "ثبت وضعیت پروژه"}
                    </Button>
                  </>
                ) : (
                  <p className="mt-3 text-[12.5px] leading-6 text-muted-foreground">
                    پس از تبدیل به پروژه فعال می‌شود.
                  </p>
                )}
              </form>

              <LinkButton to="/console/requests" variant="outline" className="w-full">بازگشت به فهرست درخواست‌ها</LinkButton>
            </aside>
          </div>
        </Section>
      </Guarded>
    </>
  );
}

/* ───────────────────────── گردش کار ───────────────────────── */

type WorkflowRow = {
  code: string; title: string; stage: string; createdAt: string;
  project: { code: string; title: string; status: string } | null;
  paymentsCount: number; pendingPayments: number; paidPayments: number;
  openWorkItems: number;
  latestItem: { code: string; title: string; status: string; assigneeId: string | null } | null;
  healthy: boolean;
};

export function WorkflowPage() {
  const g = useStaffGuard();
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["workflow"],
    queryFn: () => api<{ rows: WorkflowRow[]; issues: WorkflowRow[] }>("/api/console/workflow"),
    enabled: g.state === "ok",
    retry: false,
  });

  return (
    <>
      <PageHead variant="workflow" kicker="کنسول مدیریت" title="گردش کار" lead="سلامت مسیر درخواست‌ها: هر درخواست باید دقیقاً یک کارتابل باز داشته باشد (به‌جز موارد بسته‌شده)." />
      <Guarded>
        <Section className="pt-8">
          {isLoading ? (
            <Loading />
          ) : isError ? (
            <ErrorBox
              message={error instanceof Error && error.message.includes("یافت نشد")
                ? "دسترسی به این نمای فقط برای مدیران است."
                : error instanceof Error ? error.message : "خطا در بارگذاری گردش کار."}
              retry={() => refetch()}
            />
          ) : !data ? null : (
            <div className="space-y-10">
              {/* ── موارد نیازمند رسیدگی ── */}
              <div>
                <h2 className="mb-4 text-[15.5px] font-extrabold text-heading">
                  درخواست‌های نیازمند رسیدگی
                  <span className="num ms-2 text-[13px] font-normal text-muted-foreground">({fa(data.issues.length)} مورد)</span>
                </h2>
                {data.issues.length === 0 ? (
                  <p className="rounded-2xl border border-ok/30 bg-ok-subtle px-4 py-3 text-[13px] font-bold text-ok">مسیر همهٔ درخواست‌ها سالم است.</p>
                ) : (
                  <ul className="divide-y divide-line rounded-2xl border border-warn/40 bg-card">
                    {data.issues.map((row) => (
                      <li key={row.code} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 p-4 transition-colors hover:bg-surface-2/60">
                        <span className="min-w-0">
                          <A to={`/console/requests/${row.code}`} className="link-accent text-[13.5px] font-bold">
                            {row.title}
                          </A>
                          <span className="ms-2"><CodeChip code={row.code} /></span>
                        </span>
                        <span className="text-[12.5px] font-bold text-warn">
                          {row.openWorkItems === 0 ? "کارتابل بازی ندارد" : "چند کارتابل باز دارد"}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* ── جدول کامل ── */}
              <div>
                <h2 className="mb-4 text-[15.5px] font-extrabold text-heading">نمای کامل</h2>
                <div className="card-base overflow-x-auto">
                  <table className="data-table min-w-[760px]">
                    <thead>
                      <tr>
                        <th>کد</th>
                        <th className="text-start">عنوان</th>
                        <th>مرحله</th>
                        <th>پرداخت‌ها</th>
                        <th>کارهای باز</th>
                        <th className="text-start">آخرین کارتابل</th>
                        <th>سلامت</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.rows.map((row) => (
                        <tr key={row.code}>
                          <td>
                            <A to={`/console/requests/${row.code}`} className="link-accent">
                              <CodeChip code={row.code} />
                            </A>
                          </td>
                          <td className="max-w-56"><span className="line-clamp-1 font-bold text-heading">{row.title}</span></td>
                          <td><StatusChip value={row.stage} kind="request" /></td>
                          <td className="text-[12.5px]">
                            <span className="num">{fa(row.paidPayments)}</span> پرداخت‌شده
                            {row.pendingPayments > 0 && (
                              <span className="text-warn"> · <span className="num">{fa(row.pendingPayments)}</span> در انتظار</span>
                            )}
                            {row.paidPayments === 0 && row.pendingPayments === 0 && <span className="text-muted-foreground"> —</span>}
                          </td>
                          <td className="num">{fa(row.openWorkItems)}</td>
                          <td>
                            {row.latestItem ? (
                              <span className="flex flex-wrap items-center gap-2 text-[12px]">
                                <CodeChip code={row.latestItem.code} />
                                <StatusChip value={row.latestItem.status} kind="work" />
                              </span>
                            ) : (
                              <span className="text-[12.5px] text-muted-foreground">—</span>
                            )}
                          </td>
                          <td>
                            {row.healthy ? (
                              <span className="chip border-ok/40 text-ok"><span className="status-sq bg-ok" />سالم</span>
                            ) : (
                              <span className="chip border-warn/50 text-warn"><span className="status-sq bg-warn" />نیازمند توجه</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </Section>
      </Guarded>
    </>
  );
}

/* ───────────────────────── مدیریت دسترسی ───────────────────────── */

const KNOWN_CAPS = [
  "requests.view_all", "requests.view_assigned", "requests.create", "requests.advance",
  "requests.quote", "requests.payment", "requests.project_status",
  "inbox.claim", "inbox.answer", "inbox.handoff", "payments.manage", "workflow.repair",
  "dfm.record", "access.manage",
];

type AccessData = {
  users: {
    id: string; username: string; fullName: string; email: string; role: string;
    mobile: string; jobTitle: string; isActive: boolean; createdAt: string;
    capabilities: { id: string; capability: string; mode: string; note: string }[];
  }[];
  roles: { id: string; code: string; title: string; description: string; level: number }[];
  roleCaps: Record<string, string[]>;
};

/** پنل ظاهر سایت — پالت رنگی + حالت پیش‌فرض نمایش (فقط مدیر) */
function ThemePanel() {
  const { toast } = useToast();
  const { palette, setPalette } = usePaletteStore();
  const [paletteBusy, setPaletteBusy] = useState<string | null>(null);
  const [modeBusy, setModeBusy] = useState(false);
  // حالت فعلی نمایش — فقط برای نشاندادن وضعیت؛ پیش‌فرض سرور با ثبت عوض می‌شود
  const [mode, setMode] = useState<"light" | "dark">(() =>
    typeof document !== "undefined" && document.documentElement.classList.contains("dark") ? "dark" : "light",
  );

  const applyMode = async (m: "light" | "dark") => {
    if (modeBusy) return;
    setModeBusy(true);
    try {
      await post("/api/site/theme", { mode: m });
      setMode(m);
      toast({ title: "حالت پیش‌فرض نمایش ذخیره شد." });
    } catch (err) {
      toast({ title: "ثبت حالت پیش‌فرض ناموفق بود.", description: err instanceof Error ? err.message : "دوباره تلاش کنید." });
    } finally {
      setModeBusy(false);
    }
  };

  return (
    <div className="card-base p-5 md:p-6">
      <h2 className="flex items-center gap-2 text-[16px] font-extrabold text-heading">
        <Palette size={18} className="text-brand" /> ظاهر سایت
      </h2>
      <p className="mt-1.5 text-[12.5px] leading-6 text-muted-foreground">
        پالت رنگی و حالت نمایش پیش‌فرض؛ انتخاب شما برای همهٔ بازدیدکنندگان ذخیره می‌شود.
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {PALETTES.map((p) => {
          const active = palette === p.id;
          return (
            <button
              key={p.id}
              type="button"
              disabled={paletteBusy !== null}
              aria-pressed={active}
              onClick={() => {
                setPaletteBusy(p.id);
                setPalette(p.id, { persist: true })
                  .then(() => toast({ title: `پالت «${p.title}» برای کل سایت فعال شد.` }))
                  .finally(() => setPaletteBusy(null));
              }}
              className={`flex flex-col items-start gap-3 rounded-2xl border p-4 text-start transition-all active:scale-[0.98] disabled:opacity-55 ${
                active ? "border-brand bg-brand-subtle shadow-md" : "border-line bg-card hover:border-line-strong hover:shadow-sm"
              }`}
            >
              <span className="flex w-full items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface-2 p-1.5">
                  <span className="flex h-full w-full overflow-hidden rounded-md">
                    {p.swatches.map((c) => (
                      <span key={c} className="h-full w-3" style={{ background: c }} />
                    ))}
                  </span>
                </span>
                {active && (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-primary-foreground" aria-hidden="true">
                    <Check size={13} />
                  </span>
                )}
              </span>
              <span>
                <span className="block text-[13px] font-bold text-heading">{p.title}</span>
                <span className="mt-0.5 block text-[11px] leading-5 text-muted-foreground">{p.hint}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface-2/50 px-4 py-3.5">
        <div>
          <p className="text-[13.5px] font-bold text-heading">حالت پیش‌فرض نمایش</p>
          <p className="mt-0.5 text-[11.5px] leading-5 text-muted-foreground">
            روشن یا تاریک بودن سایت برای بازدیدکننده‌های جدید؛ حالت شخصی هر کاربر دست‌نخورده می‌ماند.
          </p>
        </div>
        <div className="inline-flex gap-1 rounded-xl border border-line bg-card p-1" role="group" aria-label="حالت پیش‌فرض نمایش">
          {([
            ["light", "روشن", Sun],
            ["dark", "تاریک", Moon],
          ] as const).map(([m, label, Icon]) => (
            <button
              key={m}
              type="button"
              disabled={modeBusy}
              aria-pressed={mode === m}
              onClick={() => void applyMode(m)}
              className={`flex h-9 items-center gap-1.5 rounded-lg px-4 text-[12.5px] font-bold transition-colors disabled:opacity-55 ${
                mode === m ? "bg-brand text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AccessPage() {
  const { toast } = useToast();
  const { user, loaded } = useApp();
  const queryClient = useQueryClient();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["access"],
    queryFn: () => api<AccessData>("/api/access"),
    enabled: Boolean(user && user.role === "ADMIN"),
  });

  const [confirmRole, setConfirmRole] = useState<{ userId: string; fullName: string; role: string } | null>(null);
  const [addForm, setAddForm] = useState({ userId: "", capability: "", mode: "GRANT", note: "" });
  const [pending, setPending] = useState<string | null>(null);

  const runAccess = async (body: Record<string, unknown>, okTitle: string) => {
    if (pending) return;
    setPending(body.action as string);
    try {
      await post("/api/access/action", body);
      toast({ title: okTitle });
      setConfirmRole(null);
      await refetch();
      void queryClient.invalidateQueries({ queryKey: ["console"] });
      return true;
    } catch (err) {
      toast({ title: "عملیات ناموفق بود.", description: err instanceof Error ? err.message : "دوباره تلاش کنید." });
      return false;
    } finally {
      setPending(null);
    }
  };

  if (!loaded) return <Loading />;
  if (!user) return <LoginRequired />;
  if (user.role !== "ADMIN") {
    return (
      <Section>
        <div className="mx-auto max-w-lg">
          <Empty
            title="دسترسی به این بخش برای نقش شما تعریف نشده است."
            sub="مدیریت نقش‌ها و دسترسی‌ها فقط برای مدیر سیستم است."
            action={<LinkButton to="/" variant="outline">صفحهٔ اصلی</LinkButton>}
          />
        </div>
      </Section>
    );
  }
  if (isLoading) return <Loading />;
  if (isError || !data) {
    return (
      <Section>
        <div className="mx-auto max-w-2xl">
          <ErrorBox message={error instanceof Error ? error.message : "خطا در بارگذاری داده‌های دسترسی."} retry={() => refetch()} />
        </div>
      </Section>
    );
  }

  return (
    <>
      <PageHead variant="access" kicker="مدیریت دسترسی" title="نقش‌ها و دسترسی‌ها" lead="تغییرات نقش در لاگ حساس ثبت می‌شود." />
      <Section>
        <div className="space-y-12">
          {/* ── ظاهر سایت ── */}
          <ThemePanel />

          {/* ── مرجع نقش‌ها ── */}
          <div>
            <h2 className="mb-5 flex items-center gap-2 text-[16px] font-extrabold text-heading">
              <ShieldCheck size={18} className="text-brand" /> نقش‌های سیستم
            </h2>
            <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.roles.map((role) => {
                const caps = data.roleCaps[role.code] ?? [];
                return (
                  <StaggerItem key={role.id} className="h-full">
                    <article className="card-hover h-full bg-card p-5">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-[14.5px] font-bold text-heading">{role.title}</h3>
                        <span className="chip">سطح {fa(role.level)}</span>
                      </div>
                      <p className="mt-2 text-[12.5px] leading-6 text-muted-foreground">{role.description}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {caps.includes("*") ? (
                          <span className="chip border-brand/40 text-brand">دسترسی کامل</span>
                        ) : caps.length === 0 ? (
                          <span className="text-[11.5px] text-muted-foreground">فقط پرتال مشتری</span>
                        ) : (
                          caps.map((c) => <span key={c} className="chip lnum !text-[11px]">{c}</span>)
                        )}
                      </div>
                    </article>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </div>

          {/* ── افزودن استثنا ── */}
          <div>
            <h2 className="mb-5 flex items-center gap-2 text-[16px] font-extrabold text-heading">
              <KeyRound size={18} className="text-brand" /> افزودن استثنای دسترسی
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!addForm.userId || !addForm.capability.trim()) {
                  toast({ title: "کاربر و قابلیت را مشخص کنید." });
                  return;
                }
                void runAccess({
                  action: "set-capability",
                  userId: addForm.userId,
                  capability: addForm.capability.trim(),
                  mode: addForm.mode,
                  note: addForm.note.trim() || undefined,
                }, "استثنای دسترسی ثبت شد.").then((ok) => {
                  if (ok) setAddForm({ userId: "", capability: "", mode: "GRANT", note: "" });
                });
              }}
              noValidate
              className="card-base p-5 md:p-6"
            >
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="کاربر" required>
                  <Select value={addForm.userId} onValueChange={(v) => setAddForm({ ...addForm, userId: v })}>
                    <SelectTrigger className="h-11 w-full">
                      <SelectValue placeholder="انتخاب کاربر" />
                    </SelectTrigger>
                    <SelectContent>
                      {data.users.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.fullName} ({ROLE_TITLES[u.role] ?? u.role})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="قابلیت" required hint="از فهرست انتخاب کنید یا دقیق تایپ کنید.">
                  <Input
                    list="known-caps"
                    value={addForm.capability}
                    onChange={(e) => setAddForm({ ...addForm, capability: e.target.value })}
                    placeholder="requests.view_all"
                    dir="ltr"
                    className="h-11 rounded-xl text-start font-mono text-[12.5px]"
                  />
                  <datalist id="known-caps">
                    {KNOWN_CAPS.map((c) => <option key={c} value={c} />)}
                  </datalist>
                </Field>
                <Field label="نوع استثنا" required>
                  <Select value={addForm.mode} onValueChange={(v) => setAddForm({ ...addForm, mode: v })}>
                    <SelectTrigger className="h-11 w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="GRANT">اعطا (حتی اگر نقش ندارد)</SelectItem>
                      <SelectItem value="DENY">سلب (حتی اگر نقش دارد)</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="یادداشت">
                  <Input
                    value={addForm.note}
                    onChange={(e) => setAddForm({ ...addForm, note: e.target.value })}
                    placeholder="مثلاً: پوشش موقت مرخصی همکار"
                    className="h-11 rounded-xl"
                  />
                </Field>
              </div>
              <Button type="submit" disabled={pending === "set-capability"} className="btn-primary mt-4 h-11 px-6 text-[13.5px] font-bold">
                {pending === "set-capability" ? "در حال ثبت…" : "ثبت استثنا"}
              </Button>
            </form>
          </div>

          {/* ── کاربران ── */}
          <div>
            <h2 className="mb-5 flex items-center gap-2 text-[16px] font-extrabold text-heading">
              <Users size={18} className="text-brand" /> کاربران
            </h2>
            <div className="card-base overflow-x-auto">
              <table className="data-table min-w-[820px]">
                <thead>
                  <tr>
                    <th className="text-start">نام</th>
                    <th>نقش</th>
                    <th className="text-start">استثناها</th>
                    <th>وضعیت</th>
                    <th>تاریخ عضویت</th>
                  </tr>
                </thead>
                <tbody>
                  {data.users.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <span className="block font-bold text-heading">{u.fullName}</span>
                        <span className="block font-mono text-[11.5px] text-muted-foreground" dir="ltr">{u.username}</span>
                      </td>
                      <td>
                        <Select
                          value={u.role}
                          onValueChange={(role) => setConfirmRole({ userId: u.id, fullName: u.fullName, role })}
                        >
                          <SelectTrigger className="h-9 w-40 text-[12.5px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {data.roles.map((role) => (
                              <SelectItem key={role.code} value={role.code}>{role.title}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </td>
                      <td>
                        {u.capabilities.length === 0 ? (
                          <span className="text-[12px] text-muted-foreground">—</span>
                        ) : (
                          <span className="flex flex-wrap gap-1.5">
                            {u.capabilities.map((cap) => (
                              <span
                                key={cap.id}
                                className={`chip ${cap.mode === "GRANT" ? "border-ok/50 text-ok" : "border-err/50 text-err"}`}
                                title={cap.note || undefined}
                              >
                                {cap.mode === "GRANT" ? "+" : "−"} <span className="lnum">{cap.capability}</span>
                                <button
                                  type="button"
                                  className="ms-0.5 opacity-70 transition-opacity hover:opacity-100"
                                  disabled={pending === "clear-capability"}
                                  onClick={() => void runAccess({ action: "clear-capability", userId: u.id, capability: cap.capability }, "استثنا حذف شد.")}
                                  aria-label={`حذف استثنای ${cap.capability}`}
                                >
                                  <X size={11} />
                                </button>
                              </span>
                            ))}
                          </span>
                        )}
                      </td>
                      <td>
                        {u.isActive ? (
                          <span className="chip border-ok/40 text-ok"><span className="status-sq bg-ok" />فعال</span>
                        ) : (
                          <span className="chip border-err/40 text-err"><span className="status-sq bg-err" />غیرفعال</span>
                        )}
                      </td>
                      <td className="text-muted-foreground">{formatDate(u.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Section>

      {/* تأیید تغییر نقش */}
      <AlertDialog open={Boolean(confirmRole)} onOpenChange={(open) => !open && setConfirmRole(null)}>
        <AlertDialogContent className="border-line bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-start">تغییر نقش {confirmRole?.fullName}</AlertDialogTitle>
            <AlertDialogDescription className="text-start">
              نقش این کاربر به «{confirmRole ? ROLE_TITLES[confirmRole.role] ?? confirmRole.role : ""}» تغییر کند؟
              این تغییر در لاگ حساس ثبت می‌شود.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="font-bold">انصراف</AlertDialogCancel>
            <AlertDialogAction
              className="bg-brand font-bold text-primary-foreground hover:bg-brand-strong"
              onClick={() => {
                if (confirmRole) void runAccess({ action: "set-role", userId: confirmRole.userId, role: confirmRole.role }, "نقش کاربر تغییر کرد.");
              }}
            >
              تأیید تغییر
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

/* ───────────────────────── سفارش‌های فروشگاه (کنسول) ───────────────────────── */

type ConsoleOrder = {
  code: string;
  status: string;
  buyerName: string;
  buyerPhone: string;
  total: number;
  createdAt: string;
  trackingNo: string;
  shippedAt: string | null;
  deliveredAt: string | null;
  _count: { items: number; payments: number };
};

/** جریان مجاز پیشبرد وضعیت — فقط حرکت رو به جلو + لغو (سازگار با API) */
const ORDER_NEXT: Record<string, string[]> = {
  PENDING_PAYMENT: ["PAID", "CANCELED"],
  PAID: ["PROCESSING", "CANCELED"],
  PROCESSING: ["SHIPPED", "CANCELED"],
  SHIPPED: ["DELIVERED"],
};

const ORDER_FILTERS: [string, string][] = [
  ["", "همه"],
  ["PENDING_PAYMENT", ORDER_STATUS.PENDING_PAYMENT],
  ["PAID", ORDER_STATUS.PAID],
  ["PROCESSING", ORDER_STATUS.PROCESSING],
  ["SHIPPED", ORDER_STATUS.SHIPPED],
  ["DELIVERED", ORDER_STATUS.DELIVERED],
  ["CANCELED", ORDER_STATUS.CANCELED],
  // DRAFT عمداً از «همه» بیرون است (سبد رهاشده سفارش نیست)؛ این تب تنها راه دیدنش.
  ["DRAFT", "سبد رهاشده"],
];

export function ConsoleOrdersPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const g = useStaffGuard();

  const [statusFilter, setStatusFilter] = useState("");
  const [advance, setAdvance] = useState<ConsoleOrder | null>(null);
  const [target, setTarget] = useState("");
  const [trackingNo, setTrackingNo] = useState("");
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["console-orders", statusFilter],
    queryFn: () => api<{ orders: ConsoleOrder[] }>(`/api/console/orders${statusFilter ? `?status=${statusFilter}` : ""}`),
    enabled: g.state === "ok",
  });

  const openAdvance = (o: ConsoleOrder) => {
    setAdvance(o);
    setTarget(ORDER_NEXT[o.status]?.[0] ?? "");
    setTrackingNo(o.trackingNo ?? "");
    setNote("");
  };

  const confirmAdvance = async () => {
    if (!advance || !target || pending) return;
    setPending(true);
    try {
      await post("/api/console/orders", {
        code: advance.code,
        status: target,
        note: note.trim() || undefined,
        trackingNo: target === "SHIPPED" ? trackingNo.trim() : undefined,
      });
      toast({ title: `وضعیت سفارش ${advance.code} به‌روزرسانی شد.` });
      setAdvance(null);
      await queryClient.invalidateQueries({ queryKey: ["console-orders"] });
    } catch (err) {
      toast({ title: "به‌روزرسانی وضعیت ناموفق بود.", description: err instanceof Error ? err.message : "دوباره تلاش کنید." });
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <PageHead
        variant="order"
        kicker="کنسول مدیریت"
        title="سفارش‌های فروشگاه"
        lead="پیشبرد وضعیت سفارش‌ها: تأیید پرداخت، آماده‌سازی، ارسال و تحویل — هر تغییر به‌عنوان رویداد برای مشتری ثبت می‌شود."
      />
      <Guarded>
        <Section className="pt-8">
          <div className="space-y-5">
            {/* فیلتر وضعیت */}
            <div className="flex flex-wrap gap-2" role="group" aria-label="فیلتر وضعیت سفارش">
              {ORDER_FILTERS.map(([v, label]) => {
                const active = statusFilter === v;
                return (
                  <button
                    key={v || "ALL"}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStatusFilter(v)}
                    className={`rounded-full border px-4 py-1.5 text-[12.5px] font-bold transition-all active:scale-[0.97] ${
                      active
                        ? "border-brand bg-brand text-primary-foreground shadow-md"
                        : "border-line bg-surface-2 text-muted-foreground hover:border-line-strong hover:text-foreground"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {isLoading ? (
              <Loading />
            ) : isError ? (
              <ErrorBox message={error instanceof Error ? error.message : "خطا در بارگذاری سفارش‌ها."} retry={() => refetch()} />
            ) : !data || data.orders.length === 0 ? (
              <Empty title="سفارشی در این نما نیست" sub="فیلتر وضعیت را تغییر دهید یا منتظر سفارش جدید بمانید." />
            ) : (
              <div className="space-y-4">
                {/* جمع‌بندی نما */}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl border border-line bg-surface-2/50 px-4 py-3 text-[12.5px]">
                  <span className="text-muted-foreground">
                    سفارش‌های این نما: <span className="num font-black text-heading">{fa(data.orders.length)}</span>
                  </span>
                  <span className="text-muted-foreground">
                    جمع مبالغ: <Money value={data.orders.reduce((s, o) => s + o.total, 0)} className="font-black text-brand" />
                  </span>
                </div>

                <div className="card-base overflow-x-auto">
                <table className="data-table min-w-[880px]">
                  <thead>
                    <tr>
                      <th>کد</th>
                      <th className="text-start">خریدار</th>
                      <th>اقلام</th>
                      <th>مبلغ</th>
                      <th>تاریخ</th>
                      <th>وضعیت</th>
                      <th>عملیات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.orders.map((o) => {
                      const nexts = ORDER_NEXT[o.status] ?? [];
                      return (
                        <tr key={o.code}>
                          <td>
                            <A to={`/track/${o.code}`} className="link-accent">
                              <CodeChip code={o.code} />
                            </A>
                          </td>
                          <td>
                            <span className="block font-bold text-heading">{o.buyerName}</span>
                            {o.buyerPhone && <span className="text-ltr block text-[11px] text-muted-foreground">{o.buyerPhone}</span>}
                          </td>
                          <td className="num">{fa(o._count.items)}</td>
                          <td><Money value={o.total} className="font-bold" /></td>
                          <td className="text-muted-foreground">{formatDate(o.createdAt)}</td>
                          <td><StatusChip value={o.status} kind="order" live={o.status === "PROCESSING"} /></td>
                          <td>
                            {nexts.length > 0 ? (
                              <Button
                                size="sm"
                                className="btn-soft h-9 px-4 text-[12px]"
                                onClick={() => openAdvance(o)}
                              >
                                پیشبرد وضعیت
                                <ArrowLeft size={14} />
                              </Button>
                            ) : (
                              <span className="text-[12px] text-muted-foreground">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                </div>
              </div>
            )}
          </div>
        </Section>
      </Guarded>

      {/* دیالوگ پیشبرد وضعیت سفارش */}
      <Dialog open={Boolean(advance)} onOpenChange={(open) => !open && setAdvance(null)}>
        <DialogContent className="border-line bg-card sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-start text-[15px]">
              پیشبرد وضعیت سفارش {advance?.code}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="field-label">وضعیت جدید</p>
              <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="انتخاب وضعیت جدید">
                {(ORDER_NEXT[advance?.status ?? ""] ?? []).map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={target === s}
                    onClick={() => setTarget(s)}
                    className={`rounded-full border px-4 py-2 text-[12.5px] font-bold transition-colors ${
                      target === s
                        ? "border-brand bg-brand text-primary-foreground shadow-sm"
                        : "border-line bg-surface-2 text-muted-foreground hover:border-line-strong hover:text-foreground"
                    }`}
                  >
                    {ORDER_STATUS[s]}
                  </button>
                ))}
              </div>
            </div>
            {target === "SHIPPED" && (
              <Field label="کد رهگیری مرسوله" required hint="به مشتری در صفحهٔ پیگیری نمایش داده می‌شود.">
                <Input
                  value={trackingNo}
                  onChange={(e) => setTrackingNo(e.target.value)}
                  placeholder="RF123456789IR"
                  dir="ltr"
                  className="h-11 rounded-xl text-start font-mono"
                />
              </Field>
            )}
            <Field label="یادداشت رویداد" hint="اختیاری — برای مشتری در صفحهٔ پیگیری نمایش داده می‌شود.">
              <Textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="مثلاً: سفارش با پست پیشتاز ارسال شد."
                rows={2}
                className="min-h-16 rounded-xl"
              />
            </Field>
          </div>
          <div className="mt-5 flex justify-start gap-3">
            <Button disabled={!target || pending} onClick={() => void confirmAdvance()} className="btn-primary font-bold">
              {pending ? "در حال ثبت…" : "ثبت وضعیت جدید"}
            </Button>
            <Button variant="outline" onClick={() => setAdvance(null)} className="font-bold">انصراف</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
