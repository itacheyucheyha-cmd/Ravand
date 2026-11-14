"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/client";
import {
  PageHead, Section, Figure, StatusChip, LinkButton, Loading, ErrorBox,
} from "@/components/site/ui";

const fa = (n: number) => new Intl.NumberFormat("fa-IR").format(n);

type Machine = {
  code: string;
  name: string;
  modelName: string;
  manufacturer: string;
  workEnvelope: string;
  axisCount: number;
  accuracy: string;
  status: string;
  utilizationPercent: number;
  photo: string;
};

type Laboratory = {
  name: string;
  summary: string;
  capabilities: string;
  accreditation: string;
  photo: string;
};

type Certification = { title: string; issuer: string; description: string };

/* ═══════════ صفحهٔ درباره ما ═══════════ */
export function AboutPage() {
  const home = useQuery({
    queryKey: ["home"],
    queryFn: () => api<{ machines: Machine[] }>("/api/home"),
  });
  const site = useQuery({
    queryKey: ["site"],
    queryFn: () => api<{ settings: Record<string, string> }>("/api/site"),
  });
  const machines = useQuery({
    queryKey: ["machines"],
    queryFn: () => api<{ machines: (Machine & { category: { title: string; slug: string } | null })[] }>("/api/machines"),
  });
  const research = useQuery({
    queryKey: ["research"],
    queryFn: () => api<{ labs: Laboratory[]; certifications: Certification[] }>("/api/research"),
  });

  const isLoading = home.isLoading || machines.isLoading || research.isLoading;
  const isError = home.isError || machines.isError || research.isError;

  const retry = () => {
    home.refetch();
    machines.refetch();
    research.refetch();
  };

  if (isLoading) return <div className="container-site py-16"><Loading /></div>;
  if (isError || !home.data || !machines.data || !research.data) {
    return (
      <div className="container-site py-16">
        <ErrorBox message="بارگذاری اطلاعات کارگاه ناموفق بود." retry={retry} />
      </div>
    );
  }

  const workshopPhoto = home.data.machines[0]?.photo ?? "";
  const settings = site.data?.settings ?? {};
  const legalName = settings["seller.name"] ?? "شرکت توسعه پردازان الکترونیک فیدار پارس راویس";
  const address = settings["seller.address"] ?? "پارک علم و فناوری سیستان و بلوچستان، زاهدان، ایران";

  return (
    <>
      <PageHead
        kicker="درباره ما"
        title="کارگاه فبلب روند"
        lead={`${legalName} — کارگاه ساخت دیجیتال در ${address}. ماشین‌کاری CNC، چاپ سه‌بعدی و مترولوژی زیر یک سقف، برای مشتریان صنعتی و پژوهشی.`}
      />

      {/* ── کارگاه ── */}
      <Section kicker="کارگاه" title="همهٔ مراحل زیر یک سقف">
        <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_1fr]">
          <Figure
            src={workshopPhoto}
            alt="سالن ماشین‌کاری کارگاه با مرکز ماشین‌کاری پنج‌محوره در حال کار"
            caption="سالن ماشین‌کاری — نمای از کارگاه"
            ratio="aspect-[16/10]"
          />
          <div className="text-[14.5px] leading-[2] text-foreground">
            <p>
              زیر همین سقف طراحی، ماشین‌کاری، چاپ و بازرسی انجام می‌شود. برای مشتری یعنی:
              پروندهٔ قطعه بین چند تأمین‌کننده جابه‌جا نمی‌شود و یک مسئول از دریافت فایل تا
              گزارش اندازه‌گیری پاسخ‌گوست.
            </p>
            <p className="mt-4">
              همین نزدیکی مرحله‌ها خطا را کم می‌کند. برنامه‌نویس CAM با اپراتور دستگاه هم‌صحبت است،
              بازرس CMM همان میزی را می‌سنجد که ماشین‌کاری شده و اگر تلرانسی نگرفت، اصلاح در همان
              روز کاری انجام می‌شود — نه در چرخهٔ ارسال و مرجوعی.
            </p>
            <p className="mt-4">
              در حال حاضر <span className="num font-bold">{fa(machines.data.machines.length)}</span> دستگاه CNC و چاپ و{" "}
              <span className="num font-bold">{fa(research.data.labs.length)}</span> آزمایشگاه اختصاصی در کارگاه فعال است.
              بازدید حضوری از سالن، برای مشتریان جدی امکان‌پذیر است؛ از صفحهٔ تماس وقت بگیرید.
            </p>
            <dl className="mt-6 grid gap-px overflow-hidden rounded-[4px] border border-line bg-line sm:grid-cols-2">
              <div className="bg-surface-2/60 px-4 py-3">
                <dt className="text-[11.5px] text-muted-foreground">نام حقوقی</dt>
                <dd className="mt-0.5 text-[13px] font-bold text-heading">{legalName}</dd>
              </div>
              <div className="bg-surface-2/60 px-4 py-3">
                <dt className="text-[11.5px] text-muted-foreground">نشانی</dt>
                <dd className="mt-0.5 text-[13px] font-bold text-heading">{address}</dd>
              </div>
            </dl>
          </div>
        </div>
      </Section>

      {/* ── دستگاه‌ها ── */}
      <Section
        kicker="تجهیزات"
        title="دستگاه‌های کارگاه"
        sub="وضعیت لحظه‌ای دستگاه‌ها روی سایت نمایش داده می‌شود؛ برای زمان‌بندی سفارش فوری تلفنی هماهنگ کنید."
        className="border-y border-line bg-surface-2/30"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {machines.data.machines.map((m) => (
            <article key={m.code} className="overflow-hidden rounded-[4px] border border-line bg-card">
              <div className="aspect-[16/9] overflow-hidden border-b border-line">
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
                  <div className="flex justify-between gap-2 border-b border-line/60 pb-1">
                    <dt className="text-muted-foreground">محور</dt>
                    <dd className="num font-medium">{fa(m.axisCount)} محور</dd>
                  </div>
                  <div className="flex justify-between gap-2 border-b border-line/60 pb-1">
                    <dt className="text-muted-foreground">دقت</dt>
                    <dd className="font-medium">{m.accuracy}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">محدوده</dt>
                    <dd className="font-medium">{m.workEnvelope.split(" ").slice(0, 2).join(" ")}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">بهره‌وری</dt>
                    <dd className="num font-medium">{fa(m.utilizationPercent)}٪</dd>
                  </div>
                </dl>
              </div>
            </article>
          ))}
        </div>
      </Section>

      {/* ── آزمایشگاه‌ها ── */}
      <Section
        kicker="زیرساخت"
        title="آزمایشگاه‌های اختصاصی"
        sub="اندازه‌گیری و آزمون داخل کارگاه انجام می‌شود؛ برای برون‌سپاری لازم نیست منتظر بمانید."
      >
        <div className="grid gap-4 md:grid-cols-3">
          {research.data.labs.map((l) => (
            <article key={l.name} className="overflow-hidden rounded-[4px] border border-line bg-card">
              <div className="aspect-[16/8] overflow-hidden border-b border-line">
                <img src={l.photo} alt={l.name} className="h-full w-full object-cover" loading="lazy" />
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-[14.5px] font-bold text-heading">{l.name}</h3>
                  {l.accreditation && <span className="chip shrink-0">{l.accreditation}</span>}
                </div>
                <p className="mt-1.5 text-[12.5px] leading-6 text-muted-foreground">{l.summary}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {l.capabilities.split("|").map((cap) => <span key={cap} className="chip">{cap}</span>)}
                </div>
              </div>
            </article>
          ))}
        </div>

        {research.data.certifications.length > 0 && (
          <ul className="mt-8 grid gap-3 border-t border-line pt-6 md:grid-cols-3">
            {research.data.certifications.map((c) => (
              <li key={c.title} className="rounded-[4px] border border-line bg-card p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-[13.5px] font-bold text-heading">{c.title}</h3>
                  <span className="text-[11.5px] text-muted-foreground">{c.issuer}</span>
                </div>
                <p className="mt-1.5 text-[12.5px] leading-6 text-muted-foreground">{c.description}</p>
              </li>
            ))}
          </ul>
        )}
      </Section>

      {/* ── تیم ── */}
      <Section kicker="تیم" title="تیم ما" className="border-t border-line">
        <div className="rounded-[4px] border border-line bg-card p-6 md:p-10">
          <div className="grid items-center gap-6 md:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="text-[14px] leading-[2] text-muted-foreground">
                از هیئت علمی و مهندسان تولید تا تکنسین‌های دستگاه و آزمایشگاه — همان افرادی که
                پروژهٔ شما را می‌سازند، در جلسهٔ فنی هم می‌نشینند. سابقه، مهارت‌ها و زمینهٔ
                تخصصی هر نفر را در صفحهٔ تیم ببینید.
              </p>
            </div>
            <div className="flex flex-col gap-3 md:items-end">
              <LinkButton to="/team" className="w-full justify-center md:w-auto">معرفی تیم</LinkButton>
              <LinkButton to="/request" variant="outline" className="w-full justify-center md:w-auto">درخواست ساخت قطعه</LinkButton>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
