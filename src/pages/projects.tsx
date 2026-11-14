"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/client";
import {
  Section, PageHead, Figure, RichText, A, LinkButton, Loading, ErrorBox, Empty,
} from "@/components/site/ui";
import { formatDate } from "@/lib/format";
import { Ruler } from "lucide-react";

const fa = (n: number) => new Intl.NumberFormat("fa-IR").format(n);

function errMsg(e: unknown): string {
  return e instanceof Error ? e.message : "خطایی رخ داد. دوباره تلاش کنید.";
}

/* ── مسیر صفحه ── */
function Crumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="مسیر صفحه" className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted-foreground">
      {items.map((it, i) => (
        <span key={`${it.label}-${i}`} className="flex items-center gap-2">
          {i > 0 && <span aria-hidden="true" className="text-line-strong">/</span>}
          {it.to ? (
            <A to={it.to} className="transition-colors hover:text-foreground">{it.label}</A>
          ) : (
            <span className="text-foreground">{it.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

type CaseItem = {
  slug: string;
  title: string;
  industry: string;
  material: string;
  tolerance: string | null;
  leadTime: number;
  summary: string;
  cover: string;
  isFeatured: boolean;
  publishedAt: string;
  service: { title: string; slug: string } | null;
};

type CaseFull = CaseItem & {
  problem: string;
  analysis: string;
  solution: string;
  result: string;
  customerDisplayName: string | null;
  images: { image: string; caption: string | null; order: number }[];
};

/* ═══════════ فهرست نمونه‌کارها ═══════════ */
export function ProjectsPage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["case-studies"],
    queryFn: () => api<{ items: CaseItem[] }>("/api/case-studies"),
  });

  return (
    <>
      <PageHead
        kicker="نمونه‌کارها"
        title="کارهای تحویل‌شده"
        lead="پروژه‌های مشتری برای ما محرمانه‌اند؛ فقط مواردی که اجازهٔ انتشار دارند اینجا می‌آیند. برای هر پروژه متریال، تلرانس و زمان اجرا را هم نوشته‌ایم تا کیفیت کار قابل قضاوت باشد."
      />
      <Section>
        {isLoading && <Loading />}
        {isError && <ErrorBox message={errMsg(error)} retry={() => refetch()} />}
        {data && data.items.length === 0 && (
          <Empty title="نمونه‌کاری برای انتشار نیست" sub="با ما تماس بگیرید تا نمونه‌های مرتبط با صنعت شما را معرفی کنیم." />
        )}
        {data && data.items.length > 0 && (
          <div className="grid gap-5 md:grid-cols-2">
            {data.items.map((c) => (
              <A
                key={c.slug}
                to={`/projects/${c.slug}`}
                className="group flex flex-col overflow-hidden rounded-[4px] border border-line bg-card transition-colors hover:border-line-strong"
              >
                <div className="aspect-[16/9] overflow-hidden border-b border-line">
                  <img src={c.cover} alt={c.title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" loading="lazy" />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="chip">{c.industry}</span>
                    <span className="chip">{c.material}</span>
                    {c.tolerance && (
                      <span className="chip"><Ruler className="h-3 w-3" aria-hidden="true" />{c.tolerance}</span>
                    )}
                  </div>
                  <h3 className="mt-3 text-[17px] font-bold leading-7 text-heading">{c.title}</h3>
                  <p className="mt-2 line-clamp-3 text-[13px] leading-7 text-muted-foreground">{c.summary}</p>
                  <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-4 text-[12px] text-muted-foreground">
                    <span>
                      زمان اجرا: <span className="num font-bold text-foreground">{fa(c.leadTime)} روز</span>
                    </span>
                    {c.service && <span>مسیر: {c.service.title}</span>}
                    <span className="ms-auto">{formatDate(c.publishedAt)}</span>
                  </div>
                </div>
              </A>
            ))}
          </div>
        )}
      </Section>
    </>
  );
}

/* ═══════════ جزئیات نمونه‌کار ═══════════ */
export function ProjectDetailPage({ slug }: { slug: string }) {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["case-study", slug],
    queryFn: () => api<{ item: CaseFull; more: { slug: string; title: string; industry: string; cover: string }[] }>(
      `/api/case-studies/${slug}`,
    ),
  });

  if (isLoading) return <div className="container-site py-16"><Loading /></div>;
  if (isError || !data) {
    return (
      <div className="container-site py-16">
        <ErrorBox message={errMsg(error)} retry={() => refetch()} />
      </div>
    );
  }

  const item = data.item;
  const images = [...item.images].sort((a, b) => a.order - b.order);
  const steps: [string, string][] = [
    ["مسئله", item.problem],
    ["تحلیل", item.analysis],
    ["راهکار", item.solution],
    ["نتیجه", item.result],
  ];

  return (
    <>
      <div className="container-site pt-8 md:pt-12">
        <Crumbs items={[{ label: "خانه", to: "/" }, { label: "نمونه‌کارها", to: "/projects" }, { label: item.title }]} />
      </div>

      <PageHead kicker="نمونه‌کارها" title={item.title} lead={item.summary}>
        <div className="mt-5 flex flex-wrap gap-1.5">
          <span className="chip">{item.industry}</span>
          <span className="chip">{item.material}</span>
          {item.tolerance && (
            <span className="chip"><Ruler className="h-3 w-3" aria-hidden="true" />{item.tolerance}</span>
          )}
          <span className="chip">زمان اجرا: <span className="num font-bold text-foreground">{fa(item.leadTime)} روز</span></span>
          {item.customerDisplayName && <span className="chip">کارفرما: {item.customerDisplayName}</span>}
          {item.service && (
            <A to={`/services/${item.service.slug}`} className="chip border-brand/40 text-brand transition-colors hover:border-brand">
              {item.service.title}
            </A>
          )}
        </div>
      </PageHead>

      <div className="container-site py-10 md:py-14">
        <Figure src={item.cover} alt={item.title} ratio="aspect-[16/8]" />

        {/* مسیر چهارمرحله‌ای مسئله → نتیجه */}
        <div className="mt-10 grid gap-px overflow-hidden rounded-[4px] border border-line bg-line md:grid-cols-2">
          {steps.map(([title, body], i) => (
            <div key={title} className="bg-card p-5 md:p-6">
              <div className="flex items-baseline gap-3">
                <span className="num text-[13px] font-bold text-brand">{String(i + 1).padStart(2, "0")}</span>
                <h2 className="text-[15.5px] font-bold text-heading">{title}</h2>
              </div>
              {body ? <RichText body={body} /> : <p className="mt-2 text-[13px] text-muted-foreground">اطلاعات این بخش ثبت نشده است.</p>}
            </div>
          ))}
        </div>

        {/* گالری تصاویر */}
        {images.length > 0 && (
          <section className="mt-12">
            <h2 className="text-[18px] font-bold text-heading">تصاویر پروژه</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {images.map((im, i) => (
                <Figure
                  key={`${im.image}-${i}`}
                  src={im.image}
                  alt={im.caption || `${item.title} — تصویر ${fa(i + 1)}`}
                  caption={im.caption || undefined}
                  ratio="aspect-[4/3]"
                />
              ))}
            </div>
          </section>
        )}

        {/* نمونه‌کارهای دیگر */}
        {data.more.length > 0 && (
          <section className="mt-12">
            <h2 className="text-[18px] font-bold text-heading">نمونه‌کارهای دیگر</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.more.map((m) => (
                <A
                  key={m.slug}
                  to={`/projects/${m.slug}`}
                  className="group flex items-center gap-3 rounded-[4px] border border-line bg-card p-3 transition-colors hover:border-line-strong"
                >
                  <span className="h-16 w-16 shrink-0 overflow-hidden rounded-[4px] border border-line">
                    <img src={m.cover} alt={m.title} className="h-full w-full object-cover" loading="lazy" />
                  </span>
                  <span className="min-w-0">
                    <span className="line-clamp-2 text-[13.5px] font-bold leading-6 text-heading">{m.title}</span>
                    <span className="mt-1 block text-[11.5px] text-muted-foreground">{m.industry}</span>
                  </span>
                </A>
              ))}
            </div>
          </section>
        )}

        {/* فراخوان */}
        <section className="mt-12 rounded-[4px] border border-line bg-card p-6 md:p-10">
          <div className="grid items-center gap-6 md:grid-cols-[1.4fr_1fr]">
            <div>
              <h2 className="text-[22px] font-bold leading-[1.5] text-heading md:text-[26px]">پروژهٔ مشابه دارید؟</h2>
              <p className="mt-3 max-w-xl text-[14px] leading-[2] text-muted-foreground">
                فایل STEP، STL یا نقشهٔ PDF را با فرم درخواست بفرستید. تا پایان روز کاری بعد کارشناس تماس می‌گیرد
                و مسیر ساخت با همین تلرانس‌ها و زمان‌بندی برای شما برآورد می‌شود.
              </p>
            </div>
            <div className="md:text-end">
              <LinkButton to="/request" className="w-full justify-center md:w-auto">ثبت درخواست ساخت</LinkButton>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
