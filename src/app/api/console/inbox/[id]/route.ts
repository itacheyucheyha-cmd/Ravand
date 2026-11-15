import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError, apiNotFound, requireCapability } from "@/lib/auth";
import { logEvent, logAction } from "@/lib/services";

export const dynamic = "force-dynamic";

/**
 * کنش روی کارتابل — برداشتن (claim)، پاسخ (answer)، ارجاع (handoff)
 */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, fail } = await requireCapability("inbox.claim");
  if (fail || !user) return fail ?? apiNotFound();

  const item = await db.workItem.findUnique({ where: { id }, include: { assignee: true, request: true } });
  if (!item) return apiNotFound();

  const body = await req.json().catch(() => null);
  if (!body) return apiError("درخواست نامعتبر است.");
  const action = body.action as string;

  if (action === "claim") {
    if (item.assigneeId && item.assigneeId !== user.id) {
      return apiError("این کار روی میز دیگری است.");
    }
    await db.workItem.update({
      where: { id: item.id },
      data: { assigneeId: user.id, status: "IN_PROGRESS", seenAt: item.seenAt ?? new Date() },
    });
    if (!item.seenAt) {
      await logEvent(db, {
        requestId: item.requestId, workItemId: item.id,
        actorId: user.id, actorName: user.fullName, actorRole: user.role,
        kind: "SEEN", internal: true,
      });
    }
    await logAction(db, { actorId: user.id, action: "inbox.claim", entityType: "WorkItem", entityId: item.id, note: item.code });
    return NextResponse.json({ ok: true });
  }

  if (action === "answer") {
    if (item.assigneeId !== user.id) return apiError("ابتدا کار را بردارید.");
    const result = (body.result as string ?? "").trim();
    if (!result) return apiError("متن نتیجه را بنویسید.");
    await db.workItem.update({
      where: { id: item.id },
      data: { status: "DONE", resultNote: result.slice(0, 2000), answeredAt: new Date(), closedAt: new Date() },
    });
    await logEvent(db, {
      requestId: item.requestId, workItemId: item.id,
      actorId: user.id, actorName: user.fullName, actorRole: user.role,
      kind: "ANSWER", message: result.slice(0, 500),
      fromAssigneeName: user.fullName, customerVisible: true,
    });
    return NextResponse.json({ ok: true });
  }

  if (action === "handoff") {
    const assigneeId = body.assigneeId as string;
    const assignee = await db.user.findUnique({ where: { id: assigneeId } });
    if (!assignee || assignee.role === "CUSTOMER") return apiError("پرسنل مقصد نامعتبر است.");
    const note = (body.note as string ?? "").trim();
    await db.workItem.update({
      where: { id: item.id },
      data: { assigneeId, status: "IN_PROGRESS" },
    });
    await logEvent(db, {
      requestId: item.requestId, workItemId: item.id,
      actorId: user.id, actorName: user.fullName, actorRole: user.role,
      kind: "HANDOFF", message: note || `ارجاع به ${assignee.fullName}`,
      fromAssigneeName: item.assignee?.fullName ?? "", toAssigneeName: assignee.fullName,
    });
    return NextResponse.json({ ok: true });
  }

  return apiError("کنش نامعتبر است.");
}
