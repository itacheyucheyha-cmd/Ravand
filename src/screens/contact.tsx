"use client";

import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, post } from "@/lib/client";
import { PageHead, Section, Field, LinkButton, Loading, ErrorBox, Reveal } from "@/components/site/ui";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useRoute } from "@/lib/router";
import { ZahedanMap, DirectionsButtons } from "@/components/site/map";
import { CheckCircle, MapPin, Phone, Mail, Clock, Send, Bolt, Plane, Landmark, Train, Navigation } from "@/components/site/icons";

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

  const INFO: { icon: typeof MapPin; label: string; value: string; ltr?: boolean; tint: string }[] = [
    { icon: MapPin, label: "نشانی", value: settings["seller.address"] ?? "زاهدان، بلوار دانشگاه، پارک علم و فناوری سیستان و بلوچستان", tint: "bg-brand-subtle text-brand" },
    { icon: Phone, label: "واتساپ", value: settings["contact.phone"] ?? "—", ltr: true, tint: "bg-brand-2-subtle text-brand-2" },
    { icon: Mail, label: "ایمیل", value: settings["contact.email"] ?? "—", ltr: true, tint: "bg-brand-subtle text-brand" },
    { icon: Clock, label: "ساعت کاری", value: settings["contact.hours"] ?? "شنبه تا چهارشنبه ۸ تا ۱۷ · پنجشنبه ۸ تا ۱۴", tint: "bg-brand-2-subtle text-brand-2" },
  ];

  return (
    <>
      <PageHead
        variant="contact"
        kicker="تماس"
        title="تماس با ما"
        lead="برای بررسی یک مسئلهٔ فنی، درخواست همکاری یا هماهنگی بازدید از کارگاه. پیام‌ها در ساعات کاری خوانده و پاسخ داده می‌شوند؛ اگر عجله دارید، واتساپ سریع‌تر است."
      />

      <Section>
        {site.isLoading ? (
          <Loading />
        ) : site.isError ? (
          <ErrorBox message={errMsg(site.error)} retry={() => site.refetch()} />
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
            {/* ── فرم ── */}
            <Reveal>
              <div className="card-base p-5 shadow-md md:p-7">
                {sent && (
                  <div className="mb-6 flex items-center gap-2.5 rounded-2xl border border-ok/30 bg-ok-subtle px-4 py-3 text-[13.5px] font-extrabold text-ok" role="status">
                    <CheckCircle size={18} /> پیام ثبت شد؛ در ساعات کاری پاسخ می‌دهیم.
                  </div>
                )}

                <form onSubmit={submit} className="space-y-5" noValidate>
                  <Field label="نوع پیام">
                    <Select
                      value={form.kind}
                      onValueChange={(v) => setForm((f) => ({ ...f, kind: v as ContactKind }))}
                    >
                      <SelectTrigger className="h-11 w-full rounded-xl" aria-label="نوع پیام">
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
                        <SelectTrigger className="h-11 w-full rounded-xl" aria-label="جلسه با عضو تیم">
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
                      <Input value={form.name} onChange={set("name")} className="h-11 rounded-xl" />
                    </Field>
                    <Field label="تلفن همراه">
                      <Input
                        value={form.phone}
                        onChange={set("phone")}
                        inputMode="numeric"
                        dir="ltr"
                        className="h-11 rounded-xl"
                        placeholder="09xxxxxxxxx"
                      />
                    </Field>
                    <Field label="ایمیل" error={errors.contact}>
                      <Input value={form.email} onChange={set("email")} type="email" dir="ltr" className="h-11 rounded-xl" />
                    </Field>
                    <Field label="شرکت / سازمان">
                      <Input value={form.company} onChange={set("company")} className="h-11 rounded-xl" />
                    </Field>
                  </div>
                  {errors.contact && <p className="field-error">{errors.contact}</p>}

                  {form.kind === "VISIT" && (
                    <Field label="تاریخ پیشنهادی" hint="بازدید در روزهای کاری و با هماهنگی قبلی انجام می‌شود.">
                      <input
                        type="date"
                        value={form.preferredDate}
                        onChange={set("preferredDate")}
                        className="h-11 w-full rounded-xl border border-input bg-transparent px-3 text-[14px] text-foreground outline-none transition-colors focus-visible:border-ring"
                        dir="ltr"
                      />
                    </Field>
                  )}

                  <Field label="موضوع" required error={errors.subject}>
                    <Input value={form.subject} onChange={set("subject")} className="h-11 rounded-xl" placeholder="مثلاً: بررسی امکان‌سنجی یک تجهیز اختصاصی" />
                  </Field>

                  <Field label="متن پیام" required error={errors.body}>
                    <Textarea
                      value={form.body}
                      onChange={set("body")}
                      className="min-h-36 rounded-xl"
                      placeholder="مسئله، محدودیت‌ها و خروجی مورد انتظار را بنویسید؛ پاسخ دقیق‌تری می‌گیرید."
                    />
                  </Field>

                  <Button type="submit" className="btn-primary h-12 w-full px-8 sm:w-auto sm:min-w-56" disabled={submitting}>
                    {submitting ? "در حال ارسال…" : "ارسال پیام"}
                    {!submitting && <Send size={16} />}
                  </Button>
                </form>
              </div>
            </Reveal>

            {/* ── اطلاعات کارگاه ── */}
            <aside className="space-y-4 self-start">
              {INFO.map((item, i) => {
                const I = item.icon;
                return (
                  <Reveal key={item.label} delay={0.08 * i}>
                    <div className="card-hover flex items-start gap-4 p-5">
                      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.tint}`}>
                        <I size={19} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11.5px] font-bold text-muted-foreground">{item.label}</p>
                        <p className={`mt-1 text-[13.5px] font-bold leading-6 text-heading ${item.ltr ? "text-start" : ""}`} dir={item.ltr ? "ltr" : undefined}>
                          {item.value}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}

              <Reveal delay={0.34}>
                <div className="card-base bg-surface-2/40 p-5">
                  <h2 className="flex items-center gap-2 text-[13.5px] font-extrabold text-heading">
                    <Bolt size={15} className="text-brand-2" /> سریع‌تر جواب می‌گیرید
                  </h2>
                  <p className="mt-2 text-[12.5px] leading-7 text-muted-foreground">
                    برای بررسی یک پروژه، از فرم درخواست استفاده کنید — مسئله و فایل‌های فنی را
                    همان‌جا ثبت می‌کنید و پاسخ ساخت‌یافته می‌گیرید.
                  </p>
                  <LinkButton to="/request" className="mt-4 w-full justify-center">فرم درخواست</LinkButton>
                </div>
              </Reveal>
            </aside>
          </div>
        )}
      </Section>

      {/* ── نقشه و مسیر رسیدن ── */}
      <Section
        kicker="مسیر رسیدن"
        title="ما کجا هستیم؟"
        sub="کارگاه در پارک علم و فناوری سیستان و بلوچستان، بلوار دانشگاه زاهدان — هم‌جوار دانشگاه سیستان و بلوچستان."
        className="relative border-t border-line"
      >
        <div className="contour-bg absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="relative grid gap-6 lg:grid-cols-[1.35fr_1fr]">
          <Reveal>
            <div className="map-frame overflow-hidden rounded-2xl border border-line bg-card shadow-lg">
              <ZahedanMap className="h-auto w-full" />
            </div>
          </Reveal>
          <Reveal delay={0.12}>
            <div className="flex h-full flex-col gap-4">
              <div className="card-base p-5">
                <h3 className="flex items-center gap-2 text-[14px] font-extrabold text-heading">
                  <Navigation size={16} className="text-brand" /> راهنمای مسیر
                </h3>
                <ul className="mt-4 space-y-4">
                  {[
                    { icon: Plane, from: "از فرودگاه بین‌المللی زاهدان", how: "جادهٔ فرودگاه به سمت غرب، اتصال به بلوار امام خمینی و سپس بلوار دانشگاه؛ حدود ۱۵ دقیقه رانندگی." },
                    { icon: Landmark, from: "از مرکز شهر", how: "بلوار امام خمینی به سمت غرب، خروجی بلوار دانشگاه؛ پارک در ضلع شمالی، روبه‌روی پردیس دانشگاه." },
                    { icon: Train, from: "از ایستگاه راه‌آهن", how: "خیابان پاسداران به سمت شمال تا بلوار دانشگاه؛ حدود ۱۰ دقیقه با خودروی شخصی یا اسنپ." },
                  ].map((r) => (
                    <li key={r.from} className="flex gap-3.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-subtle text-brand">
                        <r.icon size={16} />
                      </span>
                      <div>
                        <p className="text-[13px] font-extrabold text-heading">{r.from}</p>
                        <p className="mt-1 text-[12px] leading-[1.9] text-muted-foreground">{r.how}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <DirectionsButtons compact />
              </div>
              <div className="card-base flex-1 bg-surface-2/40 p-5">
                <h3 className="flex items-center gap-2 text-[13.5px] font-extrabold text-heading">
                  <MapPin size={15} className="text-brand-2" /> مختصات نشانی
                </h3>
                <dl className="mt-3 space-y-2.5 text-[12.5px]">
                  <div className="flex items-center justify-between gap-3 border-b border-line pb-2.5">
                    <dt className="text-muted-foreground">عرض جغرافیایی</dt>
                    <dd className="text-ltr font-mono font-bold text-foreground" dir="ltr">29.4963° N</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-b border-line pb-2.5">
                    <dt className="text-muted-foreground">طول جغرافیایی</dt>
                    <dd className="text-ltr font-mono font-bold text-foreground" dir="ltr">60.8629° E</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">استان / شهر</dt>
                    <dd className="font-bold text-foreground">سیستان و بلوچستان — زاهدان</dd>
                  </div>
                </dl>
                <p className="mt-3 text-[11px] leading-5 text-muted-foreground">
                  برای ارسال مرسولهٔ پستی، کد پستی کارگاه را از تلفن کارگاه بپرسید.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </Section>
    </>
  );
}
