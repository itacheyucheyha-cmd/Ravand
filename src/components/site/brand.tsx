"use client";

import { A } from "@/components/site/ui";

/**
 * نشان برند — لوگوی رسمی «روند» (مونولاین سبز + نقطهٔ کارامل)
 * نسخهٔ سبز اصلی برای تم روشن، نسخهٔ روشن برای تم تاریک.
 */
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
        {/* درخشش هاور */}
        <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-l from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" aria-hidden="true" />
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className={`${title} font-extrabold tracking-tight text-heading`}>فبلب روند</span>
          <span className="mt-1.5 text-[10.5px] font-medium text-muted-foreground">کارگاه ساخت دیجیتال</span>
        </span>
      )}
    </A>
  );
}
