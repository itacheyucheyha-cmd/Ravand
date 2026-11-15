import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError, apiNotFound, requireCapability } from "@/lib/auth";
import { logAction } from "@/lib/services";

export const dynamic = "force-dynamic";

const ROLES = ["CUSTOMER", "SECRETARY", "EXPERT", "MANAGER", "ADMIN"];

/** تغییر نقش / استثنای دسترسی — فقط مدیر سیستم + ثبت لاگ حساس */
export async function POST(req: Request) {
  const { user, fail } = await requireCapability("access.manage");
  if (fail || !user) return fail ?? apiNotFound();

  const body = await req.json().catch(() => null);
  if (!body) return apiError("درخواست نامعتبر است.");
  const action = body.action as string;
  const userId = body.userId as string;

  const target = await db.user.findUnique({ where: { id: userId } });
  if (!target) return apiNotFound();

  if (action === "set-role") {
    const role = body.role as string;
    if (!ROLES.includes(role)) return apiError("نقش نامعتبر است.");
    if (target.username === "admin" && role !== "ADMIN") {
      return apiError("نقش کاربر admin قابل تغییر نیست.");
    }
    await db.user.update({ where: { id: target.id }, data: { role } });
    await logAction(db, {
      actorId: user.id, actorEmail: user.email ?? "",
      action: "access.role_change", entityType: "User", entityId: target.id,
      note: `${target.username}: ${target.role} → ${role}`,
    });
    return NextResponse.json({ ok: true });
  }

  if (action === "set-capability") {
    const capability = (body.capability as string ?? "").trim();
    const mode = body.mode === "DENY" ? "DENY" : "GRANT";
    const note = (body.note as string ?? "").trim();
    if (!capability) return apiError("قابلیت را انتخاب کنید.");
    const existing = await db.userCapability.findFirst({ where: { userId: target.id, capability } });
    if (existing) {
      await db.userCapability.update({ where: { id: existing.id }, data: { mode, note: note.slice(0, 250), grantedBy: user.id } });
    } else {
      await db.userCapability.create({
        data: { userId: target.id, capability, mode, note: note.slice(0, 250), grantedBy: user.id },
      });
    }
    await logAction(db, {
      actorId: user.id, actorEmail: user.email ?? "",
      action: "access.capability_set", entityType: "User", entityId: target.id,
      note: `${target.username}: ${mode} ${capability}`,
    });
    return NextResponse.json({ ok: true });
  }

  if (action === "clear-capability") {
    const capability = (body.capability as string ?? "").trim();
    await db.userCapability.deleteMany({ where: { userId: target.id, capability } });
    await logAction(db, {
      actorId: user.id, actorEmail: user.email ?? "",
      action: "access.capability_clear", entityType: "User", entityId: target.id,
      note: `${target.username}: clear ${capability}`,
    });
    return NextResponse.json({ ok: true });
  }

  return apiError("کنش نامعتبر است.");
}
