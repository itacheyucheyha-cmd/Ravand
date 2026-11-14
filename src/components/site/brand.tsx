"use client";

import { href } from "@/lib/router";

/**
 * نشان برند — علامت هندسی «نقطهٔ صفر» ماشین‌کاری:
 * مربع با یک مربع نارنجی آفست‌شده (مبدأ مختصات دستگاه).
 */
export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <a
      href={href("/")}
      className="flex items-center gap-3"
      aria-label="فبلب روند — صفحهٔ اصلی"
    >
      <span className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] border border-line-strong bg-surface-2">
        <span className="absolute h-2.5 w-2.5 rounded-[2px] bg-brand" style={{ top: 6, insetInlineEnd: 6 }} />
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M2 14 L14 2" stroke="#3d3d3d" strokeWidth="1.5" />
          <path d="M2 14 L8 14" stroke="#e85d26" strokeWidth="1.5" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="text-[17px] font-bold text-heading">فبلب روند</span>
          <span className="mt-1 text-[10.5px] text-muted-foreground">کارگاه ساخت دیجیتال</span>
        </span>
      )}
    </a>
  );
}
