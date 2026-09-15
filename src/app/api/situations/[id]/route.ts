import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { logActivity } from "@/lib/activity/logger";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const situation = await db.situation.findFirst({
    where: { id, userId: session.id },
    include: {
      actions: {
        include: {
          linkedContact: true,
          linkedDoc: true,
        },
        orderBy: { order: "asc" },
      },
    },
  });

  if (!situation) {
    return NextResponse.json({ error: "Situation not found" }, { status: 404 });
  }

  return NextResponse.json({ situation });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await request.json();
  const { status } = body;

  const existing = await db.situation.findFirst({
    where: { id, userId: session.id },
  });

  if (!existing) {
    return NextResponse.json({ error: "Situation not found" }, { status: 404 });
  }

  const updated = await db.situation.update({
    where: { id },
    data: {
      status,
      resolvedAt: status === "RESOLVED" ? new Date() : null,
    },
  });

  await logActivity(
    session.id,
    status === "RESOLVED" ? "RESOLVE_SITUATION" : "UPDATE",
    "SITUATIONS",
    status === "RESOLVED"
      ? `Resolved situation workflow: ${existing.title}`
      : `Marked situation ${existing.title} as ${status}`
  );

  return NextResponse.json({ situation: updated });
}
