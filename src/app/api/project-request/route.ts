import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError, getSessionUser, getClientIp } from "@/lib/auth";
import { nextCode, logEvent, logAction } from "@/lib/services";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return apiError("درخواست نامعتبر است.");
  const {
    contactName, companyName, email, phone, title, serviceSlug,
    problem, material, dimensions, tolerance, quantity, deadline, budgetEstimate, notes,
  } = body as Record<string, string | number>;

  if (!contactName?.trim() || !phone?.trim() || !title?.trim()) {
    return apiError("نام، شمارهٔ تماس و عنوان قطعه الزامی است.");
  }
  if (!/^09\d{9}$/.test(String(phone).trim())) {
    return apiError("شمارهٔ همراه باید ۱۱ رقم و با ۰۹ شروع شود.");
  }
  if (!problem?.trim()) return apiError("شرح مشکل یا نیاز فنی الزامی است.");

  const service = serviceSlug ? await db.service.findUnique({ where: { slug: serviceSlug } }) : null;

  const user = await getSessionUser();
  let customerId: string | null = null;
  if (user) {
    const customer = await db.customer.findFirst({ where: { userId: user.id } });
    if (customer) customerId = customer.id;
  }

  const code = await nextCode(db, "ProjectRequest");
  const request = await db.projectRequest.create({
    data: {
      code,
      customerId,
      contactName: contactName.trim().slice(0, 200),
      companyName: (companyName ?? "").trim().slice(0, 200),
      email: (email ?? "").trim().slice(0, 254),
      phone: String(phone).trim(),
      title: title.trim().slice(0, 250),
      serviceId: service?.id ?? null,
      problem: problem.trim().slice(0, 6000),
      material: (material ?? "").trim().slice(0, 150),
      dimensions: (dimensions ?? "").trim().slice(0, 150),
      tolerance: (tolerance ?? "").trim().slice(0, 60),
      quantity: Number(quantity) > 0 ? Number(quantity) : 1,
      deadline: deadline ? new Date(deadline) : null,
      budgetEstimate: Number(budgetEstimate) > 0 ? Number(budgetEstimate) : 0,
      notes: (notes ?? "").trim().slice(0, 4000),
      stage: "NEW",
    },
  });

  // کارتابل اولیه: تماس و تکمیل اطلاعات — بی‌صاحب در صف عمومی
  const workCode = await nextCode(db, "WorkItem");
  const workItem = await db.workItem.create({
    data: {
      code: workCode,
      title: "تماس اولیه و تکمیل اطلاعات درخواست",
      kind: "REQUEST",
      stage: "NEW",
      requestId: request.id,
      priority: "HIGH",
      instructions: "تماس اولیه با مشتری، تأیید اطلاعات فنی و تکمیل پرونده.",
      status: "OPEN",
    },
  });
  await logEvent(db, {
    requestId: request.id,
    kind: "CREATED",
    toStage: "NEW",
    message: "درخواست توسط مشتری ثبت شد.",
    customerVisible: true,
  });
  await logAction(db, {
    actorId: user?.id ?? null,
    action: "request.create",
    entityType: "ProjectRequest",
    entityId: request.id,
    note: code,
    ip: getClientIp(req),
  });
  void workItem;

  return NextResponse.json({ ok: true, code });
}
