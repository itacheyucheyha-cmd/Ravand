"use client";

import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { api, post } from "@/lib/client";
import {
  PageHead, Section, Figure, Money, CodeChip, SpecTable, RichText, A, Loading, ErrorBox, Empty, NotFoundState,
  Stagger, StaggerItem,
} from "@/components/site/ui";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useApp } from "@/store/app";
import { useToast } from "@/hooks/use-toast";
import { PRODUCT_KIND } from "@/lib/labels";
import { Search, ShoppingCart, Minus, Plus, ShieldCheck } from "@/components/site/icons";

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

type ProductCategory = { id: string; slug: string; title: string; titleEn: string; summary: string };

type Product = {
  id: string;
  slug: string;
  sku: string;
  kind: "MATERIAL" | "TOOLING" | "COMPONENT" | "DIGITAL";
  title: string;
  summary: string;
  description: string;
  grade: string | null;
  standard: string | null;
  dimensions: string | null;
  tensileStrength: string | null;
  hardness: string | null;
  density: string | null;
  specNotes: string | null;
  hasMaterialCertificate: boolean;
  certificateNotes: string | null;
  price: number;
  comparePrice: number | null;
  unit: string;
  trackInventory: boolean;
  stock: number;
  lowStockThreshold: number;
  weightGram: number | null;
  leadTimeDays: number | null;
  cover: string;
  requiresTechnicalReview: boolean;
  category: { slug: string; title: string } | null;
};

type ProductFull = Product & {
  images: { image: string; caption: string | null; order: number }[];
};

/* ── چیپ موجودی ── */
function StockChip({ p }: { p: Product }) {
  if (p.kind === "DIGITAL") return <span className="chip border-info/25 bg-info-subtle text-info">فایل دیجیتال</span>;
  if (!p.trackInventory) return <span className="chip border-ok/25 bg-ok-subtle text-ok">بدون محدودیت</span>;
  if (p.stock === 0) return <span className="chip border-err/25 bg-err-subtle text-err">ناموجود</span>;
  if (p.stock <= p.lowStockThreshold) return <span className="chip border-warn/30 bg-warn-subtle text-warn">موجودی کم</span>;
  return <span className="chip border-ok/25 bg-ok-subtle text-ok">موجود</span>;
}

/* ═══════════ فروشگاه ═══════════ */
export function ShopPage() {
  const [qInput, setQInput] = useState("");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [sort, setSort] = useState("featured");

  const params = new URLSearchParams();
  if (cat !== "all") params.set("cat", cat);
  if (q) params.set("q", q);
  params.set("sort", sort);
  const qs = params.toString();

  const { data, isLoading, isError, error, refetch, isPlaceholderData } = useQuery({
    queryKey: ["products", cat, q, sort],
    queryFn: () => api<{ categories: ProductCategory[]; products: Product[] }>(`/api/products${qs ? `?${qs}` : ""}`),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <PageHead
        variant="shop"
        kicker="فروشگاه کارگاه"
        title="متریال، ابزار و قطعه"
        lead="شمش و لوله با گواهی متریال، ابزار برش و قطعات ساخته‌شدهٔ کارگاه. موجودی و قیمت‌ها به‌روز هستند؛ متریال‌های فاقد گواهی، مشخص می‌شوند."
      />
      <Section>
        {/* نوار فیلتر */}
        <form
          className="card-base p-4 shadow-sm md:p-5"
          onSubmit={(e) => {
            e.preventDefault();
            setQ(qInput.trim());
          }}
        >
          <div className="grid gap-4 lg:grid-cols-[1fr_220px]">
            <div className="relative">
              <Search size={17} className="pointer-events-none absolute inset-y-0 start-3.5 my-auto text-muted-foreground" aria-hidden="true" />
              <Input
                value={qInput}
                onChange={(e) => setQInput(e.target.value)}
                placeholder="جستجو در نام یا کد محصول…"
                aria-label="جستجوی محصول"
                className="h-11 rounded-xl ps-10"
              />
            </div>
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger className="h-11 w-full rounded-xl" aria-label="مرتب‌سازی">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">پیشنهادی</SelectItem>
                <SelectItem value="price-asc">ارزان‌ترین</SelectItem>
                <SelectItem value="price-desc">گران‌ترین</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="دسته‌بندی محصولات">
            <button
              type="button"
              aria-pressed={cat === "all"}
              onClick={() => setCat("all")}
              className={`chip transition-colors ${cat === "all" ? "border-brand/50 bg-brand-subtle text-brand" : "hover:border-line-strong hover:text-foreground"}`}
            >
              همه
            </button>
            {(data?.categories ?? []).map((c) => (
              <button
                key={c.slug}
                type="button"
                aria-pressed={cat === c.slug}
                onClick={() => setCat(c.slug)}
                className={`chip transition-colors ${cat === c.slug ? "border-brand/50 bg-brand-subtle text-brand" : "hover:border-line-strong hover:text-foreground"}`}
              >
                {c.title}
              </button>
            ))}
          </div>
        </form>

        {/* شبکهٔ محصولات */}
        {/* h2 پنهانِ دیداری: عنوان کارت‌ها h3 است و بدون آن، پرش سطح
            h1→h3 برای صفحه‌خوان و خزنده رخ می‌دهد. */}
        <h2 className="sr-only">فهرست محصولات</h2>
        <div className="mt-6">
          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="overflow-hidden rounded-2xl border border-line bg-card">
                  <Skeleton className="aspect-[5/4] rounded-none border-b border-line" />
                  <div className="space-y-2 p-4">
                    <Skeleton className="h-3 w-1/3" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                    <div className="flex items-end justify-between pt-2">
                      <Skeleton className="h-5 w-24" />
                      <Skeleton className="h-4 w-10" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : isError ? (
            <ErrorBox message={errMsg(error)} retry={() => refetch()} />
          ) : !data || data.products.length === 0 ? (
            <Empty
              title="محصولی پیدا نشد"
              sub="عبارت جستجو را کوتاه‌تر کنید یا دستهٔ دیگری را ببینید."
            />
          ) : (
            <Stagger className={`grid gap-4 transition-opacity sm:grid-cols-2 lg:grid-cols-4 ${isPlaceholderData ? "opacity-60" : ""}`}>
              {data.products.map((p) => (
                <StaggerItem key={p.slug}>
                  <A
                    to={`/shop/${p.slug}`}
                    className="card-hover group flex h-full flex-col overflow-hidden"
                  >
                    <div className="relative aspect-[5/4] overflow-hidden bg-surface-2">
                      <img src={p.cover} alt={p.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]" loading="lazy" />
                      {p.stock > 0 && p.stock <= p.lowStockThreshold && (
                        <span className="absolute top-3 end-3 rounded-full border border-warn/30 bg-warn-subtle px-2.5 py-1 text-[10.5px] font-bold text-warn">
                          آخرین موجودی
                        </span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-[11.5px] font-semibold text-brand-2">{p.category?.title ?? PRODUCT_KIND[p.kind]}</p>
                      <h3 className="mt-1 line-clamp-2 text-[13.5px] font-extrabold leading-6 text-heading">{p.title}</h3>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        <StockChip p={p} />
                        {p.kind === "DIGITAL" && <span className="chip">دانلودی</span>}
                      </div>
                      <div className="mt-auto flex items-end justify-between gap-2 pt-3">
                        <Money value={p.price} className="text-[14.5px] font-black text-heading" />
                        <span className="text-[11px] text-muted-foreground">هر {p.unit}</span>
                      </div>
                    </div>
                  </A>
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </div>
      </Section>
    </>
  );
}

/* ═══════════ جزئیات محصول ═══════════ */
export function ProductDetailPage({ slug }: { slug: string }) {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["product", slug],
    queryFn: () => api<{
      product: ProductFull;
      related: { slug: string; title: string; price: number; unit: string; cover: string }[];
    }>(`/api/products/${slug}`),
  });

  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [adding, setAdding] = useState(false);
  const { toast } = useToast();
  const setCartCount = useApp((s) => s.setCartCount);

  // ریست تعداد و تصویر فعال با تغییر محصول از طریق key در روتر انجام می‌شود
  // (remount کامل) — نه با setState داخل useEffect.

  if (isLoading) return <div className="container-site py-16"><Loading /></div>;
  if (isError || !data) {
    return (
      <NotFoundState
        message={errMsg(error)}
        backTo="/shop"
        backLabel="بازگشت به فروشگاه"
        onRetry={() => refetch()}
      />
    );
  }

  const p = data.product;

  /* گالری: کاور + تصاویر ثبت‌شده (بدون تکرار) */
  const gallery: { src: string; caption?: string }[] = [];
  if (p.cover) gallery.push({ src: p.cover });
  [...p.images].sort((a, b) => a.order - b.order).forEach((im) => {
    if (im.image && !gallery.some((g) => g.src === im.image)) {
      gallery.push({ src: im.image, caption: im.caption || undefined });
    }
  });

  const maxQty = p.trackInventory ? p.stock : undefined;
  const soldOut = p.kind !== "DIGITAL" && p.trackInventory && p.stock === 0;

  async function addToCart() {
    setAdding(true);
    try {
      const res = await post<{ ok: boolean; cart: { items: { quantity: number }[] } }>(
        "/api/cart/add",
        { productId: p.id, quantity: qty },
      );
      const count = (res.cart?.items ?? []).reduce((s, it) => s + (it.quantity || 0), 0);
      setCartCount(count);
      toast({ title: "به سبد اضافه شد", description: p.title });
    } catch (e) {
      toast({ title: "خطا در افزودن به سبد", description: errMsg(e) });
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="container-site py-8 md:py-12">
      <Crumbs items={[{ label: "خانه", to: "/" }, { label: "فروشگاه", to: "/shop" }, { label: p.title }]} />

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_1fr]">
        {/* ── گالری ── */}
        <div>
          {gallery.length > 0 ? (
            <>
              <Figure
                src={gallery[activeImg]?.src ?? gallery[0].src}
                alt={gallery[activeImg]?.caption || p.title}
                caption={gallery[activeImg]?.caption}
                ratio="aspect-[4/3]"
              />
              {gallery.length > 1 && (
                <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="تصاویر محصول">
                  {gallery.map((g, i) => (
                    <button
                      key={g.src}
                      type="button"
                      onClick={() => setActiveImg(i)}
                      aria-label={`تصویر ${fa(i + 1)}`}
                      aria-pressed={i === activeImg}
                      className={`h-16 w-16 overflow-hidden rounded-xl border transition-all ${i === activeImg ? "border-brand shadow-sm" : "border-line hover:border-line-strong"}`}
                    >
                      <img src={g.src} alt="" className="h-full w-full object-cover" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="flex aspect-[4/3] items-center justify-center rounded-2xl border border-line bg-surface-2 text-[13px] text-muted-foreground">
              تصویری برای این محصول ثبت نشده است.
            </div>
          )}
        </div>

        {/* ── اطلاعات ── */}
        <div>
          <div className="flex flex-wrap gap-2">
            <span className="chip border-brand/40 bg-brand-subtle text-brand">{PRODUCT_KIND[p.kind] ?? p.kind}</span>
            {p.category && <span className="chip">{p.category.title}</span>}
          </div>

          <h1 className="mt-3 text-[22px] font-black leading-[1.5] text-heading md:text-[26px]">{p.title}</h1>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-[12px] text-muted-foreground">کد محصول:</span>
            <CodeChip code={p.sku} />
          </div>

          <p className="mt-4 text-[14px] leading-[2] text-muted-foreground">{p.summary}</p>

          {/* بلوک قیمت و موجودی */}
          <div className="mt-6 rounded-2xl border border-line bg-surface-2/40 p-4 md:p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                {p.comparePrice != null && p.comparePrice > p.price && (
                  <p className="text-[12.5px] text-muted-foreground">
                    <span className="line-through">{fa(p.comparePrice)}</span> تومان
                  </p>
                )}
                <p>
                  <Money value={p.price} className="text-[26px] font-black text-heading" />
                  <span className="ms-2 text-[12px] text-muted-foreground">هر {p.unit}</span>
                </p>
              </div>
              {p.kind === "DIGITAL" ? (
                <span className="chip border-info/25 bg-info-subtle text-info">بلافاصله بعد از پرداخت قابل دانلود است</span>
              ) : (
                <StockChip p={p} />
              )}
            </div>

            {p.hasMaterialCertificate && (
              <div className="mt-4 border-t border-line pt-4">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-ok/25 bg-ok-subtle px-2.5 py-1 text-[12px] font-bold text-ok">
                  <ShieldCheck size={13} /> گواهی متریال دارد
                </span>
                {p.certificateNotes && (
                  <p className="mt-2 text-[12px] leading-6 text-muted-foreground">{p.certificateNotes}</p>
                )}
              </div>
            )}

            {p.requiresTechnicalReview && (
              <p className="mt-4 border-t border-line pt-4 text-[12.5px] font-medium leading-6 text-warn">
                این محصول قبل از ارسال، بازبینی فنی می‌شود؛ کارشناس در صورت نیاز تماس می‌گیرد.
              </p>
            )}
          </div>

          {/* تعداد + افزودن به سبد */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-stretch overflow-hidden rounded-xl border border-line-strong" role="group" aria-label="تعداد">
              <button
                type="button"
                onClick={() => setQty((v) => Math.max(1, v - 1))}
                disabled={qty <= 1}
                aria-label="کاهش تعداد"
                className="flex h-12 w-12 items-center justify-center text-muted-foreground transition-colors hover:bg-surface-2 hover:text-heading disabled:opacity-40"
              >
                <Minus size={16} />
              </button>
              <span className="num flex h-12 w-14 items-center justify-center border-x border-line text-[15px] font-black text-heading">
                {fa(qty)}
              </span>
              <button
                type="button"
                onClick={() => setQty((v) => (maxQty != null ? Math.min(maxQty, v + 1) : v + 1))}
                aria-label="افزایش تعداد"
                className="flex h-12 w-12 items-center justify-center text-muted-foreground transition-colors hover:bg-surface-2 hover:text-heading"
              >
                <Plus size={16} />
              </button>
            </div>
            <Button
              onClick={addToCart}
              disabled={soldOut || adding}
              className="btn-primary h-12 min-w-[220px] flex-1 px-6 text-[14px] sm:flex-none"
            >
              <ShoppingCart size={17} />
              {adding ? "در حال افزودن…" : soldOut ? "ناموجود" : "افزودن به سبد خرید"}
            </Button>
          </div>
          {p.kind !== "DIGITAL" && p.trackInventory && (
            <p className="mt-3 text-[12px] text-muted-foreground">
              موجودی فعلی: <span className="num font-bold text-foreground">{fa(p.stock)}</span> {p.unit}
            </p>
          )}

          <p className="mt-5 text-[12.5px] leading-7 text-muted-foreground">
            ارسال از کارگاه با بسته‌بندی مناسب؛ برای سفارش‌های فوری تلفنی هماهنگ کنید.
          </p>
        </div>
      </div>

      {/* ── مشخصات فنی و توضیحات ── */}
      <div className="mt-12 grid gap-10 border-t border-line pt-10 lg:grid-cols-[340px_1fr]">
        <div className="card-base self-start p-5">
          <h2 className="text-[15px] font-extrabold text-heading">مشخصات فنی</h2>
          <div className="mt-3">
            <SpecTable
              rows={[
                ["گرید", p.grade],
                ["استاندارد", p.standard],
                ["ابعاد", p.dimensions],
                ["استحکام کششی", p.tensileStrength],
                ["سختی", p.hardness],
                ["چگالی", p.density],
                ["وزن", p.weightGram != null && p.weightGram > 0 ? `${fa(p.weightGram)} گرم` : undefined],
                ["زمان تحویل", p.leadTimeDays != null && p.leadTimeDays > 0 ? `${fa(p.leadTimeDays)} روز کاری` : undefined],
              ]}
            />
          </div>
        </div>
        <div>
          <h2 className="text-[15px] font-extrabold text-heading">توضیحات</h2>
          {p.description ? (
            <RichText body={p.description} />
          ) : (
            <p className="mt-2 text-[13px] text-muted-foreground">توضیح تکمیلی برای این محصول ثبت نشده است.</p>
          )}
          {p.specNotes && (
            <p className="mt-6 rounded-2xl border border-line bg-surface-2/40 p-4 text-[13px] leading-7 text-muted-foreground">
              {p.specNotes}
            </p>
          )}
        </div>
      </div>

      {/* ── محصولات مرتبط ── */}
      {data.related.length > 0 && (
        <section className="mt-12 border-t border-line pt-10">
          <h2 className="text-[18px] font-extrabold text-heading">محصولات مرتبط</h2>
          <Stagger className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.related.map((r) => (
              <StaggerItem key={r.slug}>
                <A
                  to={`/shop/${r.slug}`}
                  className="card-hover group flex h-full flex-col overflow-hidden"
                >
                  <div className="relative aspect-[5/4] overflow-hidden bg-surface-2">
                    <img src={r.cover} alt={r.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]" loading="lazy" />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="line-clamp-2 text-[13.5px] font-extrabold leading-6 text-heading">{r.title}</h3>
                    <div className="mt-auto flex items-end justify-between gap-2 pt-3">
                      <Money value={r.price} className="text-[14px] font-black text-heading" />
                      <span className="text-[11px] text-muted-foreground">هر {r.unit}</span>
                    </div>
                  </div>
                </A>
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}
    </div>
  );
}
