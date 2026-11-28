"use client";

import { useState } from "react";
import { PageHead, Section, Field, CodeChip, Loading, LinkButton, Monogram } from "@/components/site/ui";
import { PageDeco } from "@/components/site/deco";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { post, put } from "@/lib/client";
import { navigate } from "@/lib/router";
import { useToast } from "@/hooks/use-toast";
import { useApp } from "@/store/app";
import { ROLE_TITLES, isStaff, type SessionUser } from "@/lib/permissions";
import { LogIn, UserRound, ClipboardList, Eye, EyeOff, Gauge, Zap, BadgeCheck, KeyRound } from "@/components/site/icons";

/* ───────────────────────── ورود / ثبت‌نام ───────────────────────── */

const DEMO_ACCOUNTS: [string, string, string][] = [
  ["admin", "admin1234", "مدیر سیستم — کنسول کامل"],
  ["manager", "ravand1234", "مدیر"],
  ["expert", "ravand1234", "کارشناس"],
  ["secretary", "ravand1234", "منشی"],
  ["customer", "ravand1234", "مشتری — پرتال"],
];

/** فیلد رمز عبور با دکمهٔ نمایش/پنهان */
function PasswordInput({
  value, onChange, placeholder, autoComplete, id,
  "aria-invalid": ariaInvalid, "aria-describedby": ariaDescribedBy,
}: {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  autoComplete?: string;
  /** از Field تزریق می‌شود؛ باید به خود input برسد، نه به div پوشش. */
  id?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input
        id={id}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        type={show ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        dir="ltr"
        className="h-11 rounded-xl pe-11 text-start"
        autoComplete={autoComplete}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "پنهان کردن رمز عبور" : "نمایش رمز عبور"}
        className="absolute inset-y-0 end-3 my-auto flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground"
      >
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

/** چرخندهٔ کوچک برای دکمه‌های در حال کار */
function Spinner() {
  return <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />;
}

export function AuthPage() {
  const { toast } = useToast();
  const { refresh } = useApp();
  const [tab, setTab] = useState("login");

  const [login, setLogin] = useState({ username: "", password: "" });
  const [loginErrors, setLoginErrors] = useState<Record<string, string>>({});
  const [loginPending, setLoginPending] = useState(false);

  const [reg, setReg] = useState({ fullName: "", mobile: "", email: "", password: "", password2: "" });
  const [regErrors, setRegErrors] = useState<Record<string, string>>({});
  const [regPending, setRegPending] = useState(false);

  const goAfterLogin = (user: Pick<SessionUser, "role">) => {
    navigate(isStaff(user.role) ? "/console" : "/portal");
  };

  /** پر کردن سریع فرم ورود از حساب‌های نمایشی — بدون ارسال خودکار */
  const quickFill = (u: string, p: string) => {
    setLogin({ username: u, password: p });
    setLoginErrors({});
    setTab("login");
  };

  const submitLogin = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (loginPending) return;
    const errs: Record<string, string> = {};
    if (!login.username.trim()) errs.username = "نام کاربری را وارد کنید.";
    if (!login.password) errs.password = "رمز عبور را وارد کنید.";
    setLoginErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoginPending(true);
    try {
      const res = await post<{ ok: boolean; user: { id: string; username: string; fullName: string; role: SessionUser["role"] } }>(
        "/api/auth/login",
        { username: login.username.trim(), password: login.password },
      );
      await refresh();
      toast({ title: `خوش آمدید، ${res.user.fullName}.` });
      goAfterLogin(res.user);
    } catch (err) {
      toast({ title: "ورود ناموفق بود.", description: err instanceof Error ? err.message : "دوباره تلاش کنید." });
    } finally {
      setLoginPending(false);
    }
  };

  const submitRegister = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (regPending) return;
    const errs: Record<string, string> = {};
    if (!reg.fullName.trim()) errs.fullName = "نام و نام خانوادگی را بنویسید.";
    if (!reg.mobile.trim()) errs.mobile = "شمارهٔ همراه الزامی است.";
    else if (!/^09\d{9}$/.test(reg.mobile.trim())) errs.mobile = "شمارهٔ همراه باید ۱۱ رقم و با ۰۹ شروع شود.";
    if (!reg.email.trim()) errs.email = "ایمیل الزامی است.";
    if (reg.password.length < 8) errs.password = "رمز عبور باید حداقل ۸ کاراکتر باشد.";
    if (reg.password2 !== reg.password) errs.password2 = "رمزها یکسان نیستند.";
    setRegErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setRegPending(true);
    try {
      const res = await post<{ ok: boolean; user: { role: SessionUser["role"]; fullName: string } }>("/api/auth/register", {
        fullName: reg.fullName.trim(),
        mobile: reg.mobile.trim(),
        email: reg.email.trim(),
        password: reg.password,
      });
      await refresh();
      toast({ title: `حساب شما ساخته شد؛ خوش آمدید، ${res.user.fullName}.` });
      navigate("/portal");
    } catch (err) {
      toast({ title: "ثبت‌نام ناموفق بود.", description: err instanceof Error ? err.message : "دوباره تلاش کنید." });
    } finally {
      setRegPending(false);
    }
  };

  return (
    <Section className="pb-20 pt-10 md:pt-14">
      <div className="mx-auto w-full max-w-5xl">
        <div className="grid items-stretch gap-8 lg:grid-cols-[minmax(0,26.5rem)_1fr]">
          {/* ── ستون راست: کارت فرم ── */}
          <div className="mx-auto w-full max-w-md lg:mx-0">
            <div className="card-base p-6 shadow-lg md:p-7">
              <div className="mb-7 flex flex-col items-center text-center">
                <img src="/brand/ravand-logo.png" className="h-12 w-12 object-contain dark:hidden" alt="لوگوی فبلب روند" />
                <img src="/brand/ravand-logo-light.png" className="hidden h-12 w-12 object-contain dark:block" alt="" aria-hidden="true" />
                <h1 className="mt-4 text-[22px] font-extrabold text-heading">ورود به حساب</h1>
                <p className="mt-2 text-[13px] leading-7 text-muted-foreground">
                  با حساب مشتری، پروژه‌ها و سفارش‌های خود را در پرتال دنبال می‌کنید؛ پرسنل کارگاه وارد کارتابل می‌شوند.
                </p>
              </div>

              <Tabs value={tab} onValueChange={setTab}>
                <TabsList className="mb-6 grid h-auto w-full grid-cols-2 gap-1 rounded-xl border border-line bg-surface-2 p-1">
                  <TabsTrigger
                    value="login"
                    className="h-10 rounded-lg px-4 text-[13.5px] font-bold transition-all data-[state=active]:bg-brand data-[state=active]:text-primary-foreground data-[state=active]:shadow-md"
                  >
                    ورود
                  </TabsTrigger>
                  <TabsTrigger
                    value="register"
                    className="h-10 rounded-lg px-4 text-[13.5px] font-bold transition-all data-[state=active]:bg-brand data-[state=active]:text-primary-foreground data-[state=active]:shadow-md"
                  >
                    ثبت‌نام
                  </TabsTrigger>
                </TabsList>

                {/* ── ورود ── */}
                <TabsContent value="login">
                  <form onSubmit={submitLogin} noValidate className="space-y-5">
                    <Field label="نام کاربری یا ایمیل" required error={loginErrors.username}>
                      <Input
                        value={login.username}
                        onChange={(e) => setLogin({ ...login, username: e.target.value })}
                        placeholder="مثلاً customer"
                        dir="ltr"
                        className="h-11 rounded-xl text-start"
                        autoComplete="username"
                      />
                    </Field>
                    <Field label="رمز عبور" required error={loginErrors.password}>
                      <PasswordInput
                        value={login.password}
                        onChange={(e) => setLogin({ ...login, password: e.target.value })}
                        placeholder="رمز عبور خود را وارد کنید"
                        autoComplete="current-password"
                      />
                    </Field>
                    <Button type="submit" disabled={loginPending} className="btn-primary h-12 w-full text-[14.5px]">
                      {loginPending ? (
                        <><Spinner /> در حال ورود…</>
                      ) : (
                        <>ورود به حساب <LogIn size={17} /></>
                      )}
                    </Button>
                  </form>
                </TabsContent>

                {/* ── ثبت‌نام ── */}
                <TabsContent value="register">
                  <form onSubmit={submitRegister} noValidate className="space-y-5">
                    <div className="grid gap-5 md:grid-cols-2">
                      <Field label="نام و نام خانوادگی" required error={regErrors.fullName}>
                        <Input
                          value={reg.fullName}
                          onChange={(e) => setReg({ ...reg, fullName: e.target.value })}
                          placeholder="مثلاً: علی رضایی"
                          className="h-11 rounded-xl"
                          autoComplete="name"
                        />
                      </Field>
                      <Field label="شمارهٔ همراه" required error={regErrors.mobile} hint="با ۰۹ شروع می‌شود">
                        <Input
                          value={reg.mobile}
                          onChange={(e) => setReg({ ...reg, mobile: e.target.value })}
                          placeholder="09xxxxxxxxx"
                          inputMode="tel"
                          dir="ltr"
                          className="h-11 rounded-xl text-start"
                          autoComplete="tel"
                        />
                      </Field>
                    </div>
                    <Field label="ایمیل" required error={regErrors.email}>
                      <Input
                        type="email"
                        value={reg.email}
                        onChange={(e) => setReg({ ...reg, email: e.target.value })}
                        placeholder="name@example.ir"
                        dir="ltr"
                        className="h-11 rounded-xl text-start"
                        autoComplete="email"
                      />
                    </Field>
                    <div className="grid gap-5 md:grid-cols-2">
                      <Field label="رمز عبور" required error={regErrors.password} hint="حداقل ۸ کاراکتر">
                        <PasswordInput
                          value={reg.password}
                          onChange={(e) => setReg({ ...reg, password: e.target.value })}
                          placeholder="رمز عبور خود را وارد کنید"
                          autoComplete="new-password"
                        />
                      </Field>
                      <Field label="تکرار رمز عبور" required error={regErrors.password2}>
                        <PasswordInput
                          value={reg.password2}
                          onChange={(e) => setReg({ ...reg, password2: e.target.value })}
                          placeholder="تکرار رمز عبور خود را وارد کنید"
                          autoComplete="new-password"
                        />
                      </Field>
                    </div>
                    <Button type="submit" disabled={regPending} className="btn-primary h-12 w-full text-[14.5px]">
                      {regPending ? (
                        <><Spinner /> در حال ساخت حساب…</>
                      ) : (
                        "ساخت حساب مشتری"
                      )}
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </div>

            {/* ── حساب‌های نمایشی — فقط در محیط توسعه ── */}
            {process.env.NODE_ENV !== "production" && (
            <div className="card-base mt-6 overflow-hidden">
              <div className="border-b border-line bg-surface-2/50 px-5 py-4">
                <p className="flex items-center gap-2 text-[13px] font-extrabold text-heading">
                  <KeyRound size={15} className="text-brand" /> حساب‌های نمایشی
                </p>
                <p className="mt-1 text-[11.5px] leading-5 text-muted-foreground">
                  برای بازدید نقش‌های مختلف؛ با یک کلیک، اطلاعات ورود در فرم بالا پر می‌شود.
                </p>
              </div>
              <ul className="divide-y divide-line">
                {DEMO_ACCOUNTS.map(([u, p, role]) => (
                  <li key={u} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-3 transition-colors hover:bg-surface-2/50">
                    <span className="min-w-0">
                      <span className="text-ltr block font-mono text-[12px] font-bold text-foreground">{u} / {p}</span>
                      <span className="mt-0.5 block text-[11.5px] text-muted-foreground">{role}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => quickFill(u, p)}
                      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-brand-subtle px-3.5 text-[12px] font-bold text-brand transition-all hover:bg-brand/15 active:scale-[0.97]"
                    >
                      <LogIn size={14} />
                      ورود با این حساب
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            )}

            <p className="mt-6 text-center text-[12.5px] leading-6 text-muted-foreground">
              برای درخواست ساخت قطعه حساب لازم نیست؛
              <LinkButton to="/request" variant="ghost" className="mx-1">فرم درخواست</LinkButton>
              بدون ورود هم کار می‌کند.
            </p>
          </div>

          {/* ── ستون چپ: پنل برند کارگاه ── */}
          <aside className="relative hidden overflow-hidden rounded-3xl border border-line shadow-lg lg:flex" aria-label="معرفی کارگاه روند">
            <img
              src="/img/workshop-wide.png"
              alt="سالن ماشین‌کاری کارگاه ساخت دیجیتال روند"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to top, color-mix(in srgb, var(--brand) 42%, black 58%) 0%, color-mix(in srgb, var(--brand) 52%, black 48%) 36%, color-mix(in srgb, color-mix(in srgb, var(--brand) 50%, black) 42%, transparent) 72%, transparent 100%)",
              }}
              aria-hidden="true"
            />
            {/* متن روی تصویر همیشه سفید است — پوشش تصویر در هر دو حالت روشن/تاریک تیره است */}
            <div className="relative flex h-full flex-col justify-end p-8 text-white [text-shadow:0_2px_18px_rgba(0,0,0,0.4)] md:p-10">
              <p className="flex items-center gap-2 text-[12.5px] font-bold">
                <Gauge size={15} /> فبلب روند · کارگاه ساخت دیجیتال
              </p>
              <h2 className="mt-3 text-[26px] font-black leading-[1.55] md:text-[30px]">
                زیر یک سقف: از ایده تا قطعهٔ نهایی
              </h2>
              <ul className="mt-6 space-y-3.5">
                {[
                  [Gauge, "دقت قابل اندازه‌گیری", "گزارش CMM برای ابعاد بحرانی هر قطعه."],
                  [Zap, "تحویل سریع", "زمان‌بندی هفتگی دستگاه‌ها؛ سفارش فوری در شیفت دوم."],
                  [BadgeCheck, "متریال با گواهی", "شمش با گواهی آنالیز و شمارهٔ ذوب."],
                ].map(([Icon, title, desc]) => {
                  const I = Icon as typeof Gauge;
                  return (
                    <li key={title as string} className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/30 bg-white/15 backdrop-blur-sm" aria-hidden="true">
                        <I size={18} />
                      </span>
                      <span>
                        <span className="block text-[13.5px] font-bold">{title as string}</span>
                        <span className="mt-0.5 block text-[12px] leading-6 opacity-85">{desc as string}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-8 overflow-hidden rounded-2xl border border-white/25 bg-card p-3 shadow-lg">
                <PageDeco variant="auth" plain className="h-auto w-full max-w-[230px]" />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </Section>
  );
}

/* ───────────────────────── پروفایل ───────────────────────── */

export function ProfilePage() {
  const { toast } = useToast();
  const { user, customer, loaded, refresh } = useApp();

  const [form, setForm] = useState<{ fullName: string; mobile: string; jobTitle: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);

  // پیش‌پر کردن فرم وقتی کاربر بارگذاری شد
  const current = form ?? (user
    ? { fullName: user.fullName, mobile: user.mobile ?? "", jobTitle: user.jobTitle ?? "" }
    : null);

  if (!loaded) return <Loading />;
  if (!user) {
    return (
      <Section>
        <div className="mx-auto max-w-md text-center">
          <p className="text-[15px] font-bold text-heading">ابتدا وارد شوید.</p>
          <p className="mt-2 text-[13px] text-muted-foreground">برای مشاهده و ویرایش پروفایل، باید به حساب خود وارد شوید.</p>
          <LinkButton to="/auth" className="mt-5">ورود / ثبت‌نام</LinkButton>
        </div>
      </Section>
    );
  }

  // پروندهٔ مشتری — نام شرکت فقط وقتی از سرور آمده باشد
  const customerInfo = customer as { code: string; displayName: string; kind: string; companyName?: string | null } | null;

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (pending || !current) return;
    const errs: Record<string, string> = {};
    if (!current.fullName.trim()) errs.fullName = "نام و نام خانوادگی را بنویسید.";
    if (current.mobile.trim() && !/^09\d{9}$/.test(current.mobile.trim())) errs.mobile = "شمارهٔ همراه باید ۱۱ رقم و با ۰۹ شروع شود.";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setPending(true);
    try {
      await put("/api/profile", {
        fullName: current.fullName.trim(),
        mobile: current.mobile.trim(),
        jobTitle: current.jobTitle.trim(),
      });
      await refresh();
      toast({ title: "پروفایل به‌روزرسانی شد." });
    } catch (err) {
      toast({ title: "به‌روزرسانی ناموفق بود.", description: err instanceof Error ? err.message : "دوباره تلاش کنید." });
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <PageHead variant="auth" kicker="حساب کاربری" title="پروفایل" lead="اطلاعات حساب خود را به‌روز نگه دارید؛ پرسنل کارگاه با همین اطلاعات با شما تماس می‌گیرند." />
      <Section>
        <div className="mx-auto max-w-2xl space-y-6">
          <div className="card-base p-5 shadow-sm md:p-6">
            <div className="flex flex-wrap items-center gap-4">
              <Monogram name={user.fullName} size={56} />
              <div className="min-w-0">
                <p className="text-[17px] font-extrabold text-heading">{user.fullName}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="chip border-brand/40 text-brand"><UserRound size={12} /> {ROLE_TITLES[user.role] ?? user.role}</span>
                  <CodeChip code={user.username} />
                  {customer && <CodeChip code={customer.code} />}
                </div>
              </div>
              <div className="ms-auto text-start text-[12px] leading-6 text-muted-foreground">
                {customerInfo && <p>نوع پرونده: {customerInfo.kind === "LEGAL" ? "حقوقی" : "حقیقی"}</p>}
                {customerInfo?.companyName && <p>{customerInfo.companyName}</p>}
              </div>
            </div>
          </div>

          <form onSubmit={submit} noValidate className="card-base p-5 md:p-6">
            <h2 className="flex items-center gap-2 text-[16px] font-extrabold text-heading">
              <ClipboardList size={18} className="text-brand" /> اطلاعات حساب
            </h2>
            <div className="mt-6 space-y-5">
              <Field label="نام و نام خانوادگی" required error={errors.fullName}>
                <Input
                  value={current?.fullName ?? ""}
                  onChange={(e) => current && setForm({ ...current, fullName: e.target.value })}
                  className="h-11 rounded-xl"
                />
              </Field>
              <Field label="شمارهٔ همراه" error={errors.mobile} hint="با ۰۹ شروع می‌شود">
                <Input
                  value={current?.mobile ?? ""}
                  onChange={(e) => current && setForm({ ...current, mobile: e.target.value })}
                  placeholder="09xxxxxxxxx"
                  inputMode="tel"
                  dir="ltr"
                  className="h-11 rounded-xl text-start"
                />
              </Field>
              <Field label="عنوان شغلی">
                <Input
                  value={current?.jobTitle ?? ""}
                  onChange={(e) => current && setForm({ ...current, jobTitle: e.target.value })}
                  placeholder="مثلاً: مهندس مکانیک"
                  className="h-11 rounded-xl"
                />
              </Field>
            </div>
            <div className="mt-6 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
              <Button type="submit" disabled={pending} className="btn-primary h-11 px-6 text-[14px]">
                {pending ? "در حال ذخیره…" : "ذخیرهٔ تغییرات"}
              </Button>
              <p className="text-[12px] leading-6 text-muted-foreground">
                تغییر رمز عبور در حال حاضر از طریق پشتیبانی انجام می‌شود.
              </p>
            </div>
          </form>

          <div className="flex flex-wrap gap-3">
            {isStaff(user.role) ? (
              <LinkButton to="/console" variant="outline">رفتن به کنسول مدیریت</LinkButton>
            ) : (
              <LinkButton to="/portal" variant="outline">رفتن به پرتال مشتری</LinkButton>
            )}
          </div>
        </div>
      </Section>
    </>
  );
}
