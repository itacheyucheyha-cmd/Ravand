"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { api } from "@/lib/client";
import {
  Section, Figure, Money, A, LinkButton, Loading, Empty, Reveal, Stagger, StaggerItem,
  TechCorners,
} from "@/components/site/ui";
import { LocationBand } from "@/components/site/map";
import { formatDate } from "@/lib/format";
import { COURSE_KIND, COURSE_LEVEL } from "@/lib/labels";
import {
  HERO, STATS, PHILOSOPHY, APPROACH, PROBLEM_STEPS, SERVICES, PROJECTS, PORTFOLIO_SCOPE,
  CAPABILITIES, SOFTWARE, CORE_PRINCIPLE, CLIENTS, NETWORK_TEXT, CTA,
} from "@/content/catalog";
import {
  ArrowLeft, Layers, Sparkles, Quote, Cog, CheckCircle, Leaf, PenTool, Cpu, Boxes, Users,
} from "@/components/site/icons";

type HomeData = {
  products: { slug: string; title: string; summary: string; price: number; unit: string; cover: string; stock: number; kind: string; category: { title: string } | null }[];
  articles: { slug: string; title: string; excerpt: string; cover: string; readMinutes: number; publishedAt: string; kind: string; category: { title: string } | null; authorName: string }[];
  courses: { slug: string; title: string; summary: string; kind: string; level: string; startDate: string | null; sessionCount: number; price: number; capacity: number; cover: string }[];
};

const SERVICE_ICONS = [PenTool, Cog, Layers, Boxes, Cpu, Cog, Sparkles, Layers, CheckCircle, Users, Layers, Cog];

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
  const featured = PROJECTS.slice(0, 6);

  return (
    <>
      {/* ═══ هیرو ═══ */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="grid-bg absolute inset-0" aria-hidden="true" />
        <div className="hero-glow-a -top-24 start-[-140px] h-96 w-96" aria-hidden="true" />
        <div className="hero-glow-b top-40 end-[-120px] h-[420px] w-[420px]" aria-hidden="true" />

        <div className="container-site relative grid items-center gap-12 py-16 md:py-24 lg:grid-cols-[1.1fr_1fr]">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="kicker">
              <Leaf size={14} /> {HERO.kicker}
            </p>
            <h1 className="mt-5 text-[32px] font-black leading-[1.45] text-heading md:text-[46px]">
              {HERO.title}
              <br />
              <span className="bg-gradient-to-l from-brand to-brand-2 bg-clip-text text-transparent">{HERO.titleAccent}</span>
            </h1>
            <p className="mt-6 max-w-xl text-[14.5px] leading-[2.1] text-muted-foreground">
              {HERO.lead}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <LinkButton to="/request" className="!min-h-12 px-7 text-[14.5px]">
                {HERO.primaryCta} <ArrowLeft size={17} />
              </LinkButton>
              <LinkButton to="/services" variant="outline" className="!min-h-12 px-7 text-[14.5px]">
                {HERO.secondaryCta}
              </LinkButton>
            </div>

            <dl className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {STATS.map((s, i) => (
                <Reveal key={s.label} delay={0.15 + i * 0.08} y={16}>
                  <div className="group relative overflow-hidden rounded-2xl border border-line bg-card/80 px-4 py-3.5 shadow-sm backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md">
                    <TechCorners className="opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    <dt className="text-[17px] font-black text-heading" style={{ direction: "rtl" }}>{s.value}</dt>
                    <dd className="mt-1 text-[11.5px] leading-5 text-muted-foreground">{s.label}</dd>
                  </div>
                </Reveal>
              ))}
            </dl>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <Figure
              src="/img/hero-cnc.png"
              alt="مرکز ماشین‌کاری دیجیتال فبلب روند در حال ساخت قطعه"
              caption="فبلب روند — طراحی مهندسی، نمونه‌سازی و ساخت دیجیتال"
              ratio="aspect-[4/3]"
              className="shadow-xl"
            />
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-4 -start-3 flex items-center gap-2.5 rounded-2xl border border-line bg-card/90 px-4 py-3 shadow-lg backdrop-blur-sm sm:-start-6"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-subtle text-brand"><PenTool size={18} /></span>
              <span>
                <span className="block text-[13px] font-black text-heading">از مسئله تا محصول</span>
                <span className="block text-[10.5px] text-muted-foreground">مسیر کامل توسعه</span>
              </span>
            </motion.div>
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
              className="absolute -bottom-4 -end-2 flex items-center gap-2.5 rounded-2xl border border-line bg-card/90 px-4 py-3 shadow-lg backdrop-blur-sm sm:-end-5"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-2-subtle text-brand-2"><Boxes size={18} /></span>
              <span>
                <span className="block text-[13px] font-black text-heading">نمونه‌سازی و ساخت</span>
                <span className="block text-[10.5px] text-muted-foreground">با مستندات فنی</span>
              </span>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ═══ فلسفهٔ مهندسی ═══ */}
      <Section kicker={PHILOSOPHY.label} title="مهندسی، از فهم مسئله تا نتیجهٔ قابل استفاده" className="relative">
        <div className="contour-bg absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="relative grid gap-8 lg:grid-cols-[1.25fr_1fr]">
          <Reveal>
            <blockquote className="card-base relative overflow-hidden p-7 md:p-9">
              <Quote size={40} className="absolute -top-1 end-5 text-brand/10" aria-hidden="true" />
              <p className="relative text-[16px] font-bold leading-[2.15] text-heading md:text-[17.5px]">
                {PHILOSOPHY.quote}
              </p>
            </blockquote>
          </Reveal>
          <Stagger className="grid gap-4">
            {APPROACH.map((a) => (
              <StaggerItem key={a.title}>
                <div className="card-hover h-full p-6">
                  <h3 className="flex items-center gap-2 text-[15px] font-extrabold text-heading">
                    <CheckCircle size={17} className="text-brand" /> {a.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-[2] text-muted-foreground">{a.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </Section>

      {/* ═══ چهار گام ═══ */}
      <Section
        kicker="مسیر کار"
        title="از مسئله تا راهکار"
        sub="هر پروژه چهار گام مشخص دارد؛ خروجی هر گام پیش از رفتن به گام بعد بررسی می‌شود."
        className="relative border-y border-line bg-surface-2/40"
      >
        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PROBLEM_STEPS.map((s) => (
            <StaggerItem key={s.no}>
              <div className="card-hover relative h-full p-6">
                <span className="num flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-brand-strong text-[15px] font-black text-primary-foreground shadow-md">
                  {s.no}
                </span>
                <h3 className="mt-4 text-[15.5px] font-extrabold text-heading">{s.title}</h3>
                <p className="mt-2 text-[12.5px] leading-7 text-muted-foreground">{s.desc}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      {/* ═══ دوازده خدمت ═══ */}
      <Section
        kicker="خدمات تخصصی"
        title="دوازده خدمت مهندسی"
        sub="از طراحی و شبیه‌سازی تا ساخت دیجیتال، مهندسی معکوس و مشاورهٔ فنی — همه زیر یک سقف."
        action={<LinkButton to="/services" variant="ghost">همهٔ خدمات <ArrowLeft size={15} /></LinkButton>}
      >
        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((s, i) => {
            const Icon = SERVICE_ICONS[i] ?? Cog;
            return (
              <StaggerItem key={s.slug}>
                <A to={`/services/${s.slug}`} className="card-hover group flex h-full flex-col overflow-hidden">
                  <div className="relative aspect-[16/9] overflow-hidden bg-surface-2">
                    <img src={s.cover} alt={s.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]" loading="lazy" />
                    <span className="absolute bottom-3 start-3 flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-card/90 text-brand shadow-md backdrop-blur-sm">
                      <Icon size={20} />
                    </span>
                    <span className="num absolute top-3 end-3 rounded-lg border border-line bg-card/90 px-2 py-0.5 text-[11px] font-black text-brand-2 backdrop-blur-sm">
                      {s.code}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-2" dir="ltr">{s.titleEn}</p>
                    <h3 className="mt-1.5 text-[15px] font-extrabold leading-6 text-heading">{s.title}</h3>
                    <p className="mt-2 line-clamp-3 text-[12.5px] leading-6 text-muted-foreground">{s.summary}</p>
                  </div>
                </A>
              </StaggerItem>
            );
          })}
        </Stagger>
      </Section>

      {/* ═══ نمونه‌کارها ═══ */}
      <Section
        kicker="نمونه‌کارها"
        title="پروژه‌هایی که اجرا کرده‌ایم"
        sub={PORTFOLIO_SCOPE}
        action={<LinkButton to="/projects" variant="ghost">همهٔ نمونه‌کارها <ArrowLeft size={15} /></LinkButton>}
        className="border-y border-line bg-surface-2/40"
      >
        <Stagger className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((p) => (
            <StaggerItem key={p.slug}>
              <A to={`/projects/${p.slug}`} className="card-hover group flex h-full flex-col overflow-hidden">
                <div className="relative aspect-[4/3] overflow-hidden bg-surface-2">
                  <img src={p.cover} alt={p.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]" loading="lazy" />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap gap-2">
                    {p.tags.map((t) => <span key={t} className="chip">{t}</span>)}
                  </div>
                  <h3 className="mt-3 text-[15.5px] font-extrabold leading-7 text-heading">{p.title}</h3>
                  <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-6 text-muted-foreground">{p.desc}</p>
                  <p className="mt-auto pt-3 text-[11.5px] text-muted-foreground">کارفرما: {p.client}</p>
                </div>
              </A>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      {/* ═══ توانمندی‌ها و نرم‌افزارها ═══ */}
      <Section kicker="توانمندی فنی" title="چه کارهایی از ما برمی‌آید">
        <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          <Stagger className="grid gap-3 sm:grid-cols-2">
            {CAPABILITIES.map((c) => (
              <StaggerItem key={c.title}>
                <div className="flex items-start gap-3 rounded-2xl border border-line bg-card/70 px-4 py-3.5">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-subtle text-brand"><Cog size={16} /></span>
                  <span>
                    <span className="block text-[12.5px] font-black text-heading" dir="ltr">{c.title}</span>
                    <span className="mt-0.5 block text-[11.5px] leading-5 text-muted-foreground">{c.titleFa}</span>
                  </span>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal delay={0.1}>
            <div className="card-base h-full p-6">
              <h3 className="text-[14px] font-extrabold text-heading">نرم‌افزارهای تخصصی</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {SOFTWARE.map((s) => (
                  <span key={s} className="chip" dir="ltr">{s}</span>
                ))}
              </div>
              <p className="mt-6 border-t border-line pt-4 text-[13px] font-bold leading-[2] text-brand">
                {CORE_PRINCIPLE}
              </p>
            </div>
          </Reveal>
        </div>
      </Section>

      {/* ═══ شبکهٔ مشتریان ═══ */}
      <Section
        kicker="شبکهٔ همکاری"
        title="مجموعه‌هایی که با آن‌ها کار کرده‌ایم"
        sub={NETWORK_TEXT}
        className="border-y border-line bg-surface-2/40"
      >
        <Stagger className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {CLIENTS.map((c) => (
            <StaggerItem key={c.name}>
              <div className="flex h-28 items-center justify-center rounded-2xl border border-line bg-card p-3 transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-sm">
                <img src={c.logo} alt={c.name} className="max-h-20 w-auto max-w-full object-contain" loading="lazy" />
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      {/* ═══ فروشگاه ═══ */}
      <Section
        kicker="فروشگاه"
        title="محصولات و متریال"
        sub="قطعات ساخته‌شده، متریال و ابزار کارگاه — با قیمت به‌روز و موجودی واقعی."
        action={<LinkButton to="/shop" variant="ghost">همهٔ محصولات <ArrowLeft size={15} /></LinkButton>}
      >
        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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

      {/* ═══ دانش فنی و دوره‌ها ═══ */}
      <Section
        kicker="دانش و آموزش"
        title="یادداشت‌های فنی و دوره‌ها"
        sub="مستندسازی پروژه‌ها و آموزش تخصصی، بخشی از کار ما است."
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

        {data.courses.length > 0 && (
          <div className="mt-12 border-t border-line pt-12">
            <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="kicker">آموزش</p>
                <h2 className="sec-title mt-3">دوره‌های تخصصی</h2>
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
        )}
      </Section>

      {/* ═══ فراخوان ═══ */}
      <section className="border-t border-line">
        <div className="container-site py-16 md:py-24">
          <Reveal>
            <div className="on-brand relative overflow-hidden rounded-3xl p-8 text-primary-foreground shadow-xl md:p-14" style={{ background: "linear-gradient(130deg, var(--brand) 0%, var(--brand-strong) 55%, var(--brand-2) 145%)" }}>
              <div className="grid-bg absolute inset-0 opacity-20" aria-hidden="true" />
              <div className="relative grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
                <div>
                  <p className="flex items-center gap-2 text-[13px] font-bold opacity-90">
                    <Sparkles size={16} /> {CTA.kicker}
                  </p>
                  <h2 className="mt-3 text-[26px] font-black leading-[1.45] md:text-[32px]">
                    {CTA.title}
                  </h2>
                  <p className="mt-4 max-w-xl text-[14px] leading-[2.1] opacity-90">
                    {CTA.desc}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {CTA.tags.map((t) => (
                      <span key={t} className="rounded-full border border-primary-foreground/30 px-3 py-1 text-[11.5px] font-bold opacity-90">{t}</span>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-3 md:items-end">
                  <A to="/request" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary-foreground px-7 text-[14px] font-black text-brand shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]">
                    {CTA.button} <ArrowLeft size={17} />
                  </A>
                  <A to="/track" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-primary-foreground/40 px-7 text-[14px] font-bold transition-colors hover:bg-primary-foreground/10">
                    پیگیری درخواست قبلی
                  </A>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <Reveal>
        <LocationBand />
      </Reveal>
    </>
  );
}
