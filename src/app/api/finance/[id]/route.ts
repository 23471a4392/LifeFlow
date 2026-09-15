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
  const body = await request.json();
  const { type, ...data } = body;

  try {
    if (type === "subscription") {
      const existing = await db.subscription.findFirst({
        where: { id, userId: session.id },
      });
      if (!existing) return NextResponse.json({ error: "Subscription not found" }, { status: 404 });

      const subscription = await db.subscription.update({
        where: { id },
        data: {
          name: data.name ?? undefined,
          category: data.category ?? undefined,
          amount: data.amount ? parseFloat(data.amount) : undefined,
          billingFrequency: data.billingFrequency ?? undefined,
          nextBillingDate: data.nextBillingDate ? new Date(data.nextBillingDate) : undefined,
          status: data.status ?? undefined,
          notes: data.notes ?? undefined,
        },
      });

      await logActivity(session.id, "UPDATE", "FINANCE", `Updated subscription: ${subscription.name}`);
      return NextResponse.json({ subscription });
    } else if (type === "payment") {
      const existing = await db.payment.findFirst({
        where: { id, userId: session.id },
      });
      if (!existing) return NextResponse.json({ error: "Payment not found" }, { status: 404 });

      const isMarkingPaid = data.status === "PAID" && existing.status !== "PAID";

      const payment = await db.payment.update({
        where: { id },
        data: {
          name: data.name ?? undefined,
          amount: data.amount ? parseFloat(data.amount) : undefined,
          dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
          status: data.status ?? undefined,
          paidAt: isMarkingPaid ? new Date() : undefined,
          notes: data.notes ?? undefined,
        },
      });

      await logActivity(
        session.id,
        isMarkingPaid ? "COMPLETE" : "UPDATE",
        "FINANCE",
        isMarkingPaid
          ? `Marked payment of $${payment.amount} as PAID`
          : `Updated payment: ${payment.name}`
      );

      return NextResponse.json({ payment });
    }

    return NextResponse.json({ error: "Unknown type" }, { status: 400 });
  } catch (error) {
    console.error("Finance update error:", error);
    return NextResponse.json({ error: "Failed to update financial item" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");

  if (type === "subscription") {
    const existing = await db.subscription.findFirst({
      where: { id, userId: session.id },
    });
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

    await db.subscription.delete({ where: { id } });
    await logActivity(session.id, "DELETE", "FINANCE", `Deleted subscription: ${existing.name}`);
    return NextResponse.json({ message: "Subscription deleted" });
  } else {
    const existing = await db.payment.findFirst({
      where: { id, userId: session.id },
    });
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

    await db.payment.delete({ where: { id } });
    await logActivity(session.id, "DELETE", "FINANCE", `Deleted payment: ${existing.name}`);
    return NextResponse.json({ message: "Payment deleted" });
  }
}
