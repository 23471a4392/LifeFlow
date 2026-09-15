import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { logActivity } from "@/lib/activity/logger";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const existing = await db.situationAction.findFirst({
    where: { id, userId: session.id },
  });

  if (!existing) {
    return NextResponse.json({ error: "Action not found" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const { status, notes, priority, dueDate, title } = body;

    const isMarkingCompleted = status === "COMPLETED" && existing.status !== "COMPLETED";

    const updated = await db.situationAction.update({
      where: { id },
      data: {
        title: title ?? undefined,
        status: status ?? undefined,
        priority: priority ?? undefined,
        notes: notes !== undefined ? notes : undefined,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        completedAt: isMarkingCompleted ? new Date() : status === "PENDING" ? null : undefined,
      },
    });

    await logActivity(
      session.id,
      isMarkingCompleted ? "COMPLETE" : "UPDATE",
      "ACTIONS",
      isMarkingCompleted
        ? `Completed emergency task: "${updated.title}"`
        : `Updated task status to ${updated.status}: "${updated.title}"`
    );

    return NextResponse.json({ action: updated });
  } catch (error) {
    console.error("Update action error:", error);
    return NextResponse.json({ error: "Failed to update action" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const existing = await db.situationAction.findFirst({
    where: { id, userId: session.id },
  });

  if (!existing) {
    return NextResponse.json({ error: "Action not found" }, { status: 404 });
  }

  await db.situationAction.delete({ where: { id } });

  await logActivity(
    session.id,
    "DELETE",
    "ACTIONS",
    `Removed task: "${existing.title}"`
  );

  return NextResponse.json({ message: "Action deleted successfully" });
}
