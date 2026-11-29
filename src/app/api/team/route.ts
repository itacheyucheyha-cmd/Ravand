import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const members = await db.teamMember.findMany({
    where: { isPublic: true },
    orderBy: { order: "asc" },
    select: {
      slug: true, fullName: true, position: true, group: true, degree: true,
      specialty: true, skills: true, isAvailableForMeeting: true,
      publicationsCount: true, patentsCount: true, photo: true,
    },
  });
  return NextResponse.json({ members });
}
