"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/client";
import {
  PageHead, Section, SpecTable, Monogram, RichText, A, LinkButton, Loading, ErrorBox, Empty,
} from "@/components/site/ui";
import { TEAM_GROUPS } from "@/lib/labels";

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

type Member = {
  slug: string;
  fullName: string;
  position: string;
  group: "SCIENTIFIC" | "SUPERVISOR" | "TECHNICIAN" | "LAB";
  degree: string;
  specialty: string;
  skills: string;
  publicationsCount: number;
  patentsCount: number;
  isAvailableForMeeting: boolean;
};

type MemberFull = Member & {
  bio: string;
  certifications: string;
  email: string;
  orcid: string;
  linkedin: string;
};

const GROUP_ORDER: Member["group"][] = ["SCIENTIFIC", "SUPERVISOR", "TECHNICIAN", "LAB"];

/* ═══════════ فهرست تیم ═══════════ */
export function TeamPage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["team"],
    queryFn: () => api<{ members: Member[] }>("/api/team"),
  });

  return (
    <>
      <PageHead
        kicker="تیم"
        title="دستاندرکاران کارگاه"
        lead="از هیئت علمی تا تکنسین‌های دستگاه — همان افرادی که روی پروژهٔ شما کار می‌کنند، اینجا معرفی شده‌اند. برای جلسهٔ فنی، از صفحهٔ هر نفر رزرو کنید."
      />
      <Section>
        {isLoading && <Loading />}
        {isError && <ErrorBox message={errMsg(error)} retry={() => refetch()} />}
        {data && data.members.length === 0 && <Empty title="عضوی معرفی نشده است" />}
        {data && data.members.length > 0 && (
          <div className="space-y-12">
            {GROUP_ORDER.map((g) => {
              const members = data.members.filter((m) => m.group === g);
              if (members.length === 0) return null;
              return (
                <section key={g} aria-labelledby={`group-${g}`}>
                  <div className="mb-5 flex items-baseline gap-3">
                    <h2 id={`group-${g}`} className="text-[15px] font-bold text-heading">{TEAM_GROUPS[g] ?? g}</h2>
                    <span className="num text-[12px] text-muted-foreground">{fa(members.length)} نفر</span>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {members.map((m) => {
                      const skills = m.skills.split("\n").map((s) => s.trim()).filter(Boolean);
                      return (
                        <article key={m.slug} className="flex flex-col rounded-[4px] border border-line bg-card p-5">
                          <div className="flex items-start gap-4">
                            <Monogram name={m.fullName} size={56} />
                            <div className="min-w-0">
                              <h3 className="text-[15.5px] font-bold leading-7 text-heading">{m.fullName}</h3>
                              <p className="mt-0.5 text-[12.5px] leading-6 text-muted-foreground">{m.position}</p>
                            </div>
                          </div>
                          <p className="mt-4 line-clamp-2 text-[12.5px] leading-6 text-muted-foreground">{m.degree}</p>
                          <p className="mt-2 text-[13px] leading-7 text-foreground">{m.specialty}</p>
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {skills.slice(0, 3).map((s) => <span key={s} className="chip">{s}</span>)}
                            {skills.length > 3 && <span className="chip">و <span className="num">{fa(skills.length - 3)}</span> مهارت دیگر</span>}
                          </div>
                          <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4 text-[12px] text-muted-foreground">
                            <p>
                              {m.publicationsCount > 0 && <><span className="num font-bold text-foreground">{fa(m.publicationsCount)}</span> مقاله</>}
                              {m.publicationsCount > 0 && m.patentsCount > 0 && " · "}
                              {m.patentsCount > 0 && <><span className="num font-bold text-foreground">{fa(m.patentsCount)}</span> پتنت</>}
                              {m.publicationsCount === 0 && m.patentsCount === 0 && "—"}
                            </p>
                            <A
                              to={`/team/${m.slug}`}
                              className="font-bold text-brand transition-colors hover:text-brand-strong"
                            >
                              جزئیات ←
                            </A>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </Section>
    </>
  );
}

/* ═══════════ جزئیات عضو تیم ═══════════ */
export function TeamDetailPage({ slug }: { slug: string }) {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["team-member", slug],
    queryFn: () => api<{ member: MemberFull }>(`/api/team/${slug}`),
  });

  if (isLoading) return <div className="container-site py-16"><Loading /></div>;
  if (isError || !data) {
    return (
      <div className="container-site py-16">
        <ErrorBox message={errMsg(error)} retry={() => refetch()} />
      </div>
    );
  }

  const m = data.member;
  const skills = m.skills.split("\n").map((s) => s.trim()).filter(Boolean);
  const certifications = m.certifications.split("\n").map((s) => s.trim()).filter(Boolean);
  const firstName = m.fullName.replace(/^(دکتر|مهندس|سرکار)\s+/, "").split(" ")[0];

  return (
    <div className="container-site py-8 md:py-12">
      <Crumbs items={[{ label: "خانه", to: "/" }, { label: "تیم", to: "/team" }, { label: m.fullName }]} />

      {/* سربرگ */}
      <div className="mt-8 flex flex-wrap items-start gap-5">
        <Monogram name={m.fullName} size={72} />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold leading-[1.4] text-heading">{m.fullName}</h1>
            {m.isAvailableForMeeting && <span className="chip border-ok/40 text-ok">آمادهٔ جلسهٔ فنی</span>}
          </div>
          <p className="mt-1 text-[14px] text-muted-foreground">{m.position}</p>
          <p className="mt-1 text-[12.5px] text-muted-foreground">{TEAM_GROUPS[m.group] ?? m.group}</p>
        </div>
      </div>

      {/* زندگینامه */}
      <div className="mt-8 max-w-3xl">
        <RichText body={m.bio} />
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[340px_1fr]">
        {/* مشخصات */}
        <div className="self-start rounded-[4px] border border-line bg-card p-5">
          <h2 className="text-[14px] font-bold text-heading">مشخصات</h2>
          <div className="mt-3">
            <SpecTable
              rows={[
                ["مدرک", m.degree],
                ["تخصص", m.specialty],
                ["ایمیل", m.email],
                ["ORCID", m.orcid],
                ["مقالات", m.publicationsCount > 0 ? `${fa(m.publicationsCount)} مورد` : undefined],
                ["پتنت‌ها", m.patentsCount > 0 ? `${fa(m.patentsCount)} مورد` : undefined],
              ]}
            />
          </div>
          <div className="mt-5">
            {m.isAvailableForMeeting ? (
              <LinkButton to={`/contact?member=${m.slug}`} className="w-full justify-center">
                رزرو جلسه با {firstName}
              </LinkButton>
            ) : (
              <LinkButton to="/contact" className="w-full justify-center">ارسال پیام</LinkButton>
            )}
          </div>
        </div>

        {/* مهارت‌ها و مدارک */}
        <div className="space-y-10">
          {skills.length > 0 && (
            <section>
              <h2 className="text-[16px] font-bold text-heading">مهارت‌ها</h2>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {skills.map((s) => <span key={s} className="chip">{s}</span>)}
              </div>
            </section>
          )}
          {certifications.length > 0 && (
            <section>
              <h2 className="text-[16px] font-bold text-heading">مدارک و گواهی‌ها</h2>
              <ul className="mt-4 space-y-2">
                {certifications.map((c, i) => (
                  <li key={i} className="flex items-start gap-3 border-b border-line pb-2.5 text-[13.5px] leading-7 text-foreground last:border-b-0">
                    <span className="num mt-1 text-[11.5px] font-bold text-brand">{String(i + 1).padStart(2, "0")}</span>
                    {c}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
