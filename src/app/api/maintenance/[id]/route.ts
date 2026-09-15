import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { MaintenanceTaskSchema } from "@/lib/validation/modules";
import { logActivity } from "@/lib/activity/logger";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const existing = await db.maintenanceTask.findFirst({
    where: { id, userId: session.id },
  });

  if (!existing) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const result = MaintenanceTaskSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0]?.message || "Invalid maintenance data" },
        { status: 400 }
      );
    }

    const { title, category, dueDate, priority, recurrence, status, notes } = result.data;
    const isNowCompleted = status === "COMPLETED" && existing.status !== "COMPLETED";

    const task = await db.maintenanceTask.update({
      where: { id },
      data: {
        title,
        category,
        dueDate: new Date(dueDate),
        priority,
        recurrence,
        status,
        notes,
        completedAt: isNowCompleted ? new Date() : undefined,
      },
    });

    await logActivity(
      session.id,
      isNowCompleted ? "COMPLETE" : "UPDATE",
      "MAINTENANCE",
      isNowCompleted
        ? `Completed maintenance task: ${task.title}`
        : `Updated maintenance task: ${task.title}`
    );

    return NextResponse.json({ task });
  } catch (error) {
    console.error("Update task error:", error);
    return NextResponse.json({ error: "Failed to update maintenance task" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const existing = await db.maintenanceTask.findFirst({
    where: { id, userId: session.id },
  });

  if (!existing) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  await db.maintenanceTask.delete({
    where: { id },
  });

  await logActivity(
    session.id,
    "DELETE",
    "MAINTENANCE",
    `Deleted maintenance task: ${existing.title}`
  );

  return NextResponse.json({ message: "Task deleted successfully" });
}
