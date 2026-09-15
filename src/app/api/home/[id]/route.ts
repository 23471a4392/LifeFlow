import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { HomePropertySchema } from "@/lib/validation/modules";
import { logActivity } from "@/lib/activity/logger";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const existing = await db.homeProperty.findFirst({
    where: { id, userId: session.id },
  });

  if (!existing) {
    return NextResponse.json({ error: "Property not found" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const result = HomePropertySchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0]?.message || "Invalid property data" },
        { status: 400 }
      );
    }

    const { name, address, propertyType, emergencyShutoffNotes } = result.data;

    const home = await db.homeProperty.update({
      where: { id },
      data: {
        name,
        address,
        propertyType,
        emergencyShutoffNotes,
      },
    });

    await logActivity(session.id, "UPDATE", "HOME", `Updated property details: ${home.name}`);

    return NextResponse.json({ home });
  } catch (error) {
    console.error("Update home error:", error);
    return NextResponse.json({ error: "Failed to update property" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const existing = await db.homeProperty.findFirst({
    where: { id, userId: session.id },
  });

  if (!existing) {
    return NextResponse.json({ error: "Property not found" }, { status: 404 });
  }

  await db.homeProperty.delete({
    where: { id },
  });

  await logActivity(session.id, "DELETE", "HOME", `Removed property: ${existing.name}`);

  return NextResponse.json({ message: "Property deleted successfully" });
}
