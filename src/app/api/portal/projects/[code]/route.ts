import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser, apiNotFound } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** جزئیات پروژه در پرتال — پیام‌های داخلی فیلتر می‌شوند (محرمانگی پروژه) */
export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const user = await getSessionUser();
  if (!user) return apiNotFound();
  const customer = await db.customer.findFirst({ where: { userId: user.id } });
  if (!customer) return apiNotFound();

  const project = await db.project.findFirst({
    where: { code: code.toUpperCase().trim(), customerId: customer.id },
    include: {
      service: { select: { title: true, slug: true } },
      manager: { select: { fullName: true, jobTitle: true } },
      updates: { where: { visibleToCustomer: true }, orderBy: { occurredAt: "desc" } },
      files: { where: { visibility: { in: ["CUSTOMER", "PUBLIC"] } }, orderBy: { createdAt: "desc" } },
      messages: { where: { isInternal: false }, orderBy: { createdAt: "asc" }, include: { author: { select: { fullName: true, role: true } } } },
    },
  });
  if (!project) return apiNotFound();

  return NextResponse.json({
    project: {
      ...project,
      updates: project.updates.map((u) => ({
        id: u.id, title: u.title, body: u.body, stage: u.stage,
        progressPercent: u.progressPercent, isImportant: u.isImportant, occurredAt: u.occurredAt,
      })),
      files: project.files.map((f) => ({
        id: f.id, label: f.label, originalName: f.originalName, version: f.version,
        sizeBytes: f.sizeBytes, file: f.file, createdAt: f.createdAt,
      })),
    },
  });
}
