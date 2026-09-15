import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { VehicleSchema } from "@/lib/validation/modules";
import { logActivity } from "@/lib/activity/logger";

export async function GET() {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const vehicles = await db.vehicle.findMany({
    where: { userId: session.id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ vehicles });
}

export async function POST(request: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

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

    const vehicle = await db.vehicle.create({
      data: {
        userId: session.id,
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
      "CREATE",
      "VEHICLES",
      `Registered vehicle: ${vehicle.name} (${vehicle.regNumber})`
    );

    return NextResponse.json({ vehicle });
  } catch (error) {
    console.error("Create vehicle error:", error);
    return NextResponse.json({ error: "Failed to save vehicle" }, { status: 500 });
  }
}
