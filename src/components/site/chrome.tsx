"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import { useTheme } from "next-themes";
import { useApp } from "@/store/app";
import { usePaletteStore } from "@/store/theme";
import { useRoute, href, navigate } from "@/lib/router";
import { BrandMark } from "@/components/site/brand";
import { A } from "@/components/site/ui";
import { LocationBand } from "@/components/site/map";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ROLE_TITLES, isStaff } from "@/lib/permissions";
import { PALETTES } from "@/lib/palettes";
import { api, post } from "@/lib/client";
import { useToast } from "@/hooks/use-toast";
import {
  ShoppingCart, UserRound, LogIn, ChevronDown, PackageSearch, LayoutDashboard,
  Settings, LogOut, ClipboardList, Sun, Moon, Palette, Check, Phone, Mail, Clock,
  MapPin, Send, ChevronUp, Leaf, Sparkles, Home, CncMachine, Store, Boxes,
  GraduationCap, BookOpen, Factory, Users, FlaskConical, Truck, X, Menu,
} from "@/components/site/icons";

const NAV = [
  { to: "/", label: "خانه", icon: Home },
  { to: "/services", label: "خدمات", icon: CncMachine },
  { to: "/shop", label: "فروشگاه", icon: Store },
  { to: "/projects", label: "نمونه‌کارها", icon: Boxes },
  { to: "/training", label: "آموزش", icon: GraduationCap },
  { to: "/knowledge", label: "دانش‌نامه", icon: BookOpen },
  { to: "/about", label: "درباره ما", icon: Factory },
  { to: "/contact", label: "تماس", icon: Mail },
];

const MENU_EXTRA = [
  { to: "/team", label: "تیم ما", icon: Users },
  { to: "/rnd", label: "تحقیق و توسعه", icon: FlaskConical },
  { to: "/track", label: "پیگیری سفارش", icon: Truck },
];

const DEFAULT_SETTINGS: Record<string, string> = {
  "contact.phone": "۰۵۴-۳۳۲۴۵۶۷۸",
  "contact.hours": "شنبه تا چهارشنبه، ۸ تا ۱۶",
  "contact.email": "info@ravandfablab.ir",
  "seller.address": "پارک علم و فناوری سیستان و بلوچستان، زاهدان",
  "seller.name": "شرکت توسعه پردازان الکترونیک فیدار پارس راویس",
};

function useSettings(): Record<string, string> {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  useEffect(() => {
    api<{ settings: Record<string, string> }>("/api/site")
      .then((d) => {
        if (d.settings) setSettings((prev) => ({ ...prev, ...d.settings }));
      })
      .catch(() => {});
  }, []);
  return settings;
}

/* ───────────────────────── نوار پیشرفت اسکرول ───────────────────────── */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.4 });
  return (
    <motion.div
      className="no-print fixed inset-x-0 top-0 z-[60] h-[3px] origin-right"
      style={{ scaleX, background: "linear-gradient(to left, var(--brand), var(--brand-2))" }}
      aria-hidden="true"
    />
  );
}

/* ───────────────────────── تعویض تم روشن/تاریک ───────────────────────── */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const isDark = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={`relative flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-card text-muted-foreground transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/40 hover:text-brand hover:shadow-md active:scale-95 ${className}`}
      aria-label={isDark ? "تغییر به حالت روشن" : "تغییر به حالت تاریک"}
      title={isDark ? "حالت روشن" : "حالت تاریک"}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={isDark ? "moon" : "sun"}
          initial={{ rotate: -100, opacity: 0, scale: 0.6 }}
          animate={{ rotate: 0, opacity: 1, scale: 1 }}
          exit={{ rotate: 100, opacity: 0, scale: 0.6 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
          className="flex"
        >
          {isDark ? <Moon size={19} /> : <Sun size={19} />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

/* ───────────────────────── انتخاب پالت سازمانی (مدیر) ───────────────────────── */
function PalettePicker() {
  const { palette, serverPalette, setPalette, resetToServer, ready } = usePaletteStore();
  const { toast } = useToast();
  if (!ready) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-card text-muted-foreground transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/40 hover:text-brand hover:shadow-md"
          aria-label="پالت رنگی سایت"
          title="پالت رنگی سایت (مدیر)"
        >
          <Palette size={19} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72 rounded-2xl p-2">
        <DropdownMenuLabel className="flex items-center gap-2 rounded-lg px-2 pt-1.5 text-[12.5px] font-bold text-heading">
          <Palette size={15} className="text-brand" /> پالت رنگی سازمانی
        </DropdownMenuLabel>
        <p className="px-2 pb-2 text-[11px] leading-5 text-muted-foreground">
          انتخاب شما به‌عنوان پیش‌فرض برای همهٔ بازدیدکنندگان ذخیره می‌شود.
        </p>
        <DropdownMenuSeparator />
        {PALETTES.map((p) => (
          <DropdownMenuItem
            key={p.id}
            onSelect={(e) => {
              e.preventDefault();
              setPalette(p.id, { persist: true }).then(() => {
                toast({ title: `پالت «${p.title}» برای کل سایت فعال شد.` });
              });
            }}
            className="flex items-center justify-between gap-3 rounded-xl px-2 py-2.5"
          >
            <span className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface-2 p-1">
                <span className="flex h-full w-full overflow-hidden rounded-md">
                  {p.swatches.map((c) => (
                    <span key={c} className="h-full w-2.5" style={{ background: c }} />
                  ))}
                </span>
              </span>
              <span>
                <span className="block text-[13px] font-bold text-heading">{p.title}</span>
                <span className="block text-[11px] text-muted-foreground">{p.hint}</span>
              </span>
            </span>
            {palette === p.id && <Check size={16} className="text-brand" />}
          </DropdownMenuItem>
        ))}
        {serverPalette !== palette && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={(e) => { e.preventDefault(); resetToServer(); }} className="rounded-xl px-2 text-[12px] text-muted-foreground">
              بازگشت به پیش‌فرض سرور
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/* ───────────────────────── منوی موبایل — تمام‌صفحهٔ اختصاصی ───────────────────────── */
function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const route = useRoute();
  const { user, cartCount } = useApp();
  const isActive = (to: string) =>
    to === "/" ? route.parts.length === 0 : route.path.startsWith(to);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  // بستن با Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="noise fixed inset-0 z-50 flex flex-col overflow-y-auto bg-background/95 backdrop-blur-2xl xl:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="منوی اصلی"
        >
          {/* تزئین */}
          <div className="hero-glow-a -top-24 -start-20 h-72 w-72" aria-hidden="true" />
          <div className="hero-glow-b bottom-24 -end-20 h-80 w-80" aria-hidden="true" />

          {/* سربرگ */}
          <div className="relative flex items-center justify-between border-b border-line px-4 py-3.5">
            <BrandMark />
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-card text-heading transition-all hover:border-brand/40 hover:text-brand active:scale-95"
              aria-label="بستن منو"
            >
              <X size={20} />
            </button>
          </div>

          {/* دسترسی سریع */}
          <div className="relative flex items-center gap-2.5 border-b border-line px-4 py-4">
            <ThemeToggle />
            <A to="/track" onClick={onClose} ariaLabel="پیگیری سفارش" className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-card text-muted-foreground transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:text-brand hover:shadow-md">
              <PackageSearch size={19} />
            </A>
            <A to="/cart" onClick={onClose} ariaLabel={`سبد خرید (${cartCount})`} className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-card text-muted-foreground transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:text-brand hover:shadow-md">
              <ShoppingCart size={19} />
              {cartCount > 0 && (
                <span className="num absolute -top-1.5 -end-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[11px] font-bold text-primary-foreground shadow">
                  {new Intl.NumberFormat("fa-IR").format(cartCount)}
                </span>
              )}
            </A>
            {user?.role === "ADMIN" && <PalettePicker />}
          </div>

          {/* ناوبری */}
          <nav className="relative flex flex-col gap-1.5 px-4 py-5" aria-label="ناوبری موبایل">
            {NAV.map((item, i) => {
              const active = isActive(item.to);
              return (
                <motion.div
                  key={item.to}
                  initial={{ opacity: 0, x: 28 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 + i * 0.045, duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  <A
                    to={item.to}
                    onClick={onClose}
                    className={`group flex items-center gap-3.5 rounded-2xl px-4 py-3.5 transition-all ${
                      active
                        ? "bg-brand-subtle text-brand shadow-sm"
                        : "text-foreground hover:bg-surface-2 active:scale-[0.99]"
                    }`}
                  >
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      active ? "bg-brand text-primary-foreground shadow-md" : "bg-surface-2 text-muted-foreground group-hover:text-brand"
                    }`}>
                      <item.icon size={19} />
                    </span>
                    <span className="flex-1 text-[15.5px] font-bold">{item.label}</span>
                    {active && (
                      <motion.span layoutId="mnav-dot" className="h-2 w-2 rounded-full bg-brand" aria-hidden="true" />
                    )}
                  </A>
                </motion.div>
              );
            })}

            <div className="my-2 h-px bg-line" aria-hidden="true" />
            {MENU_EXTRA.map((item, i) => (
              <motion.div
                key={item.to}
                initial={{ opacity: 0, x: 28 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.05, duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              >
                <A to={item.to} onClick={onClose} className="group flex items-center gap-3.5 rounded-2xl px-4 py-3 text-foreground transition-all hover:bg-surface-2">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-muted-foreground group-hover:text-brand">
                    <item.icon size={17} />
                  </span>
                  <span className="text-[14px] font-semibold">{item.label}</span>
                </A>
              </motion.div>
            ))}
          </nav>

          {/* اقدامات */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.35 }}
            className="relative mt-auto space-y-2.5 border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
          >
            <A to="/request" onClick={onClose} className="btn btn-primary !min-h-13 w-full !text-[15px]">
              <Sparkles size={18} /> درخواست ساخت قطعه
            </A>
            {!user && (
              <A to="/auth" onClick={onClose} className="btn btn-outline w-full !text-[14px]">
                <LogIn size={17} /> ورود / ثبت‌نام
              </A>
            )}
            <p className="pt-1 text-center text-[11px] text-muted-foreground">
              فبلب روند — کارگاه ساخت دیجیتال
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ───────────────────────── سربرگ ───────────────────────── */
export function SiteHeader() {
  const route = useRoute();
  const { user, cartCount, refresh, logout, loaded } = useApp();
  const SETTINGS = useSettings();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (to: string) =>
    to === "/" ? route.parts.length === 0 : route.path.startsWith(to);

  return (
    <>
      <ScrollProgress />
      <header className="sticky top-0 z-40 no-print">
        {/* نوار فنی بالا — سبز برند در روشن، ملایم و تیره در دارک */}
        <div className="hidden border-b border-brand/25 bg-brand-strong text-primary-foreground md:block dark:bg-brand/10 dark:text-brand dark:border-brand/20">
          <div className="container-site flex h-9 items-center justify-between text-[12px]">
            <div className="flex items-center gap-5 opacity-95">
              <span className="flex items-center gap-1.5"><Phone size={13} /> <span className="text-ltr">{SETTINGS["contact.phone"]}</span></span>
              <span className="h-3 w-px bg-current opacity-25" aria-hidden="true" />
              <span className="flex items-center gap-1.5"><Clock size={13} /> {SETTINGS["contact.hours"]}</span>
            </div>
            <div className="flex items-center gap-5">
              <A to="/track" className="flex items-center gap-1.5 opacity-90 transition-opacity hover:opacity-100">
                <PackageSearch size={13} /> پیگیری سفارش
              </A>
              <span className="h-3 w-px bg-current opacity-25" aria-hidden="true" />
              {user ? (
                <A to={isStaff(user.role) ? "/console" : "/portal"} className="flex items-center gap-1.5 opacity-90 transition-opacity hover:opacity-100">
                  {isStaff(user.role) ? "کنسول مدیریت" : "پرتال مشتری"}
                </A>
              ) : (
                <A to="/auth" className="flex items-center gap-1.5 opacity-90 transition-opacity hover:opacity-100">
                  <LogIn size={13} /> ورود / ثبت‌نام
                </A>
              )}
            </div>
          </div>
        </div>

        {/* نوار اصلی — شیشه‌ای */}
        <div
          className={`glass border-b transition-all duration-300 ${
            scrolled ? "border-line shadow-md" : "border-transparent"
          }`}
        >
          <div className="container-site flex h-16 items-center justify-between gap-3">
            <div className="flex items-center gap-7">
              <BrandMark />
              <nav className="hidden items-center gap-0.5 xl:flex" aria-label="ناوبری اصلی">
                {NAV.map((item) => {
                  const active = isActive(item.to);
                  return (
                    <A
                      key={item.to}
                      to={item.to}
                      className={`relative rounded-full px-3.5 py-2 text-[13.5px] font-semibold transition-colors ${
                        active ? "text-brand" : "text-foreground hover:text-heading"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="nav-active-pill"
                          className="absolute inset-0 rounded-full bg-brand-subtle"
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </A>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center gap-2">
              {/* گروه ظاهر */}
              <div className="hidden items-center gap-2 sm:flex">
                <ThemeToggle />
                {user?.role === "ADMIN" && <PalettePicker />}
              </div>

              {/* سبد خرید */}
              <Button asChild variant="ghost" size="sm" className="relative hidden h-10 min-w-10 gap-1.5 rounded-xl px-3 text-[13px] sm:inline-flex">
                <A to="/cart">
                  <ShoppingCart size={18} />
                  <span className="hidden md:inline">سبد خرید</span>
                  <AnimatePresence>
                    {cartCount > 0 && (
                      <motion.span
                        key={cartCount}
                        initial={{ scale: 0.4, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.4, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 500, damping: 24 }}
                        className="num absolute -top-1 -end-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[11px] font-bold text-primary-foreground shadow-sm"
                      >
                        {new Intl.NumberFormat("fa-IR").format(cartCount)}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </A>
              </Button>

              <Button asChild size="sm" className="btn-primary hidden h-10 rounded-xl px-5 text-[13px] sm:inline-flex">
                <A to="/request">درخواست ساخت قطعه</A>
              </Button>

              {/* حساب کاربری */}
              {loaded && user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="flex h-10 items-center gap-2 rounded-xl border border-line bg-card px-3 text-[13px] font-bold text-heading transition-all hover:border-brand/40 hover:shadow-sm"
                    >
                      <UserRound size={17} className="text-brand" />
                      <span className="hidden max-w-28 truncate md:inline">{user.fullName}</span>
                      <ChevronDown size={14} className="text-muted-foreground" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 rounded-2xl p-1.5">
                    <DropdownMenuLabel className="rounded-xl px-2 py-2 text-[12.5px]">
                      {user.fullName}
                      <span className="mt-0.5 block font-normal text-muted-foreground">
                        {ROLE_TITLES[user.role] ?? user.role}
                      </span>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild className="rounded-xl">
                      <A to="/portal" className="flex items-center gap-2.5 text-[13px]"><PackageSearch size={16} /> پرتال مشتری</A>
                    </DropdownMenuItem>
                    {isStaff(user.role) && (
                      <DropdownMenuItem asChild className="rounded-xl">
                        <A to="/console" className="flex items-center gap-2.5 text-[13px]"><LayoutDashboard size={16} /> کنسول مدیریت</A>
                      </DropdownMenuItem>
                    )}
                    {user.role === "ADMIN" && (
                      <DropdownMenuItem asChild className="rounded-xl">
                        <A to="/access" className="flex items-center gap-2.5 text-[13px]"><Settings size={16} /> مدیریت دسترسی و ظاهر</A>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem asChild className="rounded-xl">
                      <A to="/profile" className="flex items-center gap-2.5 text-[13px]"><ClipboardList size={16} /> پروفایل</A>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onSelect={(e) => {
                        e.preventDefault();
                        logout().then(() => {
                          location.hash = "#/";
                          location.reload();
                        });
                      }}
                      className="rounded-xl text-err focus:text-err"
                    >
                      <LogOut size={16} /> خروج از حساب
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button asChild variant="ghost" size="sm" className="hidden h-10 rounded-xl px-4 text-[13px] font-bold sm:inline-flex">
                  <A to="/auth">
                    <LogIn size={16} />
                    ورود
                  </A>
                </Button>
              )}

              {/* منوی موبایل */}
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-line bg-card text-heading transition-all hover:border-brand/40 hover:text-brand active:scale-95 xl:hidden"
                aria-label="باز کردن منو"
              >
                <Menu size={20} />
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-l from-transparent via-brand/20 to-transparent transition-transform duration-700 hover:translate-x-full" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}

/* ───────────────────────── خبرنامه ───────────────────────── */
function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const value = email.trim();
    if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      toast({ title: "ایمیل معتبر نیست.", variant: "destructive" });
      return;
    }
    setBusy(true);
    try {
      await post("/api/newsletter", { email: value });
      toast({ title: "عضویت شما در خبرنامه ثبت شد." });
      setEmail("");
    } catch (err) {
      toast({ title: err instanceof Error ? err.message : "خطا در ثبت خبرنامه.", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="mt-4 flex">
      <div className="relative flex-1">
        <Mail size={15} className="absolute inset-y-0 start-3.5 my-auto text-muted-foreground" />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="ایمیل شما"
          dir="ltr"
          className="h-11 w-full rounded-s-xl rounded-e-none border border-line-strong bg-surface-2 ps-9 pe-3 text-left text-[13px] text-foreground placeholder:text-muted-foreground/70 focus:border-brand focus:outline-none"
          aria-label="ایمیل برای خبرنامه"
        />
      </div>
      <button
        type="submit"
        disabled={busy}
        className="flex h-11 w-12 shrink-0 items-center justify-center rounded-e-xl bg-brand text-primary-foreground shadow-md transition-all hover:brightness-110 active:scale-95 disabled:opacity-60"
        aria-label="عضویت در خبرنامه"
      >
        <Send size={16} />
      </button>
    </form>
  );
}

/* ───────────────────────── پابرگ ───────────────────────── */
export function SiteFooter() {
  const SETTINGS = useSettings();
  return (
    <footer className="noise relative mt-auto overflow-hidden border-t border-line bg-surface-2/60 no-print">
      {/* ── نوار موقعیت مکانی — نقشهٔ زاهدان ── */}
      <LocationBand />

      {/* ── ستون‌های اصلی ── */}
      <div className="relative">
        <div className="stripes-bg absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="hero-glow-b -bottom-48 end-[-100px] h-96 w-96 opacity-50" aria-hidden="true" />

        <div className="container-site relative grid gap-10 py-10 md:grid-cols-2 md:py-14 lg:grid-cols-[1.45fr_1fr_1fr_1.35fr]">
          <div className="md:pe-6">
            <BrandMark />
            <p className="mt-4 max-w-xs text-[12.5px] leading-[2] text-muted-foreground">
              کارگاه ساخت دیجیتال در پارک علم و فناوری سیستان و بلوچستان. ماشین‌کاری CNC،
              چاپ سه‌بعدی صنعتی و مترولوژی برای صنایع و تیم‌های محصول.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="chip border-ok/25 bg-ok-subtle text-ok"><Sparkles size={12} /> ISO 9001</span>
              <span className="chip border-ok/25 bg-ok-subtle text-ok"><Sparkles size={12} /> ISO 13485</span>
              <span className="chip border-brand/25 bg-brand-subtle text-brand"><Leaf size={12} /> ساخت پایدار</span>
            </div>
          </div>

          <nav aria-label="دسترسی سریع">
            <p className="mb-4 flex items-center gap-2.5 text-[13.5px] font-extrabold text-heading">
              <span className="inline-block h-5 w-1.5 rounded-full bg-gradient-to-b from-brand to-brand-2" aria-hidden="true" /> دسترسی سریع
            </p>
            <ul className="space-y-2.5 text-[13px] text-muted-foreground">
              <li><A to="/services" className="link-underline transition-colors hover:text-brand">خدمات کارگاه</A></li>
              <li><A to="/shop" className="link-underline transition-colors hover:text-brand">فروشگاه متریال و ابزار</A></li>
              <li><A to="/projects" className="link-underline transition-colors hover:text-brand">نمونه‌کارها</A></li>
              <li><A to="/training" className="link-underline transition-colors hover:text-brand">دوره‌های آموزشی</A></li>
              <li><A to="/knowledge" className="link-underline transition-colors hover:text-brand">دانش‌نامه</A></li>
            </ul>
          </nav>

          <nav aria-label="کارگاه">
            <p className="mb-4 flex items-center gap-2.5 text-[13.5px] font-extrabold text-heading">
              <span className="inline-block h-5 w-1.5 rounded-full bg-gradient-to-b from-brand to-brand-2" aria-hidden="true" /> کارگاه
            </p>
            <ul className="space-y-2.5 text-[13px] text-muted-foreground">
              <li><A to="/request" className="link-underline transition-colors hover:text-brand">درخواست ساخت قطعه</A></li>
              <li><A to="/track" className="link-underline transition-colors hover:text-brand">پیگیری سفارش</A></li>
              <li><A to="/team" className="link-underline transition-colors hover:text-brand">تیم ما</A></li>
              <li><A to="/rnd" className="link-underline transition-colors hover:text-brand">تحقیق و توسعه</A></li>
              <li><A to="/contact" className="link-underline transition-colors hover:text-brand">تماس و رزرو بازدید</A></li>
            </ul>
          </nav>

          <div>
            <p className="mb-4 flex items-center gap-2.5 text-[13.5px] font-extrabold text-heading">
              <span className="inline-block h-5 w-1.5 rounded-full bg-brand-2" aria-hidden="true" /> در تماس باشیم
            </p>
            <ul className="space-y-3 text-[13px] leading-[1.9] text-muted-foreground">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-2-subtle text-brand-2"><MapPin size={15} /></span>
                <span className="leading-[1.9]">{SETTINGS["seller.address"]}</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-2-subtle text-brand-2"><Phone size={15} /></span>
                <span className="text-ltr font-bold text-foreground">{SETTINGS["contact.phone"]}</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-2-subtle text-brand-2"><Mail size={15} /></span>
                <span className="text-ltr font-bold text-foreground">{SETTINGS["contact.email"]}</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-2-subtle text-brand-2"><Clock size={15} /></span>
                <span>{SETTINGS["contact.hours"]}</span>
              </li>
            </ul>

            <p className="mt-5 text-[13px] font-extrabold text-foreground">خبرنامهٔ فنی کارگاه</p>
            <p className="mt-1 text-[11.5px] leading-5 text-muted-foreground">هر ماه یک نکتهٔ ساخت؛ بدون تبلیغ.</p>
            <NewsletterForm />
          </div>
        </div>
      </div>

      <div className="relative border-t border-line">
        <div className="container-site flex flex-col items-center justify-between gap-3 py-5 pb-16 text-[12px] text-muted-foreground md:flex-row md:pb-5">
          <p className="flex items-center gap-2">
            <Leaf size={13} className="text-brand" /> {SETTINGS["seller.name"]}
          </p>
          <p className="flex max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span className="text-ltr font-mono text-[10.5px] opacity-80" dir="ltr">29.4963°N, 60.8629°E</span>
            <span className="hidden h-3 w-px bg-line-strong md:inline-block" aria-hidden="true" />
            <span className="flex items-center gap-1.5">فبلب روند — تمام حقوق محفوظ است.</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

/* ───────────────────────── دکمهٔ بازگشت به بالا ───────────────────────── */
export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 640);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 16, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.8 }}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="no-print fixed bottom-6 start-6 z-40 flex h-11 w-11 items-center justify-center rounded-2xl bg-brand text-primary-foreground shadow-lg transition-transform hover:scale-105 active:scale-95"
          aria-label="بازگشت به بالای صفحه"
        >
          <ChevronUp size={20} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

export { href, navigate };
