import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { logActivity } from "@/lib/activity/logger";

export async function GET(request: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const priority = searchParams.get("priority");
  const situationId = searchParams.get("situationId");

  const actions = await db.situationAction.findMany({
    where: {
      userId: session.id,
      status: status ? status : undefined,
      priority: priority ? priority : undefined,
      situationId: situationId ? situationId : undefined,
    },
    include: {
      situation: {
        select: { id: true, title: true, situationKey: true, severity: true },
      },
      linkedContact: {
        select: { id: true, name: true, phone: true, relationship: true },
      },
      linkedDoc: {
        select: { id: true, name: true, category: true, documentNumber: true },
      },
    },
    orderBy: [
      { priority: "asc" }, // CRITICAL -> HIGH -> MEDIUM -> LOW
      { dueDate: "asc" },
      { createdAt: "desc" },
    ],
  });

  // Calculate priority stats
  const stats = {
    criticalCount: actions.filter((a) => a.priority === "CRITICAL" && a.status !== "COMPLETED").length,
    highCount: actions.filter((a) => a.priority === "HIGH" && a.status !== "COMPLETED").length,
    pendingCount: actions.filter((a) => a.status === "PENDING" || a.status === "IN_PROGRESS").length,
    completedCount: actions.filter((a) => a.status === "COMPLETED").length,
  };

  return NextResponse.json({ actions, stats });
}

export async function POST(request: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const { title, description, priority, dueDate, notes, linkedContactId, linkedDocId } = body;

    if (!title) {
      return NextResponse.json({ error: "Action title is required" }, { status: 400 });
    }

    const action = await db.situationAction.create({
      data: {
        userId: session.id,
        title,
        description: description || "",
        priority: priority || "MEDIUM",
        status: "PENDING",
        dueDate: dueDate ? new Date(dueDate) : null,
        notes: notes || null,
        linkedContactId: linkedContactId || null,
        linkedDocId: linkedDocId || null,
      },
    });

    await logActivity(
      session.id,
      "CREATE",
      "ACTIONS",
      `Created custom action: "${action.title}" (${action.priority})`
    );

    return NextResponse.json({ action });
  } catch (error) {
    console.error("Create action error:", error);
    return NextResponse.json({ error: "Failed to create action" }, { status: 500 });
  }
}
