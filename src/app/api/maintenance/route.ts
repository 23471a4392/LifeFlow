import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { MaintenanceTaskSchema } from "@/lib/validation/modules";
import { logActivity } from "@/lib/activity/logger";

export async function GET() {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const tasks = await db.maintenanceTask.findMany({
    where: { userId: session.id },
    orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ tasks });
}

export async function POST(request: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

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

    const task = await db.maintenanceTask.create({
      data: {
        userId: session.id,
        title,
        category,
        dueDate: new Date(dueDate),
        priority,
        recurrence,
        status,
        notes,
      },
    });

    await logActivity(
      session.id,
      "CREATE",
      "MAINTENANCE",
      `Scheduled maintenance: ${task.title} (${task.priority})`
    );

    return NextResponse.json({ task });
  } catch (error) {
    console.error("Create maintenance task error:", error);
    return NextResponse.json({ error: "Failed to schedule task" }, { status: 500 });
  }
}
