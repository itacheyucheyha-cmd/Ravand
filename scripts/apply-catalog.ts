/**
 * اعمال محتوای کاتالوگ روی دیتابیس.
 *
 * idempotent است: هر بار اجرا، رکوردها را بر اساس slug به‌روز می‌کند.
 * چیزها را حذف نمی‌کند — قدیمی‌ها را غیرفعال می‌کند تا ارجاع‌های
 * ProjectRequest/CaseStudy نشکند و برگشت‌پذیر بماند.
 *
 * اجرا:
 *   node --experimental-strip-types scripts/apply-catalog.ts
 */
import { PrismaClient } from "@prisma/client";
import {
  SERVICES, PROJECTS, TEAM, CONTACT, BRAND, VISION, PHILOSOPHY, SERVICE_DETAILS,
} from "../src/content/catalog.ts";

const db = new PrismaClient();

const CATEGORY_OF: Record<string, string> = {
  "طراحی": "design",
  "تحلیل": "analysis",
  "مهندسی معکوس": "reverse",
  "نمونه‌سازی": "prototype",
  "ساخت دیجیتال": "digital",
  "ماشین‌کاری": "cnc",
  "توسعه محصول": "product",
  "تولید": "production",
  "کیفیت": "quality",
  "زیرساخت": "infra",
  "آموزش": "training",
  "مشاوره": "consulting",
};

const CATEGORY_TITLES: Record<string, string> = {
  design: "طراحی و مدل‌سازی",
  analysis: "تحلیل و شبیه‌سازی",
  reverse: "مهندسی معکوس",
  prototype: "نمونه‌سازی",
  digital: "ساخت دیجیتال",
  cnc: "ماشین‌کاری",
  product: "توسعه محصول",
  production: "تولید",
  quality: "کیفیت",
  infra: "زیرساخت",
  training: "آموزش",
  consulting: "مشاوره",
};

/**
 * متن جزئیات هر خدمت.
 * اگر برای slug متن اختصاصی در `SERVICE_DETAILS` باشد همان نوشته می‌شود؛
 * وگرنه قالب عمومی می‌نشیند (تا هیچ خدمتی بدون متن نماند).
 */
function serviceDetail(s: (typeof SERVICES)[number]) {
  const d = SERVICE_DETAILS[s.slug];
  if (d) {
    // خلاصه در صفحه به‌عنوان lead نشان داده می‌شود؛ تکرارش در بدنه حذف شد.
    return {
      introduction: d.intro,
      customerProblem: d.problem,
      solution: d.solution,
      processSteps: d.steps.join("\n"),
      deliverables: d.deliverables,
      targetCustomers: d.audience,
    };
  }
  return {
    introduction:
      "در فبلب روند این خدمت به‌صورت پروژه‌ای و با تعریف محدودهٔ مشخص ارائه می‌شود؛ خروجی هر مرحله پیش از رفتن به مرحلهٔ بعد بررسی و تأیید می‌شود.",
    customerProblem: `کارفرما معمولاً با یک مسئلهٔ فنی، قطعهٔ بدون مستندات یا نیاز به نمونهٔ قابل ارزیابی مراجعه می‌کند و به مسیر مطمئنی از مسئله تا خروجی قابل استفاده نیاز دارد.`,
    solution: `مسیر پیشنهادی ${s.title} بر پایهٔ شناخت مسئله، انتخاب راهکار و ساخت نمونه شکل می‌گیرد؛ سپس خروجی ارزیابی و در صورت نیاز اصلاح می‌شود.`,
    processSteps: [
      "بررسی نیاز و جمع‌آوری اطلاعات اولیه",
      "تعیین محدودهٔ کار و خروجی‌های قابل تحویل",
      "اجرای مرحله‌ای کار فنی",
      "بازبینی خروجی و تحویل مستندات",
    ].join("\n"),
    deliverables: "خروجی نهایی شامل مدل یا قطعهٔ ساخته‌شده به‌همراه مستندات فنی مرتبط است.",
    targetCustomers: "صنعت، شرکت‌های فناور، دانشگاه و مراکز نوآوری",
  };
}

async function main() {
  /* ── ۱) دسته‌بندی خدمات ── */
  const catId: Record<string, string> = {};
  const usedCats = [...new Set(SERVICES.map((s) => CATEGORY_OF[s.category] ?? "design"))];
  for (let i = 0; i < usedCats.length; i++) {
    const slug = usedCats[i];
    const row = await db.serviceCategory.upsert({
      where: { slug },
      update: { title: CATEGORY_TITLES[slug] ?? slug, order: i + 1, isActive: true },
      create: { slug, title: CATEGORY_TITLES[slug] ?? slug, order: i + 1, isActive: true },
    });
    catId[slug] = row.id;
  }

  /* ── ۲) دوازده خدمت ── */
  for (let i = 0; i < SERVICES.length; i++) {
    const s = SERVICES[i];
    const cat = CATEGORY_OF[s.category] ?? "design";
    const data = {
      title: s.title,
      titleEn: s.titleEn,
      summary: s.summary,
      cover: s.cover,
      order: i + 1,
      isActive: true,
      isFeatured: Boolean(s.featured),
      categoryId: catId[cat],
      ...serviceDetail(s),
    };
    await db.service.upsert({ where: { slug: s.slug }, update: data, create: { slug: s.slug, ...data } });
  }

  // قدیمی‌ها غیرفعال می‌شوند (نه حذف) تا ارجاع‌ها نشکند
  const keep = SERVICES.map((s) => s.slug);
  const offServices = await db.service.updateMany({
    where: { slug: { notIn: keep }, isActive: true },
    data: { isActive: false },
  });

  /* ── ۳) ده نمونه‌کار ── */
  for (let i = 0; i < PROJECTS.length; i++) {
    const p = PROJECTS[i];
    const data = {
      title: p.title,
      industry: p.tags[0] ?? "",
      material: p.tags[1] ?? "",
      summary: p.desc,
      problem: `${p.desc}`,
      analysis: `محدودهٔ کار: ${p.scope}.`,
      solution: `اجرای مرحله‌ای پروژه در فبلب روند؛ از بررسی اولیه و مدل‌سازی تا ساخت و تحویل.`,
      result: `خروجی پروژه تحویل کارفرما شد: ${p.scope}.`,
      customerDisplayName: p.client,
      customerNameVisible: true,
      cover: p.cover,
      isPublished: true,
      isFeatured: i < 4,
      order: i + 1,
    };
    await db.caseStudy.upsert({ where: { slug: p.slug }, update: data, create: { slug: p.slug, ...data } });
  }
  const offCases = await db.caseStudy.updateMany({
    where: { slug: { notIn: PROJECTS.map((p) => p.slug) }, isPublished: true },
    data: { isPublished: false },
  });

  /* ── ۴) تیم ── */
  for (const m of TEAM) {
    const data = {
      fullName: m.fullName,
      position: m.position,
      degree: m.degree,
      specialty: m.specialty,
      bio: m.bio,
      skills: m.skills,
      certifications: m.certifications,
      email: m.email,
      photo: m.photo,
      group: m.group,
      isPublic: true,
      order: m.order,
      isAvailableForMeeting: m.order <= 2,
    };
    await db.teamMember.upsert({ where: { slug: m.slug }, update: data, create: { slug: m.slug, ...data } });
  }
  const offTeam = await db.teamMember.updateMany({
    where: { slug: { notIn: TEAM.map((m) => m.slug) }, isPublic: true },
    data: { isPublic: false },
  });

  /* ── ۵) تنظیمات سایت ── */
  const settings: [string, string][] = [
    ["seller.name", BRAND.company],
    ["seller.brand", BRAND.name],
    ["seller.address", CONTACT.address],
    ["contact.email", CONTACT.email],
    ["contact.phone", CONTACT.whatsapp],
    ["contact.hours", CONTACT.hours.join(" · ")],
    ["site.tagline", BRAND.taglineFa],
    ["site.vision", VISION.title],
    ["site.philosophy", PHILOSOPHY.quote],
  ];
  for (const [key, value] of settings) {
    await db.siteSetting.upsert({ where: { key }, update: { value }, create: { key, value } });
  }

  /* ── گزارش ── */
  const [svc, cs, tm, cat] = await Promise.all([
    db.service.count({ where: { isActive: true } }),
    db.caseStudy.count({ where: { isPublished: true } }),
    db.teamMember.count({ where: { isPublic: true } }),
    db.serviceCategory.count({ where: { isActive: true } }),
  ]);
  console.log(
    JSON.stringify(
      {
        services_active: svc,
        services_deactivated: offServices.count,
        caseStudies_published: cs,
        caseStudies_unpublished: offCases.count,
        team_public: tm,
        team_hidden: offTeam.count,
        categories: cat,
        settings_upserted: settings.length,
      },
      null,
      1,
    ),
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
