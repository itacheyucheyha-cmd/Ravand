import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const member = await db.teamMember.findUnique({ where: { slug } });
  if (!member || !member.isPublic) {
    return NextResponse.json({ error: "عضو تیم یافت نشد." }, { status: 404 });
  }
  return NextResponse.json({ member });
}
