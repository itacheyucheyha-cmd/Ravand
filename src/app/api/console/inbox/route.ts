import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireCapability, apiNotFound, getSessionUser } from "@/lib/auth";
import { can } from "@/lib/permissions";

export const dynamic = "force-dynamic";

/** کارتابل — mine: میز خودم، all: کل صف (نیازمند requests.view_all) */
export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return apiNotFound();
  const overrides = await db.userCapability.findMany({ where: { userId: user.id } });
  if (!can(user, "inbox.claim", overrides) && !can(user, "requests.view_all", overrides)) return apiNotFound();

  const url = new URL(req.url);
  const scope = url.searchParams.get("scope") ?? "mine";
  const status = url.searchParams.get("status");

  const where = {
    ...(status && status !== "ALL" ? { status } : { status: { in: ["OPEN", "IN_PROGRESS"] } }),
    ...(scope === "mine" ? { assigneeId: user.id } : {}),
  };

  const items = await db.workItem.findMany({
    where,
    orderBy: [{ priority: "desc" }, { openedAt: "asc" }],
    take: 60,
    include: {
      assignee: { select: { fullName: true, role: true } },
      request: { select: { code: true, title: true, stage: true, contactName: true } },
      order: { select: { code: true, buyerName: true } },
      project: { select: { code: true, title: true } },
      payment: { select: { code: true, amount: true, status: true } },
    },
  });
  const staff = await db.user.findMany({
    where: { role: { in: ["SECRETARY", "EXPERT", "MANAGER", "ADMIN"] }, isActive: true },
    select: { id: true, fullName: true, role: true },
  });
  return NextResponse.json({ items, staff, scope });
}
