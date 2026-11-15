import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError, apiNotFound, requireCapability } from "@/lib/auth";
import { nextCode, logEvent, logAction } from "@/lib/services";
import { REQUEST_STAGES } from "@/lib/labels";

export const dynamic = "force-dynamic";

const VALID_STAGES = Object.keys(REQUEST_STAGES);

/**
 * کنش‌های فرایند روی درخواست:
 * advance | note | quote | payment | project-status
 */
export async function POST(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const body = await req.json().catch(() => null);
  if (!body) return apiError("درخواست نامعتبر است.");
  const action = body.action as string;

  // نقش لازم برای هر کنش
  const capByAction: Record<string, string> = {
    advance: "requests.advance",
    note: "requests.advance",
    quote: "requests.quote",
    payment: "requests.payment",
    "project-status": "requests.project_status",
  };
  const cap = capByAction[action];
  if (!cap) return apiError("کنش نامعتبر است.");

  const { user, fail } = await requireCapability(cap);
  if (fail || !user) return fail ?? apiNotFound();

  const request = await db.projectRequest.findUnique({
    where: { code: code.toUpperCase().trim() },
    include: { project: true, customer: true },
  });
  if (!request) return apiNotFound();

  const actor = { actorId: user.id, actorName: user.fullName, actorRole: user.role };

  // ── جلو بردن مرحله ──
  if (action === "advance") {
    const toStage = body.toStage as string;
    if (!VALID_STAGES.includes(toStage)) return apiError("مرحلهٔ مقصد نامعتبر است.");
    const note = (body.note as string ?? "").trim();
    const assigneeId = (body.assigneeId as string | null) || null;

    await db.projectRequest.update({
      where: { id: request.id },
      data: { stage: toStage, owner: assigneeId ?? request.owner, lastContactAt: new Date() },
    });
    await logEvent(db, {
      requestId: request.id, ...actor,
      kind: "STAGE", fromStage: request.stage, toStage,
      message: note || `مرحله به «${REQUEST_STAGES[toStage]}» تغییر کرد.`,
      customerVisible: true,
    });

    // اگر کارشناس مقصد مشخص شد، کارتابل جدید بساز
    if (assigneeId) {
      const assignee = await db.user.findUnique({ where: { id: assigneeId } });
      if (!assignee) return apiError("کارشناس مقصد نامعتبر است.");
      const workCode = await nextCode(db, "WorkItem");
      await db.workItem.create({
        data: {
          code: workCode,
          title: (body.taskTitle as string ?? "پیگیری درخواست").slice(0, 250),
          kind: "REQUEST",
          stage: toStage,
          requestId: request.id,
          assigneeId,
          createdById: user.id,
          priority: (body.priority as string) || "NORMAL",
          instructions: note || "پیگیری درخواست در مرحلهٔ جدید.",
          status: "OPEN",
        },
      });
      await logEvent(db, {
        requestId: request.id, ...actor,
        kind: "ASSIGNED", toAssigneeName: assignee.fullName,
        message: `کار به ${assignee.fullName} ارجاع شد.`,
      });
    }
    return NextResponse.json({ ok: true });
  }

  // ── یادداشت داخلی ──
  if (action === "note") {
    const note = (body.note as string ?? "").trim();
    if (!note) return apiError("متن یادداشت خالی است.");
    await logEvent(db, {
      requestId: request.id, ...actor,
      kind: "NOTE", message: note.slice(0, 2000), internal: true,
    });
    await db.projectRequest.update({ where: { id: request.id }, data: { updatedAt: new Date() } });
    return NextResponse.json({ ok: true });
  }

  // ── پیشنهاد قیمت ──
  if (action === "quote") {
    const amount = Number(body.amount);
    if (!amount || amount < 1000) return apiError("مبلغ پیشنهاد معتبر نیست.");
    const validDays = Math.max(1, Number(body.validDays) || 7);
    const note = (body.note as string ?? "").trim();

    await db.projectRequest.update({
      where: { id: request.id },
      data: { stage: "QUOTED", lastContactAt: new Date() },
    });
    await logEvent(db, {
      requestId: request.id, ...actor,
      kind: "QUOTE", fromStage: request.stage, toStage: "QUOTED",
      message: note || `پیشنهاد قیمت ارسال شد: ${amount.toLocaleString("fa-IR")} تومان (اعتبار ${validDays} روز)`,
      payload: { amount, valid_days: validDays },
      customerVisible: true,
    });
    await logAction(db, { actorId: user.id, action: "request.quote", entityType: "ProjectRequest", entityId: request.id, note: String(amount) });
    return NextResponse.json({ ok: true });
  }

  // ── صدور درخواست پرداخت ──
  if (action === "payment") {
    const amount = Number(body.amount);
    if (!amount || amount < 1000) return apiError("مبلغ پرداخت معتبر نیست.");
    const milestone = (body.milestone as string ?? "").trim() || "پیش‌پرداخت";
    const description = (body.description as string ?? "").trim();

    const payCode = await nextCode(db, "Payment");
    const payment = await db.payment.create({
      data: {
        code: payCode,
        requestId: request.id,
        customerId: request.customerId,
        amount,
        status: "PENDING",
        method: "GATEWAY",
        milestone: milestone.slice(0, 100),
        description: description.slice(0, 250),
      },
    });
    const workCode = await nextCode(db, "WorkItem");
    await db.workItem.create({
      data: {
        code: workCode,
        title: `پیگیری پرداخت ${payCode}`,
        kind: "PAYMENT",
        stage: request.stage,
        requestId: request.id,
        paymentId: payment.id,
        assigneeId: user.id,
        createdById: user.id,
        priority: "NORMAL",
        instructions: "پس از پرداخت مشتری، بررسی و تأیید کنید.",
        status: "IN_PROGRESS",
      },
    });
    await logEvent(db, {
      requestId: request.id, paymentId: payment.id, ...actor,
      kind: "PAYMENT_REQUEST",
      message: `درخواست پرداخت ${payCode} برای «${milestone}» صادر شد.`,
      payload: { amount, payment: payCode, milestone },
      customerVisible: true,
    });
    return NextResponse.json({ ok: true, paymentCode: payCode });
  }

  // ── وضعیت پروژهٔ متصل ──
  if (action === "project-status") {
    const project = request.project;
    if (!project) return apiError("این درخواست هنوز پروژه ندارد. ابتدا مرحله را به «تبدیل به پروژه» ببرید.");
    const status = body.status as string;
    const progress = Math.max(0, Math.min(100, Number(body.progress) || project.progressPercent));
    const note = (body.note as string ?? "").trim();
    const validStatus = ["DESIGN", "UNDER_REVIEW", "PROTOTYPING", "QC", "DELIVERED", "CANCELED"];
    if (!validStatus.includes(status)) return apiError("وضعیت پروژه نامعتبر است.");

    await db.project.update({
      where: { id: project.id },
      data: { status, progressPercent: progress, deliveredAt: status === "DELIVERED" ? new Date() : null },
    });
    await db.projectUpdate.create({
      data: {
        projectId: project.id,
        authorId: user.id,
        title: note || `وضعیت پروژه: ${status}`,
        body: note,
        stage: status,
        progressPercent: progress,
        visibleToCustomer: true,
      },
    });
    // همگام‌سازی مرحله درخواست با پروژه
    if (request.stage !== "WON") {
      await db.projectRequest.update({ where: { id: request.id }, data: { stage: "WON" } });
    }
    await logEvent(db, {
      requestId: request.id, projectId: project.id, ...actor,
      kind: "PROJECT_STATUS", message: note || `وضعیت پروژه به‌روزرسانی شد (${progress}٪).`,
      payload: { status, progress }, customerVisible: true,
    });
    return NextResponse.json({ ok: true });
  }

  return apiError("کنش نامعتبر است.");
}
