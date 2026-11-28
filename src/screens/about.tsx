"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { api } from "@/lib/client";
import {
  PageHead, Section, Figure, StatusChip, LinkButton, Loading, ErrorBox,
  Reveal, Stagger, StaggerItem,
} from "@/components/site/ui";
import { CheckCircle, Users, Gauge, FlaskConical, Microscope, ArrowLeft } from "@/components/site/icons";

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

function LabIcon({ name }: { name: string }) {
  if (name.includes("اندازه") || name.includes("مترولوژی") || name.includes("CMM")) return <Gauge size={17} className="text-brand" />;
  if (name.includes("شیمی") || name.includes("آزمون متریال")) return <FlaskConical size={17} className="text-brand" />;
  return <Microscope size={17} className="text-brand" />;
}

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
        variant="about"
        kicker="درباره ما"
        title="کارگاه فبلب روند"
        lead={`${legalName} — کارگاه ساخت دیجیتال در ${address}. ماشین‌کاری CNC، چاپ سه‌بعدی و مترولوژی زیر یک سقف، برای مشتریان صنعتی و پژوهشی.`}
      />

      {/* ── کارگاه ── */}
      <Section kicker="کارگاه" title="همهٔ مراحل زیر یک سقف">
        <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_1fr]">
          <Reveal>
            <Figure
              src={workshopPhoto}
              alt="سالن ماشین‌کاری کارگاه با مرکز ماشین‌کاری پنج‌محوره در حال کار"
              caption="سالن ماشین‌کاری — نمای از کارگاه"
              ratio="aspect-[16/10]"
              className="shadow-lg"
            />
          </Reveal>
          <Reveal delay={0.1}>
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
                در حال حاضر <span className="num font-black text-brand">{fa(machines.data.machines.length)}</span> دستگاه CNC و چاپ و{" "}
                <span className="num font-black text-brand">{fa(research.data.labs.length)}</span> آزمایشگاه اختصاصی در کارگاه فعال است.
                بازدید حضوری از سالن، برای مشتریان جدی امکان‌پذیر است؛ از صفحهٔ تماس وقت بگیرید.
              </p>
              <dl className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
                <div className="bg-surface-2/60 px-4 py-3.5">
                  <dt className="text-[11.5px] text-muted-foreground">نام حقوقی</dt>
                  <dd className="mt-0.5 text-[13px] font-bold text-heading">{legalName}</dd>
                </div>
                <div className="bg-surface-2/60 px-4 py-3.5">
                  <dt className="text-[11.5px] text-muted-foreground">نشانی</dt>
                  <dd className="mt-0.5 text-[13px] font-bold text-heading">{address}</dd>
                </div>
              </dl>
            </div>
          </Reveal>
        </div>
      </Section>

      {/* ── دستگاه‌ها ── */}
      <Section
        kicker="تجهیزات"
        title="دستگاه‌های کارگاه"
        sub="وضعیت لحظه‌ای دستگاه‌ها روی سایت نمایش داده می‌شود؛ برای زمان‌بندی سفارش فوری تلفنی هماهنگ کنید."
        className="border-y border-line bg-surface-2/40"
      >
        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {machines.data.machines.map((m) => (
            <StaggerItem key={m.code}>
              <article className="card-hover group h-full overflow-hidden">
                <div className="relative aspect-[16/9] overflow-hidden bg-surface-2">
                  <img src={m.photo} alt={`${m.name} ${m.manufacturer} ${m.modelName}`} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" loading="lazy" />
                  <span className="absolute top-3 start-3"><StatusChip value={m.status} kind="machine" live={m.status === "OPERATIONAL"} /></span>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-[14.5px] font-extrabold text-heading">{m.name}</h3>
                      <p className="mt-0.5 text-[12px] text-muted-foreground">{m.manufacturer} {m.modelName}</p>
                    </div>
                    <span className="code-chip">{m.code}</span>
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-[12px]">
                    <div className="flex justify-between gap-2"><dt className="text-muted-foreground">محور</dt><dd className="num font-bold">{fa(m.axisCount)} محور</dd></div>
                    <div className="flex justify-between gap-2"><dt className="text-muted-foreground">دقت</dt><dd className="font-bold">{m.accuracy}</dd></div>
                    <div className="flex justify-between gap-2 col-span-2"><dt className="text-muted-foreground">محدودهٔ کاری</dt><dd className="font-bold">{m.workEnvelope.split(" ").slice(0, 3).join(" ")}</dd></div>
                  </dl>
                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
                      <span className="text-muted-foreground">بهره‌وری</span>
                      <span className="num font-black text-brand">{fa(m.utilizationPercent)}٪</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-surface-3">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${m.utilizationPercent}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.1, ease: "easeOut" }}
                        className="h-full rounded-full"
                        style={{ background: "linear-gradient(to left, var(--brand), var(--brand-2))" }}
                      />
                    </div>
                  </div>
                </div>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      {/* ── آزمایشگاه‌ها ── */}
      <Section
        kicker="زیرساخت"
        title="آزمایشگاه‌های اختصاصی"
        sub="اندازه‌گیری و آزمون داخل کارگاه انجام می‌شود؛ برای برون‌سپاری لازم نیست منتظر بمانید."
      >
        <Stagger className="grid gap-5 md:grid-cols-3">
          {research.data.labs.map((l) => (
            <StaggerItem key={l.name}>
              <article className="card-hover group h-full overflow-hidden">
                <div className="relative aspect-[16/8] overflow-hidden bg-surface-2">
                  <img src={l.photo} alt={l.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]" loading="lazy" />
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="flex items-center gap-2 text-[14.5px] font-extrabold text-heading">
                      <LabIcon name={l.name} /> {l.name}
                    </h3>
                    {l.accreditation && <span className="chip shrink-0">{l.accreditation}</span>}
                  </div>
                  <p className="mt-1.5 text-[12.5px] leading-6 text-muted-foreground">{l.summary}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {l.capabilities.split("|").map((cap) => <span key={cap} className="chip">{cap}</span>)}
                  </div>
                </div>
              </article>
            </StaggerItem>
          ))}
        </Stagger>

        {research.data.certifications.length > 0 && (
          <Reveal className="mt-10 flex flex-wrap items-center justify-center gap-3">
            {research.data.certifications.map((c) => (
              <span key={c.title} className="flex items-center gap-2 rounded-2xl border border-ok/25 bg-ok-subtle px-4 py-2.5 text-[12.5px] font-bold text-ok" title={c.description}>
                <CheckCircle size={15} /> {c.title}
                <span className="font-medium opacity-75">— {c.issuer}</span>
              </span>
            ))}
          </Reveal>
        )}
      </Section>

      {/* ── تیم ── */}
      <Section kicker="تیم" title="تیم ما" className="border-t border-line">
        <Reveal>
          <div className="card-base relative overflow-hidden p-6 md:p-10">
            <div className="hero-glow-a -top-24 end-[-100px] h-64 w-64 opacity-70" aria-hidden="true" />
            <div className="relative grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
              <div>
                <p className="kicker"><Users size={14} /> همان‌هایی که می‌سازند</p>
                <p className="mt-4 max-w-xl text-[14px] leading-[2] text-muted-foreground">
                  از هیئت علمی و مهندسان تولید تا تکنسین‌های دستگاه و آزمایشگاه — همان افرادی که
                  پروژهٔ شما را می‌سازند، در جلسهٔ فنی هم می‌نشینند. سابقه، مهارت‌ها و زمینهٔ
                  تخصصی هر نفر را در صفحهٔ تیم ببینید.
                </p>
              </div>
              <div className="flex flex-col gap-3 md:items-end">
                <LinkButton to="/team" className="w-full justify-center md:w-auto">معرفی تیم <ArrowLeft size={15} /></LinkButton>
                <LinkButton to="/request" variant="outline" className="w-full justify-center md:w-auto">درخواست ساخت قطعه</LinkButton>
              </div>
            </div>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
