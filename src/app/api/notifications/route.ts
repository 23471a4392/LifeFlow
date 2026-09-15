import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { evaluateAndGenerateNotifications } from "@/lib/notifications/service";

export async function GET() {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Evaluate real system triggers dynamically
  await evaluateAndGenerateNotifications(session.id);

  const notifications = await db.notification.findMany({
    where: { userId: session.id },
    orderBy: { createdAt: "desc" },
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return NextResponse.json({ notifications, unreadCount });
}

export async function PUT(request: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const { action, id } = body;

  if (action === "MARK_ALL_READ") {
    await db.notification.updateMany({
      where: { userId: session.id, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
    return NextResponse.json({ message: "All notifications marked as read" });
  }

  if (id) {
    const updated = await db.notification.updateMany({
      where: { id, userId: session.id },
      data: { isRead: true, readAt: new Date() },
    });
    return NextResponse.json({ message: "Notification marked as read" });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}

export async function DELETE(request: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (id) {
    await db.notification.deleteMany({
      where: { id, userId: session.id },
    });
    return NextResponse.json({ message: "Notification deleted" });
  }

  // Clear all read notifications
  await db.notification.deleteMany({
    where: { userId: session.id, isRead: true },
  });

  return NextResponse.json({ message: "Cleared read notifications" });
}
