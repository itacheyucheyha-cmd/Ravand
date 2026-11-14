"use client";

import { useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/client";
import {
  PageHead, Section, Figure, RichText, A, Loading, ErrorBox, Empty,
} from "@/components/site/ui";
import { formatDate, timeAgo } from "@/lib/format";
import { ARTICLE_KIND } from "@/lib/labels";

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
        kicker="دانش‌نامه"
        title="یادداشت‌های فنی کارگاه"
        lead="آنچه روی دستگاه‌های همین کارگاه آزموده‌ایم — انتخاب ابزار، سرعت برش، خطاهای چاپ و تلرانس‌گذاری. بدون ترجمهٔ متن‌های عمومی؛ هر یادداشت از تجربهٔ واقعی نوشته شده است."
      />
      <Section>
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
              <div className="mt-6 grid gap-4">
                {filtered.map((a) => (
                  <A
                    key={a.slug}
                    to={`/knowledge/${a.slug}`}
                    className="group grid overflow-hidden rounded-[4px] border border-line bg-card transition-colors hover:border-line-strong md:grid-cols-[240px_1fr]"
                  >
                    <div className="aspect-[4/3] overflow-hidden border-b border-line md:border-b-0 md:border-e">
                      <img src={a.cover} alt={a.title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" loading="lazy" />
                    </div>
                    <div className="flex flex-col p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11.5px] text-muted-foreground">{a.category?.title ?? "یادداشت"}</span>
                        <span className="h-3 w-px bg-line-strong" aria-hidden="true" />
                        <span className="chip">{ARTICLE_KIND[a.kind] ?? a.kind}</span>
                      </div>
                      <h3 className="mt-2 text-[16.5px] font-bold leading-7 text-heading">{a.title}</h3>
                      <p className="mt-1.5 line-clamp-2 text-[13px] leading-7 text-muted-foreground">{a.excerpt}</p>
                      <p className="mt-auto pt-4 text-[12px] leading-6 text-muted-foreground">
                        {a.authorName} · {formatDate(a.publishedAt)} · <span className="num">{fa(a.readMinutes)}</span> دقیقه مطالعه ·{" "}
                        <span className="num">{fa(a.viewCount)}</span> بازدید
                      </p>
                    </div>
                  </A>
                ))}
              </div>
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
      <div className="container-site py-16">
        <ErrorBox message={errMsg(error)} retry={() => refetch()} />
      </div>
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
        <div className="flex flex-wrap gap-1.5">
          {a.category && <span className="chip">{a.category.title}</span>}
          <span className="chip">{ARTICLE_KIND[a.kind] ?? a.kind}</span>
        </div>

        <h1 className="mt-4 text-[26px] font-bold leading-[1.5] text-heading md:text-[32px]">{a.title}</h1>
        {a.subtitle && <p className="mt-3 text-[15px] leading-[1.9] text-muted-foreground">{a.subtitle}</p>}

        <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted-foreground">
          <span>نویسنده: <span className="text-foreground">{a.authorName}</span></span>
          <span aria-hidden="true">·</span>
          <span>{formatDate(a.publishedAt)}</span>
          <span aria-hidden="true">·</span>
          <span><span className="num">{fa(a.readMinutes)}</span> دقیقه مطالعه</span>
          <span aria-hidden="true">·</span>
          <span><span className="num">{fa(a.viewCount)}</span> بازدید</span>
        </p>

        <Figure src={a.cover} alt={a.title} ratio="aspect-[16/8]" className="mt-6" />

        <div className="mt-8">
          <RichText body={a.body} />
        </div>

        {tags.length > 0 && (
          <div className="mt-10 flex flex-wrap gap-1.5 border-t border-line pt-6">
            {tags.map((t) => <span key={t} className="chip">#{t}</span>)}
          </div>
        )}
      </div>

      {/* ── نظرات ── */}
      <div className="container-site max-w-3xl py-10 md:py-14">
        <h2 className="text-[18px] font-bold text-heading">نظرات فنی</h2>
        <p className="mt-2 text-[12.5px] text-muted-foreground">
          نظرات پس از بازبینی فنی منتشر می‌شوند؛ پرسش‌های تخصصی را مطرح کنید.
        </p>
        {a.comments.length === 0 ? (
          <p className="mt-5 text-[13px] text-muted-foreground">هنوز نظری ثبت نشده است.</p>
        ) : (
          <ul className="mt-5 space-y-3">
            {a.comments.map((c) => (
              <li key={c.id} className="rounded-[4px] border border-line bg-card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[13.5px] font-bold text-heading">{c.name}</p>
                  <p className="text-[11.5px] text-muted-foreground">{timeAgo(c.createdAt)}</p>
                </div>
                <p className="mt-2 text-[13.5px] leading-[1.9] text-foreground">{c.body}</p>
                {c.reply && (
                  <div className="mt-3 border-s-2 border-brand bg-surface-2/50 px-4 py-3">
                    <p className="text-[12px] font-bold text-heading">پاسخ کارگاه</p>
                    <p className="mt-1 text-[13px] leading-[1.9] text-foreground">{c.reply}</p>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* ── مطالب دیگر ── */}
      {data.more.length > 0 && (
        <div className="border-t border-line bg-surface-2/30">
          <Section kicker="دانش‌نامه" title="یادداشت‌های دیگر">
            <div className="grid gap-4 md:grid-cols-3">
              {data.more.map((m) => (
                <A
                  key={m.slug}
                  to={`/knowledge/${m.slug}`}
                  className="group flex flex-col overflow-hidden rounded-[4px] border border-line bg-card transition-colors hover:border-line-strong"
                >
                  <div className="aspect-[16/8] overflow-hidden border-b border-line">
                    <img src={m.cover} alt={m.title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" loading="lazy" />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="text-[14.5px] font-bold leading-7 text-heading">{m.title}</h3>
                    <p className="mt-auto pt-3 text-[11.5px] text-muted-foreground">
                      <span className="num">{fa(m.readMinutes)}</span> دقیقه مطالعه
                    </p>
                  </div>
                </A>
              ))}
            </div>
          </Section>
        </div>
      )}
    </>
  );
}
