"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { PageHead, Section, Field, CodeChip, LinkButton, ErrorBox, Reveal, Stagger, StaggerItem } from "@/components/site/ui";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api, post } from "@/lib/client";
import { navigate } from "@/lib/router";
import { useToast } from "@/hooks/use-toast";
import { COLLAB_STEPS, PAYMENT_MODELS, COLLAB_INTRO, CONFIDENTIALITY, CONTACT } from "@/content/catalog";
import { CheckCircle, FileText, Paperclip, Send, Lock } from "@/components/site/icons";

type ServicesData = { services: { slug: string; title: string }[] };

type FormState = {
  contactName: string;
  phone: string;
  email: string;
  companyName: string;
  title: string;
  serviceSlug: string;
  problem: string;
  material: string;
  dimensions: string;
  tolerance: string;
  quantity: string;
  deadline: string;
  budgetEstimate: string;
  notes: string;
};

const EMPTY_FORM: FormState = {
  contactName: "",
  phone: "",
  email: "",
  companyName: "",
  title: "",
  serviceSlug: "",
  problem: "",
  material: "",
  dimensions: "",
  tolerance: "",
  quantity: "",
  deadline: "",
  budgetEstimate: "",
  notes: "",
};

const FieldsetTitle = ({ n, children }: { n: string; children: string }) => (
  <legend className="flex items-center gap-3 px-1">
    <span className="num flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-brand-strong text-[14px] font-black text-primary-foreground shadow-md">
      {n}
    </span>
    <span className="text-[15.5px] font-extrabold text-heading">{children}</span>
  </legend>
);

export function RequestPage() {
  const { toast } = useToast();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);

  const services = useQuery({
    queryKey: ["request-services"],
    queryFn: () => api<ServicesData>("/api/services"),
  });

  const set = (key: keyof FormState) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => {
      if (!e[key]) return e;
      const next = { ...e };
      delete next[key];
      return next;
    });
  };

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!form.contactName.trim()) e.contactName = "نام و نام خانوادگی را بنویسید.";
    if (!form.phone.trim()) e.phone = "شمارهٔ همراه الزامی است.";
    else if (!/^09\d{9}$/.test(form.phone.trim())) e.phone = "شمارهٔ همراه باید ۱۱ رقم و با ۰۹ شروع شود.";
    if (!form.title.trim()) e.title = "عنوان قطعه یا نیاز را بنویسید.";
    if (!form.problem.trim()) e.problem = "شرح مشکل یا نیاز فنی الزامی است.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (pending) return;
    if (!validate()) {
      toast({ title: "فرم ناقص است.", description: "فیلدهای ستاره‌دار را کامل کنید." });
      return;
    }
    setPending(true);
    try {
      const res = await post<{ ok: boolean; code: string }>("/api/project-request", {
        contactName: form.contactName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        companyName: form.companyName.trim(),
        title: form.title.trim(),
        serviceSlug: form.serviceSlug || undefined,
        problem: form.problem.trim(),
        material: form.material.trim(),
        dimensions: form.dimensions.trim(),
        tolerance: form.tolerance.trim(),
        quantity: form.quantity ? Number(form.quantity) : undefined,
        deadline: form.deadline || undefined,
        budgetEstimate: form.budgetEstimate ? Number(form.budgetEstimate) : undefined,
        notes: form.notes.trim(),
      });
      navigate(`/request/success/${res.code}`);
    } catch (err) {
      toast({ title: "ثبت درخواست ناموفق بود.", description: err instanceof Error ? err.message : "دوباره تلاش کنید." });
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <PageHead
        variant="request"
        kicker="درخواست همکاری"
        title="مسئله‌تان را برای ما ارسال کنید"
        lead="مسئله، نیاز یا ایده را شرح دهید؛ پس از دریافت اطلاعات اولیه، پروژه از نظر فنی بررسی و مسیر پیشنهادی همکاری مشخص می‌شود."
      />

      <Section>
        {services.isError ? (
          <div className="mx-auto mb-6 max-w-3xl">
            <ErrorBox
              message="فهرست خدمات بارگذاری نشد؛ می‌توانید فرم را بدون انتخاب خدمت بفرستید."
              retry={() => services.refetch()}
            />
          </div>
        ) : null}

        <form onSubmit={submit} noValidate className="mx-auto max-w-3xl">
          <div className="card-base overflow-hidden shadow-md">
            {/* ── الف) اطلاعات تماس ── */}
            <fieldset className="space-y-5 p-5 md:p-7" disabled={pending}>
              <FieldsetTitle n={"۱"}>اطلاعات تماس</FieldsetTitle>
              <div className="grid gap-5 md:grid-cols-2">
                <Field label="نام و نام خانوادگی" required error={errors.contactName}>
                  <Input
                    value={form.contactName}
                    onChange={(e) => set("contactName")(e.target.value)}
                    placeholder="مثلاً: علی رضایی"
                    className="h-11 rounded-xl"
                    autoComplete="name"
                  />
                </Field>
                <Field label="شمارهٔ همراه" required error={errors.phone} hint="با ۰۹ شروع می‌شود">
                  <Input
                    value={form.phone}
                    onChange={(e) => set("phone")(e.target.value)}
                    placeholder="09xxxxxxxxx"
                    inputMode="tel"
                    dir="ltr"
                    className="h-11 rounded-xl text-start"
                    autoComplete="tel"
                  />
                </Field>
                <Field label="ایمیل">
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => set("email")(e.target.value)}
                    placeholder="name@example.ir"
                    dir="ltr"
                    className="h-11 rounded-xl text-start"
                    autoComplete="email"
                  />
                </Field>
                <Field label="نام شرکت یا مجموعه">
                  <Input
                    value={form.companyName}
                    onChange={(e) => set("companyName")(e.target.value)}
                    placeholder="اختیاری"
                    className="h-11 rounded-xl"
                    autoComplete="organization"
                  />
                </Field>
              </div>
            </fieldset>

            {/* ── ب) مشخصات قطعه ── */}
            <fieldset className="divide-y divide-line border-t border-line" disabled={pending}>
              <div className="space-y-5 p-5 md:p-7">
                <FieldsetTitle n={"۲"}>مشخصات فنی پروژه</FieldsetTitle>
                <div className="grid gap-5 md:grid-cols-2">
                  <Field label="عنوان مسئله یا پروژه" required error={errors.title}>
                    <Input
                      value={form.title}
                      onChange={(e) => set("title")(e.target.value)}
                      placeholder="مثلاً: بازطراحی مکانیزم انتقال دستگاه بسته‌بندی"
                      className="h-11 rounded-xl"
                    />
                  </Field>
                  <Field label="خدمت موردنیاز">
                    <Select value={form.serviceSlug} onValueChange={set("serviceSlug")}>
                      <SelectTrigger className="h-11 w-full rounded-xl">
                        <SelectValue placeholder="انتخاب خدمت (اختیاری)" />
                      </SelectTrigger>
                      <SelectContent>
                        {(services.data?.services ?? []).map((s) => (
                          <SelectItem key={s.slug} value={s.slug}>
                            {s.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                </div>

                <Field label="شرح مسئله یا نیاز فنی" required error={errors.problem}>
                  <Textarea
                    value={form.problem}
                    onChange={(e) => set("problem")(e.target.value)}
                    placeholder="مسئله چیست، چه محدودیتی دارید و خروجی مورد انتظار شما چه چیزی است؟"
                    rows={4}
                    className="min-h-24 rounded-xl"
                  />
                </Field>

                <div className="grid gap-5 md:grid-cols-2">
                  <Field label="متریال / مواد">
                    <Input
                      value={form.material}
                      onChange={(e) => set("material")(e.target.value)}
                      placeholder="مثلاً: آلومینیوم ۷۰۷۵ یا مشخص نیست"
                      className="h-11 rounded-xl"
                    />
                  </Field>
                  <Field label="ابعاد یا مشخصات فنی">
                    <Input
                      value={form.dimensions}
                      onChange={(e) => set("dimensions")(e.target.value)}
                      placeholder="مثلاً: ۱۲۰×۸۰×۲۰ میلی‌متر"
                      className="h-11 rounded-xl"
                    />
                  </Field>
                  <Field label="تلرانس / دقت موردنیاز">
                    <Input
                      value={form.tolerance}
                      onChange={(e) => set("tolerance")(e.target.value)}
                      placeholder="مثلاً: ±۰٫۰۵ میلی‌متر"
                      className="h-11 rounded-xl"
                    />
                  </Field>
                  <Field label="تعداد">
                    <Input
                      type="number"
                      min={1}
                      value={form.quantity}
                      onChange={(e) => set("quantity")(e.target.value)}
                      placeholder="مثلاً: ۵"
                      dir="ltr"
                      className="h-11 rounded-xl text-start"
                    />
                  </Field>
                  <Field label="مهلت تحویل">
                    <Input
                      type="date"
                      value={form.deadline}
                      onChange={(e) => set("deadline")(e.target.value)}
                      dir="ltr"
                      className="h-11 rounded-xl text-start"
                    />
                  </Field>
                  <Field label="بودجهٔ حدودی" hint="تومان — اختیاری">
                    <Input
                      type="number"
                      min={0}
                      value={form.budgetEstimate}
                      onChange={(e) => set("budgetEstimate")(e.target.value)}
                      placeholder="50000000"
                      dir="ltr"
                      className="h-11 rounded-xl text-start"
                    />
                  </Field>
                </div>

                <Field label="توضیحات تکمیلی">
                  <Textarea
                    value={form.notes}
                    onChange={(e) => set("notes")(e.target.value)}
                    placeholder="هر نکته‌ای که کارشناس باید بداند — مثلاً شرایط بازرسی یا بسته‌بندی."
                    rows={3}
                    className="min-h-20 rounded-xl"
                  />
                </Field>
              </div>

              {/* ── یادداشت فایل‌های فنی ── */}
              <div className="p-5 md:p-7">
                <div className="group flex items-start gap-4 rounded-2xl border border-dashed border-line-strong bg-surface-2/40 px-5 py-6 transition-colors hover:border-brand">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-subtle text-brand">
                    <FileText size={22} />
                  </span>
                  <div>
                    <p className="flex items-center gap-2 text-[13.5px] font-extrabold text-heading">
                      فایل‌های فنی پروژه
                      <Paperclip size={14} className="text-brand" />
                    </p>
                    <p className="mt-1.5 text-[13px] leading-[1.95] text-muted-foreground">
                      فایل‌های فنی (STEP، STL، DWG، PDF یا تصویر نمونه) را می‌توانید پس از تماس اولیه ارسال کنید یا به
                      <span className="font-mono text-[12px] text-foreground" dir="ltr"> {CONTACT.email} </span>
                      ایمیل کنید.
                    </p>
                  </div>
                </div>
              </div>
            </fieldset>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button type="submit" disabled={pending} className="btn-primary h-12 w-full px-8 text-[14.5px] sm:w-auto">
              {pending ? "در حال ثبت…" : "ثبت درخواست"}
              {!pending && <Send size={16} />}
            </Button>
            <p className="flex items-center text-[12.5px] leading-6 text-muted-foreground sm:ps-2">
              پس از ثبت، یک کد پیگیری می‌گیرید و همهٔ مراحل با همان کد قابل دنبال‌کردن است.
            </p>
          </div>
        </form>
      </Section>

      {/* ── مدل همکاری ── */}
      <Section
        kicker="مدل همکاری"
        title="مسیر همکاری از درخواست تا تحویل"
        sub={COLLAB_INTRO}
        className="border-t border-line bg-surface-2/40"
      >
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {COLLAB_STEPS.map((s) => (
            <StaggerItem key={s.no}>
              <div className="card-hover h-full p-5">
                <span className="num flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-brand-strong text-[13px] font-black text-primary-foreground shadow-sm">
                  {s.no}
                </span>
                <h3 className="mt-3 text-[14px] font-extrabold text-heading">{s.title}</h3>
                <p className="mt-1.5 text-[12px] leading-6 text-muted-foreground">{s.desc}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {PAYMENT_MODELS.map((p) => (
            <Reveal key={p.title}>
              <div className="card-base h-full p-6">
                <p className="text-[11px] font-bold uppercase tracking-wide text-brand-2" dir="ltr">{p.titleEn}</p>
                <h3 className="mt-1 text-[15px] font-extrabold text-heading">{p.title}</h3>
                <p className="mt-2 text-[13px] leading-[2] text-muted-foreground">{p.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-6">
          <div className="flex items-start gap-3 rounded-2xl border border-ok/25 bg-ok-subtle px-5 py-4">
            <Lock size={17} className="mt-0.5 shrink-0 text-ok" />
            <p className="text-[13px] font-bold leading-7 text-ok">{CONFIDENTIALITY}</p>
          </div>
        </Reveal>
      </Section>
    </>
  );
}

export function RequestSuccessPage({ code }: { code: string }) {
  const steps: [string, string, string][] = [
    ["۱", "بررسی اولیه", "پس از دریافت اطلاعات، درخواست از نظر فنی بررسی و امکان‌سنجی می‌شود."],
    ["۲", "تعیین محدوده و برآورد", "محدودهٔ کار، خروجی‌های قابل تحویل، زمان‌بندی و برآورد هزینه مشخص می‌شود."],
    ["۳", "شروع اجرا", "با توافق روی محدوده و شرایط، پروژه به‌صورت مرحله‌ای اجرا می‌شود."],
  ];
  return (
    <Section>
      <div className="mx-auto max-w-xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="card-base p-6 text-center shadow-md md:p-10"
        >
          <motion.span
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.15, type: "spring", stiffness: 260, damping: 16 }}
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-ok/25 bg-ok-subtle text-ok shadow-md"
          >
            <CheckCircle size={40} />
          </motion.span>
          <h1 className="mt-5 text-[22px] font-black text-heading">درخواست شما ثبت شد</h1>
          <p className="mt-2 text-[13.5px] text-muted-foreground">کد پیگیری درخواست شما:</p>
          <div className="mt-3 flex justify-center">
            <CodeChip code={code} className="px-4 py-2 text-[18px] font-bold" />
          </div>
          <p className="mt-3 text-[12.5px] leading-6 text-muted-foreground">
            این کد را نگه دارید؛ با آن می‌توانید وضعیت درخواست را بدون ورود به حساب دنبال کنید.
          </p>

          <ol className="mt-8 space-y-4 border-t border-line pt-8 text-start">
            {steps.map(([n, title, desc]) => (
              <li key={n} className="flex gap-4">
                <span className="num flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-brand-strong text-[14px] font-black text-primary-foreground shadow-sm">
                  {n}
                </span>
                <div>
                  <p className="text-[14px] font-extrabold text-heading">{title}</p>
                  <p className="mt-1 text-[12.5px] leading-6 text-muted-foreground">{desc}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-8 flex flex-col justify-center gap-3 border-t border-line pt-8 sm:flex-row">
            <LinkButton to={`/track/${code}`} className="!min-h-12 px-7 sm:w-auto">پیگیری این درخواست</LinkButton>
            <LinkButton to="/" variant="outline" className="!min-h-12 px-7 sm:w-auto">صفحهٔ اصلی</LinkButton>
          </div>
        </motion.div>

        <p className="mt-4 text-center text-[12px] text-muted-foreground">
          عجله دارید؟ در واتساپ به شمارهٔ
          <span className="num" dir="ltr"> {CONTACT.whatsapp} </span>
          پیام بدهید و کد
          <CodeChip code={code} /> را بگویید.
        </p>
      </div>
    </Section>
  );
}
