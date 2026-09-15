import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { logActivity } from "@/lib/activity/logger";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id: homeId } = await params;

  // Verify property ownership
  const home = await db.homeProperty.findFirst({
    where: { id: homeId, userId: session.id },
  });

  if (!home) return NextResponse.json({ error: "Property not found" }, { status: 404 });

  try {
    const body = await request.json();
    const { serviceType, companyName, contactPerson, phone, email, notes } = body;

    if (!serviceType || !companyName || !phone) {
      return NextResponse.json({ error: "Missing required contact fields" }, { status: 400 });
    }

    const contact = await db.homeServiceContact.create({
      data: {
        homeId,
        userId: session.id,
        serviceType,
        companyName,
        contactPerson: contactPerson || null,
        phone,
        email: email || null,
        notes: notes || null,
      },
    });

    await logActivity(
      session.id,
      "CREATE",
      "HOME",
      `Added ${serviceType} service contact: ${companyName}`
    );

    return NextResponse.json({ contact });
  } catch (error) {
    console.error("Add home contact error:", error);
    return NextResponse.json({ error: "Failed to add service contact" }, { status: 500 });
  }
}
