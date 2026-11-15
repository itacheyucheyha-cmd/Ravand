"use client";

import { A } from "@/components/site/ui";
import { MapPin, Plane, Landmark, Train, Navigation, Compass, Route } from "@/components/site/icons";

/**
 * ═══════════════════════════════════════════════════════════
 * نقشهٔ برداری زاهدان — طراحی‌شده از صفر (بدون سرویس نقشه)
 * موقعیت: پارک علم و فناوری سیستان و بلوچستان، بلوار دانشگاه
 * همهٔ رنگ‌ها از توکن‌های تم می‌آیند → در تم روشن/تاریک و
 * هر پالت سازمانی بدون خرابی رندر می‌شود.
 * ═══════════════════════════════════════════════════════════
 */

const MAP_QUERY = encodeURIComponent("پارک علم و فناوری سیستان و بلوچستان زاهدان");

export const DIRECTIONS_LINKS = {
  google: `https://www.google.com/maps/search/?api=1&query=${MAP_QUERY}`,
  neshan: "https://neshan.org/maps/@29.4963,60.8629,15.5z",
};

/* بلوک‌های شهری — چیدمان قطعی (deterministic) با الگوی ثابت */
const BLOCKS: [number, number, number, number][] = [
  // خوشهٔ مرکز شهر
  [368, 252, 22, 14], [398, 246, 16, 12], [420, 258, 26, 16], [452, 248, 18, 12],
  [374, 276, 18, 12], [404, 284, 24, 14], [438, 276, 14, 11], [462, 288, 22, 13],
  [368, 300, 16, 11], [396, 312, 20, 12], [428, 306, 14, 10], [452, 318, 24, 14],
  [376, 330, 22, 12], [412, 338, 16, 11], [444, 344, 18, 12], [368, 354, 14, 10],
  // خوشهٔ شمال
  [348, 196, 20, 13], [376, 188, 16, 11], [400, 198, 22, 12], [430, 188, 14, 10],
  [356, 172, 14, 10], [388, 164, 18, 11],
  // خوشهٔ جنوب
  [398, 380, 18, 12], [424, 392, 22, 13], [452, 380, 14, 10], [376, 396, 16, 11],
  // خوشهٔ شرق (سمت فرودگاه)
  [496, 300, 16, 11], [520, 312, 20, 12], [548, 300, 14, 10], [508, 332, 18, 11],
  // خوشهٔ اطراف بلوار دانشگاه
  [286, 280, 16, 11], [312, 272, 20, 12], [300, 306, 14, 10], [268, 322, 18, 11],
  [296, 340, 22, 12], [330, 296, 16, 10], [322, 324, 14, 10],
];

export function ZahedanMap({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  return (
    <svg
      viewBox="0 0 680 500"
      role="img"
      aria-label="نقشهٔ شهر زاهدان با موقعیت پارک علم و فناوری سیستان و بلوچستان"
      className={`select-none ${className}`}
      style={{ direction: "ltr" }}
    >
      <defs>
        {/* شبکهٔ نقشه */}
        <pattern id="zm-grid" width="34" height="34" patternUnits="userSpaceOnUse">
          <path d="M34 0H0v34" fill="none" stroke="var(--line)" strokeWidth="0.7" opacity="0.55" />
        </pattern>
        {/* خط‌تراز (توپوگرافی دشت سیستان) */}
        <pattern id="zm-contour" width="120" height="90" patternUnits="userSpaceOnUse">
          <path d="M-8 70 Q30 42 62 58 T128 46" fill="none" stroke="var(--brand)" strokeWidth="0.8" opacity="0.1" />
          <path d="M-8 92 Q34 66 66 80 T128 70" fill="none" stroke="var(--brand)" strokeWidth="0.8" opacity="0.07" />
        </pattern>
        <radialGradient id="zm-park-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--brand)" stopOpacity="0.22" />
          <stop offset="100%" stopColor="var(--brand)" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* زمینه */}
      <rect width="680" height="500" rx="18" fill="var(--surface-2)" />
      <rect width="680" height="500" rx="18" fill="url(#zm-grid)" />
      <rect width="680" height="500" rx="18" fill="url(#zm-contour)" />

      {/* ═══ راه‌آهن زاهدان — خط‌چین متحرک ═══ */}
      <g className="map-rail">
        <path
          d="M40 330 C160 300, 220 366, 330 372 S560 376, 648 342"
          fill="none" stroke="var(--muted-foreground)" strokeWidth="5" opacity="0.28" strokeLinecap="round"
        />
        <path
          d="M40 330 C160 300, 220 366, 330 372 S560 376, 648 342"
          fill="none" stroke="var(--background)" strokeWidth="2.4" strokeLinecap="round"
          strokeDasharray="10 8" className="map-rail-dash"
        />
      </g>
      {!compact && (
        <g transform="translate(584 352)" className="map-bob">
          <circle r="13" fill="var(--card)" stroke="var(--line)" strokeWidth="1.2" />
          <g transform="translate(-7 -7) scale(0.58)" color="var(--muted-foreground)">
            <Train size={24} />
          </g>
        </g>
      )}
      {!compact && (
        <text x="560" y="392" fontSize="11.5" fill="var(--muted-foreground)" fontWeight="600" textAnchor="middle" fontFamily="inherit">
          راه‌آهن زاهدان — میرجاوه
        </text>
      )}

      {/* ═══ جاده‌های اصلی — اول قاب، بعد آسفالت ═══ */}
      <g fill="none" strokeLinecap="round">
        {/* قاب جاده */}
        <g stroke="var(--line-strong)" strokeWidth="11" opacity="0.5">
          <path d="M356 66 C376 140, 396 210, 408 264" />                                    {/* زابل */}
          <path d="M408 264 C446 296, 490 306, 560 214" />                                    {/* فرودگاه */}
          <path d="M408 264 C470 322, 560 400, 648 462" />                                    {/* کراچی */}
          <path d="M408 264 C330 300, 240 330, 150 352 S40 402, 28 452" />                    {/* خاش */}
          <path d="M408 264 C352 286, 290 282, 236 268 S150 244, 92 246" />                   {/* بلوار دانشگاه */}
          <path d="M408 264 C412 320, 418 390, 430 470" />                                    {/* امام خمینی */}
        </g>
        {/* آسفالت */}
        <g stroke="var(--card)" strokeWidth="7">
          <path pathLength={1} d="M356 66 C376 140, 396 210, 408 264" className="map-road" />
          <path pathLength={1} d="M408 264 C446 296, 490 306, 560 214" className="map-road" style={{ animationDelay: "0.15s" }} />
          <path pathLength={1} d="M408 264 C470 322, 560 400, 648 462" className="map-road" style={{ animationDelay: "0.3s" }} />
          <path pathLength={1} d="M408 264 C330 300, 240 330, 150 352 S40 402, 28 452" className="map-road" style={{ animationDelay: "0.45s" }} />
          <path pathLength={1} d="M408 264 C352 286, 290 282, 236 268 S150 244, 92 246" className="map-road" style={{ animationDelay: "0.6s" }} />
          <path pathLength={1} d="M408 264 C412 320, 418 390, 430 470" className="map-road" style={{ animationDelay: "0.75s" }} />
        </g>
        {/* خط وسط زرد */}
        <g stroke="var(--brand-2)" strokeWidth="1.4" opacity="0.85" strokeDasharray="7 7">
          <path d="M356 66 C376 140, 396 210, 408 264" />
          <path d="M408 264 C446 296, 490 306, 560 214" />
          <path d="M408 264 C470 322, 560 400, 648 462" />
          <path d="M408 264 C330 300, 240 330, 150 352 S40 402, 28 452" />
          <path d="M408 264 C412 320, 418 390, 430 470" />
        </g>
      </g>

      {/* برچسب جاده‌ها */}
      <g fontSize="11" fontWeight="700" fill="var(--muted-foreground)" fontFamily="inherit">
        <text x="330" y="58" textAnchor="middle" transform="rotate(-13 330 58)">جادهٔ زابل</text>
        <text x="596" y="196" textAnchor="middle">جادهٔ فرودگاه</text>
        <text x="600" y="428" textAnchor="middle" transform="rotate(24 600 428)">جادهٔ کراچی</text>
        <text x="64" y="436" textAnchor="middle" transform="rotate(-15 64 436)">جادهٔ خاش</text>
        <text x="458" y="406" textAnchor="middle" transform="rotate(9 458 406)">بلوار امام خمینی</text>
      </g>

      {/* ═══ بلوک‌های شهری ═══ */}
      <g className="map-blocks">
        {BLOCKS.map(([x, y, w, h], i) => (
          <rect
            key={i} x={x} y={y} width={w} height={h} rx="2.5"
            fill="var(--muted-foreground)" opacity={i % 3 === 0 ? "0.16" : "0.1"}
          />
        ))}
      </g>

      {/* ═══ دانشگاه سیستان و بلوچستان ═══ */}
      <g>
        <path
          d="M96 190 h96 a10 10 0 0 1 10 10 v52 a10 10 0 0 1 -10 10 h-96 a10 10 0 0 1 -10 -10 v-52 a10 10 0 0 1 10 -10 z"
          fill="var(--surface-3)" stroke="var(--line-strong)" strokeWidth="1.4"
        />
        <g transform="translate(102 198) scale(0.8)" color="var(--muted-foreground)"><Landmark size={22} /></g>
        <text x="196" y="230" fontSize="12" fontWeight="800" fill="var(--foreground)" textAnchor="end" fontFamily="inherit">
          دانشگاه سیستان
        </text>
        <text x="196" y="248" fontSize="12" fontWeight="800" fill="var(--foreground)" textAnchor="end" fontFamily="inherit">
          و بلوچستان
        </text>
      </g>

      {/* ═══ فرودگاه بین‌المللی زاهدان ═══ */}
      <g>
        <rect x="540" y="150" width="112" height="52" rx="10" fill="var(--surface-3)" stroke="var(--line-strong)" strokeWidth="1.4" />
        {/* باند فرود */}
        <path d="M552 188h88" stroke="var(--muted-foreground)" strokeWidth="5" opacity="0.35" strokeLinecap="round" />
        <path d="M552 188h88" stroke="var(--card)" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="12 8" />
        <g transform="translate(566 156) rotate(-18)" className="map-bob" color="var(--muted-foreground)">
          <Plane size={22} />
        </g>
        <text x="596" y="218" fontSize="10.5" fontWeight="700" fill="var(--muted-foreground)" textAnchor="middle" fontFamily="inherit">
          فرودگاه بین‌المللی زاهدان
        </text>
      </g>

      {/* ═══ پارک علم و فناوری — مقصد ═══ */}
      <g>
        {/* هاله */}
        <circle cx="212" cy="322" r="86" fill="url(#zm-park-glow)" />
        {/* محوطهٔ پارک */}
        <path
          pathLength={1}
          d="M148 292 h104 a12 12 0 0 1 12 12 v52 a12 12 0 0 1 -12 12 h-104 a12 12 0 0 1 -12 -12 v-52 a12 12 0 0 1 12 -12 z"
          fill="var(--brand-subtle)" stroke="var(--brand)" strokeWidth="2"
          className="map-park-area"
        />
        {/* بلوک‌های ساختمان پارک */}
        <g fill="var(--brand)" opacity="0.5">
          <rect x="158" y="304" width="30" height="20" rx="3" />
          <rect x="194" y="304" width="22" height="20" rx="3" />
          <rect x="222" y="304" width="30" height="20" rx="3" />
          <rect x="158" y="332" width="22" height="18" rx="3" />
          <rect x="188" y="332" width="30" height="18" rx="3" />
        </g>
        {/* درخت‌ها */}
        <g fill="var(--brand)" opacity="0.65">
          <circle cx="152" cy="358" r="3.4" /><circle cx="162" cy="362" r="2.6" />
          <circle cx="230" cy="360" r="3" /><circle cx="240" cy="356" r="2.4" />
        </g>
        <text x="200" y="286" fontSize="12.5" fontWeight="800" fill="var(--brand)" textAnchor="middle" fontFamily="inherit">
          پارک علم و فناوری
        </text>
        <text x="200" y="392" fontSize="11" fontWeight="700" fill="var(--muted-foreground)" textAnchor="middle" fontFamily="inherit">
          بلوار دانشگاه — زاهدان
        </text>

        {/* رادار پین */}
        <circle cx="254" cy="316" r="15" fill="none" stroke="var(--brand)" strokeWidth="2" className="map-ring" />
        <circle cx="254" cy="316" r="15" fill="none" stroke="var(--brand)" strokeWidth="2" className="map-ring" style={{ animationDelay: "1.1s" }} />
        {/* خود پین */}
        <g transform="translate(254 316)" className="map-pin">
          <g transform="translate(-12 -26)">
            <path
              d="M12 23.5s-8.4-6.7-8.4-13.2A8.4 8.4 0 0 1 20.4 10.3c0 6.5-8.4 13.2-8.4 13.2z"
              fill="var(--brand)" stroke="var(--background)" strokeWidth="1.6"
            />
            <circle cx="12" cy="10" r="3" fill="var(--background)" />
          </g>
        </g>
        {/* مختصات */}
        <g>
          <rect x="196" y="416" width="128" height="24" rx="12" fill="var(--card)" stroke="var(--line)" strokeWidth="1.2" />
          <circle cx="210" cy="428" r="3" fill="var(--brand-2)" className="map-blink" />
          <text x="266" y="432" fontSize="11" fontFamily="var(--font-mono, monospace)" fontWeight="600" fill="var(--foreground)" textAnchor="middle">
            29.49°N — 60.86°E
          </text>
        </g>
      </g>

      {/* ═══ قطب‌نما ═══ */}
      <g transform="translate(614 66)">
        <circle r="26" fill="var(--card)" stroke="var(--line)" strokeWidth="1.4" />
        <circle r="18" fill="none" stroke="var(--line)" strokeWidth="0.8" strokeDasharray="2 3" />
        <g className="map-needle">
          <path d="M0 -14 L4.5 0 L0 14 L-4.5 0 Z" fill="var(--brand)" />
          <path d="M0 -14 L4.5 0 L0 2 L-4.5 0 Z" fill="var(--brand)" opacity="0.55" />
        </g>
        <circle r="2.6" fill="var(--card)" stroke="var(--brand)" strokeWidth="1.2" />
        <text x="0" y="-32" fontSize="10.5" fontWeight="800" fill="var(--muted-foreground)" textAnchor="middle" fontFamily="inherit">N</text>
      </g>

      {/* ═══ مقیاس ═══ */}
      <g transform="translate(48 458)">
        <path d="M0 0v6M45 0v6M90 0v6" stroke="var(--muted-foreground)" strokeWidth="1.4" />
        <path d="M0 3h90" stroke="var(--muted-foreground)" strokeWidth="1.4" />
        <text x="45" y="-6" fontSize="10" fontWeight="700" fill="var(--muted-foreground)" textAnchor="middle" fontFamily="inherit">
          ~۲ کیلومتر
        </text>
      </g>

      {/* برچسب مرکز شهر */}
      <g transform="translate(414 268)">
        <circle r="4.5" fill="var(--muted-foreground)" opacity="0.75" />
        <circle r="9" fill="none" stroke="var(--muted-foreground)" strokeWidth="1.2" opacity="0.4" />
        <text x="-14" y="-14" fontSize="11.5" fontWeight="800" fill="var(--muted-foreground)" textAnchor="end" fontFamily="inherit">
          مرکز زاهدان
        </text>
      </g>
    </svg>
  );
}

/* ───────────────────────── دکمه‌های مسیریابی ───────────────────────── */
export function DirectionsButtons({ compact = false }: { compact?: boolean }) {
  const base = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-[13.5px] font-bold transition-all duration-200 active:scale-[0.98]";
  return (
    <div className={`flex flex-wrap gap-3 ${compact ? "" : "mt-6"}`}>
      <a
        href={DIRECTIONS_LINKS.google}
        target="_blank"
        rel="noopener noreferrer"
        className={`${base} bg-brand text-primary-foreground shadow-md hover:shadow-lg hover:brightness-110`}
      >
        <Navigation size={16} /> مسیریابی با گوگل‌مپ
      </a>
      <a
        href={DIRECTIONS_LINKS.neshan}
        target="_blank"
        rel="noopener noreferrer"
        className={`${base} border border-line-strong bg-card text-heading hover:border-brand hover:text-brand`}
      >
        <MapPin size={16} /> نقشهٔ نشان
      </a>
      <A to="/contact" className={`${base} text-muted-foreground hover:bg-surface-2 hover:text-heading`}>
        <Route size={16} /> راهنمای رسیدن
      </A>
    </div>
  );
}

/* ───────────────────────── نوار موقعیت — فقط صفحات مرتبط (خانه / تماس) ───────────────────────── */
export function LocationBand() {
  const FACTS: { icon: typeof Plane; label: string }[] = [
    { icon: Landmark, label: "هم‌جوار دانشگاه سیستان و بلوچستان" },
    { icon: Plane, label: "~۱۵ دقیقه از فرودگاه بین‌المللی" },
    { icon: Compass, label: "شرق ایران — چهارراه راه‌آهن شرق" },
  ];
  return (
    <section className="relative border-t border-line" aria-label="موقعیت مکانی کارگاه">
      <div className="contour-bg absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="hero-glow-b -top-24 start-[-80px] h-64 w-64 opacity-50" aria-hidden="true" />
      <div className="container-site relative grid items-center gap-8 py-10 md:py-12 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <p className="kicker"><MapPin size={14} /> موقعیت کارگاه</p>
          <h2 className="mt-4 text-[21px] font-black leading-[1.6] text-heading md:text-[26px]">
            پارک علم و فناوری سیستان و بلوچستان — زاهدان
          </h2>
          <p className="mt-3 max-w-md text-[13px] leading-[2] text-muted-foreground">
            کارگاه در بلوار دانشگاه زاهدان، در مجاورت پردیس دانشگاه سیستان و بلوچستان قرار دارد؛
            در قلب اکوسیستم نوآوری استان، با دسترسی مستقیم به جادهٔ فرودگاه و راه‌آهن شرق.
          </p>
          <DirectionsButtons />
          <ul className="mt-6 flex flex-wrap gap-2.5">
            {FACTS.map((f) => (
              <li key={f.label} className="flex items-center gap-2 rounded-full border border-line bg-card/80 px-3.5 py-1.5 text-[11.5px] font-semibold text-muted-foreground backdrop-blur-sm">
                <f.icon size={13} className="text-brand" /> {f.label}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative">
          <div className="map-frame overflow-hidden rounded-2xl border border-line bg-card shadow-lg">
            <ZahedanMap className="h-auto w-full" compact />
          </div>
          <span className="absolute -bottom-3 -start-2 rounded-xl border border-line bg-card/95 px-3 py-1.5 text-[10.5px] font-bold text-muted-foreground shadow-md backdrop-blur-sm">
            نقشهٔ شماتیک زاهدان — طراحی اختصاصی روند
          </span>
        </div>
      </div>
    </section>
  );
}
