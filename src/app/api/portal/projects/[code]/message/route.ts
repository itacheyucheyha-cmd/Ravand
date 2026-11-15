import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser, apiError, apiNotFound } from "@/lib/auth";
import { logEvent } from "@/lib/services";

export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const user = await getSessionUser();
  if (!user) return apiNotFound();
  const customer = await db.customer.findFirst({ where: { userId: user.id } });
  if (!customer) return apiNotFound();

  const project = await db.project.findFirst({
    where: { code: code.toUpperCase().trim(), customerId: customer.id },
  });
  if (!project) return apiNotFound();

  const body = await req.json().catch(() => null);
  if (!body) return apiError("درخواست نامعتبر است.");
  const { body: message } = body as { body?: string };
  if (!message?.trim()) return apiError("متن پیام خالی است.");

  const msg = await db.projectMessage.create({
    data: {
      projectId: project.id,
      authorId: user.id,
      body: message.trim().slice(0, 4000),
      isInternal: false,
    },
  });
  await logEvent(db, {
    projectId: project.id,
    actorId: user.id,
    actorName: user.fullName,
    actorRole: "CUSTOMER",
    kind: "NOTE",
    message: `پیام جدید از مشتری: «${message.trim().slice(0, 80)}»`,
    internal: true,
  });
  return NextResponse.json({ ok: true, id: msg.id });
}
