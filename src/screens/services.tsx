"use client";

import { useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/client";
import {
  Section, PageHead, Figure, SpecTable, StatusChip, A, LinkButton, Loading, ErrorBox, Empty, NotFoundState,
  Reveal, Stagger, StaggerItem,
} from "@/components/site/ui";
import { Ruler, Clock3, Cog, ArrowLeft } from "@/components/site/icons";

const fa = (n: number) => new Intl.NumberFormat("fa-IR").format(n);

function errMsg(e: unknown): string {
  return e instanceof Error ? e.message : "خطایی رخ داد. دوباره تلاش کنید.";
}

/* ── مسیر صفحه (breadcrumb) ── */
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

/* ── دکمهٔ چیپ فیلتر ── */
function ChipButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`chip transition-colors ${active ? "border-brand/50 bg-brand-subtle text-brand" : "hover:border-line-strong hover:text-foreground"}`}
    >
      {children}
    </button>
  );
}

type ServiceCategory = { id: string; slug: string; title: string; titleEn: string; summary: string; order: number };

type Service = {
  slug: string;
  title: string;
  titleEn: string;
  summary: string;
  tolerance: string | null;
  leadTime: string | null;
  cover: string;
  isFeatured: boolean;
  category: { slug: string; title: string } | null;
};

type Machine = {
  code: string;
  name: string;
  modelName: string;
  manufacturer: string;
  status: string;
};

type ServiceFull = Service & {
  introduction: string;
  customerProblem: string;
  solution: string;
  processSteps: string;
  deliverables: string;
  targetCustomers: string;
  maxDimensions: string | null;
  materials: string | null;
  minQuantity: number | null;
};

/* ═══════════ صفحهٔ فهرست خدمات ═══════════ */
export function ServicesPage() {
  const [cat, setCat] = useState("all");
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["services"],
    queryFn: () => api<{ categories: ServiceCategory[]; services: Service[] }>("/api/services"),
  });

  const services = data?.services ?? [];
  const filtered = cat === "all" ? services : services.filter((s) => s.category?.slug === cat);

  return (
    <>
      <PageHead
        variant="services"
        kicker="خدمات تخصصی"
        title="دوازده خدمت مهندسی"
        lead="از طراحی مهندسی و شبیه‌سازی تا مهندسی معکوس، نمونه‌سازی، ساخت دیجیتال و مشاورهٔ فنی. هر خدمت به‌صورت پروژه‌ای و با محدودهٔ مشخص ارائه می‌شود؛ اگر مطمئن نیستید کدام مسیر برای مسئلهٔ شما درست است، درخواست بدهید تا کارشناس راهنمایی کند."
      />
      <Section>
        {/* h2 پنهانِ دیداری: عنوان کارت‌ها h3 است؛ بدون آن پرش h1→h3 رخ می‌دهد. */}
        <h2 className="sr-only">فهرست خدمات</h2>
        {isLoading && <Loading />}
        {isError && (
          <ErrorBox message={errMsg(error)} retry={() => refetch()} />
        )}
        {data && (
          <>
            <div className="flex flex-wrap gap-2" role="group" aria-label="دسته‌بندی خدمات">
              <ChipButton active={cat === "all"} onClick={() => setCat("all")}>همه</ChipButton>
              {data.categories.map((c) => (
                <ChipButton key={c.slug} active={cat === c.slug} onClick={() => setCat(c.slug)}>
                  {c.title}
                </ChipButton>
              ))}
            </div>

            {filtered.length === 0 ? (
              <div className="mt-6">
                <Empty title="خدمتی در این دسته نیست" sub="دستهٔ دیگری را انتخاب کنید یا با کارگاه تماس بگیرید." />
              </div>
            ) : (
              <Stagger className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((s) => (
                  <StaggerItem key={s.slug}>
                    <A
                      to={`/services/${s.slug}`}
                      className="card-hover group flex h-full flex-col overflow-hidden"
                    >
                      <div className="relative aspect-[16/9] overflow-hidden bg-surface-2">
                        <img src={s.cover} alt={s.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]" loading="lazy" />
                        <span className="absolute bottom-3 start-3 flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-card/90 text-brand shadow-md backdrop-blur-sm">
                          <Cog size={20} />
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <p className="text-[11.5px] font-semibold text-brand-2">{s.category?.title ?? "خدمت"}</p>
                        <h3 className="mt-1.5 text-[15.5px] font-extrabold leading-6 text-heading">{s.title}</h3>
                        <p className="mt-2 line-clamp-2 text-[12.5px] leading-6 text-muted-foreground">{s.summary}</p>
                        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                          {s.titleEn && <span className="chip" dir="ltr">{s.titleEn}</span>}
                          {s.tolerance && (
                            <span className="chip"><Ruler size={12} className="text-brand" />{s.tolerance}</span>
                          )}
                          {s.leadTime && (
                            <span className="chip"><Clock3 size={12} className="text-brand" />{s.leadTime}</span>
                          )}
                        </div>
                      </div>
                    </A>
                  </StaggerItem>
                ))}
              </Stagger>
            )}
          </>
        )}
      </Section>
    </>
  );
}

/* ── بلوک عنوان‌دار با خط برند ── */
function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-s-2 border-brand ps-4 md:ps-5">
      <h2 className="text-[16px] font-extrabold text-heading">{title}</h2>
      <div className="mt-2 text-[14px] leading-[2] text-foreground">{children}</div>
    </section>
  );
}

/* ═══════════ صفحهٔ جزئیات خدمت ═══════════ */
export function ServiceDetailPage({ slug }: { slug: string }) {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["service", slug],
    queryFn: () => api<{
      service: ServiceFull;
      machines: Machine[];
      related: { slug: string; title: string; summary: string; cover: string }[];
    }>(`/api/services/${slug}`),
  });

  if (isLoading) return <div className="container-site py-16"><Loading /></div>;
  if (isError || !data) {
    return (
      <NotFoundState
        message={errMsg(error)}
        backTo="/services"
        backLabel="همهٔ خدمات"
        onRetry={() => refetch()}
      />
    );
  }

  const s = data.service;
  const steps = s.processSteps.split("\n").map((x) => x.trim()).filter(Boolean);

  return (
    <div className="container-site py-8 md:py-12">
      <Crumbs items={[{ label: "خانه", to: "/" }, { label: "خدمات", to: "/services" }, { label: s.title }]} />

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_340px]">
        {/* ── ستون اصلی ── */}
        <article>
          <Reveal>
            <p className="kicker">{s.category?.title ?? "خدمت"}</p>
            <h1 className="mt-4 text-[26px] font-black leading-[1.45] text-heading md:text-[32px]">{s.title}</h1>
            <p className="mt-3 max-w-3xl text-[14.5px] leading-[2] text-muted-foreground">{s.summary}</p>
          </Reveal>

          <Reveal delay={0.1} className="mt-6">
            <Figure
              src={s.cover}
              alt={s.title}
              caption={`${s.title}${s.category?.title ? ` — ${s.category.title}` : ""}`}
              ratio="aspect-[16/9]"
            />
          </Reveal>

          {s.introduction && (
            <Reveal className="mt-8">
              {s.introduction.split("\n").map((p, i) => (
                <p key={i} className="my-3 text-[14.5px] leading-[2] text-foreground">{p}</p>
              ))}
            </Reveal>
          )}

          <div className="mt-10 space-y-9">
            {s.customerProblem && (
              <Block title="مسئلهٔ مشتری">
                <p>{s.customerProblem}</p>
              </Block>
            )}
            {s.solution && (
              <Block title="راهکار کارگاه">
                <p>{s.solution}</p>
              </Block>
            )}
            {steps.length > 0 && (
              <Block title="مراحل کار">
                <ol className="list-decimal space-y-1.5 ps-5 marker:text-brand">
                  {steps.map((step, i) => <li key={i}>{step}</li>)}
                </ol>
              </Block>
            )}
            {s.deliverables && (
              <Block title="تحویل‌دادنی‌ها">
                <p>{s.deliverables}</p>
              </Block>
            )}
            {s.targetCustomers && (
              <Block title="مناسب برای">
                <p>{s.targetCustomers}</p>
              </Block>
            )}
          </div>
        </article>

        {/* ── ستون کنار ── */}
        <aside className="space-y-4 self-start lg:sticky lg:top-24">
          <Reveal delay={0.15}>
            <div className="card-base p-5 shadow-sm">
              <h2 className="text-[14px] font-extrabold text-heading">مشخصات خدمت</h2>
              <div className="mt-3">
                <SpecTable
                  rows={[
                    ["دسته", s.category?.title],
                    ["تلرانس", s.tolerance],
                    ["حداکثر ابعاد", s.maxDimensions],
                    ["متریال‌ها", s.materials],
                    ["زمان تحویل", s.leadTime],
                    ["حداقل سفارش", s.minQuantity != null ? `${fa(s.minQuantity)} عدد` : undefined],
                  ]}
                />
              </div>
              <LinkButton to="/request" className="mt-5 w-full justify-center">درخواست این خدمت</LinkButton>
            </div>
          </Reveal>

          {data.machines.length > 0 && (
            <Reveal delay={0.2}>
              <div className="card-base p-5">
                <h2 className="text-[14px] font-extrabold text-heading">دستگاه‌های این مسیر</h2>
                <ul className="mt-3">
                  {data.machines.map((m) => (
                    <li key={m.code} className="flex items-start justify-between gap-3 border-b border-line py-3 last:border-b-0 last:pb-0 first:pt-0">
                      <div>
                        <p className="text-[13px] font-bold text-heading">{m.name}</p>
                        <p className="mt-0.5 text-[11.5px] text-muted-foreground">{m.manufacturer} {m.modelName}</p>
                      </div>
                      <StatusChip value={m.status} kind="machine" />
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          )}
        </aside>
      </div>

      {/* ── خدمات مرتبط ── */}
      {data.related.length > 0 && (
        <section className="mt-14 border-t border-line pt-10 md:mt-16">
          <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="kicker">ادامهٔ مسیر</p>
              <h2 className="sec-title mt-3">خدمات مرتبط</h2>
            </div>
            <LinkButton to="/services" variant="ghost">همهٔ خدمات <ArrowLeft size={15} /></LinkButton>
          </Reveal>
          <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.related.map((r) => (
              <StaggerItem key={r.slug}>
                <A to={`/services/${r.slug}`} className="card-hover group flex h-full flex-col p-5">
                  <h3 className="flex items-center gap-2 text-[14.5px] font-extrabold text-heading transition-colors group-hover:text-brand">
                    {r.title}
                    <ArrowLeft size={15} className="text-brand opacity-0 transition-all duration-300 group-hover:-translate-x-0.5 group-hover:opacity-100" />
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-6 text-muted-foreground">{r.summary}</p>
                </A>
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}
    </div>
  );
}
