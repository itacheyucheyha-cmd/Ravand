"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, animate, useInView } from "framer-motion";
import { formatMoney } from "@/lib/format";
import { navigate, href } from "@/lib/router";
import { REQUEST_STAGES, ORDER_STATUS, PAYMENT_STATUS, WORK_STATUS, PRIORITY, MACHINE_STATUS, PROJECT_STATUS, REG_STATUS, CONTACT_STATUS, COURSE_STATUS } from "@/lib/labels";
import { Box, AlertCircle } from "@/components/site/icons";

const EASE = [0.22, 1, 0.36, 1] as const;

/* ── ظهور هنگام اسکرول ── */
export function Reveal({ children, delay = 0, y = 26, className = "" }: {
  children: ReactNode; delay?: number; y?: number; className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ── چیدمان پلکانی ── */
export function Stagger({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-40px" }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } } }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 22 },
        show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ── شمارندهٔ متحرک ── */
export function Counter({ value, suffix = "", className = "" }: { value: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-30px" });
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 1.5,
      ease: "easeOut",
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value]);
  return <span ref={ref} className={`num ${className}`}>{new Intl.NumberFormat("fa-IR").format(display)}{suffix}</span>;
}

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
          <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-12">
            <div>
              {kicker && <p className="kicker">{kicker}</p>}
              {title && <h2 className="sec-title mt-3 text-balance">{title}</h2>}
              {sub && <p className="sec-sub">{sub}</p>}
            </div>
            {action && <div className="shrink-0">{action}</div>}
          </Reveal>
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
      <HeadDeco />
      <div className="container-site">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: EASE }}>
          {kicker && <p className="kicker">{kicker}</p>}
          <h1 className="page-title mt-4 text-balance">{title}</h1>
          {lead && <p className="page-lead">{lead}</p>}
          {children}
        </motion.div>
      </div>
    </div>
  );
}

/* ── تزئین فنی سربرگ — پرکردن نیمهٔ خالی با نقشهٔ برداری ── */
function HeadDeco() {
  return (
    <svg className="page-head-deco" viewBox="0 0 400 300" fill="none" aria-hidden="true">
      {/* دایره‌های هدف‌گیر */}
      <circle cx="200" cy="150" r="132" stroke="var(--brand)" strokeOpacity="0.14" strokeWidth="1.4" />
      <circle cx="200" cy="150" r="96" stroke="var(--brand)" strokeOpacity="0.2" strokeWidth="1.2" strokeDasharray="3 7" />
      <circle cx="200" cy="150" r="58" stroke="var(--brand-2)" strokeOpacity="0.3" strokeWidth="1.4" />
      {/* خطوط صلیب */}
      <path d="M200 4v44M200 252v44M30 150h44M326 150h44" stroke="var(--brand)" strokeOpacity="0.22" strokeWidth="1.2" strokeDasharray="12 4 2 4" />
      {/* چرخ‌دندهٔ مرکزی */}
      <g stroke="var(--brand)" strokeOpacity="0.5" strokeWidth="2" strokeLinejoin="round" className="page-deco-spin">
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i * 30 * Math.PI) / 180;
          return (
            <line
              key={i}
              x1={200 + 40 * Math.cos(a)} y1={150 + 40 * Math.sin(a)}
              x2={200 + 52 * Math.cos(a)} y2={150 + 52 * Math.sin(a)}
            />
          );
        })}
      </g>
      <circle cx="200" cy="150" r="40" stroke="var(--brand)" strokeOpacity="0.5" strokeWidth="2.4" />
      <circle cx="200" cy="150" r="15" stroke="var(--brand-2)" strokeOpacity="0.55" strokeWidth="2" />
      <circle cx="200" cy="150" r="4.5" fill="var(--brand)" fillOpacity="0.65" />
      {/* مدار بیرونی با نقطهٔ متحرک */}
      <circle cx="200" cy="150" r="132" stroke="transparent" />
      <g className="page-deco-orbit">
        <circle cx="200" cy="18" r="5.5" fill="var(--brand-2)" fillOpacity="0.85" />
        <circle cx="200" cy="18" r="10" stroke="var(--brand-2)" strokeOpacity="0.4" strokeWidth="1.2" />
      </g>
      {/* نشان‌های اندازه‌گذاری */}
      <g stroke="var(--muted-foreground)" strokeOpacity="0.4" strokeWidth="1">
        <path d="M36 262h84M36 256v12M120 256v12" />
        <path d="M300 40h64M300 34v12M364 34v12" />
      </g>
      <text x="78" y="284" fontSize="10.5" textAnchor="middle" fill="var(--muted-foreground)" fillOpacity="0.75" fontFamily="var(--font-mono, monospace)">⌀82.0</text>
      <text x="332" y="24" fontSize="10.5" textAnchor="middle" fill="var(--muted-foreground)" fillOpacity="0.75" fontFamily="var(--font-mono, monospace)">Ra 1.6</text>
      {/* ربع‌ها */}
      <text x="200" y="14" fontSize="9.5" textAnchor="middle" fill="var(--brand)" fillOpacity="0.6" fontFamily="var(--font-mono, monospace)">0°</text>
      <text x="200" y="296" fontSize="9.5" textAnchor="middle" fill="var(--brand)" fillOpacity="0.6" fontFamily="var(--font-mono, monospace)">180°</text>
    </svg>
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
      {formatMoney(value)} {unit && <span className="text-[0.82em] font-medium text-muted-foreground">{unit}</span>}
    </span>
  );
}

/* ── وضعیت — قرص رنگی با نقطه ── */
type Tone = "ok" | "warn" | "err" | "info" | "neutral" | "brand";
const TONE_CLASS: Record<Tone, string> = {
  ok: "border-ok/25 bg-ok-subtle text-ok",
  warn: "border-warn/30 bg-warn-subtle text-warn",
  err: "border-err/25 bg-err-subtle text-err",
  info: "border-info/25 bg-info-subtle text-info",
  neutral: "border-line bg-surface-2 text-muted-foreground",
  brand: "border-brand/25 bg-brand-subtle text-brand",
};
const TONE_DOT: Record<Tone, string> = {
  ok: "bg-ok", warn: "bg-warn", err: "bg-err", info: "bg-info", neutral: "bg-muted-foreground", brand: "bg-brand",
};

const STATUS_TONES: Record<string, Tone> = {
  // سفارش
  DRAFT: "neutral", PENDING_PAYMENT: "warn", PAID: "ok", PROCESSING: "info",
  SHIPPED: "info", DELIVERED: "ok", CANCELED: "err",
  // پرداخت
  FAILED: "err",
  // درخواست
  NEW: "warn", CONTACTED: "info", DFM_REVIEW: "info", QUOTED: "brand",
  NEGOTIATION: "info", WON: "ok", LOST: "err", ON_HOLD: "neutral",
  // کارتابل
  OPEN: "warn", IN_PROGRESS: "info", DONE: "ok",
  // ماشین
  OPERATIONAL: "ok", IDLE: "neutral", MAINTENANCE: "warn", DOWN: "err",
  // پروژه
  DESIGN: "info", UNDER_REVIEW: "info", PROTOTYPING: "warn", QC: "info",
  // ثبت‌نام دوره
  CONFIRMED: "ok", WAITLIST: "warn",
  // پیام
  READ: "neutral", HANDLED: "ok",
  // دوره
  OPEN_COURSE: "ok", RUNNING: "info", FULL: "warn", DONE_C: "neutral",
  // اولویت
  URGENT: "err", HIGH: "warn", NORMAL: "neutral", LOW: "neutral",
};

const LABEL_MAPS: Record<string, Record<string, string>> = {
  request: REQUEST_STAGES, order: ORDER_STATUS, payment: PAYMENT_STATUS,
  work: WORK_STATUS, priority: PRIORITY, machine: MACHINE_STATUS, project: PROJECT_STATUS,
  reg: REG_STATUS, contact: CONTACT_STATUS, course: COURSE_STATUS,
};

export function StatusChip({ value, kind = "request", className = "", live = false }: { value: string; kind?: keyof typeof LABEL_MAPS; className?: string; live?: boolean }) {
  const labels = LABEL_MAPS[kind] ?? {};
  const tone = STATUS_TONES[value] ?? "neutral";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-bold ${TONE_CLASS[tone]} ${className} ${live ? "status-live" : ""}`}>
      <span className={`status-sq ${TONE_DOT[tone]}`} aria-hidden="true" />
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

/* ── تصویر با قاب ── */
export function Figure({
  src, alt, caption, ratio = "aspect-[16/10]", className = "",
}: {
  src: string; alt: string; caption?: string; ratio?: string; className?: string;
}) {
  const [loaded, setLoaded] = useState(false);
  if (!src) return null;
  return (
    <figure className={`group overflow-hidden rounded-2xl border border-line bg-card shadow-sm ${className}`}>
      <div className={`relative ${ratio} overflow-hidden bg-surface-2`}>
        {!loaded && <div className="skeleton-box absolute inset-0 rounded-none" aria-hidden="true" />}
        <img
          src={src}
          alt={alt}
          onLoad={() => setLoaded(true)}
          className={`h-full w-full object-cover transition-all duration-500 group-hover:scale-[1.04] ${loaded ? "opacity-100" : "opacity-0"}`}
          loading="lazy"
        />
      </div>
      {caption && (
        <figcaption className="border-t border-line bg-surface-2/50 px-4 py-2.5 text-[11.5px] leading-5 text-muted-foreground">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/* ── حالت خالی ── */
export function Empty({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line-strong bg-surface-2/40 px-6 py-14 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-subtle text-brand" aria-hidden="true">
        <Box size={26} />
      </span>
      <p className="mt-4 font-extrabold text-heading">{title}</p>
      {sub && <p className="mt-2 max-w-sm text-[13px] leading-6 text-muted-foreground">{sub}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ── بارگذاری — چرخ‌دندهٔ روند ── */
export function Loading({ label = "در حال بارگذاری…" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20" role="status">
      <span className="relative inline-flex h-12 w-12">
        <svg className="h-12 w-12 animate-spin" viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="15.5" stroke="var(--line)" strokeWidth="3.5" fill="none" />
          <path d="M20 4.5a15.5 15.5 0 0 1 15.5 15.5" stroke="var(--brand)" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </svg>
        <span className="absolute inset-0 m-auto h-2.5 w-2.5 rounded-full bg-brand-2" aria-hidden="true" />
      </span>
      {label && <span className="text-[13px] font-medium text-muted-foreground">{label}</span>}
    </div>
  );
}

/* ── خطا ── */
export function ErrorBox({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-err/30 bg-err-subtle px-4 py-3.5 text-[13px] font-medium text-err" role="alert">
      <AlertCircle size={18} className="mt-0.5 shrink-0" />
      <span className="flex-1">{message}</span>
      {retry && (
        <button type="button" onClick={retry} className="shrink-0 rounded-lg border border-err/30 px-3 py-1 text-[12px] font-bold transition-colors hover:bg-err/10">
          تلاش دوباره
        </button>
      )}
    </div>
  );
}

/* ── لینک داخلی هش — تک‌کلیک قطعی ── */
export function A({ to, children, className = "", onClick, ariaLabel }: {
  to: string; children: ReactNode; className?: string; onClick?: (e: React.MouseEvent) => void; ariaLabel?: string;
}) {
  return (
    <a
      href={href(to)}
      className={className}
      aria-label={ariaLabel}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        navigate(to);
      }}
    >
      {children}
    </a>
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
        {required && <span className="text-err"> *</span>}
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
        <ul key={key} className="my-4 list-disc space-y-2 ps-6 text-[14.5px] leading-[1.95] text-foreground marker:text-brand">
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
      out.push(<h3 key={i} className="mt-8 mb-3 text-[18px] font-extrabold text-heading">{line.slice(4)}</h3>);
    } else if (line.startsWith("## ")) {
      out.push(<h2 key={i} className="mt-10 mb-4 text-[22px] font-extrabold text-heading">{line.slice(3)}</h2>);
    } else {
      out.push(<p key={i} className="my-3.5 text-[14.5px] leading-[2.1] text-foreground">{inline(line)}</p>);
    }
  });
  flushList("l-end");
  return <div>{out}</div>;
}

function inline(text: string): ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) =>
    p.startsWith("**") && p.endsWith("**")
      ? <strong key={i} className="font-bold text-heading">{p.slice(2, -2)}</strong>
      : <span key={i}>{p}</span>,
  );
}

/* ── دکمهٔ لینکی ── */
export function LinkButton({ to, children, variant = "primary", className = "" }: {
  to: string; children: ReactNode; variant?: "primary" | "outline" | "ghost" | "soft"; className?: string;
}) {
  const styles = {
    primary: "btn-primary",
    outline: "btn-outline",
    soft: "btn-soft",
    ghost: "btn-ghost !shadow-none",
  } as const;
  return (
    <A to={to} className={`${styles[variant]} ${className}`}>{children}</A>
  );
}

/* ── monogram اعضای تیم ── */
export function Monogram({ name, size = 52 }: { name: string; size?: number }) {
  const initials = name.replace(/^(دکتر|مهندس|سرکار)\s+/, "").split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join(" ‌");
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-2xl font-extrabold text-primary-foreground shadow-md"
      style={{
        width: size, height: size, fontSize: size * 0.34,
        background: "linear-gradient(135deg, var(--brand) 0%, var(--brand-strong) 60%, var(--brand-2) 140%)",
      }}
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

/* ═════════════════ المان‌های خلاقانهٔ صنعتی ═════════════════ */

/** نقشهٔ فنی متحرک — قطعه که خط‌به‌خط «ماشین‌کاری» می‌شود */
export function BlueprintDraw({ className = "", delay = 0.3 }: { className?: string; delay?: number }) {
  const draw = (i: number) => ({
    initial: { pathLength: 0, opacity: 0 },
    whileInView: { pathLength: 1, opacity: 1 },
    viewport: { once: true },
    transition: { pathLength: { duration: 1.4, delay: delay + i * 0.35, ease: "easeInOut" as const }, opacity: { duration: 0.3, delay: delay + i * 0.35 } },
  });
  return (
    <svg viewBox="0 0 420 320" fill="none" className={className} aria-hidden="true">
      {/* بدنهٔ فلنج */}
      <motion.path d="M210 40 a120 120 0 1 0 0.1 0" stroke="var(--brand)" strokeWidth="2" strokeDasharray="6 5" {...draw(0)} />
      <motion.circle cx="210" cy="160" r="72" stroke="var(--brand)" strokeWidth="2.5" {...draw(1)} />
      <motion.circle cx="210" cy="160" r="34" stroke="var(--brand-2)" strokeWidth="2" {...draw(2)} />
      {/* سوراخ‌های پیچ */}
      {[0, 60, 120, 180, 240, 300].map((deg, i) => {
        const rad = (deg * Math.PI) / 180;
        const x = 210 + 96 * Math.cos(rad);
        const y = 160 + 96 * Math.sin(rad);
        return <motion.circle key={i} cx={x} cy={y} r="9" stroke="var(--brand)" strokeWidth="1.8" {...draw(3 + i * 0.12)} />;
      })}
      {/* خطوط مرکز */}
      <motion.path d="M210 22v40M210 258v40M72 160h40M308 160h40" stroke="var(--muted-foreground)" strokeWidth="1" strokeDasharray="10 4 2 4" {...draw(2.5)} />
      {/* مسیر ابزار — موج‌دار */}
      <motion.path
        d="M60 285 C 120 285, 130 245, 175 245 S 240 285, 300 285 S 355 255, 375 250"
        stroke="var(--brand-2)"
        strokeWidth="2.5"
        strokeLinecap="round"
        {...draw(5)}
      />
      {/* نوک ابزار */}
      <motion.g
        initial={{ opacity: 0, x: 30, y: 285 }}
        whileInView={{ opacity: [0, 1, 1, 0.6], x: 315, y: 250 }}
        viewport={{ once: true }}
        transition={{ duration: 2.6, delay: delay + 1.6, ease: "easeInOut" }}
      >
        <circle cx="0" cy="0" r="7" fill="var(--brand-2)" opacity="0.9" />
        <path d="M-4 -1l4 6 4-6" stroke="var(--background)" strokeWidth="1.6" fill="none" />
      </motion.g>
      {/* اندازه‌گذاری */}
      <motion.path d="M138 300h144M138 294v12M282 294v12" stroke="var(--muted-foreground)" strokeWidth="1" {...draw(4)} />
      <motion.text x="210" y="315" textAnchor="middle" fontSize="11" fill="var(--muted-foreground)" fontFamily="var(--font-mono)" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: delay + 1.9 }}>⌀192.0 ±0.05</motion.text>
    </svg>
  );
}

/** گوشه‌های فنی — قاب چهارگوش صنعتی برای کارت‌های ویژه */
export function TechCorners({ className = "", color = "var(--brand)" }: { className?: string; color?: string }) {
  const c = "absolute h-4 w-4 border-[2.5px]";
  return (
    <span className={`pointer-events-none ${className}`} aria-hidden="true">
      <span className={`${c} border-t-0 border-s-0`} style={{ borderColor: color, top: -1, right: -1 }} />
      <span className={`${c} border-t-0 border-e-0`} style={{ borderColor: color, top: -1, left: -1 }} />
      <span className={`${c} border-b-0 border-s-0`} style={{ borderColor: color, bottom: -1, right: -1 }} />
      <span className={`${c} border-b-0 border-e-0`} style={{ borderColor: color, bottom: -1, left: -1 }} />
    </span>
  );
}

/** نوار کیفیت متحرک — وضعیت زندهٔ دستگاه */
export function LiveBar({ label, value, unit = "٪" }: { label: string; value: number; unit?: string }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
        <span className="text-muted-foreground">{label}</span>
        <span className="num font-black text-brand">
          <Counter value={value} suffix={unit} />
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-surface-3">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: `${value}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="relative h-full overflow-hidden rounded-full"
          style={{ background: "linear-gradient(to left, var(--brand), var(--brand-2))" }}
        >
          <span className="absolute inset-0 -translate-x-full bg-gradient-to-l from-transparent via-white/35 to-transparent" style={{ animation: "rv-shine 2.4s ease infinite" }} aria-hidden="true" />
        </motion.div>
      </div>
    </div>
  );
}
