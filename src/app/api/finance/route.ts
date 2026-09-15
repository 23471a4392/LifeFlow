import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { SubscriptionSchema, PaymentSchema } from "@/lib/validation/modules";
import { logActivity } from "@/lib/activity/logger";
import { addDays, isBefore } from "date-fns";

export async function GET() {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = session.id;
  const now = new Date();
  const sevenDaysOut = addDays(now, 7);

  const [subscriptions, payments] = await Promise.all([
    db.subscription.findMany({
      where: { userId },
      orderBy: { nextBillingDate: "asc" },
    }),
    db.payment.findMany({
      where: { userId },
      orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
    }),
  ]);

  // Calculations
  let monthlyBurn = 0;
  for (const sub of subscriptions.filter((s) => s.status === "ACTIVE")) {
    if (sub.billingFrequency === "MONTHLY") monthlyBurn += sub.amount;
    else if (sub.billingFrequency === "YEARLY") monthlyBurn += sub.amount / 12;
    else if (sub.billingFrequency === "QUARTERLY") monthlyBurn += sub.amount / 3;
    else if (sub.billingFrequency === "WEEKLY") monthlyBurn += sub.amount * 4.33;
  }

  const upcomingPayments = payments.filter(
    (p) => p.status === "PENDING" && p.dueDate >= now && p.dueDate <= sevenDaysOut
  );
  const overduePayments = payments.filter(
    (p) => p.status === "OVERDUE" || (p.status === "PENDING" && isBefore(p.dueDate, now))
  );

  return NextResponse.json({
    subscriptions,
    payments,
    stats: {
      monthlyBurn: Math.round(monthlyBurn * 100) / 100,
      upcomingCount: upcomingPayments.length,
      overdueCount: overduePayments.length,
      totalPendingAmount: payments
        .filter((p) => p.status === "PENDING")
        .reduce((sum, p) => sum + p.amount, 0),
    },
  });
}

export async function POST(request: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const type = body.type; // "subscription" or "payment"

    if (type === "subscription") {
      const result = SubscriptionSchema.safeParse(body);
      if (!result.success) {
        return NextResponse.json(
          { error: result.error.errors[0]?.message || "Invalid subscription data" },
          { status: 400 }
        );
      }
      const data = result.data;
      const subscription = await db.subscription.create({
        data: {
          userId: session.id,
          name: data.name,
          category: data.category,
          amount: data.amount,
          currency: data.currency,
          billingFrequency: data.billingFrequency,
          nextBillingDate: new Date(data.nextBillingDate),
          status: data.status,
          websiteUrl: data.websiteUrl,
          notes: data.notes,
        },
      });

      await logActivity(
        session.id,
        "CREATE",
        "FINANCE",
        `Tracked subscription: ${subscription.name} ($${subscription.amount}/${subscription.billingFrequency.toLowerCase()})`
      );

      return NextResponse.json({ subscription });
    } else if (type === "payment") {
      const result = PaymentSchema.safeParse(body);
      if (!result.success) {
        return NextResponse.json(
          { error: result.error.errors[0]?.message || "Invalid payment data" },
          { status: 400 }
        );
      }
      const data = result.data;
      const payment = await db.payment.create({
        data: {
          userId: session.id,
          name: data.name,
          amount: data.amount,
          currency: data.currency,
          dueDate: new Date(data.dueDate),
          category: data.category,
          status: data.status,
          recipient: data.recipient,
          notes: data.notes,
        },
      });

      await logActivity(
        session.id,
        "CREATE",
        "FINANCE",
        `Scheduled payment: ${payment.name} ($${payment.amount})`
      );

      return NextResponse.json({ payment });
    }

    return NextResponse.json({ error: "Specify type as 'subscription' or 'payment'" }, { status: 400 });
  } catch (error) {
    console.error("Finance create error:", error);
    return NextResponse.json({ error: "Failed to record financial item" }, { status: 500 });
  }
}
