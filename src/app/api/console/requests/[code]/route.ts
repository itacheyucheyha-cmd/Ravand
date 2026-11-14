import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireCapability, apiNotFound } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const { user, fail } = await requireCapability("requests.view_assigned");
  if (fail || !user) return fail ?? apiNotFound();

  const request = await db.projectRequest.findUnique({
    where: { code: code.toUpperCase().trim() },
    include: {
      service: { select: { title: true, slug: true } },
      customer: { select: { code: true, displayName: true, companyName: true, kind: true } },
      project: { select: { code: true, title: true, status: true, progressPercent: true } },
      payments: { orderBy: { createdAt: "asc" } },
      workItems: { orderBy: { openedAt: "asc" }, include: { assignee: { select: { id: true, fullName: true, role: true } }, createdBy: { select: { fullName: true } } } },
    },
  });
  if (!request) return apiNotFound();

  const events = await db.workflowEvent.findMany({
    where: { requestId: request.id },
    orderBy: { createdAt: "asc" },
    include: { actor: { select: { fullName: true, role: true } } },
  });
  const staff = await db.user.findMany({
    where: { role: { in: ["SECRETARY", "EXPERT", "MANAGER", "ADMIN"] }, isActive: true },
    select: { id: true, fullName: true, role: true },
  });
  return NextResponse.json({ request, events, staff });
}
