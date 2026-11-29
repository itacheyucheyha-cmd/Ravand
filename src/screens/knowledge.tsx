"use client";

import { useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/client";
import {
  PageHead, Section, Figure, RichText, A, Loading, ErrorBox, Empty, NotFoundState,
  Reveal, Stagger, StaggerItem,
} from "@/components/site/ui";
import { formatDate, timeAgo } from "@/lib/format";
import { ARTICLE_KIND } from "@/lib/labels";
import { UserRound, Eye, Clock } from "@/components/site/icons";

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

type ArticleCategory = { id?: string; slug: string; title: string; summary: string };

type Article = {
  slug: string;
  kind: "ARTICLE" | "GUIDE" | "WHITEPAPER";
  title: string;
  subtitle: string | null;
  excerpt: string;
  authorName: string;
  cover: string;
  readMinutes: number;
  viewCount: number;
  publishedAt: string;
  category: { slug: string; title: string } | null;
};

type ArticleFull = Article & {
  body: string;
  tags: string;
  comments: { id: string; name: string; body: string; createdAt: string; reply: string | null }[];
};

/* ═══════════ فهرست دانش‌نامه ═══════════ */
export function KnowledgePage() {
  const [cat, setCat] = useState("all");
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["articles"],
    queryFn: () => api<{ categories: ArticleCategory[]; articles: Article[] }>("/api/articles"),
  });

  const articles = data?.articles ?? [];
  const filtered = cat === "all" ? articles : articles.filter((a) => a.category?.slug === cat);

  return (
    <>
      <PageHead
        variant="knowledge"
        kicker="دانش‌نامه"
        title="یادداشت‌های فنی کارگاه"
        lead="آنچه روی دستگاه‌های همین کارگاه آزموده‌ایم — انتخاب ابزار، سرعت برش، خطاهای چاپ و تلرانس‌گذاری. بدون ترجمهٔ متن‌های عمومی؛ هر یادداشت از تجربهٔ واقعی نوشته شده است."
      />
      <Section>
        {/* h2 پنهانِ دیداری: عنوان کارت‌ها h3 است؛ بدون آن پرش h1→h3 رخ می‌دهد. */}
        <h2 className="sr-only">فهرست مقاله‌ها</h2>
        {isLoading && <Loading />}
        {isError && <ErrorBox message={errMsg(error)} retry={() => refetch()} />}
        {data && (
          <>
            <div className="flex flex-wrap gap-2" role="group" aria-label="دسته‌بندی مطالب">
              <ChipButton active={cat === "all"} onClick={() => setCat("all")}>همه</ChipButton>
              {data.categories.map((c) => (
                <ChipButton key={c.slug} active={cat === c.slug} onClick={() => setCat(c.slug)}>
                  {c.title}
                </ChipButton>
              ))}
            </div>

            {filtered.length === 0 ? (
              <div className="mt-6">
                <Empty title="مطلبی در این دسته نیست" sub="دستهٔ دیگری را انتخاب کنید." />
              </div>
            ) : (
              <Stagger className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filtered.map((a) => (
                  <StaggerItem key={a.slug}>
                    <A
                      to={`/knowledge/${a.slug}`}
                      className="card-hover group flex h-full flex-col overflow-hidden"
                    >
                      <div className="relative aspect-[16/8] overflow-hidden bg-surface-2">
                        <img src={a.cover} alt={a.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]" loading="lazy" />
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex items-center gap-2 text-[11.5px] text-muted-foreground">
                          <span className="font-semibold text-brand-2">{a.category?.title ?? "یادداشت"}</span>
                          <span className="h-3 w-px bg-line-strong" aria-hidden="true" />
                          <span className="chip !gap-1 !px-2 !py-0.5 !text-[10.5px]">{ARTICLE_KIND[a.kind] ?? a.kind}</span>
                        </div>
                        <h3 className="mt-2 text-[15.5px] font-extrabold leading-7 text-heading">{a.title}</h3>
                        <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-6 text-muted-foreground">{a.excerpt}</p>
                        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line pt-3.5 text-[11px] text-muted-foreground">
                          <span className="flex items-center gap-1.5"><UserRound size={13} className="text-brand" />{a.authorName}</span>
                          <span className="flex items-center gap-1.5"><Clock size={13} className="text-brand" /><span className="num">{fa(a.readMinutes)}</span> دقیقه</span>
                          <span className="flex items-center gap-1.5"><Eye size={13} className="text-brand" /><span className="num">{fa(a.viewCount)}</span></span>
                          <span className="ms-auto">{formatDate(a.publishedAt)}</span>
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

/* ═══════════ جزئیات مقاله ═══════════ */
export function ArticleDetailPage({ slug }: { slug: string }) {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["article", slug],
    queryFn: () => api<{
      article: ArticleFull;
      more: { slug: string; title: string; cover: string; readMinutes: number }[];
    }>(`/api/articles/${slug}`),
  });

  if (isLoading) return <div className="container-site py-16"><Loading /></div>;
  if (isError || !data) {
    return (
      <NotFoundState
        message={errMsg(error)}
        backTo="/knowledge"
        backLabel="همهٔ یادداشت‌ها"
        onRetry={() => refetch()}
      />
    );
  }

  const a = data.article;
  const tags = a.tags.split("،").map((t) => t.trim()).filter(Boolean);

  return (
    <>
      <div className="container-site pt-8 md:pt-12">
        <Crumbs items={[{ label: "خانه", to: "/" }, { label: "دانش‌نامه", to: "/knowledge" }, { label: a.title }]} />
      </div>

      <div className="container-site max-w-3xl pb-4 pt-6 md:pt-8">
        <Reveal>
          <div className="flex flex-wrap gap-2">
            {a.category && <span className="chip">{a.category.title}</span>}
            <span className="chip">{ARTICLE_KIND[a.kind] ?? a.kind}</span>
          </div>

          <h1 className="mt-4 text-[26px] font-black leading-[1.5] text-heading md:text-[32px]">{a.title}</h1>
          {a.subtitle && <p className="mt-3 text-[15px] leading-[1.9] text-muted-foreground">{a.subtitle}</p>}

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-y border-line py-3 text-[12px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <UserRound size={14} className="text-brand" />
              <span className="text-foreground font-bold">{a.authorName}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>{formatDate(a.publishedAt)}</span>
            <span aria-hidden="true">·</span>
            <span className="flex items-center gap-1"><Clock size={13} className="text-brand" /><span className="num">{fa(a.readMinutes)}</span> دقیقه مطالعه</span>
            <span aria-hidden="true">·</span>
            <span className="flex items-center gap-1"><Eye size={13} className="text-brand" /><span className="num">{fa(a.viewCount)}</span> بازدید</span>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="mt-6">
          <Figure src={a.cover} alt={a.title} ratio="aspect-[16/8]" />
        </Reveal>

        <div className="mt-8">
          <RichText body={a.body} />
        </div>

        {tags.length > 0 && (
          <div className="mt-10 flex flex-wrap gap-2 border-t border-line pt-6">
            {tags.map((t) => <span key={t} className="chip">#{t}</span>)}
          </div>
        )}
      </div>

      {/* ── نظرات ── */}
      <div className="container-site max-w-3xl py-10 md:py-14">
        <Reveal>
          <h2 className="text-[18px] font-extrabold text-heading">نظرات فنی</h2>
          <p className="mt-2 text-[12.5px] text-muted-foreground">
            نظرات پس از بازبینی فنی منتشر می‌شوند؛ پرسش‌های تخصصی را مطرح کنید.
          </p>
        </Reveal>
        {a.comments.length === 0 ? (
          <p className="mt-5 text-[13px] text-muted-foreground">هنوز نظری ثبت نشده است.</p>
        ) : (
          <Stagger className="mt-5 space-y-3">
            {a.comments.map((c) => (
              <StaggerItem key={c.id}>
                <div className="card-base p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[13.5px] font-bold text-heading">{c.name}</p>
                    <p className="text-[11.5px] text-muted-foreground">{timeAgo(c.createdAt)}</p>
                  </div>
                  <p className="mt-2 text-[13.5px] leading-[1.9] text-foreground">{c.body}</p>
                  {c.reply && (
                    <div className="mt-3 rounded-e-2xl border-s-2 border-brand bg-brand-subtle/50 px-4 py-3">
                      <p className="text-[12px] font-bold text-heading">پاسخ کارگاه</p>
                      <p className="mt-1 text-[13px] leading-[1.9] text-foreground">{c.reply}</p>
                    </div>
                  )}
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>

      {/* ── مطالب دیگر ── */}
      {data.more.length > 0 && (
        <div className="border-t border-line bg-surface-2/40">
          <Section kicker="دانش‌نامه" title="یادداشت‌های دیگر">
            <Stagger className="grid gap-5 md:grid-cols-3">
              {data.more.map((m) => (
                <StaggerItem key={m.slug}>
                  <A
                    to={`/knowledge/${m.slug}`}
                    className="card-hover group flex h-full flex-col overflow-hidden"
                  >
                    <div className="relative aspect-[16/8] overflow-hidden bg-surface-2">
                      <img src={m.cover} alt={m.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]" loading="lazy" />
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="text-[14.5px] font-extrabold leading-7 text-heading">{m.title}</h3>
                      <p className="mt-auto flex items-center gap-1.5 pt-3 text-[11.5px] text-muted-foreground">
                        <Clock size={13} className="text-brand" />
                        <span className="num">{fa(m.readMinutes)}</span> دقیقه مطالعه
                      </p>
                    </div>
                  </A>
                </StaggerItem>
              ))}
            </Stagger>
          </Section>
        </div>
      )}
    </>
  );
}
