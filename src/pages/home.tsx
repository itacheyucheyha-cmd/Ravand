"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/client";
import { Section, Figure, Money, StatusChip, A, LinkButton, Loading, Empty } from "@/components/site/ui";
import { formatDate, formatMoney } from "@/lib/format";
import { COURSE_KIND, COURSE_LEVEL, MACHINE_STATUS } from "@/lib/labels";
import { ArrowLeft, Ruler, Clock3, Layers3 } from "lucide-react";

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

export function HomePage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["home"],
    queryFn: () => api<HomeData>("/api/home"),
  });

  if (isLoading) return <Loading />;
  if (isError || !data) {
    return (
      <div className="container-site py-16">
        <Empty title="خطا در بارگذاری صفحه" sub="اتصال به سرور برقرار نشد." action={<button type="button" className="text-brand font-bold" onClick={() => refetch()}>تلاش دوباره</button>} />
      </div>
    );
  }

  const fa = (n: number) => new Intl.NumberFormat("fa-IR").format(n);

  return (
    <>
      {/* ── هیرو ── */}
      <section className="border-b border-line">
        <div className="container-site grid items-center gap-10 py-14 md:py-20 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <p className="kicker">کارگاه ساخت دیجیتال — زاهدان</p>
            <h1 className="mt-4 text-[32px] font-bold leading-[1.45] text-heading md:text-[44px]">
              قطعه‌ات را می‌سازیم.
              <br />
              از فایل تا تحویل.
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-[2] text-muted-foreground">
              ماشین‌کاری CNC پنج‌محوره، چاپ سه‌بعدی صنعتی و مترولوژی زیر یک سقف.
              فایل STEP بفرستید؛ قیمت و زمان تحویل را کتبی می‌گیرید و قطعه را با گزارش اندازه‌گیری تحویل می‌دهید.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <LinkButton to="/request">درخواست ساخت قطعه</LinkButton>
              <LinkButton to="/services" variant="outline">مشاهدهٔ خدمات کارگاه</LinkButton>
            </div>
            {/* نوار آمار واقعی */}
            <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-[4px] border border-line bg-line sm:grid-cols-4">
              {[
                ["۸", "خدمت فعال"],
                ["۶", "دستگاه CNC و چاپ"],
                ["۳ روز", "سریع‌ترین تحویل"],
                ["±۰٫۰۱ mm", "بهترین تلرانس"],
              ].map(([v, l]) => (
                <div key={l} className="bg-surface-2/60 px-4 py-3">
                  <dt className="num text-[16px] font-bold text-heading" style={{ direction: "rtl" }}>{v}</dt>
                  <dd className="mt-0.5 text-[11.5px] text-muted-foreground">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Figure
            src={data.machines[0]?.photo ?? ""}
            alt="مرکز ماشین‌کاری پنج‌محوره در حال برش قطعهٔ فلزی با خنک‌کاری پرفشار"
            caption={`${data.machines[0]?.manufacturer} ${data.machines[0]?.modelName} — مرکز ماشین‌کاری پنج‌محوره، سلول اصلی کارگاه`}
            ratio="aspect-[4/3]"
          />
        </div>
      </section>

      {/* ── خدمات ── */}
      <Section
        kicker="خدمات کارگاه"
        title="هشت خدمت فعال"
        sub="هر خدمت با تلرانس و زمان تحویل مشخص. اگر مطمئن نیستید کدام مسیر برای قطعهٔ شما درست است، درخواست بدهید تا کارشناس راهنمایی کند."
        action={<LinkButton to="/services" variant="ghost">همهٔ خدمات ←</LinkButton>}
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.services.map((s) => (
            <A
              key={s.slug}
              to={`/services/${s.slug}`}
              className="group flex flex-col overflow-hidden rounded-[4px] border border-line bg-card transition-colors hover:border-line-strong"
            >
              <div className="aspect-[16/9] overflow-hidden border-b border-line">
                { }
                <img src={s.cover} alt={s.title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" loading="lazy" />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-[11.5px] text-muted-foreground">{s.category?.title ?? "خدمت"}</p>
                <h3 className="mt-1 text-[15px] font-bold leading-6 text-heading">{s.title}</h3>
                <p className="mt-2 line-clamp-2 text-[12.5px] leading-6 text-muted-foreground">{s.summary}</p>
                <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
                  {s.tolerance && <span className="chip"><Ruler className="h-3 w-3" aria-hidden="true" />{s.tolerance}</span>}
                  {s.leadTime && <span className="chip"><Clock3 className="h-3 w-3" aria-hidden="true" />{s.leadTime}</span>}
                </div>
              </div>
            </A>
          ))}
        </div>
      </Section>

      {/* ── دستگاه‌ها ── */}
      <Section
        kicker="تجهیزات"
        title="دستگاه‌های کارگاه"
        sub="وضعیت لحظه‌ای دستگاه‌ها روی سایت نمایش داده می‌شود؛ برای زمان‌بندی سفارش فوری با ما تماس بگیرید."
        action={<LinkButton to="/about" variant="ghost">معرفی کامل کارگاه ←</LinkButton>}
        className="border-y border-line bg-surface-2/30"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.machines.map((m) => (
            <article key={m.code} className="overflow-hidden rounded-[4px] border border-line bg-card">
              <div className="aspect-[16/9] overflow-hidden border-b border-line">
                { }
                <img src={m.photo} alt={`${m.name} ${m.manufacturer} ${m.modelName}`} className="h-full w-full object-cover" loading="lazy" />
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-[14.5px] font-bold text-heading">{m.name}</h3>
                    <p className="mt-0.5 text-[12px] text-muted-foreground">{m.manufacturer} {m.modelName}</p>
                  </div>
                  <StatusChip value={m.status} kind="machine" />
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[12px]">
                  <div className="flex justify-between gap-2 border-b border-line/60 pb-1"><dt className="text-muted-foreground">محور</dt><dd className="num font-medium">{fa(m.axisCount)} محور</dd></div>
                  <div className="flex justify-between gap-2 border-b border-line/60 pb-1"><dt className="text-muted-foreground">دقت</dt><dd className="font-medium">{m.accuracy}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-muted-foreground">محدوده</dt><dd className="font-medium">{m.workEnvelope.split(" ").slice(0, 2).join(" ")}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-muted-foreground">بهره‌وری</dt><dd className="num font-medium">{fa(m.utilizationPercent)}٪</dd></div>
                </dl>
              </div>
            </article>
          ))}
        </div>
      </Section>

      {/* ── مسیر سفارش ── */}
      <Section
        kicker="فرایند"
        title="مسیر سفارش از اول تا آخر"
        sub="بدون بروکراسی اضافه: هر مرحله خروجی مشخصی دارد که در پرتال پیگیری‌اش می‌کنید."
      >
        <ol className="grid gap-px overflow-hidden rounded-[4px] border border-line bg-line md:grid-cols-3">
          {STEPS.map(([title, desc], i) => (
            <li key={title} className="bg-card p-5">
              <div className="flex items-baseline gap-3">
                <span className="num text-[13px] font-bold text-brand">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-[15px] font-bold text-heading">{title}</h3>
                  <p className="mt-1.5 text-[12.5px] leading-6 text-muted-foreground">{desc}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      {/* ── نمونه‌کارها ── */}
      <Section
        kicker="نمونه‌کارها"
        title="کارهایی که تحویل داده‌ایم"
        sub="پروژه‌های مشتری محرمانه‌اند؛ فقط مواردی که اجازهٔ انتشار دارند اینجا می‌آیند."
        action={<LinkButton to="/projects" variant="ghost">همهٔ نمونه‌کارها ←</LinkButton>}
        className="border-y border-line bg-surface-2/30"
      >
        <div className="grid gap-5 md:grid-cols-2">
          {data.caseStudies.map((c) => (
            <A key={c.slug} to={`/projects/${c.slug}`} className="group grid overflow-hidden rounded-[4px] border border-line bg-card transition-colors hover:border-line-strong sm:grid-cols-[1fr_1.1fr]">
              <div className="aspect-[4/3] overflow-hidden border-b border-line sm:border-b-0 sm:border-e sm:border-line">
                { }
                <img src={c.cover} alt={c.title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" loading="lazy" />
              </div>
              <div className="flex flex-col p-5">
                <div className="flex flex-wrap gap-1.5">
                  <span className="chip">{c.industry}</span>
                  <span className="chip">{c.material}</span>
                </div>
                <h3 className="mt-3 text-[16px] font-bold leading-7 text-heading">{c.title}</h3>
                <p className="mt-2 line-clamp-3 text-[13px] leading-7 text-muted-foreground">{c.summary}</p>
                <p className="mt-auto pt-4 text-[12px] text-muted-foreground">
                  زمان اجرا: <span className="num font-bold text-foreground">{fa(c.leadTime)} روز</span>
                </p>
              </div>
            </A>
          ))}
        </div>
      </Section>

      {/* ── فروشگاه ── */}
      <Section
        kicker="فروشگاه متریال"
        title="متریال و ابزار با گواهی"
        sub="شمش تیتانیوم و آلومینیوم با گواهی متریال، ابزار برش و قطعات ساخته‌شدهٔ کارگاه. قیمت‌ها به‌روز هستند."
        action={<LinkButton to="/shop" variant="ghost">همهٔ محصولات ←</LinkButton>}
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.products.map((p) => (
            <A key={p.slug} to={`/shop/${p.slug}`} className="group flex flex-col overflow-hidden rounded-[4px] border border-line bg-card transition-colors hover:border-line-strong">
              <div className="aspect-[5/4] overflow-hidden border-b border-line bg-surface-2">
                { }
                <img src={p.cover} alt={p.title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" loading="lazy" />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-[11.5px] text-muted-foreground">{p.category?.title}</p>
                <h3 className="mt-1 line-clamp-2 text-[13.5px] font-bold leading-6 text-heading">{p.title}</h3>
                <div className="mt-auto flex items-end justify-between pt-3">
                  <Money value={p.price} className="text-[14px] font-bold text-heading" />
                  <span className="text-[11px] text-muted-foreground">هر {p.unit}</span>
                </div>
              </div>
            </A>
          ))}
        </div>
      </Section>

      {/* ── دانش‌نامه و آموزش ── */}
      <Section
        kicker="دانش فنی"
        title="یادداشت‌های کارگاهی"
        sub="آنچه در کارگاه یاد گرفتیم — بدون ترجمهٔ متن‌های عمومی."
        className="border-y border-line bg-surface-2/30"
      >
        <div className="grid gap-4 md:grid-cols-3">
          {data.articles.map((a) => (
            <A key={a.slug} to={`/knowledge/${a.slug}`} className="group flex flex-col overflow-hidden rounded-[4px] border border-line bg-card transition-colors hover:border-line-strong">
              <div className="aspect-[16/8] overflow-hidden border-b border-line">
                { }
                <img src={a.cover} alt={a.title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" loading="lazy" />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center gap-2 text-[11.5px] text-muted-foreground">
                  <span>{a.category?.title}</span>
                  <span className="h-3 w-px bg-line-strong" aria-hidden="true" />
                  <span className="num">{fa(a.readMinutes)} دقیقه مطالعه</span>
                </div>
                <h3 className="mt-2 text-[15px] font-bold leading-7 text-heading">{a.title}</h3>
                <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-6 text-muted-foreground">{a.excerpt}</p>
                <p className="mt-auto pt-3 text-[11px] text-muted-foreground">{formatDate(a.publishedAt)}</p>
              </div>
            </A>
          ))}
        </div>

        {/* دوره‌ها */}
        <div className="mt-10 border-t border-line pt-10">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="kicker">آموزش</p>
              <h2 className="sec-title mt-2">دوره‌های کارگاهی</h2>
            </div>
            <LinkButton to="/training" variant="ghost">همهٔ دوره‌ها ←</LinkButton>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {data.courses.map((c) => (
              <A key={c.slug} to={`/training/${c.slug}`} className="flex flex-col rounded-[4px] border border-line bg-card p-5 transition-colors hover:border-line-strong">
                <div className="flex items-center gap-2">
                  <span className="chip border-brand/40 text-brand">{COURSE_KIND[c.kind] ?? c.kind}</span>
                  <span className="chip">{COURSE_LEVEL[c.level] ?? c.level}</span>
                </div>
                <h3 className="mt-3 text-[15.5px] font-bold leading-7 text-heading">{c.title}</h3>
                <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-6 text-muted-foreground">{c.summary}</p>
                <div className="mt-4 flex items-end justify-between border-t border-line pt-3">
                  <div className="text-[11.5px] text-muted-foreground">
                    <Layers3 className="mb-0.5 inline h-3.5 w-3.5" aria-hidden="true" /> <span className="num">{fa(c.sessionCount)}</span> جلسه
                    {c.startDate && <span className="block">شروع: {formatDate(c.startDate)}</span>}
                  </div>
                  <Money value={c.price} className="text-[13.5px] font-bold text-heading" />
                </div>
              </A>
            ))}
          </div>
        </div>
      </Section>

      {/* ── آزمایشگاه و اعتبار ── */}
      <Section
        kicker="زیرساخت"
        title="آزمایشگاه‌های اختصاصی"
        sub="اندازه‌گیری و آزمون داخل کارگاه انجام می‌شود؛ برای برون‌سپاری لازم نیست منتظر بمانید."
      >
        <div className="grid gap-4 md:grid-cols-3">
          {data.labs.map((l) => (
            <article key={l.name} className="overflow-hidden rounded-[4px] border border-line bg-card">
              <div className="aspect-[16/8] overflow-hidden border-b border-line">
                { }
                <img src={l.photo} alt={l.name} className="h-full w-full object-cover" loading="lazy" />
              </div>
              <div className="p-4">
                <h3 className="text-[14.5px] font-bold text-heading">{l.name}</h3>
                <p className="mt-1.5 text-[12.5px] leading-6 text-muted-foreground">{l.summary}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {l.capabilities.split("|").map((cap) => <span key={cap} className="chip">{cap}</span>)}
                </div>
              </div>
            </article>
          ))}
        </div>
      </Section>

      {/* ── فراخوان ── */}
      <section className="border-t border-line">
        <div className="container-site py-14 md:py-20">
          <div className="rounded-[4px] border border-line bg-card p-6 md:p-10">
            <div className="grid items-center gap-6 md:grid-cols-[1.4fr_1fr]">
              <div>
                <p className="kicker">قدم بعدی</p>
                <h2 className="mt-3 text-[24px] font-bold leading-[1.5] text-heading md:text-[28px]">
                  قطعه‌ای در دست دارید؟
                </h2>
                <p className="mt-3 max-w-xl text-[14px] leading-[2] text-muted-foreground">
                  فایل STEP، STL یا نقشهٔ PDF را با فرم درخواست بفرستید. تا پایان روز کاری بعد
                  کارشناس تماس می‌گیرد و مسیر ساخت قطعهٔ شما را مشخص می‌کند. اگر فقط سؤال فنی دارید،
                  همین‌قدر هم کافی است.
                </p>
              </div>
              <div className="flex flex-col gap-3 md:items-end">
                <LinkButton to="/request" className="w-full justify-center md:w-auto">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  ثبت درخواست ساخت
                </LinkButton>
                <LinkButton to="/track" variant="outline" className="w-full justify-center md:w-auto">
                  پیگیری درخواست قبلی
                </LinkButton>
              </div>
            </div>
          </div>
          <p className="mt-4 text-[11.5px] leading-6 text-muted-foreground">
            تا امروز <span className="num font-bold text-foreground">{fa(data.stats.requests)}</span> درخواست ثبت شده و
            <span className="num font-bold text-foreground"> {fa(data.stats.projects)}</span> پروژهٔ ساخت در کارگاه اجرا شده است.
          </p>
        </div>
      </section>
    </>
  );
}
