"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, post } from "@/lib/client";
import {
  PageHead, Section, Figure, Money, SpecTable, StatusChip, RichText, A, LinkButton, Loading, ErrorBox, Empty, Field,
} from "@/components/site/ui";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/format";
import { COURSE_KIND, COURSE_LEVEL } from "@/lib/labels";

const fa = (n: number) => new Intl.NumberFormat("fa-IR").format(n);

const toEnDigits = (s: string) => s.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));

function errMsg(e: unknown): string {
  return e instanceof Error ? e.message : "خطایی رخ داد. دوباره تلاش کنید.";
}

/* ── مسیر صفحه ── */
function Crumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="مسیر صفحه" className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted-foreground">
      {items.map((it, i) => (
        <span key={`${it.label}-${i}`} className="flex items-center gap-2">
          {i > 0 && <span aria-hidden="true" className="text-line-strong">/</span>}
          {it.to ? (
            <A to={it.to} className="transition-colors hover:text-foreground">{it.label}</A>
          ) : (
            <span className="text-foreground">{it.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

/* ── بلوک عنوان‌دار ── */
function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-s-2 border-brand ps-4 md:ps-5">
      <h2 className="text-[16px] font-bold text-heading">{title}</h2>
      <div className="mt-2 text-[14px] leading-[2] text-foreground">{children}</div>
    </section>
  );
}

type Course = {
  id: string;
  slug: string;
  kind: "COURSE" | "WORKSHOP" | "BOOTCAMP";
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  title: string;
  summary: string;
  description: string;
  syllabus: string;
  prerequisites: string;
  audience: string;
  instructorName: string;
  capacity: number;
  sessionCount: number;
  durationHours: number;
  startDate: string | null;
  endDate: string | null;
  scheduleNote: string;
  location: string;
  price: number;
  status: "OPEN" | "RUNNING" | "FULL" | "DONE";
  cover: string;
  isFeatured: boolean;
};

/* ═══════════ فهرست دوره‌ها ═══════════ */
export function TrainingPage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["courses"],
    queryFn: () => api<{ courses: (Course & { registrations: number })[] }>("/api/courses"),
  });

  return (
    <>
      <PageHead
        kicker="آموزش"
        title="دوره‌ها و کارگاه‌های آموزشی"
        lead="آموزش‌ها با تمرین روی دستگاه‌های واقعی کارگاه برگزار می‌شود — نه ویدئو و پاورپوینت. هر دوره فهرست سرفصل و ظرفیت مشخص دارد؛ ثبت‌نام تا تکمیل ظرفیت باز است."
      />
      <Section>
        {isLoading && <Loading />}
        {isError && <ErrorBox message={errMsg(error)} retry={() => refetch()} />}
        {data && data.courses.length === 0 && (
          <Empty title="دوره‌ای فعال نیست" sub="برای اطلاع از دوره‌های بعدی، در خبرنامه عضو شوید." />
        )}
        {data && data.courses.length > 0 && (
          <div className="grid gap-4 md:grid-cols-3">
            {data.courses.map((c) => (
              <A
                key={c.slug}
                to={`/training/${c.slug}`}
                className="group flex flex-col overflow-hidden rounded-[4px] border border-line bg-card transition-colors hover:border-line-strong"
              >
                <div className="aspect-[16/9] overflow-hidden border-b border-line">
                  <img src={c.cover} alt={c.title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" loading="lazy" />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="chip border-brand/40 text-brand">{COURSE_KIND[c.kind] ?? c.kind}</span>
                    <span className="chip">{COURSE_LEVEL[c.level] ?? c.level}</span>
                    <StatusChip value={c.status} kind="course" />
                  </div>
                  <h3 className="mt-3 text-[15.5px] font-bold leading-7 text-heading">{c.title}</h3>
                  <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-6 text-muted-foreground">{c.summary}</p>
                  <p className="mt-4 border-t border-line pt-3 text-[12px] text-muted-foreground">
                    <span className="num">{fa(c.sessionCount)}</span> جلسه · <span className="num">{fa(c.durationHours)}</span> ساعت
                    {c.startDate && <> · شروع {formatDate(c.startDate)}</>}
                  </p>
                  <div className="mt-3 flex items-end justify-between">
                    <Money value={c.price} className="text-[14px] font-bold text-heading" />
                    <span className="text-[11.5px] text-muted-foreground">
                      ظرفیت: <span className="num">{fa(Math.max(0, c.capacity - c.registrations))}</span> نفر
                    </span>
                  </div>
                </div>
              </A>
            ))}
          </div>
        )}
      </Section>
    </>
  );
}

/* ═══════════ جزئیات دوره ═══════════ */
export function CourseDetailPage({ slug }: { slug: string }) {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["course", slug],
    queryFn: () => api<{ course: Course; registrations: number }>(`/api/courses/${slug}`),
  });

  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ code: string; status: "PENDING" | "WAITLIST" } | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "", org: "", note: "" });
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const { toast } = useToast();

  if (isLoading) return <div className="container-site py-16"><Loading /></div>;
  if (isError || !data) {
    return (
      <div className="container-site py-16">
        <ErrorBox message={errMsg(error)} retry={() => refetch()} />
      </div>
    );
  }

  const c = data.course;
  const registrations = data.registrations;
  const remaining = Math.max(0, c.capacity - registrations);
  const pct = c.capacity > 0 ? Math.min(100, Math.round((registrations / c.capacity) * 100)) : 0;
  const syllabus = c.syllabus.split("\n").map((x) => x.trim()).filter(Boolean);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    const errs: { name?: string; phone?: string } = {};
    if (!form.name.trim()) errs.name = "نام و نام خانوادگی را وارد کنید.";
    const phone = toEnDigits(form.phone).replace(/[\s-]/g, "");
    if (!phone) errs.phone = "شمارهٔ همراه لازم است.";
    else if (!/^09\d{9}$/.test(phone)) errs.phone = "شمارهٔ همراه باید ۱۱ رقم و با ۰۹ شروع شود.";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      const res = await post<{ ok: boolean; code: string; status: "PENDING" | "WAITLIST" }>("/api/course-register", {
        courseSlug: c.slug,
        participantName: form.name.trim(),
        participantPhone: phone,
        participantEmail: form.email.trim() || undefined,
        organization: form.org.trim() || undefined,
        note: form.note.trim() || undefined,
      });
      setResult(res);
      setForm({ name: "", phone: "", email: "", org: "", note: "" });
    } catch (err) {
      toast({ title: "خطا در ثبت‌نام", description: errMsg(err) });
    } finally {
      setSubmitting(false);
    }
  }

  const buttonLabel = c.status === "OPEN" ? "ثبت‌نام در دوره" : c.status === "FULL" ? "ظرفیت تکمیل است" : "ثبت‌نام بسته است";

  return (
    <div className="container-site py-8 md:py-12">
      <Crumbs items={[{ label: "خانه", to: "/" }, { label: "آموزش", to: "/training" }, { label: c.title }]} />

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_340px]">
        {/* ── ستون اصلی ── */}
        <article>
          <div className="flex flex-wrap gap-1.5">
            <span className="chip border-brand/40 text-brand">{COURSE_KIND[c.kind] ?? c.kind}</span>
            <span className="chip">{COURSE_LEVEL[c.level] ?? c.level}</span>
            <StatusChip value={c.status} kind="course" />
          </div>
          <h1 className="mt-3 text-[26px] font-bold leading-[1.45] text-heading md:text-[32px]">{c.title}</h1>
          <p className="mt-3 max-w-3xl text-[14.5px] leading-[2] text-muted-foreground">{c.summary}</p>

          <Figure src={c.cover} alt={c.title} ratio="aspect-[16/9]" className="mt-6" />

          {c.description && (
            <div className="mt-8">
              <RichText body={c.description} />
            </div>
          )}

          <div className="mt-10 space-y-9">
            {syllabus.length > 0 && (
              <Block title="سرفصل">
                <ol className="list-decimal space-y-1.5 ps-5">
                  {syllabus.map((s, i) => <li key={i}>{s}</li>)}
                </ol>
              </Block>
            )}
            {c.prerequisites && (
              <Block title="پیش‌نیاز">
                <p>{c.prerequisites}</p>
              </Block>
            )}
            {c.audience && (
              <Block title="مخاطب دوره">
                <p>{c.audience}</p>
              </Block>
            )}
          </div>
        </article>

        {/* ── ستون کنار ── */}
        <aside className="space-y-4 self-start lg:sticky lg:top-24">
          <div className="rounded-[4px] border border-line bg-card p-5">
            <h2 className="text-[14px] font-bold text-heading">جزئیات برگزاری</h2>
            <div className="mt-3">
              <SpecTable
                rows={[
                  ["نوع", COURSE_KIND[c.kind] ?? c.kind],
                  ["سطح", COURSE_LEVEL[c.level] ?? c.level],
                  ["مدرس", c.instructorName],
                  ["تعداد جلسات", `${fa(c.sessionCount)} جلسه`],
                  ["مدت", `${fa(c.durationHours)} ساعت`],
                  ["زمان‌بندی", c.scheduleNote],
                  ["محل برگزاری", c.location],
                  ["شروع", formatDate(c.startDate)],
                ]}
              />
            </div>

            {/* ظرفیت */}
            <div className="mt-5 border-t border-line pt-4">
              <div className="flex items-center justify-between text-[12px] text-muted-foreground">
                <span>ظرفیت باقیمانده</span>
                <span className="num font-bold text-foreground">{fa(remaining)} نفر</span>
              </div>
              <div className="mt-2 rounded-[4px] border border-line p-1">
                <Progress value={pct} className="h-[10px] rounded-[2px]" aria-label={`${fa(pct)} درصد ظرفیت تکمیل شده`} />
              </div>
            </div>

            {/* قیمت و ثبت‌نام */}
            <div className="mt-5 flex items-end justify-between border-t border-line pt-4">
              <span className="text-[12px] text-muted-foreground">شهریه</span>
              <Money value={c.price} className="text-[18px] font-bold text-heading" />
            </div>
            <Button
              className="mt-4 h-11 w-full rounded-[4px] font-bold"
              disabled={c.status !== "OPEN" || submitting}
              onClick={() => {
                setResult(null);
                setErrors({});
                setOpen(true);
              }}
            >
              {buttonLabel}
            </Button>
            {c.status !== "OPEN" && (
              <p className="mt-3 text-[12px] leading-6 text-muted-foreground">
                {c.status === "FULL"
                  ? "ظرفیت این دوره تکمیل شده است؛ برای دورهٔ بعدی با کارگاه تماس بگیرید."
                  : "ثبت‌نام این دوره بسته است. فهرست دوره‌های فعال را ببینید."}
              </p>
            )}
            <LinkButton to="/contact" variant="outline" className="mt-3 w-full justify-center">سؤال دربارهٔ دوره</LinkButton>
          </div>
        </aside>
      </div>

      {/* ── فرم ثبت‌نام ── */}
      <Dialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (!o) {
            setResult(null);
            setErrors({});
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>ثبت‌نام در دوره</DialogTitle>
            <DialogDescription>
              {c.title} — اطلاعات را وارد کنید؛ برای تأیید نهایی و پرداخت شهریه با شما تماس می‌گیریم.
            </DialogDescription>
          </DialogHeader>

          {result ? (
            <div className="pb-3 text-center">
              <p className="text-[16px] font-bold text-heading">
                {result.status === "WAITLIST" ? "در لیست انتظار قرار گرفتید" : "ثبت‌نام ثبت شد"}
              </p>
              <p className="mt-2 text-[13px] leading-7 text-muted-foreground">
                {result.status === "WAITLIST"
                  ? "ظرفیت فعلی تکمیل است؛ اگر جایی خالی شود، به ترتیب با لیست انتظار تماس می‌گیریم."
                  : "برای تأیید نهایی با شما تماس می‌گیریم."}
              </p>
              <div className="mt-5 flex justify-center">
                <span className="code-chip px-3 py-1.5 text-[15px]">{result.code}</span>
              </div>
              <p className="mt-3 text-[12px] text-muted-foreground">کد پیگیری را نگه دارید.</p>
              <Button variant="outline" className="mt-6 h-11 w-full rounded-[4px] font-bold" onClick={() => setOpen(false)}>
                بستن
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4" noValidate>
              <Field label="نام و نام خانوادگی" required error={errors.name}>
                <Input value={form.name} onChange={set("name")} className="h-11 rounded-[4px]" placeholder="مثلاً: علی کریمی" />
              </Field>
              <Field label="شمارهٔ همراه" required error={errors.phone}>
                <Input
                  value={form.phone}
                  onChange={set("phone")}
                  className="h-11 rounded-[4px]"
                  placeholder="09xxxxxxxxx"
                  inputMode="numeric"
                  dir="ltr"
                />
              </Field>
              <Field label="ایمیل" hint="برای ارسال فایل‌های دوره (اختیاری)">
                <Input value={form.email} onChange={set("email")} className="h-11 rounded-[4px]" type="email" dir="ltr" />
              </Field>
              <Field label="سازمان">
                <Input value={form.org} onChange={set("org")} className="h-11 rounded-[4px]" placeholder="نام شرکت یا دانشگاه (اختیاری)" />
              </Field>
              <Field label="یادداشت">
                <Textarea value={form.note} onChange={set("note")} className="min-h-24 rounded-[4px]" placeholder="سؤال یا نکته‌ای دربارهٔ پیش‌زمینهٔ خودتان (اختیاری)" />
              </Field>
              <Button type="submit" className="h-11 w-full rounded-[4px] font-bold" disabled={submitting}>
                {submitting ? "در حال ثبت…" : "ثبت اطلاعات"}
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
