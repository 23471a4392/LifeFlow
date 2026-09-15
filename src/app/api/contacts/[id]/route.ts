import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { EmergencyContactSchema } from "@/lib/validation/modules";
import { logActivity } from "@/lib/activity/logger";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  // Authorization check: confirm ownership
  const existing = await db.emergencyContact.findFirst({
    where: { id, userId: session.id },
  });

  if (!existing) {
    return NextResponse.json({ error: "Contact not found" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const result = EmergencyContactSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0]?.message || "Invalid contact data" },
        { status: 400 }
      );
    }

    const { name, relationship, phone, email, isPrimary, priority, notes } = result.data;

    if (isPrimary && !existing.isPrimary) {
      await db.emergencyContact.updateMany({
        where: { userId: session.id, isPrimary: true },
        data: { isPrimary: false },
      });
    }

    const contact = await db.emergencyContact.update({
      where: { id },
      data: {
        name,
        relationship,
        phone,
        email: email || null,
        isPrimary,
        priority,
        notes,
      },
    });

    await logActivity(
      session.id,
      "UPDATE",
      "CONTACTS",
      `Updated emergency contact: ${contact.name}`
    );

    return NextResponse.json({ contact });
  } catch (error) {
    console.error("Update contact error:", error);
    return NextResponse.json({ error: "Failed to update contact" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const existing = await db.emergencyContact.findFirst({
    where: { id, userId: session.id },
  });

  if (!existing) {
    return NextResponse.json({ error: "Contact not found" }, { status: 404 });
  }

  await db.emergencyContact.delete({
    where: { id },
  });

  await logActivity(
    session.id,
    "DELETE",
    "CONTACTS",
    `Removed emergency contact: ${existing.name}`
  );

  return NextResponse.json({ message: "Contact deleted successfully" });
}
