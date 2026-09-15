import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { EmergencyContactSchema } from "@/lib/validation/modules";
import { logActivity } from "@/lib/activity/logger";

export async function GET(request: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") || "";

  const contacts = await db.emergencyContact.findMany({
    where: {
      userId: session.id,
      OR: search
        ? [
            { name: { contains: search } },
            { relationship: { contains: search } },
            { phone: { contains: search } },
          ]
        : undefined,
    },
    orderBy: [{ isPrimary: "desc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ contacts });
}

export async function POST(request: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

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

    // If marked as primary, reset other primary contacts
    if (isPrimary) {
      await db.emergencyContact.updateMany({
        where: { userId: session.id, isPrimary: true },
        data: { isPrimary: false },
      });
    }

    const contact = await db.emergencyContact.create({
      data: {
        userId: session.id,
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
      "CREATE",
      "CONTACTS",
      `Added emergency contact: ${contact.name} (${contact.relationship})`
    );

    return NextResponse.json({ contact });
  } catch (error) {
    console.error("Create contact error:", error);
    return NextResponse.json({ error: "Failed to create contact" }, { status: 500 });
  }
}
