import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { computeDocStatus } from "../documents/route";

export async function GET() {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = session.id;

  const [actions, documents, subscriptions, maintenance, situations] =
    await Promise.all([
      db.situationAction.findMany({ where: { userId } }),
      db.document.findMany({ where: { userId } }),
      db.subscription.findMany({ where: { userId } }),
      db.maintenanceTask.findMany({ where: { userId } }),
      db.situation.findMany({ where: { userId } }),
    ]);

  // Priority distribution
  const priorityDistribution = [
    {
      name: "Critical",
      total: actions.filter((a) => a.priority === "CRITICAL").length,
      completed: actions.filter((a) => a.priority === "CRITICAL" && a.status === "COMPLETED").length,
    },
    {
      name: "High",
      total: actions.filter((a) => a.priority === "HIGH").length,
      completed: actions.filter((a) => a.priority === "HIGH" && a.status === "COMPLETED").length,
    },
    {
      name: "Medium",
      total: actions.filter((a) => a.priority === "MEDIUM").length,
      completed: actions.filter((a) => a.priority === "MEDIUM" && a.status === "COMPLETED").length,
    },
    {
      name: "Low",
      total: actions.filter((a) => a.priority === "LOW").length,
      completed: actions.filter((a) => a.priority === "LOW" && a.status === "COMPLETED").length,
    },
  ];

  // Document health donut
  let validCount = 0;
  let expiringCount = 0;
  let expiredCount = 0;

  for (const doc of documents) {
    const status = computeDocStatus(doc.expiryDate);
    if (status === "EXPIRED") expiredCount++;
    else if (status === "EXPIRING_SOON") expiringCount++;
    else validCount++;
  }

  const docStatusData = [
    { name: "Valid & Current", value: validCount, color: "#10b981" },
    { name: "Expiring Soon", value: expiringCount, color: "#f59e0b" },
    { name: "Expired", value: expiredCount, color: "#ef4444" },
  ];

  // Subscriptions by category
  const spendingMap = new Map<string, number>();
  for (const sub of subscriptions) {
    let monthly = sub.amount;
    if (sub.billingFrequency === "YEARLY") monthly /= 12;
    if (sub.billingFrequency === "QUARTERLY") monthly /= 3;
    if (sub.billingFrequency === "WEEKLY") monthly *= 4.33;

    const current = spendingMap.get(sub.category) || 0;
    spendingMap.set(sub.category, Math.round((current + monthly) * 100) / 100);
  }

  const spendingByCategory = Array.from(spendingMap.entries()).map(([category, amount]) => ({
    category,
    amount,
  }));

  // Maintenance breakdown
  const maintenanceOverview = [
    { status: "Completed", count: maintenance.filter((m) => m.status === "COMPLETED").length },
    { status: "Pending", count: maintenance.filter((m) => m.status === "PENDING").length },
    { status: "In Progress", count: maintenance.filter((m) => m.status === "IN_PROGRESS").length },
    { status: "Overdue", count: maintenance.filter((m) => m.status === "OVERDUE").length },
  ];

  // Situations Summary
  const situationsOverview = {
    active: situations.filter((s) => s.status === "ACTIVE").length,
    resolved: situations.filter((s) => s.status === "RESOLVED").length,
    total: situations.length,
  };

  return NextResponse.json({
    totalActions: actions.length,
    completedActions: actions.filter((a) => a.status === "COMPLETED").length,
    priorityDistribution,
    docStatusData,
    spendingByCategory,
    maintenanceOverview,
    situationsOverview,
  });
}
