"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PageHead, Section, Field, CodeChip, LinkButton, ErrorBox } from "@/components/site/ui";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api, post } from "@/lib/client";
import { navigate } from "@/lib/router";
import { useToast } from "@/hooks/use-toast";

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
  <legend className="flex items-center gap-3 px-1 md:px-6">
    <span className="flex h-7 w-7 items-center justify-center rounded-[4px] border border-line bg-surface-2 text-[13px] font-bold text-brand">
      {n}
    </span>
    <span className="text-[15px] font-bold text-heading">{children}</span>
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
        kicker="درخواست ساخت"
        title="درخواست ساخت قطعه"
        lead="فرم را پر کنید؛ تا پایان روز کاری بعد تماس می‌گیریم و مسیر ساخت را مشخص می‌کنیم."
      />

      <Section>
        {services.isError ? (
          <div className="max-w-3xl">
            <ErrorBox
              message="فهرست خدمات بارگذاری نشد؛ می‌توانید فرم را بدون انتخاب خدمت بفرستید."
              retry={() => services.refetch()}
            />
            <div className="mt-6" />
          </div>
        ) : null}

        <form onSubmit={submit} noValidate className="mx-auto max-w-3xl">
          <div className="rounded-[4px] border border-line bg-card">
            {/* ── الف) اطلاعات تماس ── */}
            <fieldset className="space-y-5 p-4 md:p-6" disabled={pending}>
              <FieldsetTitle n={"۱"}>اطلاعات تماس</FieldsetTitle>
              <div className="grid gap-5 md:grid-cols-2">
                <Field label="نام و نام خانوادگی" required error={errors.contactName}>
                  <Input
                    value={form.contactName}
                    onChange={(e) => set("contactName")(e.target.value)}
                    placeholder="مثلاً: علی رضایی"
                    className="h-11"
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
                    className="h-11 text-start"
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
                    className="h-11 text-start"
                    autoComplete="email"
                  />
                </Field>
                <Field label="نام شرکت یا مجموعه">
                  <Input
                    value={form.companyName}
                    onChange={(e) => set("companyName")(e.target.value)}
                    placeholder="اختیاری"
                    className="h-11"
                    autoComplete="organization"
                  />
                </Field>
              </div>
            </fieldset>

            {/* ── ب) مشخصات قطعه ── */}
            <fieldset className="divide-y divide-line" disabled={pending}>
              <div className="space-y-5 p-4 md:p-6">
                <FieldsetTitle n={"۲"}>مشخصات قطعه</FieldsetTitle>
                <div className="grid gap-5 md:grid-cols-2">
                  <Field label="عنوان قطعه یا نیاز" required error={errors.title}>
                    <Input
                      value={form.title}
                      onChange={(e) => set("title")(e.target.value)}
                      placeholder="مثلاً: فلنج شفت پمپ"
                      className="h-11"
                    />
                  </Field>
                  <Field label="خدمت موردنیاز">
                    <Select value={form.serviceSlug} onValueChange={set("serviceSlug")}>
                      <SelectTrigger className="h-11 w-full">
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

                <Field label="شرح مشکل یا نیاز فنی" required error={errors.problem}>
                  <Textarea
                    value={form.problem}
                    onChange={(e) => set("problem")(e.target.value)}
                    placeholder="مثلاً: ساخت ۵ عدد فلنج از آلومینیوم ۷۰۷۵ با تلرانس ±۰٫۰۵"
                    rows={4}
                    className="min-h-24"
                  />
                </Field>

                <div className="grid gap-5 md:grid-cols-2">
                  <Field label="متریال">
                    <Input
                      value={form.material}
                      onChange={(e) => set("material")(e.target.value)}
                      placeholder="مثلاً: آلومینیوم ۷۰۷۵"
                      className="h-11"
                    />
                  </Field>
                  <Field label="ابعاد قطعه">
                    <Input
                      value={form.dimensions}
                      onChange={(e) => set("dimensions")(e.target.value)}
                      placeholder="مثلاً: ۱۲۰×۸۰×۲۰ میلیمتر"
                      className="h-11"
                    />
                  </Field>
                  <Field label="تلرانس">
                    <Input
                      value={form.tolerance}
                      onChange={(e) => set("tolerance")(e.target.value)}
                      placeholder="مثلاً: ±۰٫۰۵ میلیمتر"
                      className="h-11"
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
                      className="h-11 text-start"
                    />
                  </Field>
                  <Field label="مهلت تحویل">
                    <Input
                      type="date"
                      value={form.deadline}
                      onChange={(e) => set("deadline")(e.target.value)}
                      dir="ltr"
                      className="h-11 text-start"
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
                      className="h-11 text-start"
                    />
                  </Field>
                </div>

                <Field label="توضیحات تکمیلی">
                  <Textarea
                    value={form.notes}
                    onChange={(e) => set("notes")(e.target.value)}
                    placeholder="هر نکته‌ای که کارشناس باید بداند — مثلاً شرایط بازرسی یا بسته‌بندی."
                    rows={3}
                    className="min-h-20"
                  />
                </Field>
              </div>

              {/* ── یادداشت فایل‌های فنی ── */}
              <div className="p-4 md:p-6">
                <p className="rounded-[4px] border border-dashed border-line-strong bg-surface-2/50 px-4 py-3 text-[13px] leading-[1.9] text-muted-foreground">
                  فایل‌های فنی (STEP، STL، DWG یا PDF) را می‌توانید پس از تماس اولیه ارسال کنید یا به
                  <span className="font-mono text-[12px] text-foreground" dir="ltr"> info@ravandfablab.ir </span>
                  ایمیل کنید.
                </p>
              </div>
            </fieldset>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button type="submit" disabled={pending} className="h-11 w-full px-6 text-[14px] font-bold sm:w-auto">
              {pending ? "در حال ثبت…" : "ثبت درخواست ساخت"}
            </Button>
            <p className="flex items-center text-[12.5px] leading-6 text-muted-foreground sm:ps-2">
              پس از ثبت، یک کد پیگیری می‌گیرید و همهٔ مراحل با همان کد قابل دنبال‌کردن است.
            </p>
          </div>
        </form>
      </Section>
    </>
  );
}

export function RequestSuccessPage({ code }: { code: string }) {
  const steps: [string, string, string][] = [
    ["۱", "کارشناس تماس می‌گیرد", "تا پایان روز کاری بعد، برای تکمیل اطلاعات فنی با شما تماس می‌گیریم."],
    ["۲", "بررسی DFM و پیشنهاد قیمت", "قابلیت ساخت قطعه بررسی و قیمت و زمان تحویل کتبی اعلام می‌شود."],
    ["۳", "پیش‌پرداخت و شروع ساخت", "با پیش‌پرداخت، پروژهٔ ساخت در کارگاه باز می‌شود و پیشرفت را در پرتال می‌بینید."],
  ];
  return (
    <Section>
      <div className="mx-auto max-w-xl">
        <div className="rounded-[4px] border border-line bg-card p-6 text-center md:p-10">
          <p className="kicker justify-center">ثبت شد</p>
          <h1 className="mt-3 text-[22px] font-bold text-heading">درخواست شما ثبت شد</h1>
          <p className="mt-2 text-[13.5px] text-muted-foreground">کد پیگیری درخواست شما:</p>
          <div className="mt-3 flex justify-center">
            <span className="code-chip px-4 py-2 text-[18px] font-bold">{code}</span>
          </div>
          <p className="mt-3 text-[12.5px] leading-6 text-muted-foreground">
            این کد را نگه دارید؛ با آن می‌توانید وضعیت درخواست را بدون ورود به حساب دنبال کنید.
          </p>

          <ol className="mt-8 space-y-4 border-t border-line pt-8 text-start">
            {steps.map(([n, title, desc]) => (
              <li key={n} className="flex gap-4">
                <span className="num flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border border-line bg-surface-2 text-[13px] font-bold text-brand">
                  {n}
                </span>
                <div>
                  <p className="text-[14px] font-bold text-heading">{title}</p>
                  <p className="mt-1 text-[12.5px] leading-6 text-muted-foreground">{desc}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-8 flex flex-col justify-center gap-3 border-t border-line pt-8 sm:flex-row">
            <LinkButton to={`/track/${code}`} className="sm:w-auto">پیگیری این درخواست</LinkButton>
            <LinkButton to="/" variant="outline" className="sm:w-auto">صفحهٔ اصلی</LinkButton>
          </div>
        </div>

        <p className="mt-4 text-center text-[12px] text-muted-foreground">
          عجله دارید؟ با شمارهٔ
          <span className="num"> ۰۵۴-۳۳۲۴۵۶۷۸ </span>
          کارگاه تماس بگیرید و کد
          <CodeChip code={code} /> را بگویید.
        </p>
      </div>
    </Section>
  );
}
