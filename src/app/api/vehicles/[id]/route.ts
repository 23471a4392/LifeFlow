import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { VehicleSchema } from "@/lib/validation/modules";
import { logActivity } from "@/lib/activity/logger";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const existing = await db.vehicle.findFirst({
    where: { id, userId: session.id },
  });

  if (!existing) {
    return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const result = VehicleSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0]?.message || "Invalid vehicle data" },
        { status: 400 }
      );
    }

    const {
      name,
      make,
      model,
      year,
      regNumber,
      vin,
      insuranceProvider,
      policyNumber,
      insuranceExpiry,
      lastServiceDate,
      nextServiceDue,
      pollutionExpiry,
      notes,
    } = result.data;

    const vehicle = await db.vehicle.update({
      where: { id },
      data: {
        name,
        make,
        model,
        year,
        regNumber,
        vin,
        insuranceProvider,
        policyNumber,
        insuranceExpiry: insuranceExpiry ? new Date(insuranceExpiry) : null,
        lastServiceDate: lastServiceDate ? new Date(lastServiceDate) : null,
        nextServiceDue: nextServiceDue ? new Date(nextServiceDue) : null,
        pollutionExpiry: pollutionExpiry ? new Date(pollutionExpiry) : null,
        notes,
      },
    });

    await logActivity(
      session.id,
      "UPDATE",
      "VEHICLES",
      `Updated vehicle details: ${vehicle.name}`
    );

    return NextResponse.json({ vehicle });
  } catch (error) {
    console.error("Update vehicle error:", error);
    return NextResponse.json({ error: "Failed to update vehicle" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const existing = await db.vehicle.findFirst({
    where: { id, userId: session.id },
  });

  if (!existing) {
    return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
  }

  await db.vehicle.delete({
    where: { id },
  });

  await logActivity(
    session.id,
    "DELETE",
    "VEHICLES",
    `Removed vehicle: ${existing.name}`
  );

  return NextResponse.json({ message: "Vehicle deleted successfully" });
}
