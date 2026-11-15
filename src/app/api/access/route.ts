import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireCapability, apiNotFound } from "@/lib/auth";
import { ROLE_CAPS } from "@/lib/permissions";

export const dynamic = "force-dynamic";

/** مدیریت دسترسی — فقط مدیر سیستم */
export async function GET() {
  const { fail } = await requireCapability("access.manage");
  if (fail) return fail ?? apiNotFound();

  const users = await db.user.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true, username: true, fullName: true, email: true, role: true,
      mobile: true, jobTitle: true, isActive: true, createdAt: true,
      capabilities: true,
    },
  });
  const roles = await db.role.findMany({ orderBy: { level: "asc" } });
  return NextResponse.json({ users, roles, roleCaps: ROLE_CAPS });
}
