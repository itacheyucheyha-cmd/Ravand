"use client";

import { useState } from "react";
import { PageHead, Section, Field, CodeChip, Loading, LinkButton, Monogram } from "@/components/site/ui";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { post, put } from "@/lib/client";
import { navigate } from "@/lib/router";
import { useToast } from "@/hooks/use-toast";
import { useApp } from "@/store/app";
import { ROLE_TITLES, isStaff, type SessionUser } from "@/lib/permissions";

/* ───────────────────────── ورود / ثبت‌نام ───────────────────────── */

const DEMO_ACCOUNTS: [string, string, string][] = [
  ["admin", "admin1234", "مدیر سیستم — کنسول کامل"],
  ["manager", "ravand1234", "مدیر"],
  ["expert", "ravand1234", "کارشناس"],
  ["secretary", "ravand1234", "منشی"],
  ["customer", "ravand1234", "مشتری — پرتال"],
];

export function AuthPage() {
  const { toast } = useToast();
  const { refresh } = useApp();

  const [login, setLogin] = useState({ username: "", password: "" });
  const [loginErrors, setLoginErrors] = useState<Record<string, string>>({});
  const [loginPending, setLoginPending] = useState(false);

  const [reg, setReg] = useState({ fullName: "", mobile: "", email: "", password: "", password2: "" });
  const [regErrors, setRegErrors] = useState<Record<string, string>>({});
  const [regPending, setRegPending] = useState(false);

  const goAfterLogin = (user: Pick<SessionUser, "role">) => {
    navigate(isStaff(user.role) ? "/console" : "/portal");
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
    <Section className="pb-20 pt-12 md:pt-16">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 text-center">
          <h1 className="text-[24px] font-bold text-heading">ورود به حساب</h1>
          <p className="mt-2 text-[13.5px] leading-7 text-muted-foreground">
            با حساب مشتری، پروژه‌ها و سفارش‌های خود را در پرتال دنبال می‌کنید؛ پرسنل کارگاه وارد کارتابل می‌شوند.
          </p>
        </div>

        <div className="rounded-[4px] border border-line bg-card p-5 md:p-6">
          <Tabs defaultValue="login">
            <TabsList className="mb-6 grid h-auto w-full grid-cols-2 rounded-[4px] border border-line bg-surface-2 p-1">
              <TabsTrigger
                value="login"
                className="h-9 rounded-[4px] px-4 text-[13.5px] font-bold data-[state=active]:bg-brand data-[state=active]:text-[#180d06]"
              >
                ورود
              </TabsTrigger>
              <TabsTrigger
                value="register"
                className="h-9 rounded-[4px] px-4 text-[13.5px] font-bold data-[state=active]:bg-brand data-[state=active]:text-[#180d06]"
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
                    placeholder="customer"
                    dir="ltr"
                    className="h-11 text-start"
                    autoComplete="username"
                  />
                </Field>
                <Field label="رمز عبور" required error={loginErrors.password}>
                  <Input
                    type="password"
                    value={login.password}
                    onChange={(e) => setLogin({ ...login, password: e.target.value })}
                    placeholder="••••••••"
                    dir="ltr"
                    className="h-11 text-start"
                    autoComplete="current-password"
                  />
                </Field>
                <Button type="submit" disabled={loginPending} className="h-11 w-full text-[14px] font-bold">
                  {loginPending ? "در حال ورود…" : "ورود به حساب"}
                </Button>
              </form>
            </TabsContent>

            {/* ── ثبت‌نام ── */}
            <TabsContent value="register">
              <form onSubmit={submitRegister} noValidate className="space-y-5">
                <Field label="نام و نام خانوادگی" required error={regErrors.fullName}>
                  <Input
                    value={reg.fullName}
                    onChange={(e) => setReg({ ...reg, fullName: e.target.value })}
                    placeholder="مثلاً: علی رضایی"
                    className="h-11"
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
                    className="h-11 text-start"
                    autoComplete="tel"
                  />
                </Field>
                <Field label="ایمیل" required error={regErrors.email}>
                  <Input
                    type="email"
                    value={reg.email}
                    onChange={(e) => setReg({ ...reg, email: e.target.value })}
                    placeholder="name@example.ir"
                    dir="ltr"
                    className="h-11 text-start"
                    autoComplete="email"
                  />
                </Field>
                <Field label="رمز عبور" required error={regErrors.password} hint="حداقل ۸ کاراکتر">
                  <Input
                    type="password"
                    value={reg.password}
                    onChange={(e) => setReg({ ...reg, password: e.target.value })}
                    placeholder="••••••••"
                    dir="ltr"
                    className="h-11 text-start"
                    autoComplete="new-password"
                  />
                </Field>
                <Field label="تکرار رمز عبور" required error={regErrors.password2}>
                  <Input
                    type="password"
                    value={reg.password2}
                    onChange={(e) => setReg({ ...reg, password2: e.target.value })}
                    placeholder="••••••••"
                    dir="ltr"
                    className="h-11 text-start"
                    autoComplete="new-password"
                  />
                </Field>
                <Button type="submit" disabled={regPending} className="h-11 w-full text-[14px] font-bold">
                  {regPending ? "در حال ساخت حساب…" : "ساخت حساب مشتری"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </div>

        {/* ── حساب‌های نمایشی ── */}
        <div className="mt-6 rounded-[4px] border border-line bg-surface-2/50 p-5">
          <p className="text-[13px] font-bold text-heading">حساب‌های نمایشی</p>
          <p className="mt-1 text-[12px] text-muted-foreground">برای بازدید نقش‌های مختلف، با این حساب‌ها وارد شوید:</p>
          <ul className="mt-3 divide-y divide-line">
            {DEMO_ACCOUNTS.map(([u, p, role]) => (
              <li key={u} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="font-mono text-[12px] text-foreground" dir="ltr">{u} / {p}</span>
                <span className="text-[12px] text-muted-foreground">{role}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-6 text-center text-[12.5px] leading-6 text-muted-foreground">
          برای درخواست ساخت قطعه حساب لازم نیست؛
          <LinkButton to="/request" variant="ghost" className="mx-1">فرم درخواست</LinkButton>
          بدون ورود هم کار می‌کند.
        </p>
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
      <PageHead kicker="حساب کاربری" title="پروفایل" lead="اطلاعات حساب خود را به‌روز نگه دارید؛ پرسنل کارگاه با همین اطلاعات با شما تماس می‌گیرند." />
      <Section>
        <div className="mx-auto max-w-2xl space-y-6">
          <div className="rounded-[4px] border border-line bg-card p-5 md:p-6">
            <div className="flex flex-wrap items-center gap-4">
              <Monogram name={user.fullName} size={56} />
              <div className="min-w-0">
                <p className="text-[17px] font-bold text-heading">{user.fullName}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="chip border-brand/40 text-brand">{ROLE_TITLES[user.role] ?? user.role}</span>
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

          <form onSubmit={submit} noValidate className="rounded-[4px] border border-line bg-card p-5 md:p-6">
            <h2 className="text-[16px] font-bold text-heading">اطلاعات حساب</h2>
            <div className="mt-6 space-y-5">
              <Field label="نام و نام خانوادگی" required error={errors.fullName}>
                <Input
                  value={current?.fullName ?? ""}
                  onChange={(e) => current && setForm({ ...current, fullName: e.target.value })}
                  className="h-11"
                />
              </Field>
              <Field label="شمارهٔ همراه" error={errors.mobile} hint="با ۰۹ شروع می‌شود">
                <Input
                  value={current?.mobile ?? ""}
                  onChange={(e) => current && setForm({ ...current, mobile: e.target.value })}
                  placeholder="09xxxxxxxxx"
                  inputMode="tel"
                  dir="ltr"
                  className="h-11 text-start"
                />
              </Field>
              <Field label="عنوان شغلی">
                <Input
                  value={current?.jobTitle ?? ""}
                  onChange={(e) => current && setForm({ ...current, jobTitle: e.target.value })}
                  placeholder="مثلاً: مهندس مکانیک"
                  className="h-11"
                />
              </Field>
            </div>
            <div className="mt-6 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
              <Button type="submit" disabled={pending} className="h-11 px-6 text-[14px] font-bold">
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
