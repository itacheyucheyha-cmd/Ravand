"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/client";
import {
  Section, PageHead, Figure, RichText, A, LinkButton, Loading, ErrorBox, Empty, NotFoundState,
  Reveal, Stagger, StaggerItem,
} from "@/components/site/ui";
import { PORTFOLIO_SCOPE } from "@/content/catalog";
import { Ruler, ArrowLeft, Sparkles } from "@/components/site/icons";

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
          {i > 0 && <span aria-hidden="true" className="text-muted-foreground">/</span>}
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
  customerDisplayName: string | null;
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
        variant="projects"
        kicker="نمونه‌کارها"
        title="پروژه‌های اجراشده"
        lead={`${PORTFOLIO_SCOPE} برای هر پروژه، کارفرما و محدودهٔ کار ذکر شده تا بتوانید دربارهٔ کیفیت و مسیر اجرا قضاوت کنید.`}
      />
      <Section>
        {/* h2 پنهانِ دیداری: عنوان کارت‌ها h3 است؛ بدون آن پرش h1→h3 رخ می‌دهد. */}
        <h2 className="sr-only">فهرست نمونه‌کارها</h2>
        {isLoading && <Loading />}
        {isError && <ErrorBox message={errMsg(error)} retry={() => refetch()} />}
        {data && data.items.length === 0 && (
          <Empty title="نمونه‌کاری برای انتشار نیست" sub="با ما تماس بگیرید تا نمونه‌های مرتبط با صنعت شما را معرفی کنیم." />
        )}
        {data && data.items.length > 0 && (
          <Stagger className="grid gap-5 md:grid-cols-2">
            {data.items.map((c) => (
              <StaggerItem key={c.slug}>
                <A
                  to={`/projects/${c.slug}`}
                  className="card-hover group flex h-full flex-col overflow-hidden"
                >
                  <div className="relative aspect-[16/9] overflow-hidden bg-surface-2">
                    <img src={c.cover} alt={c.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]" loading="lazy" />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap gap-2">
                      {c.industry && <span className="chip">{c.industry}</span>}
                      {c.material && <span className="chip">{c.material}</span>}
                      {c.tolerance && (
                        <span className="chip"><Ruler size={12} className="text-brand" />{c.tolerance}</span>
                      )}
                    </div>
                    <h3 className="mt-3 text-[17px] font-extrabold leading-7 text-heading">{c.title}</h3>
                    <p className="mt-2 line-clamp-3 text-[13px] leading-7 text-muted-foreground">{c.summary}</p>
                    <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-4 text-[12px] text-muted-foreground">
                      <span>کارفرما: <span className="font-bold text-foreground">{c.customerDisplayName ?? "—"}</span></span>
                      {c.service && <span className="ms-auto">مسیر: {c.service.title}</span>}
                    </div>
                  </div>
                </A>
              </StaggerItem>
            ))}
          </Stagger>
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
      <NotFoundState
        message={errMsg(error)}
        backTo="/projects"
        backLabel="همهٔ نمونه‌کارها"
        onRetry={() => refetch()}
      />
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

      <PageHead variant="case" kicker="نمونه‌کارها" title={item.title} lead={item.summary}>
        <div className="mt-5 flex flex-wrap gap-2">
          {item.industry && <span className="chip">{item.industry}</span>}
          {item.material && <span className="chip">{item.material}</span>}
          {item.tolerance && (
            <span className="chip"><Ruler size={12} className="text-brand" />{item.tolerance}</span>
          )}
          {item.leadTime > 0 && (
            <span className="chip">زمان اجرا: <span className="num font-bold text-foreground">{fa(item.leadTime)} روز</span></span>
          )}
          {item.customerDisplayName && <span className="chip">کارفرما: {item.customerDisplayName}</span>}
          {item.service && (
            <A to={`/services/${item.service.slug}`} className="chip border-brand/40 bg-brand-subtle text-brand transition-colors hover:border-brand">
              {item.service.title}
            </A>
          )}
        </div>
      </PageHead>

      <div className="container-site py-10 md:py-14">
        <Reveal>
          <Figure src={item.cover} alt={item.title} ratio="aspect-[16/8]" />
        </Reveal>

        {/* مسیر چهارمرحله‌ای مسئله → نتیجه */}
        <Stagger className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-2">
          {steps.map(([title, body], i) => (
            <StaggerItem key={title}>
              <div className="h-full bg-card p-5 md:p-6">
                <div className="flex items-center gap-3">
                  <span className="num flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-brand-strong text-[13px] font-black text-primary-foreground shadow-sm">
                    {String(i + 1).padStart(2, "۰")}
                  </span>
                  <h2 className="text-[15.5px] font-extrabold text-heading">{title}</h2>
                </div>
                {body ? <RichText body={body} /> : <p className="mt-2 text-[13px] text-muted-foreground">اطلاعات این بخش ثبت نشده است.</p>}
              </div>
            </StaggerItem>
          ))}
        </Stagger>

        {/* گالری تصاویر */}
        {images.length > 0 && (
          <section className="mt-12">
            <Reveal>
              <h2 className="text-[18px] font-extrabold text-heading">تصاویر پروژه</h2>
            </Reveal>
            <Stagger className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {images.map((im, i) => (
                <StaggerItem key={`${im.image}-${i}`}>
                  <Figure
                    src={im.image}
                    alt={im.caption || `${item.title} — تصویر ${fa(i + 1)}`}
                    caption={im.caption || undefined}
                    ratio="aspect-[4/3]"
                  />
                </StaggerItem>
              ))}
            </Stagger>
          </section>
        )}

        {/* نمونه‌کارهای دیگر */}
        {data.more.length > 0 && (
          <section className="mt-12">
            <Reveal>
              <h2 className="text-[18px] font-extrabold text-heading">نمونه‌کارهای دیگر</h2>
            </Reveal>
            <Stagger className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.more.map((m) => (
                <StaggerItem key={m.slug}>
                  <A
                    to={`/projects/${m.slug}`}
                    className="card-hover group flex h-full items-center gap-3 p-3"
                  >
                    <span className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-line bg-surface-2">
                      <img src={m.cover} alt={m.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]" loading="lazy" />
                    </span>
                    <span className="min-w-0">
                      <span className="line-clamp-2 text-[13.5px] font-bold leading-6 text-heading transition-colors group-hover:text-brand">{m.title}</span>
                      <span className="mt-1 block text-[11.5px] text-muted-foreground">{m.industry}</span>
                    </span>
                  </A>
                </StaggerItem>
              ))}
            </Stagger>
          </section>
        )}

        {/* فراخوان */}
        <Reveal className="mt-12">
          <div className="on-brand relative overflow-hidden rounded-3xl p-8 text-primary-foreground shadow-xl md:p-12" style={{ background: "linear-gradient(130deg, var(--brand) 0%, var(--brand-strong) 55%, var(--brand-2) 145%)" }}>
            <div className="grid-bg absolute inset-0 opacity-20" aria-hidden="true" />
            <div className="relative grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
              <div>
                <p className="flex items-center gap-2 text-[13px] font-bold opacity-90">
                  <Sparkles size={16} /> قدم بعدی
                </p>
                <h2 className="mt-3 text-[22px] font-black leading-[1.45] md:text-[26px]">
                  پروژهٔ مشابه دارید؟
                </h2>
                <p className="mt-4 max-w-xl text-[14px] leading-[2.1] opacity-90">
                  فایل STEP، STL یا نقشهٔ PDF را با فرم درخواست بفرستید. تا پایان روز کاری بعد کارشناس تماس می‌گیرد
                  و مسیر ساخت با همین تلرانس‌ها و زمان‌بندی برای شما برآورد می‌شود.
                </p>
              </div>
              <div className="md:text-end">
                <A to="/request" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary-foreground px-7 text-[14px] font-black text-brand shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] md:w-auto">
                  ثبت درخواست ساخت <ArrowLeft size={17} />
                </A>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </>
  );
}
