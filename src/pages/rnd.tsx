"use client";

import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, post } from "@/lib/client";
import {
  PageHead, Section, Figure, CodeChip, Loading, ErrorBox, Field,
} from "@/components/site/ui";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { formatDate, formatToman } from "@/lib/format";
import { RESEARCH_STAGE, OUTCOME } from "@/lib/labels";

const fa = (n: number) => new Intl.NumberFormat("fa-IR").format(n);

function errMsg(e: unknown): string {
  return e instanceof Error ? e.message : "خطایی رخ داد. دوباره تلاش کنید.";
}

type ResearchProject = {
  code: string;
  slug: string;
  title: string;
  summary: string;
  researchArea: string;
  stage: string;
  trlLevel: number;
  partners: string;
  startDate: string;
  targetDate: string;
  progressPercent: number;
  estimatedBudget: number;
  cover: string;
};

type ResearchExperiment = {
  id: string;
  projectId: string;
  title: string;
  hypothesis: string;
  result: string;
  outcome: "SUCCESS" | "PARTIAL" | "FAILED";
  conductedBy: string;
  conductedAt: string;
};

type Laboratory = {
  name: string;
  summary: string;
  capabilities: string;
  accreditation: string;
  photo: string;
};

type Certification = { title: string; issuer: string; description: string };

type RndData = {
  projects: ResearchProject[];
  experiments: ResearchExperiment[];
  labs: Laboratory[];
  certifications: Certification[];
  grantsCount: number;
};

const OUTCOME_COLORS: Record<string, string> = {
  SUCCESS: "bg-ok",
  PARTIAL: "bg-warn",
  FAILED: "bg-err",
};

/* ═══════════ صفحهٔ تحقیق و توسعه ═══════════ */
export function RndPage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["research"],
    queryFn: () => api<RndData>("/api/research"),
  });

  if (isLoading) return <div className="container-site py-16"><Loading /></div>;
  if (isError || !data) {
    return (
      <div className="container-site py-16">
        <ErrorBox message={errMsg(error)} retry={() => refetch()} />
      </div>
    );
  }

  return (
    <>
      <PageHead
        kicker="تحقیق و توسعه"
        title="خط پژوهش کارگاه"
        lead="پژوهش در فبلب روند متکی به خط ساخت است: فرضیه روی دستگاه آزمایش می‌شود، نتیجه ثبت می‌شود و خرجش صرف مقاله نمی‌شود. تا امروز چند طرح از همین مسیر به محصول رسیده است."
      />

      {/* ── پروژه‌های پژوهشی ── */}
      <Section
        kicker="پروژه‌ها"
        title="پروژه‌های پژوهشی"
        sub="هر طرح با کد، مرحله و سطح آمادگی فناوری (TRL) دنبال می‌شود. پیشرفت درصدی از گزارش‌های داخلی به‌روز می‌شود."
      >
        {data.projects.length === 0 ? (
          <p className="text-[13px] text-muted-foreground">طرح پژوهشی فعالی برای انتشار نیست.</p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {data.projects.map((p) => (
              <article key={p.slug} className="flex flex-col overflow-hidden rounded-[4px] border border-line bg-card">
                <div className="aspect-[16/9] overflow-hidden border-b border-line">
                  <img src={p.cover} alt={p.title} className="h-full w-full object-cover" loading="lazy" />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="chip border-brand/40 text-brand">{RESEARCH_STAGE[p.stage] ?? p.stage}</span>
                    <span className="chip">TRL <span className="num font-bold">{fa(p.trlLevel)}</span></span>
                    <CodeChip code={p.code} />
                  </div>
                  <h3 className="mt-3 text-[16px] font-bold leading-7 text-heading">{p.title}</h3>
                  <p className="mt-2 text-[13px] leading-7 text-muted-foreground">{p.summary}</p>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-[12px] text-muted-foreground">
                      <span>درصد پیشرفت</span>
                      <span className="num font-bold text-foreground">{fa(p.progressPercent)}٪</span>
                    </div>
                    <div className="mt-2 rounded-[4px] border border-line p-1">
                      <Progress value={p.progressPercent} className="h-[10px] rounded-[2px]" aria-label={`${fa(p.progressPercent)} درصد پیشرفت`} />
                    </div>
                  </div>

                  <dl className="mt-4 space-y-1.5 border-t border-line pt-4 text-[12.5px]">
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted-foreground">محور</dt>
                      <dd className="text-end">{p.researchArea}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted-foreground">شروع</dt>
                      <dd>{formatDate(p.startDate)}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted-foreground">هدف</dt>
                      <dd>{formatDate(p.targetDate)}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted-foreground">بودجهٔ برآوردی</dt>
                      <dd className="num">{formatToman(p.estimatedBudget)}</dd>
                    </div>
                    {p.partners && (
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">شرکا</dt>
                        <dd className="text-end">{p.partners}</dd>
                      </div>
                    )}
                  </dl>
                </div>
              </article>
            ))}
          </div>
        )}
      </Section>

      {/* ── آزمایش‌های ثبت‌شده ── */}
      <Section
        kicker="دفتر آزمایش"
        title="آزمایش‌های ثبت‌شده"
        sub="هر فرضیه‌ای که روی دستگاه یا نمونه آزمایش می‌کنیم، با نتیجه و مسئولش ثبت می‌شود — حتی نتیجه‌های نسبی و ناموفق."
        className="border-y border-line bg-surface-2/30"
      >
        {data.experiments.length === 0 ? (
          <p className="text-[13px] text-muted-foreground">آزمایشی ثبت نشده است.</p>
        ) : (
          <div className="max-h-[420px] overflow-y-auto rounded-[4px] border border-line bg-card">
            <table className="data-table">
              <thead className="sticky top-0 z-10 bg-card">
                <tr>
                  <th>آزمایش</th>
                  <th>فرضیه</th>
                  <th>نتیجه</th>
                  <th>وضعیت</th>
                  <th>مسئول</th>
                  <th>تاریخ</th>
                </tr>
              </thead>
              <tbody>
                {data.experiments.map((e) => (
                  <tr key={e.id}>
                    <td className="font-bold text-heading">{e.title}</td>
                    <td className="max-w-[220px]"><p className="line-clamp-2 leading-6 text-muted-foreground">{e.hypothesis}</p></td>
                    <td className="max-w-[220px]"><p className="line-clamp-2 leading-6">{e.result}</p></td>
                    <td>
                      <span className="chip">
                        <span className={`status-sq ${OUTCOME_COLORS[e.outcome] ?? "bg-[#666]"}`} aria-hidden="true" />
                        {OUTCOME[e.outcome] ?? e.outcome}
                      </span>
                    </td>
                    <td className="text-muted-foreground">{e.conductedBy}</td>
                    <td className="num whitespace-nowrap text-muted-foreground">{formatDate(e.conductedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      {/* ── آزمایشگاه‌ها ── */}
      <Section
        kicker="زیرساخت پژوهش"
        title="آزمایشگاه‌های اختصاصی"
        sub="آزمون‌ها داخل کارگاه انجام می‌شود؛ برای برون‌سپاری لازم نیست منتظر بمانید."
      >
        <div className="grid gap-4 md:grid-cols-3">
          {data.labs.map((l) => (
            <article key={l.name} className="overflow-hidden rounded-[4px] border border-line bg-card">
              <div className="aspect-[16/8] overflow-hidden border-b border-line">
                <img src={l.photo} alt={l.name} className="h-full w-full object-cover" loading="lazy" />
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-[14.5px] font-bold text-heading">{l.name}</h3>
                  {l.accreditation && <span className="chip shrink-0">{l.accreditation}</span>}
                </div>
                <p className="mt-1.5 text-[12.5px] leading-6 text-muted-foreground">{l.summary}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {l.capabilities.split("|").map((cap) => <span key={cap} className="chip">{cap}</span>)}
                </div>
              </div>
            </article>
          ))}
        </div>

        {data.certifications.length > 0 && (
          <div className="mt-8 border-t border-line pt-6">
            <h3 className="text-[13px] font-bold text-heading">گواهی‌ها و افتخارات ثبت‌شده</h3>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {data.certifications.map((c) => (
                <span key={c.title} className="chip" title={c.description}>
                  {c.title} — {c.issuer}
                </span>
              ))}
            </div>
          </div>
        )}
      </Section>

      {/* ── درخواست حمایت پژوهشی ── */}
      <GrantSection grantsCount={data.grantsCount} />
    </>
  );
}

/* ═══════════ فرم درخواست حمایت پژوهشی ═══════════ */
type GrantForm = {
  applicantName: string;
  affiliation: string;
  email: string;
  phone: string;
  title: string;
  researchArea: string;
  abstract: string;
  requiredSupport: string;
};

const EMPTY_GRANT: GrantForm = {
  applicantName: "", affiliation: "", email: "", phone: "",
  title: "", researchArea: "", abstract: "", requiredSupport: "",
};

function GrantSection({ grantsCount }: { grantsCount: number }) {
  const [form, setForm] = useState<GrantForm>(EMPTY_GRANT);
  const [errors, setErrors] = useState<Partial<Record<keyof GrantForm, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [code, setCode] = useState<string | null>(null);
  const { toast } = useToast();

  const set = (k: keyof GrantForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    const errs: Partial<Record<keyof GrantForm, string>> = {};
    if (!form.applicantName.trim()) errs.applicantName = "نام متقاضی را وارد کنید.";
    if (!form.email.trim()) errs.email = "ایمیل برای پاسخ‌گویی لازم است.";
    if (!form.title.trim()) errs.title = "عنوان طرح را وارد کنید.";
    if (!form.abstract.trim()) errs.abstract = "چکیدهٔ طرح را وارد کنید.";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      const res = await post<{ ok: boolean; code: string }>("/api/grant-request", {
        applicantName: form.applicantName.trim(),
        affiliation: form.affiliation.trim() || undefined,
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        title: form.title.trim(),
        researchArea: form.researchArea.trim() || undefined,
        abstract: form.abstract.trim(),
        requiredSupport: form.requiredSupport.trim() || undefined,
      });
      setCode(res.code);
      setForm(EMPTY_GRANT);
    } catch (err) {
      toast({ title: "خطا در ثبت درخواست", description: errMsg(err) });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Section
      kicker="فراخوان"
      title="درخواست حمایت پژوهشی"
      sub={`اگر طرح پژوهشی دارید که به ساخت، ماشین‌کاری یا آزمون نیاز دارد، اینجا ثبت کنید. تا امروز ${fa(grantsCount)} طرح از این مسیر حمایت شده است.`}
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        {/* توضیح */}
        <div className="text-[14px] leading-[2] text-muted-foreground">
          <p>
            حمایت کارگاه به‌جای پول نقد، بیشتر زیرساخت است: ساعت دستگاه، متریال با گواهی،
            اندازه‌گیری CMM و نظر تخصصی تیم. طرح‌هایی که مسیر آزمایش قابل تکرار دارند،
            اولویت می‌گیرند.
          </p>
          <ul className="mt-4 space-y-2 border-s-2 border-line-strong ps-4 text-[13.5px]">
            <li>بررسی اولیهٔ طرح: تا ۵ روز کاری</li>
            <li>جلسهٔ فنی در کارگاه: با حضور مسئول دستگاه مربوطه</li>
            <li>نتیجه‌های منفی هم ثبت و اعلام می‌شود</li>
          </ul>
        </div>

        {/* فرم */}
        <div className="rounded-[4px] border border-line bg-card p-5 md:p-6">
          {code ? (
            <div className="py-6 text-center">
              <p className="text-[16px] font-bold text-heading">درخواست ثبت شد</p>
              <div className="mt-4 flex justify-center">
                <span className="code-chip px-3 py-1.5 text-[15px]">{code}</span>
              </div>
              <p className="mt-4 text-[13px] leading-7 text-muted-foreground">
                کد پیگیری را نگه دارید؛ نتیجهٔ بررسی به ایمیل شما اعلام می‌شود.
              </p>
              <Button
                variant="outline"
                className="mt-6 h-11 rounded-[4px] font-bold"
                onClick={() => setCode(null)}
              >
                ثبت درخواست جدید
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
              <Field label="نام متقاضی" required error={errors.applicantName}>
                <Input value={form.applicantName} onChange={set("applicantName")} className="h-11 rounded-[4px]" />
              </Field>
              <Field label="وابستگی سازمانی">
                <Input value={form.affiliation} onChange={set("affiliation")} className="h-11 rounded-[4px]" placeholder="دانشگاه یا شرکت (اختیاری)" />
              </Field>
              <Field label="ایمیل" required error={errors.email}>
                <Input value={form.email} onChange={set("email")} type="email" dir="ltr" className="h-11 rounded-[4px]" />
              </Field>
              <Field label="تلفن همراه">
                <Input value={form.phone} onChange={set("phone")} inputMode="numeric" dir="ltr" className="h-11 rounded-[4px]" placeholder="09xxxxxxxxx" />
              </Field>
              <Field label="عنوان طرح" required error={errors.title}>
                <Input value={form.title} onChange={set("title")} className="h-11 rounded-[4px]" />
              </Field>
              <Field label="محور پژوهشی">
                <Input value={form.researchArea} onChange={set("researchArea")} className="h-11 rounded-[4px]" placeholder="مثلاً: ساخت افزودنی فلز" />
              </Field>
              <div className="sm:col-span-2">
                <Field label="چکیده" required error={errors.abstract}>
                  <Textarea value={form.abstract} onChange={set("abstract")} className="min-h-28 rounded-[4px]" placeholder="مسئله، روش و خروجی مورد انتظار در چند خط" />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="حمایت موردنیاز">
                  <Textarea value={form.requiredSupport} onChange={set("requiredSupport")} className="min-h-24 rounded-[4px]" placeholder="ساعت دستگاه، متریال، اندازه‌گیری یا نظر فنی (اختیاری)" />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" className="h-11 w-full rounded-[4px] font-bold sm:w-auto sm:min-w-48" disabled={submitting}>
                  {submitting ? "در حال ثبت…" : "ثبت درخواست حمایت"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </Section>
  );
}
