"use client";

import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, post } from "@/lib/client";
import { PageHead, Section, SpecTable, Field, LinkButton, Loading, ErrorBox } from "@/components/site/ui";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useRoute } from "@/lib/router";

const toEnDigits = (s: string) => s.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));

function errMsg(e: unknown): string {
  return e instanceof Error ? e.message : "خطایی رخ داد. دوباره تلاش کنید.";
}

type ContactKind = "GENERAL" | "TECHNICAL" | "VISIT";

type TeamMember = {
  slug: string;
  fullName: string;
  isAvailableForMeeting: boolean;
};

type ContactForm = {
  kind: ContactKind;
  name: string;
  email: string;
  phone: string;
  company: string;
  subject: string;
  body: string;
  preferredDate: string;
};

const EMPTY_FORM: ContactForm = {
  kind: "GENERAL",
  name: "",
  email: "",
  phone: "",
  company: "",
  subject: "",
  body: "",
  preferredDate: "",
};

/* ═══════════ صفحهٔ تماس ═══════════ */
export function ContactPage() {
  const memberParam = useRoute().query.get("member");
  const { toast } = useToast();

  const site = useQuery({
    queryKey: ["site"],
    queryFn: () => api<{ settings: Record<string, string> }>("/api/site"),
  });
  const team = useQuery({
    queryKey: ["team"],
    queryFn: () => api<{ members: TeamMember[] }>("/api/team"),
    enabled: !!memberParam,
  });

  const [form, setForm] = useState<ContactForm>(EMPTY_FORM);
  const [memberSlug, setMemberSlug] = useState(memberParam ?? "");
  const [errors, setErrors] = useState<{ name?: string; subject?: string; body?: string; contact?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const settings = site.data?.settings ?? {};
  const members = (team.data?.members ?? []).filter((m) => m.isAvailableForMeeting || m.slug === memberParam);

  const set = (k: keyof ContactForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!form.name.trim()) errs.name = "نام و نام خانوادگی را وارد کنید.";
    if (!form.subject.trim()) errs.subject = "موضوع پیام را وارد کنید.";
    if (!form.body.trim()) errs.body = "متن پیام را وارد کنید.";
    if (!form.email.trim() && !form.phone.trim()) {
      errs.contact = "برای پاسخ‌گویی، ایمیل یا شمارهٔ تماس لازم است.";
    }
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      await post<{ ok: boolean; id: string }>("/api/contact", {
        kind: form.kind,
        name: form.name.trim(),
        email: form.email.trim() || undefined,
        phone: toEnDigits(form.phone).replace(/[\s-]/g, "") || undefined,
        company: form.company.trim() || undefined,
        subject: form.subject.trim(),
        body: form.body.trim(),
        preferredDate: form.kind === "VISIT" && form.preferredDate ? form.preferredDate : undefined,
        teamMemberSlug: memberSlug || undefined,
      });
      setSent(true);
      setForm({ ...EMPTY_FORM, kind: form.kind });
      toast({ title: "پیام ثبت شد", description: "در ساعات کاری پاسخ می‌دهیم." });
    } catch (err) {
      toast({ title: "خطا در ثبت پیام", description: errMsg(err) });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHead
        kicker="تماس"
        title="تماس با کارگاه"
        lead="برای استعلام قیمت، سؤال فنی یا رزرو بازدید کارگاه. پیام‌ها در ساعات کاری خوانده و پاسخ داده می‌شوند؛ اگر عجله دارید، تلفن سریع‌تر است."
      />

      <Section>
        {site.isLoading ? (
          <Loading />
        ) : site.isError ? (
          <ErrorBox message={errMsg(site.error)} retry={() => site.refetch()} />
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            {/* ── فرم ── */}
            <div className="rounded-[4px] border border-line bg-card p-5 md:p-7">
              {sent && (
                <div className="mb-6 rounded-[4px] border border-ok/40 bg-ok/5 px-4 py-3 text-[13.5px] text-ok" role="status">
                  پیام ثبت شد؛ در ساعات کاری پاسخ می‌دهیم.
                </div>
              )}

              <form onSubmit={submit} className="space-y-5" noValidate>
                <Field label="نوع پیام">
                  <Select
                    value={form.kind}
                    onValueChange={(v) => setForm((f) => ({ ...f, kind: v as ContactKind }))}
                  >
                    <SelectTrigger className="h-11 w-full rounded-[4px]" aria-label="نوع پیام">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="GENERAL">عمومی</SelectItem>
                      <SelectItem value="TECHNICAL">سؤال فنی</SelectItem>
                      <SelectItem value="VISIT">رزرو بازدید کارگاه</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>

                {memberParam && members.length > 0 && (
                  <Field label="جلسه با عضو تیم" hint="پیام شما مستقیم به این نفر ارجاع می‌شود.">
                    <Select value={memberSlug} onValueChange={setMemberSlug}>
                      <SelectTrigger className="h-11 w-full rounded-[4px]" aria-label="جلسه با عضو تیم">
                        <SelectValue placeholder="انتخاب کنید" />
                      </SelectTrigger>
                      <SelectContent>
                        {members.map((m) => (
                          <SelectItem key={m.slug} value={m.slug}>{m.fullName}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                )}

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="نام و نام خانوادگی" required error={errors.name}>
                    <Input value={form.name} onChange={set("name")} className="h-11 rounded-[4px]" />
                  </Field>
                  <Field label="تلفن همراه">
                    <Input
                      value={form.phone}
                      onChange={set("phone")}
                      inputMode="numeric"
                      dir="ltr"
                      className="h-11 rounded-[4px]"
                      placeholder="09xxxxxxxxx"
                    />
                  </Field>
                  <Field label="ایمیل" error={errors.contact}>
                    <Input value={form.email} onChange={set("email")} type="email" dir="ltr" className="h-11 rounded-[4px]" />
                  </Field>
                  <Field label="شرکت / سازمان">
                    <Input value={form.company} onChange={set("company")} className="h-11 rounded-[4px]" />
                  </Field>
                </div>
                {errors.contact && <p className="field-error">{errors.contact}</p>}

                {form.kind === "VISIT" && (
                  <Field label="تاریخ پیشنهادی" hint="بازدید در روزهای کاری و با هماهنگی قبلی انجام می‌شود.">
                    <input
                      type="date"
                      value={form.preferredDate}
                      onChange={set("preferredDate")}
                      className="h-11 w-full rounded-[4px] border border-input bg-transparent px-3 text-[14px] text-foreground outline-none focus-visible:border-ring"
                      dir="ltr"
                    />
                  </Field>
                )}

                <Field label="موضوع" required error={errors.subject}>
                  <Input value={form.subject} onChange={set("subject")} className="h-11 rounded-[4px]" placeholder="مثلاً: استعلام قیمت ماشین‌کاری آلومینیوم" />
                </Field>

                <Field label="متن پیام" required error={errors.body}>
                  <Textarea
                    value={form.body}
                    onChange={set("body")}
                    className="min-h-36 rounded-[4px]"
                    placeholder="جزئیات قطعه، متریال، تعداد و مهلت تحویل را بنویسید؛ پاسخ دقیق‌تری می‌گیرید."
                  />
                </Field>

                <Button type="submit" className="h-11 w-full rounded-[4px] font-bold sm:w-auto sm:min-w-56" disabled={submitting}>
                  {submitting ? "در حال ارسال…" : "ارسال پیام"}
                </Button>
              </form>
            </div>

            {/* ── اطلاعات کارگاه ── */}
            <aside className="space-y-4 self-start">
              <div className="rounded-[4px] border border-line bg-card p-5">
                <h2 className="text-[14px] font-bold text-heading">اطلاعات کارگاه</h2>
                <div className="mt-3">
                  <SpecTable
                    rows={[
                      ["نشانی", settings["seller.address"] ?? "پارک علم و فناوری سیستان و بلوچستان، زاهدان، ایران"],
                      ["تلفن", settings["contact.phone"] ?? "—"],
                      ["ایمیل", settings["contact.email"] ?? "—"],
                      ["ساعت کاری", settings["contact.hours"] ?? "شنبه تا چهارشنبه، ۸ تا ۱۶"],
                    ]}
                  />
                </div>
                <p className="mt-4 text-[12px] leading-6 text-muted-foreground">
                  تلفن در ساعات کاری پاسخ‌گوست؛ برای موضوع‌های فنی، فرم را پر کنید تا به کارشناس مربوطه برسد.
                </p>
              </div>

              <div className="rounded-[4px] border border-line bg-surface-2/40 p-5">
                <h2 className="text-[13.5px] font-bold text-heading">سریع‌تر جواب می‌گیرید</h2>
                <p className="mt-2 text-[12.5px] leading-7 text-muted-foreground">
                  برای درخواست ساخت قطعه، از فرم درخواست استفاده کنید — فایل و نقشه ضمیمه می‌شود و
                  پاسخ ساخت قیمت‌دار می‌گیرید.
                </p>
                <LinkButton to="/request" className="mt-4 w-full justify-center">فرم درخواست ساخت</LinkButton>
              </div>
            </aside>
          </div>
        )}
      </Section>
    </>
  );
}
