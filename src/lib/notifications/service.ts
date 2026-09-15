import { db } from "@/lib/db";
import { addDays, isBefore, differenceInDays } from "date-fns";

export async function evaluateAndGenerateNotifications(userId: string) {
  const now = new Date();
  const thirtyDaysOut = addDays(now, 30);
  const sevenDaysOut = addDays(now, 7);

  // 1. Check Expiring & Expired Documents
  const documents = await db.document.findMany({
    where: {
      userId,
      expiryDate: { not: null },
    },
  });

  for (const doc of documents) {
    if (!doc.expiryDate) continue;
    const daysLeft = differenceInDays(doc.expiryDate, now);

    let title = "";
    let message = "";
    let type = "INFO";

    if (daysLeft < 0) {
      title = `Document Expired: ${doc.name}`;
      message = `Your ${doc.name} expired on ${doc.expiryDate.toLocaleDateString()}. Please initiate renewal.`;
      type = "WARNING";
    } else if (daysLeft <= 7) {
      title = `Urgent Expiry: ${doc.name}`;
      message = `Your ${doc.name} expires in ${daysLeft} day${daysLeft === 1 ? "" : "s"}. Immediate action recommended.`;
      type = "WARNING";
    } else if (daysLeft <= 30) {
      title = `Document Expiring Soon: ${doc.name}`;
      message = `Your ${doc.name} will expire in ${daysLeft} days (${doc.expiryDate.toLocaleDateString()}).`;
      type = "INFO";
    }

    if (title) {
      // Check if notification already exists to prevent duplication
      const existing = await db.notification.findFirst({
        where: {
          userId,
          title,
          isRead: false,
        },
      });

      if (!existing) {
        await db.notification.create({
          data: {
            userId,
            title,
            message,
            type,
            link: "/dashboard/documents",
            metadata: JSON.stringify({ docId: doc.id, daysLeft }),
          },
        });
      }
    }
  }

  // 2. Check Upcoming and Overdue Payments
  const payments = await db.payment.findMany({
    where: {
      userId,
      status: { not: "PAID" },
    },
  });

  for (const payment of payments) {
    const daysLeft = differenceInDays(payment.dueDate, now);

    if (isBefore(payment.dueDate, now)) {
      const title = `Overdue Payment: ${payment.name}`;
      const existing = await db.notification.findFirst({
        where: { userId, title, isRead: false },
      });

      if (!existing) {
        await db.notification.create({
          data: {
            userId,
            title,
            message: `Payment of $${payment.amount} was due on ${payment.dueDate.toLocaleDateString()}.`,
            type: "WARNING",
            link: "/dashboard/finance",
          },
        });
      }
    } else if (daysLeft <= 3) {
      const title = `Upcoming Payment Due: ${payment.name}`;
      const existing = await db.notification.findFirst({
        where: { userId, title, isRead: false },
      });

      if (!existing) {
        await db.notification.create({
          data: {
            userId,
            title,
            message: `Payment of $${payment.amount} is due in ${daysLeft} day${daysLeft === 1 ? "" : "s"}.`,
            type: "INFO",
            link: "/dashboard/finance",
          },
        });
      }
    }
  }

  // 3. Check Overdue Maintenance Tasks
  const maintenance = await db.maintenanceTask.findMany({
    where: {
      userId,
      status: { in: ["PENDING", "IN_PROGRESS"] },
      dueDate: { lt: now },
    },
  });

  for (const task of maintenance) {
    const title = `Maintenance Overdue: ${task.title}`;
    const existing = await db.notification.findFirst({
      where: { userId, title, isRead: false },
    });

    if (!existing) {
      await db.notification.create({
        data: {
          userId,
          title,
          message: `Scheduled maintenance "${task.title}" was due on ${task.dueDate.toLocaleDateString()}.`,
          type: "WARNING",
          link: "/dashboard/maintenance",
        },
      });
    }
  }

  // 4. Incomplete Emergency Actions
  const criticalActions = await db.situationAction.findMany({
    where: {
      userId,
      priority: "CRITICAL",
      status: { in: ["PENDING", "IN_PROGRESS"] },
    },
    include: { situation: true },
  });

  if (criticalActions.length > 0) {
    const title = `Urgent Emergency Actions Pending (${criticalActions.length})`;
    const existing = await db.notification.findFirst({
      where: { userId, title, isRead: false },
    });

    if (!existing) {
      await db.notification.create({
        data: {
          userId,
          title,
          message: `You have ${criticalActions.length} critical emergency tasks requiring immediate attention.`,
          type: "EMERGENCY",
          link: "/dashboard/actions",
        },
      });
    }
  }
}
