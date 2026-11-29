"use client";

import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { api, post } from "@/lib/client";
import {
  PageHead, Section, CodeChip, Loading, ErrorBox, Field,
  Reveal, Stagger, StaggerItem,
} from "@/components/site/ui";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { formatDate, formatToman } from "@/lib/format";
import { RESEARCH_STAGE, OUTCOME } from "@/lib/labels";
import { CheckCircle, FlaskConical, Microscope, Gauge, Send } from "@/components/site/icons";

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

/* ── رنگ‌بندی مرحلهٔ پژوهش ── */
const STAGE_TONE: Record<string, string> = {
  IDEA: "border-line bg-surface-2 text-muted-foreground",
  RESEARCH: "border-info/25 bg-info-subtle text-info",
  CONCEPT: "border-info/25 bg-info-subtle text-info",
  DESIGN: "border-info/25 bg-info-subtle text-info",
  PROTOTYPE: "border-warn/30 bg-warn-subtle text-warn",
  TESTING: "border-info/25 bg-info-subtle text-info",
  REVISION: "border-warn/30 bg-warn-subtle text-warn",
  PILOT: "border-ok/25 bg-ok-subtle text-ok",
  PRODUCT: "border-ok/25 bg-ok-subtle text-ok",
  ARCHIVED: "border-line bg-surface-2 text-muted-foreground",
};

const OUTCOME_TONE: Record<string, { chip: string; dot: string }> = {
  SUCCESS: { chip: "border-ok/25 bg-ok-subtle text-ok", dot: "bg-ok" },
  PARTIAL: { chip: "border-warn/30 bg-warn-subtle text-warn", dot: "bg-warn" },
  FAILED: { chip: "border-err/25 bg-err-subtle text-err", dot: "bg-err" },
};

function LabIcon({ name }: { name: string }) {
  if (name.includes("اندازه") || name.includes("مترولوژی") || name.includes("CMM")) return <Gauge size={17} className="text-brand" />;
  if (name.includes("شیمی") || name.includes("آزمون متریال")) return <FlaskConical size={17} className="text-brand" />;
  return <Microscope size={17} className="text-brand" />;
}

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
        variant="rnd"
        kicker="تحقیق و توسعه"
        title="پژوهش، بخشی از مسیر مهندسی"
        lead="در فبلب روند پژوهش از ساخت جدا نیست: مسئله روی نمونه آزمایش می‌شود، نتیجه ثبت می‌شود و خروجی به راهکار قابل استفاده می‌رسد. تمرکز ما بر حل مسئلهٔ مهندسی است، نه تولید گزارش."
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
          <Stagger className="grid gap-5 md:grid-cols-2">
            {data.projects.map((p) => (
              <StaggerItem key={p.slug}>
                <article className="card-hover group flex h-full flex-col overflow-hidden">
                  <div className="relative aspect-[16/9] overflow-hidden bg-surface-2">
                    <img src={p.cover} alt={p.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]" loading="lazy" />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-bold ${STAGE_TONE[p.stage] ?? STAGE_TONE.IDEA}`}>
                        {RESEARCH_STAGE[p.stage] ?? p.stage}
                      </span>
                      <span className="chip">TRL <span className="num font-bold">{fa(p.trlLevel)}</span></span>
                      <CodeChip code={p.code} />
                    </div>
                    <h3 className="mt-3 text-[16px] font-extrabold leading-7 text-heading">{p.title}</h3>
                    <p className="mt-2 text-[13px] leading-7 text-muted-foreground">{p.summary}</p>

                    <div className="mt-4">
                      <div className="flex items-center justify-between text-[11.5px]">
                        <span className="text-muted-foreground">درصد پیشرفت</span>
                        <span className="num font-black text-brand">{fa(p.progressPercent)}٪</span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-3" role="progressbar" aria-label={`${fa(p.progressPercent)} درصد پیشرفت`}>
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${p.progressPercent}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 1.1, ease: "easeOut" }}
                          className="h-full rounded-full"
                          style={{ background: "linear-gradient(to left, var(--brand), var(--brand-2))" }}
                        />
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
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </Section>

      {/* ── آزمایش‌های ثبت‌شده ── */}
      <Section
        kicker="دفتر آزمایش"
        title="آزمایش‌های ثبت‌شده"
        sub="هر فرضیه‌ای که روی دستگاه یا نمونه آزمایش می‌کنیم، با نتیجه و مسئولش ثبت می‌شود — حتی نتیجه‌های نسبی و ناموفق."
        className="border-y border-line bg-surface-2/40"
      >
        {data.experiments.length === 0 ? (
          <p className="text-[13px] text-muted-foreground">آزمایشی ثبت نشده است.</p>
        ) : (
          <Reveal>
            <div className="max-h-[420px] overflow-y-auto rounded-2xl border border-line bg-card shadow-sm">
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
                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-bold ${(OUTCOME_TONE[e.outcome] ?? OUTCOME_TONE.PARTIAL).chip}`}>
                          <span className={`status-sq ${(OUTCOME_TONE[e.outcome] ?? OUTCOME_TONE.PARTIAL).dot}`} aria-hidden="true" />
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
          </Reveal>
        )}
      </Section>

      {/* ── آزمایشگاه‌ها ── */}
      <Section
        kicker="زیرساخت پژوهش"
        title="آزمایشگاه‌های اختصاصی"
        sub="اندازه‌گیری و آزمون داخل مجموعه انجام می‌شود؛ برای برون‌سپاری لازم نیست منتظر بمانید."
      >
        <Stagger className="grid gap-5 md:grid-cols-3">
          {data.labs.map((l) => (
            <StaggerItem key={l.name}>
              <article className="card-hover group h-full overflow-hidden">
                <div className="relative aspect-[16/8] overflow-hidden bg-surface-2">
                  <img src={l.photo} alt={l.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]" loading="lazy" />
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="flex items-center gap-2 text-[14.5px] font-extrabold text-heading">
                      <LabIcon name={l.name} /> {l.name}
                    </h3>
                    {l.accreditation && <span className="chip shrink-0">{l.accreditation}</span>}
                  </div>
                  <p className="mt-1.5 text-[12.5px] leading-6 text-muted-foreground">{l.summary}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {l.capabilities.split("|").map((cap) => <span key={cap} className="chip">{cap}</span>)}
                  </div>
                </div>
              </article>
            </StaggerItem>
          ))}
        </Stagger>

        {data.certifications.length > 0 && (
          <Reveal className="mt-10 border-t border-line pt-8">
            <h3 className="text-[13px] font-bold text-muted-foreground">گواهی‌ها و افتخارات ثبت‌شده</h3>
            <div className="mt-3 flex flex-wrap gap-3">
              {data.certifications.map((c) => (
                <span key={c.title} className="flex items-center gap-2 rounded-2xl border border-ok/25 bg-ok-subtle px-4 py-2.5 text-[12.5px] font-bold text-ok" title={c.description}>
                  <CheckCircle size={15} /> {c.title}
                  <span className="font-medium opacity-75">— {c.issuer}</span>
                </span>
              ))}
            </div>
          </Reveal>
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
      sub={`اگر طرح یا ایدهٔ فناورانه‌ای دارید که به طراحی، نمونه‌سازی یا ساخت نیاز دارد، اینجا ثبت کنید. تا امروز ${fa(grantsCount)} طرح از این مسیر حمایت شده است.`}
      className="border-t border-line"
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        {/* توضیح */}
        <Reveal>
          <div className="text-[14px] leading-[2] text-muted-foreground">
            <p>
              حمایت مجموعه بیشتر زیرساختی است تا نقدی: دسترسی به ظرفیت طراحی و نمونه‌سازی،
              مشاورهٔ فنی و همراهی در مسیر تبدیل ایده به نمونهٔ قابل ارزیابی. طرح‌هایی که
              مسیر آزمایش قابل تکرار دارند، اولویت می‌گیرند.
            </p>
            <ul className="mt-4 space-y-2 border-s-2 border-line-strong ps-4 text-[13.5px]">
              <li>بررسی اولیهٔ طرح: تا ۵ روز کاری</li>
              <li>جلسهٔ فنی با حضور کارشناس مرتبط</li>
              <li>نتیجه‌های منفی هم ثبت و اعلام می‌شود</li>
            </ul>
          </div>
        </Reveal>

        {/* فرم */}
        <Reveal delay={0.1}>
          <div className="card-base p-5 shadow-sm md:p-6">
            {code ? (
              <div className="py-6 text-center">
                <motion.span
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 16 }}
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl border border-ok/25 bg-ok-subtle text-ok"
                >
                  <CheckCircle size={30} />
                </motion.span>
                <p className="mt-4 text-[16px] font-extrabold text-heading">درخواست ثبت شد</p>
                <div className="mt-4 flex justify-center">
                  <span className="code-chip px-3 py-1.5 text-[15px] font-bold">{code}</span>
                </div>
                <p className="mt-4 text-[13px] leading-7 text-muted-foreground">
                  کد پیگیری را نگه دارید؛ نتیجهٔ بررسی به ایمیل شما اعلام می‌شود.
                </p>
                <Button
                  variant="outline"
                  className="mt-6 h-11 rounded-xl font-bold"
                  onClick={() => setCode(null)}
                >
                  ثبت درخواست جدید
                </Button>
              </div>
            ) : (
              <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
                <Field label="نام متقاضی" required error={errors.applicantName}>
                  <Input value={form.applicantName} onChange={set("applicantName")} className="h-11 rounded-xl" />
                </Field>
                <Field label="وابستگی سازمانی">
                  <Input value={form.affiliation} onChange={set("affiliation")} className="h-11 rounded-xl" placeholder="دانشگاه یا شرکت (اختیاری)" />
                </Field>
                <Field label="ایمیل" required error={errors.email}>
                  <Input value={form.email} onChange={set("email")} type="email" dir="ltr" className="h-11 rounded-xl" />
                </Field>
                <Field label="تلفن همراه">
                  <Input value={form.phone} onChange={set("phone")} inputMode="numeric" dir="ltr" className="h-11 rounded-xl" placeholder="09xxxxxxxxx" />
                </Field>
                <Field label="عنوان طرح" required error={errors.title}>
                  <Input value={form.title} onChange={set("title")} className="h-11 rounded-xl" />
                </Field>
                <Field label="محور پژوهشی">
                  <Input value={form.researchArea} onChange={set("researchArea")} className="h-11 rounded-xl" placeholder="مثلاً: ساخت افزودنی فلز" />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="چکیده" required error={errors.abstract}>
                    <Textarea value={form.abstract} onChange={set("abstract")} className="min-h-28 rounded-xl" placeholder="مسئله، روش و خروجی مورد انتظار در چند خط" />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Field label="حمایت موردنیاز">
                    <Textarea value={form.requiredSupport} onChange={set("requiredSupport")} className="min-h-24 rounded-xl" placeholder="ساعت دستگاه، متریال، اندازه‌گیری یا نظر فنی (اختیاری)" />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" className="btn-primary h-12 w-full sm:w-auto sm:min-w-56" disabled={submitting}>
                    {submitting ? "در حال ثبت…" : "ثبت درخواست حمایت"}
                    {!submitting && <Send size={16} />}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
