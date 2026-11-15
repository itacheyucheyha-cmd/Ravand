import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireCapability, apiError, getClientIp } from "@/lib/auth";
import { logAction } from "@/lib/services";
import { isPaletteId } from "@/lib/palettes";

export const dynamic = "force-dynamic";

async function upsert(key: string, value: string) {
  const existing = await db.siteSetting.findUnique({ where: { key } });
  if (existing) {
    await db.siteSetting.update({ where: { key }, data: { value } });
  } else {
    const label = key === "theme.palette" ? "پالت رنگی سایت" : "حالت نمایش پیش‌فرض";
    await db.siteSetting.create({ data: { key, value, label, group: "general" } });
  }
}

/** تنظیم ظاهر سایت — فقط مدیر سیستم */
export async function POST(req: Request) {
  const { user, fail } = await requireCapability("*");
  if (!user || fail) return fail ?? apiError("دسترسی ندارید.", 403);

  let body: { palette?: string; mode?: string } = {};
  try {
    body = await req.json();
  } catch {
    return apiError("بدنهٔ درخواست نامعتبر است.");
  }

  if (body.palette !== undefined && !isPaletteId(body.palette)) {
    return apiError("پالت نامعتبر است.");
  }
  if (body.mode !== undefined && !["light", "dark"].includes(body.mode)) {
    return apiError("حالت نمایش نامعتبر است.");
  }
  if (body.palette === undefined && body.mode === undefined) {
    return apiError("چیزی برای تغییر ارسال نشد.");
  }

  if (body.palette) await upsert("theme.palette", body.palette);
  if (body.mode) await upsert("theme.mode", body.mode);

  await logAction(db, {
    actorId: user.id,
    actorEmail: user.email ?? "",
    action: "site.theme_change",
    entityType: "SiteSetting",
    note: `palette=${body.palette ?? "-"} mode=${body.mode ?? "-"}`,
    ip: getClientIp(req),
  });

  return NextResponse.json({ ok: true });
}
