"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { api } from "@/lib/client";
import { Section, Figure, Money, StatusChip, A, LinkButton, Loading, Empty, Reveal, Stagger, StaggerItem, Counter, LiveBar, BlueprintDraw, TechCorners } from "@/components/site/ui";
import { LocationBand } from "@/components/site/map";
import { formatDate } from "@/lib/format";
import { COURSE_KIND, COURSE_LEVEL } from "@/lib/labels";
import {
  ArrowLeft, Ruler, Clock, Layers, CncMachine, Printer3d, LaserCut, Metrology,
  Scan3d, PenTool, Cog, Sparkles, ShieldCheck, Truck, Leaf, CheckCircle, Gauge, BadgeCheck, Boxes, Zap,
} from "@/components/site/icons";

type HomeData = {
  services: { slug: string; title: string; summary: string; tolerance: string; leadTime: string; cover: string; isFeatured: boolean; category: { title: string } | null }[];
  machines: { code: string; name: string; modelName: string; manufacturer: string; workEnvelope: string; axisCount: number; accuracy: string; status: string; utilizationPercent: number; photo: string; specNotes: string }[];
  caseStudies: { slug: string; title: string; industry: string; material: string; leadTime: number; summary: string; cover: string }[];
  products: { slug: string; title: string; summary: string; price: number; unit: string; cover: string; stock: number; kind: string; category: { title: string } | null }[];
  articles: { slug: string; title: string; excerpt: string; cover: string; readMinutes: number; publishedAt: string; kind: string; category: { title: string } | null; authorName: string }[];
  courses: { slug: string; title: string; summary: string; kind: string; level: string; startDate: string | null; sessionCount: number; price: number; capacity: number; cover: string }[];
  labs: { name: string; summary: string; capabilities: string; accreditation: string; photo: string }[];
  certifications: { title: string; issuer: string; description: string }[];
  stats: { requests: number; projects: number };
};

const STEPS: [string, string][] = [
  ["ثبت درخواست", "فرم قطعه را با فایل یا نقشه پر می‌کنید؛ کد پیگیری می‌گیرید."],
  ["تماس و بررسی DFM", "کارشناس تماس می‌گیرد، هندسه را از دید ساخت چک می‌کند."],
  ["پیشنهاد قیمت", "قیمت و زمان تحویل کتبی اعلام می‌شود؛ پیش‌پرداخت ۵۰٪."],
  ["ساخت", "برنامه‌نویسی، ماشین‌کاری یا چاپ روی دستگاه‌های کارگاه."],
  ["بازرسی", "اندازه‌گیری CMM ابعاد بحرانی و گزارش انطباق."],
  ["تحویل", "بسته‌بندی طبق پروتکل، ارسال یا تحویل حضوری."],
];

const MATERIALS = [
  "آلومینیوم ۷۰۷۵", "تیتانیوم Grade 5", "اینکونل ۷۱۸", "فولاد ابزار H13",
  "فسفر برنز", "PEEK", "POM", "ULTEM 9085", "ABS-CF", "رزین مهندسی Tough",
];

function ServiceIcon({ category }: { category?: string | null }) {
  const c = category ?? "";
  if (c.includes("ماشین")) return <CncMachine size={22} />;
  if (c.includes("چاپ")) return <Printer3d size={22} />;
  if (c.includes("لیزر") || c.includes("برش") || c.includes("ورق")) return <LaserCut size={22} />;
  if (c.includes("اندازه") || c.includes("مترولوژی") || c.includes("بازرسی")) return <Metrology size={22} />;
  if (c.includes("اسکن") || c.includes("معکوس")) return <Scan3d size={22} />;
  if (c.includes("طراحی") || c.includes("مهندسی")) return <PenTool size={22} />;
  return <Cog size={22} />;
}

const WHY_US: { icon: typeof Cog; title: string; desc: string; stat: string }[] = [
  { icon: Gauge, title: "دقت قابل اندازه‌گیری", desc: "هر قطعه با CMM اندازه‌گیری و گزارش انطباق با نقشه همراهش تحویل می‌شود؛ ادعای دقت، سند دارد.", stat: "±۰٫۰۰۵ mm" },
  { icon: Zap, title: "تحویل سریع", desc: "زمان‌بندی دستگاه‌ها به‌صورت هفتگی است و سفارش‌های فوری در شیفت دوم جا می‌گیرند.", stat: "از ۳ روز" },
  { icon: BadgeCheck, title: "متریال با گواهی", desc: "شمش‌ها با گواهی آنالیز و شمارهٔ ذوب؛ برای صنایع حساس، ردیابی کامل از متریال تا تحویل.", stat: "ASTM / AMS" },
  { icon: Boxes, title: "زیر یک سقف", desc: "ماشین‌کاری، چاپ سه‌بعدی، اسکن و بازرسی همه در کارگاه؛ بدون برون‌سپاری و اتلاف وقت.", stat: "۸ خدمت" },
];

export function HomePage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["home"],
    queryFn: () => api<HomeData>("/api/home"),
  });

  if (isLoading) return <Loading />;
  if (isError || !data) {
    return (
      <div className="container-site py-16">
        <Empty title="خطا در بارگذاری صفحه" sub="اتصال به سرور برقرار نشد." action={<button type="button" className="btn btn-soft" onClick={() => refetch()}>تلاش دوباره</button>} />
      </div>
    );
  }

  const fa = (n: number) => new Intl.NumberFormat("fa-IR").format(n);
  const heroMachine = data.machines[0];

  return (
    <>
      {/* ═══ هیرو ═══ */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="grid-bg absolute inset-0" aria-hidden="true" />
        <div className="hero-glow-a -top-24 start-[-140px] h-96 w-96" aria-hidden="true" />
        <div className="hero-glow-b top-40 end-[-120px] h-[420px] w-[420px]" aria-hidden="true" />

        <div className="container-site relative grid items-center gap-12 py-16 md:py-24 lg:grid-cols-[1.08fr_1fr]">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="kicker">
              <Leaf size={14} /> کارگاه ساخت دیجیتال — زاهدان
            </p>
            <h1 className="mt-5 text-[34px] font-black leading-[1.35] text-heading md:text-[50px]">
              قطعه‌ات را می‌سازیم.
              <br />
              <span className="bg-gradient-to-l from-brand to-brand-2 bg-clip-text text-transparent">از فایل تا تحویل.</span>
            </h1>
            <p className="mt-6 max-w-xl text-[15px] leading-[2.1] text-muted-foreground">
              ماشین‌کاری CNC پنج‌محوره، چاپ سه‌بعدی صنعتی و مترولوژی زیر یک سقف.
              فایل STEP بفرستید؛ قیمت و زمان تحویل را کتبی می‌گیرید و قطعه را با گزارش اندازه‌گیری تحویل می‌دهید.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <LinkButton to="/request" className="!min-h-12 px-7 text-[14.5px]">
                درخواست ساخت قطعه <ArrowLeft size={17} />
              </LinkButton>
              <LinkButton to="/services" variant="outline" className="!min-h-12 px-7 text-[14.5px]">
                مشاهدهٔ خدمات کارگاه
              </LinkButton>
            </div>

            {/* آمار واقعی */}
            <dl className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                [<Counter key="s" value={data.services.length} />, "خدمت فعال"],
                [<Counter key="m" value={data.machines.length} />, "دستگاه CNC و چاپ"],
                [<>۳ روز</>, "سریع‌ترین تحویل"],
                [<>±۰٫۰۱<span className="text-[0.7em]">mm</span></>, "بهترین تلرانس"],
              ].map(([v, l], i) => (
                <Reveal key={i} delay={0.15 + i * 0.08} y={16}>
                  <div className="group relative overflow-hidden rounded-2xl border border-line bg-card/80 px-4 py-3.5 shadow-sm backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md">
                    <TechCorners className="opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    <dt className="text-[17px] font-black text-heading" style={{ direction: "rtl" }}>{v}</dt>
                    <dd className="mt-1 text-[11.5px] text-muted-foreground">{l}</dd>
                  </div>
                </Reveal>
              ))}
            </dl>
          </motion.div>

          {/* تصویر هیرو + نقشهٔ فنی متحرک + نشان‌های شناور */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <Figure
              src={heroMachine?.photo ?? ""}
              alt="مرکز ماشین‌کاری پنج‌محوره در حال برش قطعهٔ فلزی با خنک‌کاری پرفشار"
              caption={`${heroMachine?.manufacturer} ${heroMachine?.modelName} — مرکز ماشین‌کاری پنج‌محوره، سلول اصلی کارگاه`}
              ratio="aspect-[4/3]"
              className="shadow-xl"
            />
            {/* نقشهٔ فنی — خودش را می‌کشد */}
            <BlueprintDraw className="absolute -bottom-10 -start-6 hidden w-[240px] rotate-[-4deg] rounded-2xl border border-line bg-card/90 p-2.5 shadow-lg backdrop-blur-sm md:block" delay={0.9} />
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-4 -start-3 flex items-center gap-2.5 rounded-2xl border border-line bg-card/90 px-4 py-3 shadow-lg backdrop-blur-sm sm:-start-6"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-subtle text-brand"><Ruler size={18} /></span>
              <span>
                <span className="block text-[13px] font-black text-heading">تلرانس ±۰٫۰۰۵</span>
                <span className="block text-[10.5px] text-muted-foreground">میلی‌متر</span>
              </span>
            </motion.div>
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
              className="absolute -bottom-4 -end-2 flex items-center gap-2.5 rounded-2xl border border-line bg-card/90 px-4 py-3 shadow-lg backdrop-blur-sm sm:-end-5"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-2-subtle text-brand-2"><Truck size={18} /></span>
              <span>
                <span className="block text-[13px] font-black text-heading">تحویل از ۳ روز</span>
                <span className="block text-[10.5px] text-muted-foreground">کاری با گزارش بازرسی</span>
              </span>
            </motion.div>
          </motion.div>
        </div>

        {/* نوار متریال */}
        <div className="relative border-t border-line bg-surface-2/50 py-3.5" dir="ltr">
          <div className="marquee-track gap-10 opacity-95">
            {[...MATERIALS, ...MATERIALS].map((m, i) => (
              <span key={i} className="flex shrink-0 items-center gap-2.5 text-[12.5px] font-semibold text-muted-foreground" dir="rtl">
                <Leaf size={13} className="text-brand" /> {m}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ خدمات ═══ */}
      <Section
        kicker="خدمات کارگاه"
        title="هشت خدمت فعال"
        sub="هر خدمت با تلرانس و زمان تحویل مشخص. اگر مطمئن نیستید کدام مسیر برای قطعهٔ شما درست است، درخواست بدهید تا کارشناس راهنمایی کند."
        action={<LinkButton to="/services" variant="ghost">همهٔ خدمات <ArrowLeft size={15} /></LinkButton>}
      >
        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {data.services.map((s) => (
            <StaggerItem key={s.slug}>
              <A
                to={`/services/${s.slug}`}
                className="card-hover group flex h-full flex-col overflow-hidden"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-surface-2">
                  <img src={s.cover} alt={s.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]" loading="lazy" />
                  <span className="absolute bottom-3 start-3 flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-card/90 text-brand shadow-md backdrop-blur-sm">
                    <ServiceIcon category={s.category?.title} />
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-[11.5px] font-semibold text-brand-2">{s.category?.title ?? "خدمت"}</p>
                  <h3 className="mt-1.5 text-[15.5px] font-extrabold leading-6 text-heading">{s.title}</h3>
                  <p className="mt-2 line-clamp-2 text-[12.5px] leading-6 text-muted-foreground">{s.summary}</p>
                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                    {s.tolerance && <span className="chip"><Ruler size={12} className="text-brand" />{s.tolerance}</span>}
                    {s.leadTime && <span className="chip"><Clock size={12} className="text-brand" />{s.leadTime}</span>}
                  </div>
                </div>
              </A>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      {/* ═══ چرا روند ═══ */}
      <Section
        kicker="چرا فبلب روند؟"
        title="چرا تیم‌های محصول به ما اعتماد می‌کنند"
        sub="چهار دلیل مشتری‌پسند — هر کدام قابل اندازه‌گیری، بدون شعار."
        className="relative"
      >
        <div className="circuit-bg absolute inset-0 opacity-60" aria-hidden="true" />
        <Stagger className="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_US.map((w) => (
            <StaggerItem key={w.title}>
              <div className="card-hover group relative h-full overflow-hidden p-6">
                <TechCorners className="opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-brand-strong text-primary-foreground shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                  <w.icon size={22} />
                </span>
                <h3 className="mt-4 text-[15.5px] font-extrabold text-heading">{w.title}</h3>
                <p className="mt-2 text-[12.5px] leading-[1.9] text-muted-foreground">{w.desc}</p>
                <p className="num mt-4 border-t border-line pt-3 font-mono text-[13px] font-bold tracking-wide text-brand" dir="ltr">{w.stat}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      {/* ═══ دستگاه‌ها ═══ */}
      <Section
        kicker="تجهیزات"
        title="دستگاه‌های کارگاه"
        sub="وضعیت لحظه‌ای دستگاه‌ها روی سایت نمایش داده می‌شود؛ برای زمان‌بندی سفارش فوری با ما تماس بگیرید."
        action={<LinkButton to="/about" variant="ghost">معرفی کامل کارگاه <ArrowLeft size={15} /></LinkButton>}
        className="border-y border-line bg-surface-2/40"
      >
        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.machines.map((m) => (
            <StaggerItem key={m.code}>
              <article className="card-hover group h-full overflow-hidden">
                <div className="relative aspect-[16/9] overflow-hidden bg-surface-2">
                  <img src={m.photo} alt={`${m.name} ${m.manufacturer} ${m.modelName}`} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" loading="lazy" />
                  <span className="absolute top-3 start-3"><StatusChip value={m.status} kind="machine" live={m.status === "OPERATIONAL"} /></span>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-[14.5px] font-extrabold text-heading">{m.name}</h3>
                      <p className="mt-0.5 text-[12px] text-muted-foreground">{m.manufacturer} {m.modelName}</p>
                    </div>
                    <span className="code-chip">{m.code}</span>
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-[12px]">
                    <div className="flex justify-between gap-2"><dt className="text-muted-foreground">محور</dt><dd className="num font-bold">{fa(m.axisCount)} محور</dd></div>
                    <div className="flex justify-between gap-2"><dt className="text-muted-foreground">دقت</dt><dd className="font-bold">{m.accuracy}</dd></div>
                    <div className="flex justify-between gap-2 col-span-2"><dt className="text-muted-foreground">محدودهٔ کاری</dt><dd className="font-bold">{m.workEnvelope.split(" ").slice(0, 3).join(" ")}</dd></div>
                  </dl>
                  <div className="mt-4">
                    <LiveBar label="بهره‌وری" value={m.utilizationPercent} />
                  </div>
                </div>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      {/* ═══ مسیر سفارش ═══ */}
      <Section
        kicker="فرایند"
        title="مسیر سفارش از اول تا آخر"
        sub="بدون بروکراسی اضافه: هر مرحله خروجی مشخصی دارد که در پرتال پیگیری‌اش می‌کنید."
        className="relative"
      >
        <div className="contour-bg absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-line-strong to-transparent" aria-hidden="true" />
        <Stagger className="relative grid gap-5 md:grid-cols-3">
          {STEPS.map(([title, desc], i) => (
            <StaggerItem key={title}>
              <div className="card-hover relative h-full p-6">
                <span className="num flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-brand-strong text-[15px] font-black text-primary-foreground shadow-md">
                  {String(i + 1).padStart(2, "۰")}
                </span>
                <h3 className="mt-4 text-[15.5px] font-extrabold text-heading">{title}</h3>
                <p className="mt-2 text-[12.5px] leading-7 text-muted-foreground">{desc}</p>
                {i < 5 && (
                  <span className="absolute top-10 -start-3 hidden h-px w-3 border-t-2 border-dashed border-line-strong md:block" aria-hidden="true" />
                )}
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      {/* ═══ نمونه‌کارها ═══ */}
      <Section
        kicker="نمونه‌کارها"
        title="کارهایی که تحویل داده‌ایم"
        sub="پروژه‌های مشتری محرمانه‌اند؛ فقط مواردی که اجازهٔ انتشار دارند اینجا می‌آیند."
        action={<LinkButton to="/projects" variant="ghost">همهٔ نمونه‌کارها <ArrowLeft size={15} /></LinkButton>}
        className="border-y border-line bg-surface-2/40"
      >
        <Stagger className="grid gap-5 md:grid-cols-2">
          {data.caseStudies.map((c) => (
            <StaggerItem key={c.slug}>
              <A to={`/projects/${c.slug}`} className="card-hover group grid h-full overflow-hidden sm:grid-cols-[1fr_1.1fr]">
                <div className="relative aspect-[4/3] overflow-hidden bg-surface-2 sm:aspect-auto sm:border-e sm:border-line">
                  <img src={c.cover} alt={c.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]" loading="lazy" />
                </div>
                <div className="flex flex-col p-6">
                  <div className="flex flex-wrap gap-2">
                    <span className="chip">{c.industry}</span>
                    <span className="chip">{c.material}</span>
                  </div>
                  <h3 className="mt-3 text-[16.5px] font-extrabold leading-7 text-heading">{c.title}</h3>
                  <p className="mt-2 line-clamp-3 text-[13px] leading-7 text-muted-foreground">{c.summary}</p>
                  <p className="mt-auto pt-4 text-[12px] text-muted-foreground">
                    زمان اجرا: <span className="num font-black text-brand">{fa(c.leadTime)} روز</span>
                  </p>
                </div>
              </A>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      {/* ═══ فروشگاه ═══ */}
      <Section
        kicker="فروشگاه متریال"
        title="متریال و ابزار با گواهی"
        sub="شمش تیتانیوم و آلومینیوم با گواهی متریال، ابزار برش و قطعات ساخته‌شدهٔ کارگاه. قیمت‌ها به‌روز هستند."
        action={<LinkButton to="/shop" variant="ghost">همهٔ محصولات <ArrowLeft size={15} /></LinkButton>}
        className="relative"
      >
        <div className="stripes-bg absolute inset-0 opacity-50" aria-hidden="true" />
        <Stagger className="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {data.products.map((p) => (
            <StaggerItem key={p.slug}>
              <A to={`/shop/${p.slug}`} className="card-hover group flex h-full flex-col overflow-hidden">
                <div className="relative aspect-[5/4] overflow-hidden bg-surface-2">
                  <img src={p.cover} alt={p.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]" loading="lazy" />
                  {p.stock > 0 && p.stock <= 3 && (
                    <span className="absolute top-3 end-3 rounded-full border border-warn/30 bg-warn-subtle px-2.5 py-1 text-[10.5px] font-bold text-warn">
                      آخرین موجودی
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-[11.5px] font-semibold text-brand-2">{p.category?.title}</p>
                  <h3 className="mt-1 line-clamp-2 text-[13.5px] font-extrabold leading-6 text-heading">{p.title}</h3>
                  <div className="mt-auto flex items-end justify-between pt-3">
                    <Money value={p.price} className="text-[14.5px] font-black text-heading" />
                    <span className="text-[11px] text-muted-foreground">هر {p.unit}</span>
                  </div>
                </div>
              </A>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      {/* ═══ دانش‌نامه و آموزش ═══ */}
      <Section
        kicker="دانش فنی"
        title="یادداشت‌های کارگاهی"
        sub="آنچه در کارگاه یاد گرفتیم — بدون ترجمهٔ متن‌های عمومی."
        className="border-y border-line bg-surface-2/40"
      >
        <Stagger className="grid gap-5 md:grid-cols-3">
          {data.articles.map((a) => (
            <StaggerItem key={a.slug}>
              <A to={`/knowledge/${a.slug}`} className="card-hover group flex h-full flex-col overflow-hidden">
                <div className="aspect-[16/8] overflow-hidden bg-surface-2">
                  <img src={a.cover} alt={a.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]" loading="lazy" />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-2 text-[11.5px] text-muted-foreground">
                    <span className="font-semibold text-brand-2">{a.category?.title}</span>
                    <span className="h-3 w-px bg-line-strong" aria-hidden="true" />
                    <span className="num">{fa(a.readMinutes)} دقیقه مطالعه</span>
                  </div>
                  <h3 className="mt-2 text-[15.5px] font-extrabold leading-7 text-heading">{a.title}</h3>
                  <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-6 text-muted-foreground">{a.excerpt}</p>
                  <p className="mt-auto pt-3 text-[11px] text-muted-foreground">{formatDate(a.publishedAt)}</p>
                </div>
              </A>
            </StaggerItem>
          ))}
        </Stagger>

        {/* دوره‌ها */}
        <div className="mt-12 border-t border-line pt-12">
          <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="kicker">آموزش</p>
              <h2 className="sec-title mt-3">دوره‌های کارگاهی</h2>
            </div>
            <LinkButton to="/training" variant="ghost">همهٔ دوره‌ها <ArrowLeft size={15} /></LinkButton>
          </Reveal>
          <Stagger className="grid gap-5 md:grid-cols-3">
            {data.courses.map((c) => (
              <StaggerItem key={c.slug}>
                <A to={`/training/${c.slug}`} className="card-hover flex h-full flex-col p-6">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-brand/25 bg-brand-subtle px-2.5 py-1 text-[11px] font-bold text-brand">{COURSE_KIND[c.kind] ?? c.kind}</span>
                    <span className="chip">{COURSE_LEVEL[c.level] ?? c.level}</span>
                  </div>
                  <h3 className="mt-3 text-[15.5px] font-extrabold leading-7 text-heading">{c.title}</h3>
                  <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-6 text-muted-foreground">{c.summary}</p>
                  <div className="mt-4 flex items-end justify-between border-t border-line pt-3.5">
                    <div className="text-[11.5px] text-muted-foreground">
                      <span className="flex items-center gap-1.5"><Layers size={13} className="text-brand" /> <span className="num">{fa(c.sessionCount)}</span> جلسه</span>
                      {c.startDate && <span className="mt-1 block">شروع: {formatDate(c.startDate)}</span>}
                    </div>
                    <Money value={c.price} className="text-[13.5px] font-black text-heading" />
                  </div>
                </A>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </Section>

      {/* ═══ آزمایشگاه و اعتبار ═══ */}
      <Section
        kicker="زیرساخت"
        title="آزمایشگاه‌های اختصاصی"
        sub="اندازه‌گیری و آزمون داخل کارگاه انجام می‌شود؛ برای برون‌سپاری لازم نیست منتظر بمانید."
      >
        <Stagger className="grid gap-5 md:grid-cols-3">
          {data.labs.map((l) => (
            <StaggerItem key={l.name}>
              <article className="card-hover group h-full overflow-hidden">
                <div className="aspect-[16/8] overflow-hidden bg-surface-2">
                  <img src={l.photo} alt={l.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]" loading="lazy" />
                </div>
                <div className="p-5">
                  <h3 className="flex items-center gap-2 text-[14.5px] font-extrabold text-heading">
                    <ShieldCheck size={17} className="text-brand" /> {l.name}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-6 text-muted-foreground">{l.summary}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {l.capabilities.split("|").map((cap) => <span key={cap} className="chip">{cap}</span>)}
                  </div>
                </div>
              </article>
            </StaggerItem>
          ))}
        </Stagger>

        {data.certifications.length > 0 && (
          <Reveal className="mt-10 flex flex-wrap items-center justify-center gap-3">
            {data.certifications.map((c) => (
              <span key={c.title} className="flex items-center gap-2 rounded-2xl border border-ok/25 bg-ok-subtle px-4 py-2.5 text-[12.5px] font-bold text-ok">
                <CheckCircle size={15} /> {c.title}
                <span className="font-medium opacity-75">— {c.issuer}</span>
              </span>
            ))}
          </Reveal>
        )}
      </Section>

      {/* ═══ فراخوان ═══ */}
      <section className="border-t border-line">
        <div className="container-site py-16 md:py-24">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl p-8 text-primary-foreground shadow-xl md:p-14" style={{ background: "linear-gradient(130deg, var(--brand) 0%, var(--brand-strong) 55%, var(--brand-2) 145%)" }}>
              <div className="grid-bg absolute inset-0 opacity-20" aria-hidden="true" />
              <div className="hero-glow-a -top-32 -start-24 h-80 w-80 !bg-[radial-gradient(circle,rgba(255,255,255,0.16)_0%,transparent_68%)]" aria-hidden="true" />
              <div className="relative grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
                <div>
                  <p className="flex items-center gap-2 text-[13px] font-bold opacity-90">
                    <Sparkles size={16} /> قدم بعدی
                  </p>
                  <h2 className="mt-3 text-[26px] font-black leading-[1.45] md:text-[32px]">
                    قطعه‌ای در دست دارید؟
                  </h2>
                  <p className="mt-4 max-w-xl text-[14px] leading-[2.1] opacity-90">
                    فایل STEP، STL یا نقشهٔ PDF را با فرم درخواست بفرستید. تا پایان روز کاری بعد
                    کارشناس تماس می‌گیرد و مسیر ساخت قطعهٔ شما را مشخص می‌کند. اگر فقط سؤال فنی دارید،
                    همین‌قدر هم کافی است.
                  </p>
                </div>
                <div className="flex flex-col gap-3 md:items-end">
                  <A to="/request" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary-foreground px-7 text-[14px] font-black text-brand shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]">
                    ثبت درخواست ساخت <ArrowLeft size={17} />
                  </A>
                  <A to="/track" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-primary-foreground/40 px-7 text-[14px] font-bold transition-colors hover:bg-primary-foreground/10">
                    پیگیری درخواست قبلی
                  </A>
                </div>
              </div>
            </div>
          </Reveal>
          <p className="mt-5 text-center text-[12.5px] leading-6 text-muted-foreground">
            تا امروز <span className="num font-black text-brand"><Counter value={data.stats.requests} /></span> درخواست ثبت شده و
            <span className="num font-black text-brand"> <Counter value={data.stats.projects} /></span> پروژهٔ ساخت در کارگاه اجرا شده است.
          </p>
        </div>
      </section>

      {/* ═══ موقعیت کارگاه — نقشهٔ زاهدان ═══ */}
      <Reveal>
        <LocationBand />
      </Reveal>
    </>
  );
}
