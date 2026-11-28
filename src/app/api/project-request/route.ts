import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError, getSessionUser, getClientIp } from "@/lib/auth";
import { nextCode, logEvent, logAction } from "@/lib/services";
import { text, num, date, type JsonBody } from "@/lib/form";
import { formLimit } from "@/lib/form-limit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const limited = formLimit(req, "project-request", 8);
  if (limited) return limited;

  const body = (await req.json().catch(() => null)) as JsonBody | null;
  if (!body) return apiError("درخواست نامعتبر است.");

  const contactName = text(body.contactName, 200);
  const companyName = text(body.companyName, 200);
  const email = text(body.email, 254);
  const phone = text(body.phone);
  const title = text(body.title, 250);
  const serviceSlug = text(body.serviceSlug);
  const problem = text(body.problem, 6000);
  const material = text(body.material, 150);
  const dimensions = text(body.dimensions, 150);
  const tolerance = text(body.tolerance, 60);
  const notes = text(body.notes, 4000);
  const qty = num(body.quantity, 1);
  const budget = num(body.budgetEstimate, 0);
  const deadline = date(body.deadline);

  if (!contactName || !phone || !title) {
    return apiError("نام، شمارهٔ تماس و عنوان قطعه الزامی است.");
  }
  if (!/^09\d{9}$/.test(phone)) {
    return apiError("شمارهٔ همراه باید ۱۱ رقم و با ۰۹ شروع شود.");
  }
  if (!problem) return apiError("شرح مشکل یا نیاز فنی الزامی است.");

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
      contactName,
      companyName,
      email,
      phone,
      title,
      serviceId: service?.id ?? null,
      problem,
      material,
      dimensions,
      tolerance,
      quantity: qty > 0 ? qty : 1,
      deadline,
      budgetEstimate: budget > 0 ? budget : 0,
      notes,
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
