import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/** دادهٔ تجمیعی صفحهٔ خانه — یک فراخوانی */
export async function GET() {
  const [services, machines, caseStudies, products, articles, courses, labs, certifications, requestsCount, projectsCount] =
    await Promise.all([
      db.service.findMany({
        where: { isActive: true },
        orderBy: { order: "asc" },
        select: { id: true, slug: true, title: true, summary: true, tolerance: true, leadTime: true, cover: true, isFeatured: true, categoryId: true, category: { select: { title: true, slug: true } } },
      }),
      db.machine.findMany({
        where: { isActive: true, showPublicly: true },
        orderBy: { order: "asc" },
        select: { code: true, name: true, modelName: true, manufacturer: true, workEnvelope: true, axisCount: true, accuracy: true, status: true, utilizationPercent: true, photo: true, specNotes: true },
      }),
      db.caseStudy.findMany({
        where: { isPublished: true },
        orderBy: [{ isFeatured: "desc" }, { order: "asc" }],
        select: { slug: true, title: true, industry: true, material: true, leadTime: true, summary: true, cover: true, isFeatured: true, publishedAt: true },
      }),
      db.product.findMany({
        where: { isActive: true, isFeatured: true },
        take: 4,
        orderBy: { slug: "asc" },
        select: { slug: true, title: true, summary: true, price: true, unit: true, cover: true, stock: true, kind: true, category: { select: { title: true } } },
      }),
      db.article.findMany({
        where: { isPublished: true },
        orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
        take: 3,
        select: { slug: true, title: true, excerpt: true, cover: true, readMinutes: true, publishedAt: true, kind: true, category: { select: { title: true } }, authorName: true },
      }),
      db.course.findMany({
        where: { status: "OPEN" },
        select: { slug: true, title: true, summary: true, kind: true, level: true, startDate: true, sessionCount: true, price: true, capacity: true, cover: true },
      }),
      db.laboratory.findMany({ where: { isActive: true }, orderBy: { order: "asc" }, select: { name: true, summary: true, capabilities: true, accreditation: true, photo: true } }),
      db.certification.findMany({ where: { isActive: true }, orderBy: { order: "asc" }, select: { title: true, issuer: true, description: true, issuedDate: true } }),
      db.projectRequest.count(),
      db.project.count(),
    ]);

  return NextResponse.json({
    services,
    machines,
    caseStudies,
    products,
    articles,
    courses,
    labs,
    certifications,
    stats: { requests: requestsCount, projects: projectsCount },
  });
}
