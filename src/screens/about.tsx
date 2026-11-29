"use client";

import {
  PageHead, Section, Figure, LinkButton, Reveal, Stagger, StaggerItem,
} from "@/components/site/ui";
import {
  BRAND, CONTACT, PHILOSOPHY, APPROACH, CAPABILITIES, SOFTWARE, CORE_PRINCIPLE,
  VISION, GROWTH, CLIENTS, NETWORK_TEXT, STATS,
} from "@/content/catalog";
import { ArrowLeft, CheckCircle, Cog, Quote, Sparkles, TrendingUp, Users } from "@/components/site/icons";

export function AboutPage() {
  return (
    <>
      <PageHead
        variant="about"
        kicker="درباره ما"
        title={BRAND.name}
        lead={`${BRAND.company} — ${BRAND.positioning} در ${CONTACT.address}. ${BRAND.taglineFa}`}
      />

      {/* ── معرفی ── */}
      <Section kicker="معرفی" title="ما چه می‌کنیم">
        <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_1fr]">
          <Reveal>
            <Figure
              src="/img/workshop-wide.png"
              alt="نمای کارگاه فبلب روند"
              caption="کارگاه فبلب روند — پارک علم و فناوری سیستان و بلوچستان"
              ratio="aspect-[16/10]"
              className="shadow-lg"
            />
          </Reveal>
          <Reveal delay={0.1}>
            <div className="text-[14.5px] leading-[2] text-foreground">
              <p>
                {BRAND.name} یک زیرساخت تخصصی برای تبدیل مسئله، ایده و نیاز صنعتی به راهکار
                مهندسی، نمونهٔ اولیه و محصول قابل ساخت است. تمرکز ما بر طراحی مهندسی،
                مهندسی معکوس، شبیه‌سازی، نمونه‌سازی و ساخت دیجیتال است.
              </p>
              <p className="mt-4">
                کار ما با فهم مسئله شروع می‌شود، نه با اجرای سفارش. طراحی باید از ابتدا با روش
                ساخت، هزینه، مواد و الزامات واقعی تولید هماهنگ باشد؛ وگرنه خروجی، نقشه‌ای است
                که ساخته نمی‌شود.
              </p>
              <dl className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
                <div className="bg-surface-2/60 px-4 py-3.5">
                  <dt className="text-[11.5px] text-muted-foreground">نام حقوقی</dt>
                  <dd className="mt-0.5 text-[13px] font-bold leading-6 text-heading">{BRAND.company}</dd>
                </div>
                <div className="bg-surface-2/60 px-4 py-3.5">
                  <dt className="text-[11.5px] text-muted-foreground">نشانی</dt>
                  <dd className="mt-0.5 text-[13px] font-bold leading-6 text-heading">{CONTACT.address}</dd>
                </div>
              </dl>
              <div className="mt-6 flex flex-wrap gap-3">
                <LinkButton to="/services">خدمات تخصصی <ArrowLeft size={15} /></LinkButton>
                <LinkButton to="/team" variant="outline">تیم ما</LinkButton>
              </div>
            </div>
          </Reveal>
        </div>
      </Section>

      {/* ── آمار ── */}
      <Section className="border-y border-line bg-surface-2/40">
        <Stagger className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {STATS.map((s) => (
            <StaggerItem key={s.label}>
              <div className="rounded-2xl border border-line bg-card/80 px-5 py-6 text-center">
                <p className="text-[26px] font-black text-brand" style={{ direction: "rtl" }}>{s.value}</p>
                <p className="mt-2 text-[12px] leading-6 text-muted-foreground">{s.label}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      {/* ── فلسفه ── */}
      <Section kicker={PHILOSOPHY.label} title="فلسفهٔ مهندسی ما">
        <Reveal>
          <blockquote className="card-base relative overflow-hidden p-7 md:p-10">
            <Quote size={44} className="absolute -top-1 end-6 text-brand/10" aria-hidden="true" />
            <p className="relative max-w-4xl text-[16.5px] font-bold leading-[2.2] text-heading md:text-[18px]">
              {PHILOSOPHY.quote}
            </p>
          </blockquote>
        </Reveal>
        <Stagger className="mt-6 grid gap-5 md:grid-cols-2">
          {APPROACH.map((a) => (
            <StaggerItem key={a.title}>
              <div className="card-hover h-full p-6">
                <h3 className="flex items-center gap-2 text-[15.5px] font-extrabold text-heading">
                  <CheckCircle size={17} className="text-brand" /> {a.title}
                </h3>
                <p className="mt-2 text-[13px] leading-[2] text-muted-foreground">{a.desc}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      {/* ── توانمندی و نرم‌افزار ── */}
      <Section
        kicker="توانمندی فنی"
        title="ابزارها و تخصص‌ها"
        sub="آنچه در کارگاه واقعاً استفاده می‌شود — نه فهرستی برای تزئین."
        className="border-y border-line bg-surface-2/40"
      >
        <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          <Stagger className="grid gap-3 sm:grid-cols-2">
            {CAPABILITIES.map((c) => (
              <StaggerItem key={c.title}>
                <div className="flex items-start gap-3 rounded-2xl border border-line bg-card/80 px-4 py-3.5">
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
                {SOFTWARE.map((s) => <span key={s} className="chip" dir="ltr">{s}</span>)}
              </div>
              <p className="mt-6 border-t border-line pt-4 text-[13.5px] font-bold leading-[2] text-brand">
                {CORE_PRINCIPLE}
              </p>
            </div>
          </Reveal>
        </div>
      </Section>

      {/* ── چشم‌انداز و مأموریت ── */}
      <Section kicker="چشم‌انداز" title={VISION.title}>
        <div className="grid gap-5 md:grid-cols-2">
          <Reveal>
            <div className="card-base h-full p-6 md:p-7">
              <h3 className="flex items-center gap-2 text-[15px] font-extrabold text-heading">
                <Sparkles size={17} className="text-brand" /> چشم‌انداز
              </h3>
              <p className="mt-3 text-[13.5px] leading-[2.1] text-muted-foreground">{VISION.desc}</p>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="card-base h-full p-6 md:p-7">
              <h3 className="flex items-center gap-2 text-[15px] font-extrabold text-heading">
                <CheckCircle size={17} className="text-brand-2" /> مأموریت
              </h3>
              <p className="mt-3 text-[13.5px] leading-[2.1] text-muted-foreground">{VISION.mission}</p>
              <p className="mt-5 border-t border-line pt-4 text-[12.5px] font-bold leading-[2] text-brand">{VISION.values}</p>
            </div>
          </Reveal>
        </div>
      </Section>

      {/* ── مسیر رشد ── */}
      <Section
        kicker="مسیر توسعه"
        title={GROWTH.title}
        sub={GROWTH.desc}
        className="border-y border-line bg-surface-2/40"
      >
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {GROWTH.roadmap.map((r) => (
            <StaggerItem key={r.no}>
              <div className="card-hover h-full p-6">
                <span className="num flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-brand-strong text-[14px] font-black text-primary-foreground shadow-md">
                  {r.no}
                </span>
                <h3 className="mt-4 text-[13.5px] font-extrabold text-heading" dir="ltr">{r.title}</h3>
                <p className="mt-1.5 text-[12.5px] leading-6 text-muted-foreground">{r.desc}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>

        <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_1fr]">
          <Reveal>
            <div className="card-base p-6">
              <h3 className="flex items-center gap-2 text-[14px] font-extrabold text-heading">
                <TrendingUp size={16} className="text-brand" /> مسیرهای توسعه
              </h3>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {GROWTH.paths.map((p) => (
                  <li key={p} className="flex items-start gap-2 text-[12.5px] leading-6 text-muted-foreground">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-2" aria-hidden="true" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="card-base h-full p-6">
              <h3 className="flex items-center gap-2 text-[14px] font-extrabold text-heading">
                <Users size={16} className="text-brand-2" /> ظرفیت قابل استفاده
              </h3>
              <p className="mt-3 text-[13px] leading-[2.1] text-muted-foreground">{GROWTH.capability}</p>
            </div>
          </Reveal>
        </div>
      </Section>

      {/* ── شبکهٔ مشتریان ── */}
      <Section kicker="شبکهٔ همکاری" title="مجموعه‌های همکار" sub={NETWORK_TEXT}>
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
    </>
  );
}
