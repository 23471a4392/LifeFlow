import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { addDays, isBefore } from "date-fns";

export async function GET() {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = session.id;
  const now = new Date();
  const thirtyDaysOut = addDays(now, 30);
  const sevenDaysOut = addDays(now, 7);

  // Parallel database queries for real data
  const [
    pendingActionsCount,
    expiringDocs,
    activeSituations,
    subscriptions,
    payments,
    overdueTasksCount,
    recentActivities,
    notifications,
  ] = await Promise.all([
    db.situationAction.count({
      where: { userId, status: { in: ["PENDING", "IN_PROGRESS"] } },
    }),
    db.document.findMany({
      where: {
        userId,
        expiryDate: { not: null, lte: thirtyDaysOut },
      },
      orderBy: { expiryDate: "asc" },
      take: 5,
    }),
    db.situation.findMany({
      where: { userId, status: "ACTIVE" },
      include: {
        actions: {
          orderBy: { order: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    db.subscription.findMany({
      where: { userId, status: "ACTIVE" },
    }),
    db.payment.findMany({
      where: { userId },
    }),
    db.maintenanceTask.count({
      where: { userId, status: { in: ["PENDING", "IN_PROGRESS"] }, dueDate: { lt: now } },
    }),
    db.activityLog.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    db.notification.findMany({
      where: { userId, isRead: false },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  // Calculate monthly subscription burn rate
  let monthlySubscriptionBurn = 0;
  for (const sub of subscriptions) {
    if (sub.billingFrequency === "MONTHLY") {
      monthlySubscriptionBurn += sub.amount;
    } else if (sub.billingFrequency === "YEARLY") {
      monthlySubscriptionBurn += sub.amount / 12;
    } else if (sub.billingFrequency === "QUARTERLY") {
      monthlySubscriptionBurn += sub.amount / 3;
    } else if (sub.billingFrequency === "WEEKLY") {
      monthlySubscriptionBurn += sub.amount * 4.33;
    }
  }

  // Count upcoming payments in next 7 days and overdue payments
  const upcomingPayments = payments.filter(
    (p) => p.status === "PENDING" && p.dueDate >= now && p.dueDate <= sevenDaysOut
  );
  const overduePayments = payments.filter(
    (p) => p.status === "OVERDUE" || (p.status === "PENDING" && isBefore(p.dueDate, now))
  );

  const criticalAlertsCount = notifications.filter(
    (n) => n.type === "EMERGENCY" || n.type === "WARNING"
  ).length;

  return NextResponse.json({
    summary: {
      pendingActionsCount,
      expiringDocsCount: expiringDocs.length,
      upcomingRemindersCount: upcomingPayments.length + overdueTasksCount,
      activeSituationsCount: activeSituations.length,
      criticalAlertsCount,
      monthlySubscriptionBurn: Math.round(monthlySubscriptionBurn * 100) / 100,
      overduePaymentsCount: overduePayments.length,
    },
    expiringDocs,
    activeSituations,
    recentActivities,
    notifications: notifications.slice(0, 5),
  });
}
