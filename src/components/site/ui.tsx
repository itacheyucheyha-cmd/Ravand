"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { formatMoney } from "@/lib/format";
import { REQUEST_STAGES, ORDER_STATUS, PAYMENT_STATUS, WORK_STATUS, PRIORITY, MACHINE_STATUS, PROJECT_STATUS, REG_STATUS, CONTACT_STATUS, COURSE_STATUS } from "@/lib/labels";

/* ── بخش صفحه ── */
export function Section({
  kicker, title, sub, action, children, className = "", id,
}: {
  kicker?: string;
  title?: string;
  sub?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={`section ${className}`}>
      <div className="container-site">
        {(kicker || title) && (
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-10">
            <div>
              {kicker && <p className="kicker">{kicker}</p>}
              {title && <h2 className="sec-title mt-2">{title}</h2>}
              {sub && <p className="sec-sub">{sub}</p>}
            </div>
            {action && <div className="shrink-0">{action}</div>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

/* ── سربرگ صفحهٔ داخلی ── */
export function PageHead({
  kicker, title, lead, children,
}: {
  kicker?: string;
  title: string;
  lead?: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-head">
      <div className="container-site">
        {kicker && <p className="kicker">{kicker}</p>}
        <h1 className="page-title mt-2">{title}</h1>
        {lead && <p className="page-lead">{lead}</p>}
        {children}
      </div>
    </div>
  );
}

/* ── چیپ کد (لاتین، mono) ── */
export function CodeChip({ code, className = "" }: { code: string; className?: string }) {
  return <span className={`code-chip ${className}`}>{code}</span>;
}

/* ── مبلغ ── */
export function Money({ value, unit = "تومان", className = "" }: { value: number; unit?: string; className?: string }) {
  return (
    <span className={`num ${className}`}>
      {formatMoney(value)} {unit && <span className="text-muted-foreground">{unit}</span>}
    </span>
  );
}

/* ── وضعیت با مربع رنگی ── */
const STATUS_COLORS: Record<string, string> = {
  // پرداخت و سفارش
  PENDING: "bg-warn", PENDING_PAYMENT: "bg-warn",
  PAID: "bg-ok", PROCESSING: "bg-warn", SHIPPED: "bg-info", DELIVERED: "bg-ok",
  DRAFT: "bg-[#666]", CANCELED: "bg-err", FAILED: "bg-err",
  // درخواست
  NEW: "bg-warn", CONTACTED: "bg-info", DFM_REVIEW: "bg-info", QUOTED: "bg-info",
  NEGOTIATION: "bg-info", WON: "bg-ok", LOST: "bg-err", ON_HOLD: "bg-[#666]",
  // کارتابل
  OPEN: "bg-warn", IN_PROGRESS: "bg-info", DONE: "bg-ok",
  // ماشین
  OPERATIONAL: "bg-ok", IDLE: "bg-[#666]", MAINTENANCE: "bg-warn", DOWN: "bg-err",
  // پروژه
  DESIGN: "bg-info", UNDER_REVIEW: "bg-info", PROTOTYPING: "bg-warn", QC: "bg-info",
  // سایر
  CONFIRMED: "bg-ok", WAITLIST: "bg-warn", READ: "bg-[#666]", HANDLED: "bg-ok",
  OPEN_COURSE: "bg-ok", RUNNING: "bg-info", FULL: "bg-warn", DONE_C: "bg-[#666]",
  URGENT: "bg-err", HIGH: "bg-warn", NORMAL: "bg-[#666]", LOW: "bg-[#666]",
};

const LABEL_MAPS: Record<string, Record<string, string>> = {
  request: REQUEST_STAGES, order: ORDER_STATUS, payment: PAYMENT_STATUS,
  work: WORK_STATUS, priority: PRIORITY, machine: MACHINE_STATUS, project: PROJECT_STATUS,
  reg: REG_STATUS, contact: CONTACT_STATUS, course: COURSE_STATUS,
};

export function StatusChip({ value, kind = "request", className = "" }: { value: string; kind?: keyof typeof LABEL_MAPS; className?: string }) {
  const labels = LABEL_MAPS[kind] ?? {};
  return (
    <span className={`chip ${className}`}>
      <span className={`status-sq ${STATUS_COLORS[value] ?? "bg-[#666]"}`} />
      {labels[value] ?? value}
    </span>
  );
}

/* ── جدول مشخصات کاتالوگ ── */
export function SpecTable({ rows }: { rows: [string, string | undefined | null][] }) {
  const valid = rows.filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== "");
  if (valid.length === 0) return null;
  return (
    <dl className="spec-table">
      {valid.map(([k, v]) => (
        <div key={k} className="contents">
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ── تصویر با قاب فنی ── */
export function Figure({
  src, alt, caption, ratio = "aspect-[16/10]", className = "",
}: {
  src: string; alt: string; caption?: string; ratio?: string; className?: string;
}) {
  if (!src) return null;
  return (
    <figure className={`overflow-hidden rounded-[4px] border border-line bg-surface-2 ${className}`}>
      <div className={`${ratio} overflow-hidden`}>
        { }
        <img src={src} alt={alt} className="h-full w-full object-cover" loading="lazy" />
      </div>
      {caption && (
        <figcaption className="border-t border-line px-3 py-2 text-[11.5px] leading-5 text-muted-foreground">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/* ── حالت خالی ── */
export function Empty({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="rounded-[4px] border border-dashed border-line-strong bg-surface-2/40 px-6 py-12 text-center">
      <p className="font-bold text-heading">{title}</p>
      {sub && <p className="mt-2 text-[13px] text-muted-foreground">{sub}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

/* ── بارگذاری ── */
export function Loading({ label = "در حال بارگذاری…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-[13px] text-muted-foreground" role="status">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-line-strong border-t-brand" aria-hidden="true" />
      {label}
    </div>
  );
}

/* ── خطا ── */
export function ErrorBox({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div className="rounded-[4px] border border-err/40 bg-err/5 px-4 py-3 text-[13px] text-err" role="alert">
      {message}
      {retry && (
        <button type="button" onClick={retry} className="mr-3 font-bold underline underline-offset-4">
          تلاش دوباره
        </button>
      )}
    </div>
  );
}

/* ── لینک داخلی هش ── */
export function A({ to, children, className = "" }: { to: string; children: ReactNode; className?: string }) {
  return (
    <Link href={to.startsWith("#") ? to : `#${to}`} className={className} onClick={(e) => {
      if (to === (location.hash.replace(/^#/, "") || "/")) {
        e.preventDefault();
        window.dispatchEvent(new HashChangeEvent("hashchange"));
      }
    }}>
      {children}
    </Link>
  );
}

/* ── فیلد فرم ── */
export function Field({
  label, hint, error, children, required,
}: {
  label: string; hint?: string; error?: string; children: ReactNode; required?: boolean;
}) {
  return (
    <div>
      <label className="field-label">
        {label}
        {required && <span className="text-brand"> *</span>}
      </label>
      {children}
      {hint && !error && <p className="field-hint">{hint}</p>}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

/* ── رندر متن مقاله (مارک‌دان سبک) ── */
export function RichText({ body }: { body: string }) {
  const blocks = body.split("\n").filter((l) => l.trim() !== "");
  const out: ReactNode[] = [];
  let list: string[] = [];
  const flushList = (key: string) => {
    if (list.length) {
      out.push(
        <ul key={key} className="my-4 list-disc space-y-2 ps-6 text-[14.5px] leading-[1.9] text-foreground">
          {list.map((li, i) => <li key={i}>{inline(li)}</li>)}
        </ul>,
      );
      list = [];
    }
  };
  blocks.forEach((line, i) => {
    if (line.startsWith("- ")) {
      list.push(line.slice(2));
      return;
    }
    flushList(`l-${i}`);
    if (line.startsWith("### ")) {
      out.push(<h3 key={i} className="mt-8 mb-3 text-[18px] font-bold text-heading">{line.slice(4)}</h3>);
    } else if (line.startsWith("## ")) {
      out.push(<h2 key={i} className="mt-10 mb-4 text-[22px] font-bold text-heading">{line.slice(3)}</h2>);
    } else {
      out.push(<p key={i} className="my-3 text-[14.5px] leading-[2] text-foreground">{inline(line)}</p>);
    }
  });
  flushList("l-end");
  return <div>{out}</div>;
}

function inline(text: string): ReactNode {
  // **بولد**
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) =>
    p.startsWith("**") && p.endsWith("**")
      ? <strong key={i} className="font-bold text-heading">{p.slice(2, -2)}</strong>
      : <span key={i}>{p}</span>,
  );
}

/* ── دکمهٔ لینکی ── */
export function LinkButton({ to, children, variant = "primary", className = "" }: {
  to: string; children: ReactNode; variant?: "primary" | "outline" | "ghost"; className?: string;
}) {
  const styles = {
    primary: "bg-brand text-[#180d06] hover:bg-brand-strong font-bold",
    outline: "border border-line-strong text-heading hover:bg-surface-2 font-bold",
    ghost: "text-brand hover:text-brand-strong font-bold",
  } as const;
  return (
    <A to={to} className={`inline-flex min-h-11 items-center justify-center rounded-[4px] px-5 text-[13.5px] transition-colors ${styles[variant]} ${className}`}>
      {children}
    </A>
  );
}

/* ── monogram اعضای تیم ── */
export function Monogram({ name, size = 48 }: { name: string; size?: number }) {
  const initials = name.replace(/^(دکتر|مهندس|سرکار)\s+/, "").split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join(" ‌");
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-[4px] border border-line-strong bg-surface-2 font-bold text-brand"
      style={{ width: size, height: size, fontSize: size * 0.34 }}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

/* ── عدد فارسی ── */
export function FaNum({ value }: { value: number }) {
  return <span className="num">{formatMoney(value)}</span>;
}

/* ── toast helper for form errors ── */
export function useFormDisabled() {
  const [disabled, setDisabled] = useState(false);
  return { disabled, setDisabled };
}
