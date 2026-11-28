import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser, apiError, apiNotFound } from "@/lib/auth";
import { logEvent } from "@/lib/services";
import { text, type JsonBody } from "@/lib/form";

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
  const message = text((body as JsonBody).body, 4000);
  if (!message) return apiError("متن پیام خالی است.");

  const msg = await db.projectMessage.create({
    data: {
      projectId: project.id,
      authorId: user.id,
      body: message,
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
