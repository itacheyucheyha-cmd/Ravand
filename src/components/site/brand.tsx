"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { A } from "@/components/site/ui";

/**
 * ═══════════════════════════════════════════════════════════
 * سیستم موشن برند «روند»
 * ۱) BrandMark — نشان هدر با مدار چرخان و نقطهٔ کارامل زنده
 * ۲) RavandMarkVector — بازآفرینی برداری نشان (حلقهٔ شکسته،
 *    برگ و نقطهٔ کارامل) قابل انیمیت
 * ۳) LogoIntro — افتتاحیهٔ سینمایی اولین بازدید (یک‌بار در هر نشست)
 * ═══════════════════════════════════════════════════════════
 */

/* ── نشان برداری روند — حلقهٔ شکسته + برگ + نقطهٔ کارامل ── */
export function RavandMarkVector({ className = "", animate = true }: { className?: string; animate?: boolean }) {
  const ring = {
    initial: animate ? { pathLength: 0, opacity: 0 } : false,
    animate: { pathLength: 1, opacity: 1 },
    transition: { pathLength: { duration: 0.75, ease: "easeInOut" as const }, opacity: { duration: 0.18 } },
  };
  const stem = {
    initial: animate ? { pathLength: 0 } : false,
    animate: { pathLength: 1 },
    transition: { pathLength: { duration: 0.34, delay: 0.38, ease: "easeOut" as const } },
  };
  const leaf = {
    initial: animate ? { pathLength: 0, opacity: 0 } : false,
    animate: { pathLength: 1, opacity: 1 },
    transition: { pathLength: { duration: 0.42, delay: 0.54, ease: "easeInOut" as const }, opacity: { duration: 0.18, delay: 0.54 } },
  };
  const dot = {
    initial: animate ? { scale: 0, opacity: 0 } : false,
    animate: { scale: 1, opacity: 1 },
    transition: { type: "spring" as const, stiffness: 380, damping: 14, delay: 0.78 },
  };
  return (
    <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
      {/* حلقهٔ شکسته — گپ در سمت راست */}
      <motion.path
        d="M100.6 38.4 A46 46 0 1 0 81.6 100.6"
        stroke="var(--brand)" strokeWidth="5.5" strokeLinecap="round"
        {...ring}
      />
      {/* ساقهٔ اتصال حلقه به برگ */}
      <motion.path
        d="M81.6 100.6 C 90 96, 93 88, 94.5 78"
        stroke="var(--brand)" strokeWidth="5.5" strokeLinecap="round"
        {...stem}
      />
      {/* برگ — بادامی با رگبرگ */}
      <motion.path
        d="M94.5 78 Q 96 52 112 42 Q 114.5 68 94.5 78 Z"
        stroke="var(--brand)" strokeWidth="5" strokeLinejoin="round"
        {...leaf}
      />
      <motion.path
        d="M98 72 L 106.5 54"
        stroke="var(--brand)" strokeWidth="3" strokeLinecap="round"
        initial={animate ? { pathLength: 0 } : false}
        animate={{ pathLength: 1 }}
        transition={{ pathLength: { duration: 0.35, delay: 1.05, ease: "easeOut" as const } }}
      />
      {/* نقطهٔ کارامل */}
      <motion.circle cx="40" cy="38" r="6.5" fill="var(--brand-2)" {...dot} />
    </svg>
  );
}

/* ── نشان برند — لوگوی رسمی + مدار زندهٔ چرخان ── */
export function BrandMark({ compact = false, size = "md" }: { compact?: boolean; size?: "md" | "lg" }) {
  const box = size === "lg" ? "h-14 w-14" : "h-11 w-11";
  const logo = size === "lg" ? "h-[38px] w-[38px]" : "h-[30px] w-[30px]";
  const title = size === "lg" ? "text-[20px]" : "text-[17.5px]";
  return (
    <A to="/" ariaLabel="فبلب روند — صفحهٔ اصلی" className="group flex items-center gap-3">
      <span
        className={`relative flex ${box} shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-brand/15 bg-brand-subtle transition-all duration-300 group-hover:scale-105 group-hover:border-brand/30 group-hover:shadow-md`}
      >
        {/* لوگوی سبز اصلی — تم روشن */}
        <img src="/brand/ravand-logo.png" alt="لوگوی فبلب روند" className={`${logo} object-contain dark:hidden`} />
        {/* نسخهٔ روشن — تم تاریک */}
        <img src="/brand/ravand-logo-light.png" alt="" aria-hidden="true" className={`hidden ${logo} object-contain dark:block`} />
        {/* ═ مدار زنده — حلقهٔ خط‌چین چرخان + نقطهٔ کارامل در حال گردش ═ */}
        <svg viewBox="0 0 48 48" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          <motion.circle
            cx="24" cy="24" r="21.5"
            fill="none" stroke="var(--brand)" strokeOpacity="0.32" strokeWidth="1.4"
            strokeDasharray="3 5" strokeLinecap="round"
            className="brand-orbit"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, ease: "easeInOut", delay: 0.25 }}
          />
          <g className="brand-orbit-dot">
            <circle cx="24" cy="3.2" r="2.1" fill="var(--brand-2)" />
          </g>
        </svg>
        {/* درخشش هاور */}
        <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-l from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" aria-hidden="true" />
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className={`${title} font-extrabold tracking-tight text-heading`}>فبلب روند</span>
          <span className="mt-1.5 text-[10.5px] font-medium text-muted-foreground">طراحی مهندسی و ساخت دیجیتال</span>
        </span>
      )}
    </A>
  );
}

/* ═══════════════════ افتتاحیهٔ سینمایی لوگو ═══════════════════ */
const INTRO_KEY = "rv-logo-intro-played";

export function LogoIntro() {
  const [phase, setPhase] = useState<"hidden" | "play" | "done">("hidden");
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // یک‌بار برای همیشه در همین مرورگر + احترام به کاهش حرکت.
    // قبلاً sessionStorage بود: هر تب تازه افتتاحیه را دوباره پخش می‌کرد و
    // ~۳٫۵ ثانیه کل صفحه را قفل می‌کرد؛ برای مشتری برگشتی آزاردهنده بود.
    const store = (() => {
      try {
        return window.localStorage;
      } catch {
        return null; // حالت private/مسدود — افتتاحیه نمایش داده می‌شود
      }
    })();
    if (store?.getItem(INTRO_KEY)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      store?.setItem(INTRO_KEY, "1");
      return;
    }
    store?.setItem(INTRO_KEY, "1");
    const raf = requestAnimationFrame(() => setPhase("play"));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (phase !== "play") return;
    document.body.style.overflow = "hidden";
    // افتتاحیه کل صفحه را می‌پوشاند و محتوا را قفل می‌کند؛
    // فوکوس باید داخلش باشد وگرنه کاربر کیبورد راهی برای رد کردن ندارد
    // (قبلاً فقط onClick روی div بود — ماوس‌محور).
    // مدت ۱٫۸ ثانیه: قبلاً ۳٫۰۵ ثانیه بود و با ۰٫۷۲ ثانیه خروج، ~۳٫۸ ثانیه
    // صفحه را قفل می‌کرد (LCP اولین بازدید ۲٫۲۹s در برابر ۱٫۱۸s بدون افتتاحیه).
    // همان نوبت‌های انیمیشن حفظ شده، فقط فشرده‌تر.
    overlayRef.current?.focus({ preventScroll: true });
    const t = setTimeout(() => setPhase("done"), 1800);
    return () => {
      document.body.style.overflow = "";
      clearTimeout(t);
    };
  }, [phase]);

  const skip = () => setPhase("done");

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      skip();
    }
  };

  return (
    <AnimatePresence>
      {phase === "play" && (
        <motion.div
          key="logo-intro"
          ref={overlayRef}
          tabIndex={0}
          role="button"
          aria-label="رد کردن افتتاحیه"
          onKeyDown={onKeyDown}
          initial={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          onClick={skip}
          className="noise fixed inset-0 z-[90] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-background outline-none"
        >
          {/* تزئین پس‌زمینه */}
          <div className="hero-glow-a -top-32 -start-32 h-96 w-96" aria-hidden="true" />
          <div className="hero-glow-b -bottom-32 -end-32 h-96 w-96" aria-hidden="true" />
          <div className="grid-bg absolute inset-0 opacity-[0.05]" aria-hidden="true" />

          {/* ── نشان برداری در حال ترسیم ── */}
          <div className="relative">
            <RavandMarkVector className="h-44 w-44 md:h-52 md:w-52" animate />
            {/* موج نقطهٔ کارامل */}
            <motion.span
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1.9, opacity: [0, 0.5, 0] }}
              transition={{ duration: 0.95, delay: 0.95, ease: "easeOut" }}
              className="absolute start-[27%] top-[27%] h-10 w-10 rounded-full border-2 border-brand-2"
              aria-hidden="true"
            />
            {/* لوگوی رسمی — ظهور در قلب حلقه */}
            <motion.img
              src="/brand/ravand-logo.png" alt=""
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.42, delay: 0.62, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 m-auto h-16 w-16 object-contain dark:hidden md:h-[72px] md:w-[72px]"
            />
            <motion.img
              src="/brand/ravand-logo-light.png" alt=""
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.42, delay: 0.62, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 m-auto hidden h-16 w-16 object-contain dark:block md:h-[72px] md:w-[72px]"
            />
          </div>

          {/* ── نام برند — تزئینی، نه h1: صفحهٔ زیرش h1 خودش را دارد و
                دو h1 هم‌زمان هم برای screen reader و هم برای SEO بد است ── */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.92, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 text-[30px] font-black text-heading md:text-[36px]"
          >
            فبلب روند
          </motion.div>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 1.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-2 text-[14px] font-medium text-muted-foreground"
          >
            طراحی مهندسی و ساخت دیجیتال
          </motion.p>

          {/* خط گرادیان برند */}
          <motion.span
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 170, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.9, ease: "easeInOut" }}
            className="mt-6 h-[3px] rounded-full"
            style={{ background: "linear-gradient(to left, var(--brand), var(--brand-2))" }}
            aria-hidden="true"
          />

          {/* امضای فنی */}
          <motion.p
            initial={{ opacity: 0, letterSpacing: "0.1em" }}
            animate={{ opacity: 1, letterSpacing: "0.32em" }}
            transition={{ duration: 0.8, delay: 1.22, ease: "easeOut" }}
            className="mt-7 font-mono text-[10px] uppercase text-muted-foreground/70"
            dir="ltr"
          >
            Ravand Fablab — Zahedan
          </motion.p>

          {/* راهنمای رد شدن */}
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4, duration: 0.45 }}
            className="absolute bottom-8 text-[11px] text-muted-foreground/60"
          >
            برای رد کردن کلیک کنید
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
