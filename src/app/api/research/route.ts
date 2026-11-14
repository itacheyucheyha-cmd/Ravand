import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const [projects, experiments, labs, certifications, grants] = await Promise.all([
    db.researchProject.findMany({ where: { isPublic: true }, orderBy: { order: "asc" } }),
    db.researchExperiment.findMany({ orderBy: { conductedAt: "desc" } }),
    db.laboratory.findMany({ where: { isActive: true }, orderBy: { order: "asc" } }),
    db.certification.findMany({ where: { isActive: true }, orderBy: { order: "asc" } }),
    db.grantRequest.count(),
  ]);
  return NextResponse.json({ projects, experiments, labs, certifications, grantsCount: grants });
}
