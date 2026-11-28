"use client";

/**
 * ═══════════════════════════════════════════════════════════
 * کتابخانهٔ تزئین‌های فنی سربرگ — یک طرح اختصاصی برای هر بخش
 * همهٔ رنگ‌ها از توکن‌های تم (brand / brand-2 / muted) می‌آیند
 * تا در تم روشن/تاریک و هر پالت سازمانی سالم رندر شوند.
 * ═══════════════════════════════════════════════════════════
 */
import { motion } from "framer-motion";
import type { ReactElement } from "react";

const MONO = "var(--font-mono, monospace)";
const DIM = "var(--muted-foreground)";
const BRAND = "var(--brand)";
const BRAND2 = "var(--brand-2)";

/* ── کمکی‌های انیمیشن ── */
const draw = (i: number, delay = 0.2, dur = 1.1) => ({
  initial: { pathLength: 0, opacity: 0 },
  whileInView: { pathLength: 1, opacity: 1 },
  viewport: { once: true },
  transition: {
    pathLength: { duration: dur, delay: delay + i * 0.26, ease: "easeInOut" as const },
    opacity: { duration: 0.25, delay: delay + i * 0.26 },
  },
});
const fadeIn = (delay: number) => ({
  initial: { opacity: 0 },
  whileInView: { opacity: 1 },
  viewport: { once: true },
  transition: { duration: 0.7, delay },
});
const Dim = ({ x1, y1, x2, y2, label, lx, ly }: { x1: number; y1: number; x2: number; y2: number; label: string; lx: number; ly: number }) => (
  <g stroke={DIM} strokeOpacity="0.4" strokeWidth="1">
    <motion.path d={`M${x1} ${y1}h${x2 - x1}M${x1} ${y1 - 5}v10M${x2} ${y2 - 5}v10`} {...draw(3, 0.3, 0.6)} />
    <motion.text x={lx} y={ly} fontSize="10.5" textAnchor="middle" fill={DIM} fillOpacity="0.75" stroke="none" fontFamily={MONO} {...fadeIn(1.2)}>{label}</motion.text>
  </g>
);
export type FrameProps = { plain?: boolean; className?: string };
const Frame = ({ children, plain = false, className = "" }: FrameProps & { children: React.ReactNode }) => (
  <svg viewBox="0 0 400 300" fill="none" aria-hidden="true" className={plain ? className : `page-head-deco ${className}`}>{children}</svg>
);

/* ═══════════════════ ۱. پیش‌فرض — فلنج و هدف‌گیر (طرح اصلی) ═══════════════════ */
function FlangeDeco(p: FrameProps = {}) {
  return (
    <Frame {...p}>
      <circle cx="200" cy="150" r="132" stroke={BRAND} strokeOpacity="0.14" strokeWidth="1.4" />
      <circle cx="200" cy="150" r="96" stroke={BRAND} strokeOpacity="0.2" strokeWidth="1.2" strokeDasharray="3 7" />
      <circle cx="200" cy="150" r="58" stroke={BRAND2} strokeOpacity="0.3" strokeWidth="1.4" />
      <path d="M200 4v44M200 252v44M30 150h44M326 150h44" stroke={BRAND} strokeOpacity="0.22" strokeWidth="1.2" strokeDasharray="12 4 2 4" />
      <g stroke={BRAND} strokeOpacity="0.5" strokeWidth="2" strokeLinejoin="round" className="deco-spin">
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i * 30 * Math.PI) / 180;
          return <line key={i} x1={200 + 40 * Math.cos(a)} y1={150 + 40 * Math.sin(a)} x2={200 + 52 * Math.cos(a)} y2={150 + 52 * Math.sin(a)} />;
        })}
      </g>
      <circle cx="200" cy="150" r="40" stroke={BRAND} strokeOpacity="0.5" strokeWidth="2.4" />
      <circle cx="200" cy="150" r="15" stroke={BRAND2} strokeOpacity="0.55" strokeWidth="2" />
      <circle cx="200" cy="150" r="4.5" fill={BRAND} fillOpacity="0.65" />
      <g className="deco-spin">
        <circle cx="200" cy="18" r="5.5" fill={BRAND2} fillOpacity="0.85" />
        <circle cx="200" cy="18" r="10" stroke={BRAND2} strokeOpacity="0.4" strokeWidth="1.2" />
      </g>
      <Dim x1={36} y1={262} x2={120} y2={262} label="⌀82.0" lx={78} ly={284} />
      <g stroke={DIM} strokeOpacity="0.4" strokeWidth="1"><path d="M300 40h64M300 34v12M364 34v12" /></g>
      <motion.text x="332" y="24" fontSize="10.5" textAnchor="middle" fill={DIM} fillOpacity="0.75" fontFamily={MONO} {...fadeIn(1.3)}>Ra 1.6</motion.text>
    </Frame>
  );
}

/* ═══════════════════ ۲. خدمات — اسپیندل CNC و فِرِز ═══════════════════ */
function ServicesDeco(p: FrameProps = {}) {
  return (
    <Frame {...p}>
      {/* بدنهٔ اسپیندل */}
      <motion.path d="M158 34h84a12 12 0 0 1 12 12v44a12 12 0 0 1-12 12h-84a12 12 0 0 1-12-12V46a12 12 0 0 1 12-12z" stroke={BRAND} strokeOpacity="0.5" strokeWidth="2" {...draw(0)} />
      {/* پره‌های خنک‌کننده */}
      {[46, 60, 74, 88].map((y, i) => (
        <motion.path key={y} d={`M150 ${y}h100`} stroke={BRAND} strokeOpacity="0.22" strokeWidth="1.4" {...draw(0.5 + i * 0.1, 0.3, 0.5)} />
      ))}
      {/* کولت مخروطی */}
      <motion.path d="M186 102l-12 26h52l-12-26" stroke={BRAND2} strokeOpacity="0.55" strokeWidth="2" {...draw(1)} />
      {/* بدنهٔ فرِز */}
      <motion.path d="M198 128v84M228 128v84" stroke={BRAND} strokeOpacity="0.55" strokeWidth="2" {...draw(1.4)} />
      {/* شیارهای مارپیچ */}
      <g className="deco-march" stroke={BRAND2} strokeOpacity="0.5" strokeWidth="1.4" strokeDasharray="7 9">
        <path d="M199 134l27 12M199 152l27 12M199 170l27 12M199 188l27 12" />
      </g>
      {/* نوک ابزار */}
      <motion.path d="M198 212l15 20h-30z" stroke={BRAND2} strokeOpacity="0.65" strokeWidth="1.8" {...draw(2)} />
      {/* مسیر تراش موج‌دار */}
      <motion.path d="M60 258c40 0 48-26 86-26s52 22 92 22 58-20 102-24" stroke={BRAND} strokeOpacity="0.4" strokeWidth="2" strokeDasharray="5 5" {...draw(2.4)} />
      {/* تراشه‌ها */}
      {[[172, 246], [186, 236], [204, 244]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="2.6" fill={BRAND2} fillOpacity="0.55" className="deco-bob" style={{ animationDelay: `${i * 0.5}s` }} />
      ))}
      {/* نشانگر چرخش */}
      <g className="deco-spin-slow">
        <path d="M213 66a19 19 0 0 1 19 19" stroke={BRAND2} strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" />
        <path d="M232 76l2 10-10-1" stroke={BRAND2} strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      <Dim x1={70} y1={292} x2={356} y2={292} label="Toolpath — Climb" lx={213} ly={284} />
      <motion.text x="330" y="30" fontSize="10.5" textAnchor="middle" fill={DIM} fillOpacity="0.75" fontFamily={MONO} {...fadeIn(1.6)}>⌀12  S12000</motion.text>
    </Frame>
  );
}

/* ═══════════════════ ۳. فروشگاه — پیچ آلن و رزوه ═══════════════════ */
function ShopDeco(p: FrameProps = {}) {
  const hex = Array.from({ length: 6 }).map((_, i) => {
    const a = ((i * 60 + 30) * Math.PI) / 180;
    return `${(200 + 46 * Math.cos(a)).toFixed(1)} ${(96 + 46 * Math.sin(a)).toFixed(1)}`;
  }).join(" L");
  return (
    <Frame {...p}>
      {/* سر شش‌گوش */}
      <motion.path d={`M${hex} Z`} stroke={BRAND} strokeOpacity="0.5" strokeWidth="2" strokeLinejoin="round" {...draw(0)} />
      {/* سوراخ آلن */}
      <motion.path d="M200 78l14 8v18l-14 8-14-8V86z" stroke={BRAND2} strokeOpacity="0.6" strokeWidth="1.8" strokeLinejoin="round" {...draw(1)} />
      {/* ساقهٔ پیچ */}
      <motion.path d="M182 142v104M218 142v104" stroke={BRAND} strokeOpacity="0.5" strokeWidth="2" {...draw(0.8)} />
      {/* رزوه‌ها */}
      <g className="deco-march" stroke={BRAND} strokeOpacity="0.4" strokeWidth="1.4">
        {Array.from({ length: 8 }).map((_, i) => (
          <path key={i} d={`M182 ${152 + i * 12}l36 -7`} />
        ))}
      </g>
      {/* فک‌های کولیس */}
      <motion.path d="M144 170v58h14M256 170v58h-14" stroke={BRAND2} strokeOpacity="0.55" strokeWidth="2.4" strokeLinejoin="round" {...draw(2)} />
      {/* بدنهٔ کولیس */}
      <motion.path d="M144 170h112" stroke={BRAND2} strokeOpacity="0.35" strokeWidth="1.6" strokeDasharray="4 4" {...draw(2.4)} />
      {/* درجه‌بندی */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <path key={i} d={`M${150 + i * 14} 176v${i % 2 ? 4 : 7}`} stroke={DIM} strokeOpacity="0.4" strokeWidth="1" />
      ))}
      <g stroke={DIM} strokeOpacity="0.4" strokeWidth="1"><motion.path d="M296 142v104M291 142h10M291 246h10" {...draw(2.8, 0.2, 0.5)} /></g>
      <motion.text x="316" y="196" fontSize="10.5" textAnchor="middle" fill={DIM} fillOpacity="0.75" fontFamily={MONO} {...fadeIn(1.7)}>M12×1.75</motion.text>
      <motion.text x="106" y="290" fontSize="10.5" textAnchor="middle" fill={DIM} fillOpacity="0.75" fontFamily={MONO} {...fadeIn(1.9)}>12.9H — Alloy</motion.text>
    </Frame>
  );
}

/* ═══════════════════ ۴. نمونه‌کارها — ایمپلر ═══════════════════ */
function ProjectsDeco(p: FrameProps = {}) {
  return (
    <Frame {...p}>
      <circle cx="200" cy="150" r="112" stroke={BRAND} strokeOpacity="0.16" strokeWidth="1.4" strokeDasharray="3 7" />
      {/* پره‌های خمیده */}
      <g className="deco-spin-slow" stroke={BRAND} strokeOpacity="0.5" strokeWidth="2.2" strokeLinecap="round">
        {Array.from({ length: 7 }).map((_, i) => {
          const a = (i * (360 / 7) * Math.PI) / 180;
          const x1 = 200 + 30 * Math.cos(a), y1 = 150 + 30 * Math.sin(a);
          const x2 = 200 + 98 * Math.cos(a + 0.32), y2 = 150 + 98 * Math.sin(a + 0.32);
          const cx = 200 + 74 * Math.cos(a + 0.06), cy = 150 + 74 * Math.sin(a + 0.06);
          return <motion.path key={i} d={`M${x1.toFixed(1)} ${y1.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`} {...draw(0.4 + i * 0.12, 0.15, 0.7)} />;
        })}
      </g>
      {/* هاب مرکزی */}
      <circle cx="200" cy="150" r="26" stroke={BRAND2} strokeOpacity="0.55" strokeWidth="2.4" />
      <circle cx="200" cy="150" r="9" stroke={BRAND2} strokeOpacity="0.5" strokeWidth="1.8" />
      <circle cx="200" cy="150" r="3.4" fill={BRAND} fillOpacity="0.7" />
      {/* فلش جهت جریان */}
      <motion.path d="M320 96a128 128 0 0 1 8 62" stroke={BRAND2} strokeOpacity="0.5" strokeWidth="1.8" strokeLinecap="round" {...draw(2.6)} />
      <motion.path d="M326 166l4-11 7 8" stroke={BRAND2} strokeOpacity="0.5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...draw(2.9, 0.1, 0.3)} />
      <motion.path d="M78 206a128 128 0 0 1-6-58" stroke={BRAND2} strokeOpacity="0.35" strokeWidth="1.8" strokeLinecap="round" {...draw(2.7)} />
      <Dim x1={98} y1={284} x2={302} y2={284} label="⌀96.0 — 7 Blades" lx={200} ly={276} />
      <motion.text x="86" y="52" fontSize="10.5" fill={DIM} fillOpacity="0.75" fontFamily={MONO} {...fadeIn(2)}>Al 7075</motion.text>
    </Frame>
  );
}

/* ═══════════════════ ۵. جزئیات نمونه‌کار — نمایگر دوربین ═══════════════════ */
function CaseDeco(p: FrameProps = {}) {
  // براکت فوکوس: (x,y) گوشهٔ کادر است و dx/dy جهت باز شدن بازوها به سمت داخل.
  // نسخهٔ قبلی `h-${dx * 6}` بود که برای dx=-1 مسیر نامعتبر `h--6` می‌ساخت
  // و هر دو گوشهٔ سمت راست اصلاً رندر نمی‌شدند.
  const corner = (x: number, y: number, dx: number, dy: number) => {
    const a = 14, r = 4;
    return `M${x} ${y + dy * a}V${y + dy * r}Q${x} ${y} ${x + dx * r} ${y}H${x + dx * a}`;
  };
  return (
    <Frame {...p}>
      {/* لایه‌های عکس */}
      <motion.rect x="128" y="86" width="150" height="106" rx="10" stroke={BRAND} strokeOpacity="0.18" strokeWidth="1.4" {...draw(0)} />
      <motion.rect x="146" y="102" width="150" height="106" rx="10" stroke={BRAND} strokeOpacity="0.28" strokeWidth="1.6" {...draw(0.5)} />
      {/* قاب اصلی */}
      <motion.rect x="164" y="118" width="150" height="106" rx="10" stroke={BRAND} strokeOpacity="0.5" strokeWidth="2.2" {...draw(1)} />
      {/* خطوط پروژه داخل قاب */}
      <motion.path d="M164 186l38-34 26 22 30-40 56 62" stroke={BRAND2} strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...draw(1.8)} />
      {/* براکت‌های فوکوس */}
      <g stroke={BRAND2} strokeOpacity="0.65" strokeWidth="2.4" strokeLinecap="round">
        <motion.path d={corner(178, 132, 1, 1)} {...draw(2.2, 0.1, 0.5)} />
        <motion.path d={corner(300, 132, -1, 1)} {...draw(2.3, 0.1, 0.5)} />
        <motion.path d={corner(178, 210, 1, -1)} {...draw(2.4, 0.1, 0.5)} />
        <motion.path d={corner(300, 210, -1, -1)} {...draw(2.5, 0.1, 0.5)} />
      </g>
      {/* نقطهٔ REC */}
      <circle cx="182" cy="144" r="4.5" fill="#c0392b" fillOpacity="0.75" className="deco-blink" />
      {/* ساعت کد */}
      <motion.text x="292" y="148" fontSize="11" textAnchor="middle" fill={DIM} fillOpacity="0.7" fontFamily={MONO} {...fadeIn(2.4)}>04:12</motion.text>
      <Dim x1={164} y1={252} x2={314} y2={252} label="Case Study" lx={239} ly={244} />
      <motion.text x="110" y="60" fontSize="10.5" fill={DIM} fillOpacity="0.75" fontFamily={MONO} {...fadeIn(2.2)}>IMG_1405</motion.text>
    </Frame>
  );
}

/* ═══════════════════ ۶. آموزش — پرگار مهندسی ═══════════════════ */
function TrainingDeco(p: FrameProps = {}) {
  return (
    <Frame {...p}>
      {/* محور پرگار */}
      <motion.circle cx="200" cy="66" r="12" stroke={BRAND} strokeOpacity="0.55" strokeWidth="2.2" {...fadeIn(0.2)} />
      <circle cx="200" cy="66" r="4" fill={BRAND} fillOpacity="0.65" />
      {/* پایه‌ها */}
      <motion.path d="M200 74L142 216" stroke={BRAND} strokeOpacity="0.5" strokeWidth="2.2" strokeLinecap="round" {...draw(0)} />
      <motion.path d="M200 74L266 200" stroke={BRAND} strokeOpacity="0.5" strokeWidth="2.2" strokeLinecap="round" {...draw(0.6)} />
      {/* دستگیرهٔ میانی */}
      <motion.path d="M200 74v-26" stroke={BRAND2} strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" {...draw(1)} />
      <circle cx="200" cy="44" r="4.5" fill={BRAND2} fillOpacity="0.6" />
      {/* نوک سوزن و مداد */}
      <motion.path d="M142 216l-7 16h14z" stroke={BRAND2} strokeOpacity="0.6" strokeWidth="1.6" strokeLinejoin="round" {...draw(1.4)} />
      <motion.path d="M266 200l-6 14 12-2z" stroke={BRAND2} strokeOpacity="0.6" strokeWidth="1.6" strokeLinejoin="round" {...draw(1.6)} />
      {/* کمان رسم‌شده */}
      <motion.path d="M152 230a86 86 0 0 1 108-18" stroke={BRAND2} strokeOpacity="0.65" strokeWidth="2.6" strokeLinecap="round" {...draw(2, 0.3, 1.4)} />
      {/* زاویه */}
      <motion.path d="M176 116a44 44 0 0 1 22-14" stroke={DIM} strokeOpacity="0.5" strokeWidth="1.2" strokeDasharray="3 3" {...draw(2.6)} />
      <motion.text x="212" y="118" fontSize="11" fill={DIM} fillOpacity="0.75" fontFamily={MONO} {...fadeIn(2.4)}>65°</motion.text>
      {/* خط‌کش */}
      <g stroke={DIM} strokeOpacity="0.4" strokeWidth="1">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <path key={i} d={`M${70 + i * 30} 276v${i % 2 ? 5 : 9}`} />
        ))}
        <motion.path d="M70 276h240" {...draw(2.2, 0.2, 0.6)} />
      </g>
      <motion.text x="292" y="270" fontSize="10.5" fill={DIM} fillOpacity="0.75" fontFamily={MONO} {...fadeIn(2.6)}>R86</motion.text>
    </Frame>
  );
}

/* ═══════════════════ ۷. دانش‌نامه — قلم فنی ═══════════════════ */
function KnowledgeDeco(p: FrameProps = {}) {
  return (
    <Frame {...p}>
      {/* نوک قلم */}
      <motion.path d="M186 40c-16 26-30 62-38 96l50 30c14-28 26-62 32-96z" stroke={BRAND} strokeOpacity="0.5" strokeWidth="2" strokeLinejoin="round" {...draw(0)} />
      {/* دهانهٔ قلم */}
      <motion.path d="M186 40l-14 122 14 6 6-6-6-122" stroke={BRAND2} strokeOpacity="0" strokeWidth="1" {...draw(1)} />
      <motion.path d="M198 62l-22 96" stroke={BRAND2} strokeOpacity="0.55" strokeWidth="1.6" {...draw(1.2)} />
      <motion.circle cx="192" cy="86" r="4" stroke={BRAND2} strokeOpacity="0.6" strokeWidth="1.4" {...fadeIn(1.4)} />
      {/* بدنهٔ قلم */}
      <motion.path d="M204 76l86-40 20 34-92 44" stroke={BRAND} strokeOpacity="0.4" strokeWidth="1.8" strokeLinejoin="round" {...draw(1.6)} />
      {/* خط نوشته */}
      <motion.path d="M52 218c30-18 44 12 74-6s48 16 78-4 40 14 66-2" stroke={BRAND2} strokeOpacity="0.6" strokeWidth="2.4" strokeLinecap="round" {...draw(2.2, 0.2, 1.3)} />
      {/* خطوط مقاله */}
      <g stroke={DIM} strokeOpacity="0.32" strokeWidth="1.3">
        <motion.path d="M52 246h296" {...draw(2.6, 0.1, 0.5)} />
        <motion.path d="M52 262h220" {...draw(2.7, 0.1, 0.5)} />
      </g>
      {/* حباب ایده */}
      <g className="deco-bob">
        <circle cx="318" cy="70" r="14" stroke={BRAND2} strokeOpacity="0.4" strokeWidth="1.6" />
        <motion.path d="M310 70l6 6 12-12" stroke={BRAND2} strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...draw(2.9, 0.1, 0.4)} />
      </g>
      <motion.text x="112" y="196" fontSize="10.5" fill={DIM} fillOpacity="0.75" fontFamily={MONO} {...fadeIn(2.8)}>Tech-Note №47</motion.text>
    </Frame>
  );
}

/* ═══════════════════ ۸. تیم — شبکهٔ افراد ═══════════════════ */
function TeamDeco(p: FrameProps = {}) {
  const nodes: [number, number][] = [[200, 96], [120, 208], [280, 208]];
  return (
    <Frame {...p}>
      {/* اتصالات */}
      {nodes.map(([x, y], i) => (
        <motion.path key={i} d={`M200 150L${x} ${y}`} stroke={BRAND} strokeOpacity="0.3" strokeWidth="1.6" strokeDasharray="4 4" {...draw(0.4 + i * 0.2, 0.15, 0.6)} />
      ))}
      <motion.path d={`M${nodes[1][0]} ${nodes[1][1]}L${nodes[2][0]} ${nodes[2][1]}`} stroke={BRAND} strokeOpacity="0.3" strokeWidth="1.6" strokeDasharray="4 4" {...draw(1)} />
      {/* چرخ‌دندهٔ مرکزی */}
      <g stroke={BRAND} strokeOpacity="0.55" strokeWidth="2" className="deco-spin">
        {Array.from({ length: 10 }).map((_, i) => {
          const a = (i * 36 * Math.PI) / 180;
          return <line key={i} x1={200 + 26 * Math.cos(a)} y1={150 + 26 * Math.sin(a)} x2={200 + 36 * Math.cos(a)} y2={150 + 36 * Math.sin(a)} />;
        })}
      </g>
      <circle cx="200" cy="150" r="26" stroke={BRAND} strokeOpacity="0.55" strokeWidth="2.2" />
      <circle cx="200" cy="150" r="8" stroke={BRAND2} strokeOpacity="0.6" strokeWidth="1.8" />
      {/* افراد */}
      {nodes.map(([x, y], i) => (
        <g key={i}>
          <motion.circle cx={x} cy={y} r="24" stroke={BRAND} strokeOpacity="0.45" strokeWidth="2" {...draw(i * 0.5 + 1, 0.1, 0.6)} />
          <motion.circle cx={x} cy={y - 6} r="8" stroke={BRAND2} strokeOpacity="0.55" strokeWidth="1.6" {...fadeIn(1.4 + i * 0.2)} />
          <motion.path d={`M${x - 12} ${y + 12}a12 8 0 0 1 24 0`} stroke={BRAND2} strokeOpacity="0.55" strokeWidth="1.6" {...draw(1.5 + i * 0.2, 0.1, 0.5)} />
        </g>
      ))}
      {/* نقاط پالس روی اتصال */}
      {[[160, 123], [240, 179], [200, 208]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3.4" fill={BRAND2} fillOpacity="0.7" className="deco-blink" style={{ animationDelay: `${i * 0.7}s` }} />
      ))}
      <Dim x1={120} y1={262} x2={280} y2={262} label="12 Specialists" lx={200} ly={254} />
      <motion.text x="316" y="70" fontSize="10.5" fill={DIM} fillOpacity="0.75" fontFamily={MONO} {...fadeIn(2.2)}>CNC · CAD · QC</motion.text>
    </Frame>
  );
}

/* ═══════════════════ ۹. درباره ما — کارگاه ایزومتریک ═══════════════════ */
function AboutDeco(p: FrameProps = {}) {
  return (
    <Frame {...p}>
      {/* سقف */}
      <motion.path d="M200 46l96 56-96 56-96-56z" stroke={BRAND} strokeOpacity="0.55" strokeWidth="2" strokeLinejoin="round" {...draw(0)} />
      {/* دیوارها */}
      <motion.path d="M104 102v88l96 56v-88z" stroke={BRAND} strokeOpacity="0.4" strokeWidth="1.8" strokeLinejoin="round" {...draw(0.8)} />
      <motion.path d="M296 102v88l-96 56v-88z" stroke={BRAND} strokeOpacity="0.5" strokeWidth="1.8" strokeLinejoin="round" {...draw(1.2)} />
      {/* درب */}
      <motion.path d="M186 212v-40h28v40" stroke={BRAND2} strokeOpacity="0.55" strokeWidth="1.8" {...draw(1.8)} />
      {/* ماشین CNC داخل (پنجرهٔ نمای جانبی) */}
      <motion.rect x="122" y="126" width="34" height="26" rx="4" stroke={BRAND2} strokeOpacity="0.5" strokeWidth="1.6" {...draw(2)} />
      <motion.path d="M139 126v-10M139 116l-8-6" stroke={BRAND2} strokeOpacity="0.5" strokeWidth="1.6" strokeLinecap="round" {...draw(2.2)} />
      {/* بخار دودکش */}
      <motion.path d="M258 96v-18h10v10" stroke={BRAND} strokeOpacity="0.4" strokeWidth="1.6" {...draw(2.4)} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${264 + i * 4} ${70 - i * 6}a5 5 0 1 1 6-2`} stroke={BRAND2} strokeOpacity="0.4" strokeWidth="1.4" className="deco-bob" style={{ animationDelay: `${i * 0.6}s` }} />
      ))}
      {/* زمین */}
      <motion.path d="M40 250h320" stroke={DIM} strokeOpacity="0.4" strokeWidth="1.2" strokeDasharray="10 5" {...draw(2.6)} />
      <Dim x1={104} y1={272} x2={296} y2={272} label="18 × 12 m" lx={200} ly={264} />
      <motion.text x="64" y="60" fontSize="10.5" fill={DIM} fillOpacity="0.75" fontFamily={MONO} {...fadeIn(2.4)}>Since 1396</motion.text>
    </Frame>
  );
}

/* ═══════════════════ ۱۰. تماس — پین و امواج رادیویی ═══════════════════ */
function ContactDeco(p: FrameProps = {}) {
  return (
    <Frame {...p}>
      {/* پین موقعیت */}
      <motion.path d="M200 106s-34 27-34 56a34 34 0 0 0 68 0c0-29-34-56-34-56z" stroke={BRAND} strokeOpacity="0.55" strokeWidth="2.2" strokeLinejoin="round" {...draw(0, 0.1, 1.2)} />
      <motion.circle cx="200" cy="164" r="13" stroke={BRAND2} strokeOpacity="0.6" strokeWidth="2" {...draw(1.2)} />
      <circle cx="200" cy="164" r="4.5" fill={BRAND} fillOpacity="0.7" />
      {/* حلقه‌های پالس */}
      <circle cx="200" cy="168" r="58" stroke={BRAND2} strokeOpacity="0.4" strokeWidth="1.4" className="deco-pulse" />
      <circle cx="200" cy="168" r="58" stroke={BRAND2} strokeOpacity="0.4" strokeWidth="1.4" className="deco-pulse" style={{ animationDelay: "1.4s" }} />
      {/* امواج رادیویی */}
      {[18, 32, 46].map((r, i) => (
        <motion.path key={r} d={`M${266 - r * 0.4} ${96 - r}a${r + 14} ${r + 14} 0 0 1 ${r * 0.9} ${r}`} stroke={BRAND} strokeOpacity="0.35" strokeWidth="1.6" strokeLinecap="round" {...fadeIn(1.6 + i * 0.15)} />
      ))}
      <circle cx="268" cy="94" r="4" fill={BRAND2} fillOpacity="0.8" className="deco-blink" />
      {/* خط اتصال به مختصات */}
      <motion.path d="M200 106V56" stroke={DIM} strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="4 4" {...draw(1.8)} />
      <Dim x1={120} y1={248} x2={280} y2={248} label="29.49°N — 60.86°E" lx={200} ly={240} />
      <motion.text x="86" y="66" fontSize="10.5" fill={DIM} fillOpacity="0.75" fontFamily={MONO} {...fadeIn(2.2)}>Zahedan S&T Park</motion.text>
    </Frame>
  );
}

/* ═══════════════════ ۱۱. تحقیق و توسعه — ارلن و مولکول ═══════════════════ */
function RndDeco(p: FrameProps = {}) {
  return (
    <Frame {...p}>
      {/* ارلن */}
      <motion.path d="M172 42h44M176 42v54l-38 96a16 16 0 0 0 14 24h80a16 16 0 0 0 14-24l-38-96V42" stroke={BRAND} strokeOpacity="0.5" strokeWidth="2.2" strokeLinejoin="round" {...draw(0)} />
      {/* سطح مایع */}
      <motion.path d="M156 158l88 0" stroke={BRAND2} strokeOpacity="0.6" strokeWidth="2" {...draw(1.4)} />
      <motion.path d="M149 176l102 0-8 20a12 12 0 0 1-11 8h-64a12 12 0 0 1-11-8z" stroke={BRAND2} strokeOpacity="0.3" strokeWidth="1.6" {...draw(1.7)} />
      {/* حباب‌ها */}
      {[[186, 146, 3.4], [204, 136, 4.6], [196, 120, 2.8]].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={BRAND2} fillOpacity="0.45" className="deco-bob" style={{ animationDelay: `${i * 0.8}s` }} />
      ))}
      {/* مولکول */}
      <g>
        <motion.path d="M300 106l26-18M300 106l-4 32M300 106l30 26" stroke={BRAND} strokeOpacity="0.4" strokeWidth="1.6" {...draw(2)} />
        <motion.circle cx="300" cy="106" r="10" stroke={BRAND} strokeOpacity="0.55" strokeWidth="1.8" {...draw(2.3)} />
        <motion.circle cx="326" cy="88" r="7" stroke={BRAND2} strokeOpacity="0.55" strokeWidth="1.6" {...draw(2.5)} />
        <motion.circle cx="296" cy="138" r="7" stroke={BRAND2} strokeOpacity="0.55" strokeWidth="1.6" {...draw(2.7)} />
        <motion.circle cx="330" cy="132" r="6" stroke={BRAND2} strokeOpacity="0.55" strokeWidth="1.6" {...draw(2.9)} />
      </g>
      {/* شعلهٔ هیتر */}
      <motion.path d="M196 246c-8 10-8 18 0 22s12-4 8-12c-2 4-8 4-8-10z" stroke={BRAND2} strokeOpacity="0.5" strokeWidth="1.6" strokeLinejoin="round" {...draw(3)} />
      <Dim x1={140} y1={286} x2={244} y2={286} label="PEEK +30CF" lx={192} ly={278} />
      <motion.text x="300" y="52" fontSize="10.5" fill={DIM} fillOpacity="0.75" fontFamily={MONO} {...fadeIn(2.6)}>DSC 200°C</motion.text>
    </Frame>
  );
}

/* ═══════════════════ ۱۲. درخواست ساخت — کلیپ‌بورد و آپلود ═══════════════════ */
function RequestDeco(p: FrameProps = {}) {
  return (
    <Frame {...p}>
      {/* کلیپ‌بورد */}
      <motion.rect x="104" y="58" width="150" height="196" rx="14" stroke={BRAND} strokeOpacity="0.5" strokeWidth="2.2" {...draw(0)} />
      <motion.path d="M162 46h34a8 8 0 0 1 8 8v10a8 8 0 0 1-8 8h-34a8 8 0 0 1-8-8V54a8 8 0 0 1 8-8z" stroke={BRAND2} strokeOpacity="0.55" strokeWidth="1.8" {...draw(0.8)} />
      {/* خطوط فرم */}
      <g stroke={DIM} strokeOpacity="0.4" strokeWidth="1.5" strokeLinecap="round">
        <motion.path d="M126 102h84" {...draw(1.4, 0.1, 0.5)} />
        <motion.path d="M126 124h108" {...draw(1.55, 0.1, 0.5)} />
        <motion.path d="M126 146h64" {...draw(1.7, 0.1, 0.5)} />
        <motion.path d="M126 168h96" {...draw(1.85, 0.1, 0.5)} />
      </g>
      {/* چک‌باکس تأیید */}
      <motion.rect x="126" y="196" width="16" height="16" rx="4" stroke={BRAND2} strokeOpacity="0.6" strokeWidth="1.8" {...draw(2.1)} />
      <motion.path d="M130 204l4 4 7-9" stroke={BRAND2} strokeOpacity="0.7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...draw(2.3, 0.1, 0.4)} />
      {/* فایل STEP */}
      <motion.path d="M268 106v-30l24 24v44a10 10 0 0 1-10 10h-28" stroke={BRAND} strokeOpacity="0.45" strokeWidth="1.8" strokeLinejoin="round" {...draw(2.5)} />
      <motion.path d="M268 76l24 24h-24z" stroke={BRAND2} strokeOpacity="0.5" strokeWidth="1.6" strokeLinejoin="round" {...draw(2.7)} />
      {/* فلش آپلود */}
      <g className="deco-bob">
        <motion.path d="M330 190v40" stroke={BRAND2} strokeOpacity="0.55" strokeWidth="2.2" strokeLinecap="round" {...draw(2.9)} />
        <motion.path d="M316 206l14-16 14 16" stroke={BRAND2} strokeOpacity="0.55" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" {...draw(3.1)} />
      </g>
      <Dim x1={104} y1={284} x2={254} y2={284} label="ORD-1405-0214" lx={179} ly={276} />
      <motion.text x="330" y="256" fontSize="10.5" fill={DIM} fillOpacity="0.75" fontFamily={MONO} {...fadeIn(3)}>STEP / STL</motion.text>
    </Frame>
  );
}

/* ═══════════════════ ۱۳. پیگیری — مسیر و رهگیری ═══════════════════ */
function TrackDeco(p: FrameProps = {}) {
  const route = "M336 218C286 268 206 128 132 186S52 160 66 110";
  return (
    <Frame {...p}>
      {/* مسیر */}
      <motion.path d={route} stroke={BRAND} strokeOpacity="0.5" strokeWidth="2.2" strokeDasharray="8 8" strokeLinecap="round" {...draw(0, 0.2, 1.6)} />
      {/* نقطهٔ متحرک روی مسیر */}
      <circle r="5" fill={BRAND2} fillOpacity="0.9">
        <animateMotion dur="5.5s" repeatCount="indefinite" path={route} />
      </circle>
      <circle r="10" fill="none" stroke={BRAND2} strokeOpacity="0.4" strokeWidth="1.4">
        <animateMotion dur="5.5s" repeatCount="indefinite" path={route} />
      </circle>
      {/* پین مقصد (چپ — RTL) */}
      <motion.path d="M66 74s-20 16-20 33a20 20 0 0 0 40 0c0-17-20-33-20-33z" stroke={BRAND} strokeOpacity="0.55" strokeWidth="2" strokeLinejoin="round" {...draw(1.6)} />
      <motion.circle cx="66" cy="108" r="7" stroke={BRAND2} strokeOpacity="0.6" strokeWidth="1.8" fill="none" {...fadeIn(2)} />
      {/* نقطهٔ شروع */}
      <motion.circle cx="336" cy="218" r="8" stroke={BRAND} strokeOpacity="0.5" strokeWidth="2" {...fadeIn(0.4)} />
      {/* ایستگاه‌های میانی */}
      {[[206, 128], [132, 186]].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="6" fill="var(--background)" stroke={BRAND2} strokeOpacity="0.6" strokeWidth="1.8" />
          <circle cx={x} cy={y} r="2.4" fill={BRAND2} fillOpacity="0.7" className="deco-blink" style={{ animationDelay: `${i}s` }} />
        </g>
      ))}
      {/* قطب‌نما */}
      <g transform="translate(330 84)">
        <circle r="22" stroke={DIM} strokeOpacity="0.4" strokeWidth="1.3" />
        <circle r="15" stroke={DIM} strokeOpacity="0.3" strokeWidth="0.8" strokeDasharray="2 3" />
        <g className="deco-spin">
          <path d="M0 -12L4 0L0 12L-4 0Z" fill={BRAND} fillOpacity="0.5" />
        </g>
        <text y="-28" fontSize="9" textAnchor="middle" fill={DIM} fillOpacity="0.6" fontFamily={MONO}>N</text>
      </g>
      <Dim x1={66} y1={262} x2={336} y2={262} label="Route — 2 waypoints" lx={200} ly={254} />
      <motion.text x="106" y="60" fontSize="10.5" fill={DIM} fillOpacity="0.75" fontFamily={MONO} {...fadeIn(2.4)}>ETA 3d</motion.text>
    </Frame>
  );
}

/* ═══════════════════ ۱۴. جزئیات سفارش — بستهٔ ارسال ═══════════════════ */
function OrderDeco(p: FrameProps = {}) {
  return (
    <Frame {...p}>
      {/* جعبهٔ ایزومتریک */}
      <motion.path d="M200 88l84 48v84l-84 48-84-48v-84z" stroke={BRAND} strokeOpacity="0.5" strokeWidth="2" strokeLinejoin="round" {...draw(0)} />
      <motion.path d="M200 88v96M116 136l84 48 84-48M200 184v84" stroke={BRAND} strokeOpacity="0.35" strokeWidth="1.6" {...draw(0.9)} />
      {/* نوار چسب */}
      <motion.path d="M200 88l-24 14v82l24 14 24-14v-82z" stroke={BRAND2} strokeOpacity="0.45" strokeWidth="1.6" strokeLinejoin="round" {...draw(1.5)} />
      {/* برچسب */}
      <motion.rect x="224" y="196" width="36" height="26" rx="4" stroke={BRAND2} strokeOpacity="0.55" strokeWidth="1.6" {...draw(1.9)} />
      <motion.path d="M230 206h24M230 214h14" stroke={BRAND2} strokeOpacity="0.4" strokeWidth="1.2" {...draw(2.1, 0.1, 0.4)} />
      {/* فلش‌های چرخه */}
      <g className="deco-spin-slow">
        <path d="M200 44a120 120 0 0 1 96 48" stroke={BRAND2} strokeOpacity="0.5" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        <path d="M298 84l-2-12-11 5" stroke={BRAND2} strokeOpacity="0.5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M200 268a120 120 0 0 1-96-48" stroke={BRAND2} strokeOpacity="0.3" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        <path d="M102 228l2 12 11-5" stroke={BRAND2} strokeOpacity="0.3" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      <Dim x1={116} y1={280} x2={284} y2={280} label="Ships in 24h" lx={200} ly={272} />
      <motion.text x="316" y="150" fontSize="10.5" fill={DIM} fillOpacity="0.75" fontFamily={MONO} {...fadeIn(2.3)}>FRAGILE ↑</motion.text>
    </Frame>
  );
}

/* ═══════════════════ ۱۵. سبد خرید ═══════════════════ */
function CartDeco(p: FrameProps = {}) {
  return (
    <Frame {...p}>
      {/* دسته */}
      <motion.path d="M96 70h22l30 118h128" stroke={BRAND} strokeOpacity="0.5" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" {...draw(0)} />
      {/* سبد */}
      <motion.path d="M138 118h184l-22 96a16 16 0 0 1-16 13H176a16 16 0 0 1-16-13z" stroke={BRAND} strokeOpacity="0.55" strokeWidth="2.2" strokeLinejoin="round" {...draw(0.7)} />
      {/* اجزای داخل سبد: چرخ‌دنده */}
      <g stroke={BRAND2} strokeOpacity="0.55" strokeWidth="1.8">
        <motion.circle cx="196" cy="128" r="13" {...draw(1.5)} />
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i * 45 * Math.PI) / 180;
          return <motion.line key={i} x1={196 + 13 * Math.cos(a)} y1={128 + 13 * Math.sin(a)} x2={196 + 19 * Math.cos(a)} y2={128 + 19 * Math.sin(a)} {...draw(1.7 + i * 0.05, 0.05, 0.3)} />;
        })}
      </g>
      {/* پیچ */}
      <motion.rect x="238" y="118" width="14" height="24" rx="3" stroke={BRAND2} strokeOpacity="0.5" strokeWidth="1.6" {...draw(2)} />
      <motion.path d="M236 124h18M236 130h18M236 136h18" stroke={BRAND2} strokeOpacity="0.4" strokeWidth="1.2" {...draw(2.2, 0.1, 0.4)} />
      {/* قطعهٔ شش‌ضلعی */}
      <motion.path d="M278 124l10-6 10 6v12l-10 6-10-6z" stroke={BRAND2} strokeOpacity="0.5" strokeWidth="1.6" {...draw(2.5)} />
      {/* چرخ‌ها */}
      <motion.circle cx="182" cy="252" r="12" stroke={BRAND} strokeOpacity="0.5" strokeWidth="2" {...draw(2.8)} />
      <motion.circle cx="278" cy="252" r="12" stroke={BRAND} strokeOpacity="0.5" strokeWidth="2" {...draw(2.95)} />
      <circle cx="182" cy="252" r="3.4" fill={BRAND} fillOpacity="0.6" />
      <circle cx="278" cy="252" r="3.4" fill={BRAND} fillOpacity="0.6" />
      {/* خطوط حرکت */}
      <g className="deco-march" stroke={BRAND2} strokeOpacity="0.45" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="10 12">
        <path d="M60 150h-18M64 178h-26M58 206h-16" />
      </g>
      <motion.text x="86" y="60" fontSize="10.5" fill={DIM} fillOpacity="0.75" fontFamily={MONO} {...fadeIn(2.6)}>3 items</motion.text>
    </Frame>
  );
}

/* ═══════════════════ ۱۶. تسویه حساب — رسید و کارت ═══════════════════ */
function CheckoutDeco(p: FrameProps = {}) {
  return (
    <Frame {...p}>
      {/* رسید */}
      <motion.path d="M124 48h152v192l-12-9-12 9-12-9-12 9-12-9-12 9-12-9-12 9-12-9-12 9-12-9-12 9z" stroke={BRAND} strokeOpacity="0.5" strokeWidth="2" strokeLinejoin="round" {...draw(0)} />
      {/* خطوط رسید */}
      <g stroke={DIM} strokeOpacity="0.4" strokeWidth="1.4" strokeLinecap="round">
        <motion.path d="M146 84h108" {...draw(1, 0.1, 0.5)} />
        <motion.path d="M146 104h80" {...draw(1.15, 0.1, 0.5)} />
        <motion.path d="M146 124h96" {...draw(1.3, 0.1, 0.5)} />
        <motion.path d="M146 158h60" {...draw(1.45, 0.1, 0.5)} />
      </g>
      {/* مبلغ */}
      <motion.path d="M146 188h100" stroke={BRAND2} strokeOpacity="0.55" strokeWidth="2.4" strokeLinecap="round" {...draw(1.7)} />
      {/* کارت */}
      <motion.rect x="216" y="150" width="120" height="78" rx="10" stroke={BRAND} strokeOpacity="0.55" strokeWidth="2" transform="rotate(8 276 189)" {...draw(2)} />
      <motion.rect x="230" y="176" width="22" height="16" rx="3" stroke={BRAND2} strokeOpacity="0.6" strokeWidth="1.6" transform="rotate(8 276 189)" {...draw(2.3)} />
      <motion.path d="M228 208h60" stroke={BRAND2} strokeOpacity="0.4" strokeWidth="1.6" transform="rotate(8 276 189)" {...draw(2.5, 0.1, 0.4)} />
      {/* سپر تأیید */}
      <g className="deco-bob">
        <motion.path d="M96 176l30-14 30 14v22c0 18-12 30-30 38-18-8-30-20-30-38z" stroke={BRAND2} strokeOpacity="0.55" strokeWidth="1.8" strokeLinejoin="round" {...draw(2.8)} />
        <motion.path d="M116 194l8 10 16-20" stroke={BRAND2} strokeOpacity="0.7" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" {...draw(3.1, 0.1, 0.4)} />
      </g>
      <motion.text x="200" y="270" fontSize="10.5" textAnchor="middle" fill={DIM} fillOpacity="0.75" fontFamily={MONO} {...fadeIn(3)}>Step 3/3 — 50% prepaid</motion.text>
      <Dim x1={124} y1={34} x2={276} y2={34} label="Invoice 1405" lx={200} ly={26} />
    </Frame>
  );
}

/* ═══════════════════ ۱۷. رسید پرداخت — مهر تأیید ═══════════════════ */
function ReceiptDeco(p: FrameProps = {}) {
  return (
    <Frame {...p}>
      {/* رسید پس‌زمینه */}
      <motion.path d="M136 60h128v168l-10-8-10 8-10-8-10 8-10-8-10 8-10-8-10 8-10-8-10 8-10-8-10 8z" stroke={BRAND} strokeOpacity="0.28" strokeWidth="1.6" strokeLinejoin="round" {...draw(0)} />
      <g stroke={DIM} strokeOpacity="0.35" strokeWidth="1.3">
        <motion.path d="M152 92h96" {...draw(0.8, 0.1, 0.4)} />
        <motion.path d="M152 110h72" {...draw(0.95, 0.1, 0.4)} />
        <motion.path d="M152 128h84" {...draw(1.1, 0.1, 0.4)} />
      </g>
      {/* مهر دایره‌ای */}
      <g className="deco-spin-slow">
        <circle cx="236" cy="196" r="56" stroke={BRAND2} strokeOpacity="0.5" strokeWidth="2" strokeDasharray="4 7" />
      </g>
      <circle cx="236" cy="196" r="44" stroke={BRAND2} strokeOpacity="0.55" strokeWidth="2.4" />
      <motion.path d="M214 196l15 16 28-34" stroke={BRAND2} strokeOpacity="0.85" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" {...draw(1.6, 0.3, 0.6)} />
      {/* موج پالس مهر */}
      <circle cx="236" cy="196" r="56" stroke={BRAND2} strokeOpacity="0.35" strokeWidth="1.4" className="deco-pulse" />
      {/* سکه‌ها */}
      <g className="deco-bob">
        <motion.circle cx="116" cy="228" r="17" stroke={BRAND} strokeOpacity="0.4" strokeWidth="1.8" {...draw(2.2)} />
        <motion.path d="M116 220v16M110 224l12-4M110 232l12-4" stroke={BRAND} strokeOpacity="0.35" strokeWidth="1.2" {...draw(2.4, 0.1, 0.4)} />
      </g>
      <motion.text x="236" y="282" fontSize="11" textAnchor="middle" fill={DIM} fillOpacity="0.75" fontFamily={MONO} {...fadeIn(2.6)}>PAID ✓ — 1405</motion.text>
      <Dim x1={136} y1={44} x2={264} y2={44} label="Receipt" lx={200} ly={36} />
    </Frame>
  );
}

/* ═══════════════════ ۱۸. ورود / حساب — سپر و کلید ═══════════════════ */
function AuthDeco(p: FrameProps = {}) {
  return (
    <Frame {...p}>
      {/* حلقهٔ چرخان بیرونی */}
      <g className="deco-spin">
        <circle cx="200" cy="150" r="108" stroke={BRAND} strokeOpacity="0.22" strokeWidth="1.4" strokeDasharray="10 8" />
      </g>
      <g className="deco-spin" style={{ animationDirection: "reverse", animationDuration: "30s" }}>
        <circle cx="200" cy="150" r="92" stroke={BRAND2} strokeOpacity="0.2" strokeWidth="1.2" strokeDasharray="3 9" />
      </g>
      {/* سپر */}
      <motion.path d="M200 68l56 24v44c0 34-22 56-56 72-34-16-56-38-56-72V92z" stroke={BRAND} strokeOpacity="0.55" strokeWidth="2.4" strokeLinejoin="round" {...draw(0.4, 0.1, 1.2)} />
      {/* سوراخ کلید */}
      <motion.circle cx="200" cy="140" r="12" stroke={BRAND2} strokeOpacity="0.65" strokeWidth="2" {...draw(1.6)} />
      <motion.path d="M200 152v26M193 172l7 10 7-10" stroke={BRAND2} strokeOpacity="0.65" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" {...draw(1.9)} />
      {/* کلید */}
      <g transform="translate(316 96) rotate(24)">
        <motion.circle cx="0" cy="0" r="13" stroke={BRAND} strokeOpacity="0.45" strokeWidth="1.8" {...draw(2.3)} />
        <motion.path d="M9 9v34M9 32h10M9 43h14" stroke={BRAND} strokeOpacity="0.45" strokeWidth="1.8" strokeLinecap="round" {...draw(2.6)} />
      </g>
      {/* نقاط پالس */}
      {[[88, 220], [318, 210], [140, 62]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3.2" fill={BRAND2} fillOpacity="0.6" className="deco-blink" style={{ animationDelay: `${i * 0.8}s` }} />
      ))}
      <motion.text x="200" y="278" fontSize="10.5" textAnchor="middle" fill={DIM} fillOpacity="0.75" fontFamily={MONO} {...fadeIn(2.8)}>Secure — Argon2</motion.text>
    </Frame>
  );
}

/* ═══════════════════ ۱۹. پرتال مشتری — داشبورد ═══════════════════ */
function PortalDeco(p: FrameProps = {}) {
  return (
    <Frame {...p}>
      {/* پنل بزرگ */}
      <motion.rect x="92" y="64" width="216" height="150" rx="12" stroke={BRAND} strokeOpacity="0.5" strokeWidth="2" {...draw(0)} />
      {/* نمودار صعودی */}
      <motion.path d="M116 178l34-30 26 16 30-40 34 22 36-46" stroke={BRAND2} strokeOpacity="0.65" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" {...draw(1, 0.3, 1.3)} />
      {/* نقاط داده */}
      {[[116, 178], [150, 148], [176, 164], [206, 124], [240, 146], [276, 100]].map(([x, y], i) => (
        <motion.circle key={i} cx={x} cy={y} r="3.4" fill={BRAND2} fillOpacity="0.7" {...fadeIn(1.8 + i * 0.1)} />
      ))}
      {/* خط مبنا */}
      <motion.path d="M116 190h164" stroke={DIM} strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="4 4" {...draw(1.6, 0.1, 0.5)} />
      {/* پنل آمار */}
      <motion.rect x="92" y="228" width="100" height="56" rx="10" stroke={BRAND} strokeOpacity="0.4" strokeWidth="1.8" {...draw(2.2)} />
      <motion.path d="M108 262v-14M122 262v-24M136 262v-10M150 262v-19" stroke={BRAND2} strokeOpacity="0.55" strokeWidth="2.6" strokeLinecap="round" {...draw(2.5)} />
      {/* پنل سفارش‌ها */}
      <motion.rect x="208" y="228" width="100" height="56" rx="10" stroke={BRAND} strokeOpacity="0.4" strokeWidth="1.8" {...draw(2.7)} />
      <motion.circle cx="230" cy="248" r="7" stroke={BRAND2} strokeOpacity="0.55" strokeWidth="1.6" {...draw(2.9)} />
      <motion.path d="M244 246h48M244 258h34M244 270h42" stroke={DIM} strokeOpacity="0.4" strokeWidth="1.3" {...draw(3, 0.1, 0.4)} />
      {/* آواتار */}
      <motion.circle cx="330" cy="86" r="16" stroke={BRAND2} strokeOpacity="0.5" strokeWidth="1.8" {...draw(3.2)} />
      <motion.path d="M330 92a8 5 0 0 1 16 0M334 82a4 4 0 1 1 5 3" stroke={BRAND2} strokeOpacity="0.5" strokeWidth="1.4" {...draw(3.4, 0.1, 0.4)} />
      <motion.text x="200" y="44" fontSize="10.5" textAnchor="middle" fill={DIM} fillOpacity="0.75" fontFamily={MONO} {...fadeIn(3)}>My Dashboard</motion.text>
    </Frame>
  );
}

/* ═══════════════════ ۲۰. کنسول مدیریت — برد کانبان ═══════════════════ */
function ConsoleDeco(p: FrameProps = {}) {
  const cols: [number, string][] = [[88, "To-do"], [168, "Doing"], [248, "Done"]];
  return (
    <Frame {...p}>
      {cols.map(([x], i) => (
        <motion.rect key={x} x={x} y="62" width="66" height="182" rx="10" stroke={BRAND} strokeOpacity={i === 1 ? "0.55" : "0.32"} strokeWidth={i === 1 ? "2.2" : "1.6"} {...draw(i * 0.4)} />
      ))}
      {/* سرستون‌ها */}
      <g stroke={DIM} strokeOpacity="0.45" strokeWidth="1.6" strokeLinecap="round">
        <motion.path d="M100 82h42M180 82h42M260 82h42" {...draw(1.2, 0.1, 0.5)} />
      </g>
      {/* کارت‌ها */}
      {[[100, 98, 42], [100, 150, 42], [100, 202, 34], [180, 98, 42], [180, 150, 34], [260, 98, 42], [260, 150, 42]].map(([x, y, w], i) => (
        <motion.rect key={i} x={x} y={y} width={w} height="28" rx="5" stroke={BRAND2} strokeOpacity={x === 180 ? "0.65" : "0.35"} strokeWidth="1.5" {...draw(1.4 + i * 0.12, 0.05, 0.4)} />
      ))}
      {/* کارت فعال */}
      <rect x="180" y="150" width="34" height="28" rx="5" fill={BRAND2} fillOpacity="0.14" />
      <motion.path d="M186 164l6 6 12-13" stroke={BRAND2} strokeOpacity="0.75" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...draw(2.6, 0.2, 0.5)} />
      {/* فلش انتقال */}
      <g className="deco-march" stroke={BRAND} strokeOpacity="0.5" strokeWidth="1.6" strokeDasharray="4 5" strokeLinecap="round">
        <path d="M160 152h14M240 152h14" />
      </g>
      {/* نقاط وضعیت */}
      <circle cx="348" cy="82" r="3.4" fill={BRAND2} fillOpacity="0.7" className="deco-blink" />
      <motion.text x="330" y="120" fontSize="10.5" fill={DIM} fillOpacity="0.75" fontFamily={MONO} {...fadeIn(2.4)}>WIP 7</motion.text>
      <Dim x1={88} y1={276} x2={314} y2={276} label="Console — Kanban" lx={200} ly={268} />
    </Frame>
  );
}

/* ═══════════════════ ۲۱. گردش کار — فلوچارت ═══════════════════ */
function WorkflowDeco(p: FrameProps = {}) {
  const flow = "M200 116v28M200 172v20M200 218v24M140 132h52M258 132h-50M120 132v40M278 132v40";
  return (
    <Frame {...p}>
      {/* گره شروع */}
      <motion.rect x="164" y="70" width="72" height="34" rx="17" stroke={BRAND} strokeOpacity="0.55" strokeWidth="2" {...draw(0)} />
      {/* لوزی تصمیم */}
      <motion.path d="M200 144l52 28-52 28-52-28z" stroke={BRAND} strokeOpacity="0.5" strokeWidth="2" strokeLinejoin="round" {...draw(0.7)} />
      {/* گره‌های پایانی */}
      <motion.rect x="92" y="172" width="56" height="34" rx="8" stroke={BRAND2} strokeOpacity="0.5" strokeWidth="1.8" {...draw(1.4)} />
      <motion.rect x="252" y="172" width="56" height="34" rx="8" stroke={BRAND2} strokeOpacity="0.5" strokeWidth="1.8" {...draw(1.6)} />
      {/* گره پایانی وسط */}
      <motion.rect x="164" y="242" width="72" height="34" rx="8" stroke={BRAND} strokeOpacity="0.55" strokeWidth="2" {...draw(1.8)} />
      {/* اتصالات */}
      <motion.path d={flow} stroke={DIM} strokeOpacity="0.4" strokeWidth="1.4" strokeDasharray="5 4" {...draw(2, 0.2, 0.8)} />
      {/* نقطهٔ سیگنال روی مسیر */}
      <circle r="4.5" fill={BRAND2} fillOpacity="0.9">
        <animateMotion dur="4s" repeatCount="indefinite" path="M200 104v64l0 0 0 46v28" />
      </circle>
      {/* برچسب‌ها */}
      <motion.text x="200" y="91" fontSize="10.5" textAnchor="middle" fill={DIM} fillOpacity="0.7" fontFamily={MONO} {...fadeIn(2.2)}>NEW</motion.text>
      <motion.text x="200" y="180" fontSize="10.5" textAnchor="middle" fill={DIM} fillOpacity="0.7" fontFamily={MONO} {...fadeIn(2.4)}>DFM?</motion.text>
      <motion.text x="120" y="193" fontSize="10" textAnchor="middle" fill={DIM} fillOpacity="0.6" fontFamily={MONO} {...fadeIn(2.6)}>LOST</motion.text>
      <motion.text x="280" y="193" fontSize="10" textAnchor="middle" fill={DIM} fillOpacity="0.6" fontFamily={MONO} {...fadeIn(2.7)}>WON</motion.text>
      <motion.text x="200" y="264" fontSize="10" textAnchor="middle" fill={DIM} fillOpacity="0.7" fontFamily={MONO} {...fadeIn(2.8)}>BUILD</motion.text>
      <Dim x1={164} y1={44} x2={236} y2={44} label="One open work-item" lx={200} ly={36} />
    </Frame>
  );
}

/* ═══════════════════ ۲۲. دسترسی‌ها — کلید و نشان ═══════════════════ */
function AccessDeco(p: FrameProps = {}) {
  return (
    <Frame {...p}>
      {/* کلید بزرگ */}
      <motion.circle cx="148" cy="118" r="42" stroke={BRAND} strokeOpacity="0.5" strokeWidth="2.2" {...draw(0)} />
      <motion.circle cx="148" cy="118" r="16" stroke={BRAND2} strokeOpacity="0.55" strokeWidth="2" {...draw(0.8)} />
      <motion.path d="M182 152l96 96M258 228l16-16M278 248l14-14" stroke={BRAND} strokeOpacity="0.5" strokeWidth="2.2" strokeLinecap="round" {...draw(1.2)} />
      {/* دندانه‌ها */}
      <motion.path d="M236 206l16 16M262 232l14 14" stroke={BRAND} strokeOpacity="0.4" strokeWidth="1.8" strokeLinecap="round" {...draw(1.8)} />
      {/* نشان دسترسی */}
      <motion.rect x="238" y="56" width="96" height="64" rx="10" stroke={BRAND} strokeOpacity="0.45" strokeWidth="1.8" {...draw(2)} />
      <motion.circle cx="286" cy="80" r="10" stroke={BRAND2} strokeOpacity="0.55" strokeWidth="1.6" {...draw(2.3)} />
      <motion.path d="M270 110a16 10 0 0 1 32 0" stroke={BRAND2} strokeOpacity="0.55" strokeWidth="1.6" {...draw(2.5)} />
      <motion.path d="M268 132l6 14M304 132l-6 14" stroke={BRAND} strokeOpacity="0.35" strokeWidth="1.6" {...draw(2.7)} />
      {/* نقش‌ها */}
      {[["ADMIN", 66], ["STAFF", 132], ["CUSTOMER", 198]].map(([label, x], i) => (
        <g key={label as string}>
          <motion.rect x={x as number} y="228" width={label === "CUSTOMER" ? 94 : 66} height="26" rx="13" stroke={BRAND2} strokeOpacity={i === 0 ? "0.6" : "0.35"} strokeWidth="1.6" {...draw(2.9 + i * 0.15)} />
          <motion.text x={(x as number) + (label === "CUSTOMER" ? 47 : 33)} y="245" fontSize="9.5" textAnchor="middle" fill={DIM} fillOpacity="0.7" fontFamily={MONO} {...fadeIn(3.1 + i * 0.15)}>{label}</motion.text>
        </g>
      ))}
      <Dim x1={106} y1={42} x2={190} y2={42} label="RBAC" lx={148} ly={34} />
    </Frame>
  );
}

/* ═══════════════════ ۲۳. صندوق پیام — پاکت و سینی ═══════════════════ */
function InboxDeco(p: FrameProps = {}) {
  return (
    <Frame {...p}>
      {/* پاکت */}
      <motion.rect x="112" y="96" width="176" height="116" rx="12" stroke={BRAND} strokeOpacity="0.5" strokeWidth="2.2" {...draw(0)} />
      {/* لبهٔ پاکت */}
      <motion.path d="M118 106l82 58 82-58" stroke={BRAND2} strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...draw(0.9)} />
      <motion.path d="M116 202l64-46M284 202l-64-46" stroke={BRAND} strokeOpacity="0.28" strokeWidth="1.4" {...draw(1.4)} />
      {/* سینی ورودی */}
      <motion.path d="M88 224h224l-16 44a12 12 0 0 1-11 8H115a12 12 0 0 1-11-8z" stroke={BRAND} strokeOpacity="0.4" strokeWidth="1.8" strokeLinejoin="round" {...draw(1.8)} />
      <g className="deco-march" stroke={BRAND2} strokeOpacity="0.45" strokeWidth="1.6" strokeDasharray="6 7" strokeLinecap="round">
        <path d="M112 240h176" />
      </g>
      {/* نقطهٔ اعلان */}
      <circle cx="294" cy="102" r="8" fill="#c0392b" fillOpacity="0.8" className="deco-blink" />
      {/* نامه‌های معلق */}
      <g className="deco-bob">
        <motion.rect x="322" y="150" width="44" height="30" rx="5" stroke={BRAND2} strokeOpacity="0.45" strokeWidth="1.6" {...draw(2.4)} />
        <motion.path d="M326 158l18 12 18-12" stroke={BRAND2} strokeOpacity="0.45" strokeWidth="1.3" {...draw(2.6, 0.1, 0.4)} />
      </g>
      <g className="deco-bob" style={{ animationDelay: "1.1s" }}>
        <motion.rect x="48" y="170" width="40" height="27" rx="5" stroke={BRAND2} strokeOpacity="0.35" strokeWidth="1.5" {...draw(2.8)} />
        <motion.path d="M52 177l16 11 16-11" stroke={BRAND2} strokeOpacity="0.35" strokeWidth="1.2" {...draw(3, 0.1, 0.4)} />
      </g>
      <Dim x1={112} y1={62} x2={288} y2={62} label="Inbox — 4 new" lx={200} ly={54} />
      <motion.text x="106" y="290" fontSize="10.5" fill={DIM} fillOpacity="0.75" fontFamily={MONO} {...fadeIn(3)}>Contact · Requests</motion.text>
    </Frame>
  );
}

/* ═══════════════════ رجیستری ═══════════════════ */
export type DecoKind =
  | "default" | "services" | "shop" | "projects" | "case" | "training"
  | "knowledge" | "team" | "about" | "contact" | "rnd" | "request"
  | "track" | "order" | "cart" | "checkout" | "receipt" | "auth"
  | "portal" | "console" | "workflow" | "access" | "inbox";

const DECOS: Record<DecoKind, (p?: FrameProps) => ReactElement> = {
  default: FlangeDeco, services: ServicesDeco, shop: ShopDeco,
  projects: ProjectsDeco, case: CaseDeco, training: TrainingDeco,
  knowledge: KnowledgeDeco, team: TeamDeco, about: AboutDeco,
  contact: ContactDeco, rnd: RndDeco, request: RequestDeco,
  track: TrackDeco, order: OrderDeco, cart: CartDeco,
  checkout: CheckoutDeco, receipt: ReceiptDeco, auth: AuthDeco,
  portal: PortalDeco, console: ConsoleDeco, workflow: WorkflowDeco,
  access: AccessDeco, inbox: InboxDeco,
};

export function PageDeco({ variant = "default", plain = false, className = "" }: { variant?: DecoKind } & FrameProps) {
  const Deco = DECOS[variant] ?? FlangeDeco;
  return <Deco plain={plain} className={className} />;
}
