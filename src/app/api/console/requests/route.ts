import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireCapability, apiNotFound, getSessionUser } from "@/lib/auth";
import { can } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { user, fail } = await requireCapability("requests.view_assigned");
  if (fail || !user) return fail ?? apiNotFound();

  const url = new URL(req.url);
  const stage = url.searchParams.get("stage");
  const scope = url.searchParams.get("scope") ?? "assigned";

  // دید «همه» فقط با قابلیت requests.view_all
  let effectiveScope = scope;
  if (scope === "all") {
    const overrides = await db.userCapability.findMany({ where: { userId: user.id } });
    if (!can(user, "requests.view_all", overrides)) effectiveScope = "assigned";
  }

  const items = await db.projectRequest.findMany({
    where: {
      ...(stage && stage !== "ALL" ? { stage } : {}),
      ...(effectiveScope === "all"
        ? {}
        : { OR: [{ owner: user.id }, { workItems: { some: { assigneeId: user.id, status: { in: ["OPEN", "IN_PROGRESS"] } } } }] }),
    },
    orderBy: { createdAt: "desc" },
    take: 80,
    include: {
      service: { select: { title: true } },
      customer: { select: { displayName: true, companyName: true } },
      workItems: { where: { status: { in: ["OPEN", "IN_PROGRESS"] } }, include: { assignee: { select: { fullName: true } } } },
    },
  });

  const allStages = await db.projectRequest.groupBy({ by: ["stage"], _count: { _all: true } });
  const counts: Record<string, number> = {};
  for (const s of allStages) counts[s.stage] = s._count._all;

  return NextResponse.json({ items, counts, scope: effectiveScope });
}
