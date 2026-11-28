import { Prisma, PrismaClient } from "@prisma/client";

/** پیشوند سال شمسی برای شناسه‌ها — ORD-1405-0001 */
export function persianYear(now = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat("fa-IR-u-nu-latn", {
      year: "numeric",
      timeZone: "Asia/Tehran",
    }).formatToParts(now);
    return parts.find((p) => p.type === "year")?.value ?? "1405";
  } catch {
    return "1405";
  }
}

type CodeModel =
  | "Order"
  | "ProjectRequest"
  | "Project"
  | "Payment"
  | "WorkItem"
  | "Customer"
  | "CourseRegistration"
  | "ResearchProject"
  | "GrantRequest";

const PREFIXES: Record<CodeModel, string> = {
  Order: "ORD",
  ProjectRequest: "REQ",
  Project: "PRJ",
  Payment: "PAY",
  WorkItem: "TSK",
  Customer: "CUS",
  CourseRegistration: "REG",
  ResearchProject: "RND",
  GrantRequest: "GRT",
};

/* ── صدور شناسه: هم‌زمانی‌سنجی‌شده ────────────────────────────────────────────
 * قبلاً count() و codeExists() بدون هیچ قفلی اجرا می‌شد: دو درخواست هم‌زمان
 * همان seq را می‌گرفتند، هر دو از «وجود ندارد» رد می‌شدند و create دومی با
 * P2002 (Unique constraint on `code`) می‌شکست → ۵۰۰.
 * سنجیده‌شده: ۱۰ سبد خرید هم‌زمان → ۸ خطای Order + ۱ خطای Payment.
 *
 * حالا دو لایه: ناحیهٔ بحرانی در همین پروسه سریال می‌شود، و هر شناسهٔ صادرشده
 * تا لحظهٔ commit در reserved می‌ماند تا دوباره صادر نشود. اگر تراکنش هرگز
 * commit نشود، رزرو بعد از RESERVE_MS خودش منقضی می‌شود.
 *
 * وضعیت روی globalThis نگه داشته می‌شود، نه در scope ماژول: Next هر روت را در
 * چانک جدا باندل می‌کند و ممکن است این ماژول چند نمونهٔ مستقل داشته باشد؛
 * آن‌وقت قفلِ cart/add و cart/update به هم نمی‌رسید.
 */
const RESERVE_MS = 60_000;

type CodeState = { chain: Promise<unknown>; reserved: Map<string, number> };
const globalRef = globalThis as unknown as { __rvCodeState?: CodeState };
const codeState: CodeState = (globalRef.__rvCodeState ??= {
  chain: Promise.resolve(),
  reserved: new Map<string, number>(),
});

function withCodeLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = codeState.chain.then(fn, fn);
  codeState.chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function stillReserved(code: string, now: number): boolean {
  const exp = codeState.reserved.get(code);
  if (exp === undefined) return false;
  if (exp <= now) {
    codeState.reserved.delete(code);
    return false;
  }
  return true;
}

/** شناسهٔ بعدی با فرمت ثابت — منبع واحد (قاعدهٔ ۳ سند تحویل) */
export async function nextCode(
  db: PrismaClient | Prisma.TransactionClient,
  model: CodeModel,
): Promise<string> {
  return withCodeLock(async () => {
    const year = persianYear();
    const prefix = PREFIXES[model];
    let count = 0;
    if (model === "Order") count = await db.order.count();
    else if (model === "ProjectRequest") count = await db.projectRequest.count();
    else if (model === "Project") count = await db.project.count();
    else if (model === "Payment") count = await db.payment.count();
    else if (model === "WorkItem") count = await db.workItem.count();
    else if (model === "Customer") count = await db.customer.count();
    else if (model === "CourseRegistration") count = await db.courseRegistration.count();
    else if (model === "ResearchProject") count = await db.researchProject.count();
    else if (model === "GrantRequest") count = await db.grantRequest.count();

    const now = Date.now();
    if (codeState.reserved.size > 500) {
      for (const [k, exp] of codeState.reserved) if (exp <= now) codeState.reserved.delete(k);
    }

    // اولین شناسهٔ آزاد از count+1 به بعد (رد کردن ردیف‌های حذف‌شده و رزروشده‌ها)
    for (let i = 0; i < 200; i++) {
      const code = `${prefix}-${year}-${String(count + 1 + i).padStart(4, "0")}`;
      if (stillReserved(code, now)) continue;
      if (await codeExists(db, model, code)) continue;
      codeState.reserved.set(code, now + RESERVE_MS);
      return code;
    }

    // آخرین راه‌حل: پسوند زمان‌محور، تصادم عملاً صفر
    const fallback = `${prefix}-${year}-${String(now).slice(-6)}`;
    codeState.reserved.set(fallback, now + RESERVE_MS);
    return fallback;
  });
}

async function codeExists(
  db: PrismaClient | Prisma.TransactionClient,
  model: CodeModel,
  code: string,
): Promise<boolean> {
  switch (model) {
    case "Order": return !!(await db.order.findUnique({ where: { code } }));
    case "ProjectRequest": return !!(await db.projectRequest.findUnique({ where: { code } }));
    case "Project": return !!(await db.project.findUnique({ where: { code } }));
    case "Payment": return !!(await db.payment.findUnique({ where: { code } }));
    case "WorkItem": return !!(await db.workItem.findUnique({ where: { code } }));
    case "Customer": return !!(await db.customer.findUnique({ where: { code } }));
    case "CourseRegistration": return !!(await db.courseRegistration.findUnique({ where: { code } }));
    case "ResearchProject": return !!(await db.researchProject.findUnique({ where: { code } }));
    case "GrantRequest": return !!(await db.grantRequest.findUnique({ where: { code } }));
  }
}

/** لاگ عملیات حساس — هرگز exception پرتاب نمی‌کند (قاعدهٔ ۴) */
export async function logAction(
  db: PrismaClient | Prisma.TransactionClient,
  data: {
    actorId?: string | null;
    actorEmail?: string;
    action: string;
    entityType?: string;
    entityId?: string;
    note?: string;
    ip?: string;
    userAgent?: string;
  },
): Promise<void> {
  try {
    await db.auditLog.create({
      data: {
        actorId: data.actorId ?? null,
        actorEmail: data.actorEmail ?? "",
        action: data.action,
        entityType: data.entityType ?? "",
        entityId: data.entityId ?? "",
        note: data.note ?? "",
        ipAddress: data.ip ?? "",
        userAgent: (data.userAgent ?? "").slice(0, 340),
      },
    });
  } catch {
    /* لاگ هرگز نمی‌شکند */
  }
}

/** رویداد گردش کار — یک ردیف برای هر اتفاق */
export async function logEvent(
  db: PrismaClient | Prisma.TransactionClient,
  data: {
    requestId?: string | null;
    workItemId?: string | null;
    orderId?: string | null;
    projectId?: string | null;
    paymentId?: string | null;
    actorId?: string | null;
    actorName?: string;
    actorRole?: string;
    kind: string;
    fromStage?: string;
    toStage?: string;
    fromAssigneeName?: string;
    toAssigneeName?: string;
    message?: string;
    payload?: Record<string, unknown>;
    customerVisible?: boolean;
    internal?: boolean;
    createdAt?: Date;
  },
): Promise<void> {
  await db.workflowEvent.create({
    data: {
      requestId: data.requestId ?? null,
      workItemId: data.workItemId ?? null,
      orderId: data.orderId ?? null,
      projectId: data.projectId ?? null,
      paymentId: data.paymentId ?? null,
      actorId: data.actorId ?? null,
      actorName: data.actorName ?? "سیستم",
      actorRole: data.actorRole ?? "",
      kind: data.kind,
      fromStage: data.fromStage ?? "",
      toStage: data.toStage ?? "",
      fromAssigneeName: data.fromAssigneeName ?? "",
      toAssigneeName: data.toAssigneeName ?? "",
      message: data.message ?? "",
      payload: JSON.stringify(data.payload ?? {}),
      customerVisible: data.customerVisible ?? false,
      internal: data.internal ?? false,
      ...(data.createdAt ? { createdAt: data.createdAt } : {}),
    },
  });
}

/** محاسبهٔ مالی — تنها منبع حقیقت پول (قاعدهٔ ۲) */
export function computeTotals(input: {
  items: { unitPrice: number; quantity: number }[];
  addons: { price: number }[];
  shippingCost?: number;
  insuranceCost?: number;
  taxPercent?: number;
  discount?: number;
}) {
  const subtotal = input.items.reduce((s, it) => s + it.unitPrice * it.quantity, 0);
  const servicesTotal = input.addons.reduce((s, a) => s + a.price, 0);
  const shippingCost = input.shippingCost ?? 0;
  const insuranceCost = input.insuranceCost ?? 0;
  const discount = input.discount ?? 0;
  const taxPercent = input.taxPercent ?? 0;
  const taxable = Math.max(0, subtotal + servicesTotal + shippingCost + insuranceCost - discount);
  const taxAmount = Math.round((taxable * taxPercent) / 100);
  const total = taxable + taxAmount;
  return { subtotal, servicesTotal, shippingCost, insuranceCost, discount, taxPercent, taxAmount, total };
}

export type { Prisma };
