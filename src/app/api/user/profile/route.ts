import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { ProfileUpdateSchema } from "@/lib/validation/auth";
import { logActivity } from "@/lib/activity/logger";

export async function GET() {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = await db.profile.findUnique({
    where: { userId: session.id },
  });

  const user = await db.user.findUnique({
    where: { id: session.id },
    select: { name: true, email: true, phone: true, address: true, avatarUrl: true },
  });

  return NextResponse.json({ profile, user });
}

export async function PUT(request: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const result = ProfileUpdateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid profile data" }, { status: 400 });
    }

    const { name, phone, address, dateOfBirth, bloodGroup, allergies, medicalNotes, emergencyInstructions, idType, idNumber, idExpiry } = result.data;

    await db.$transaction([
      db.user.update({
        where: { id: session.id },
        data: {
          name: name || undefined,
          phone: phone !== undefined ? phone : undefined,
          address: address !== undefined ? address : undefined,
        },
      }),
      db.profile.upsert({
        where: { userId: session.id },
        update: {
          dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
          bloodGroup,
          allergies,
          medicalNotes,
          emergencyInstructions,
          idType,
          idNumber,
          idExpiry: idExpiry ? new Date(idExpiry) : null,
        },
        create: {
          userId: session.id,
          dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
          bloodGroup,
          allergies,
          medicalNotes,
          emergencyInstructions,
          idType,
          idNumber,
          idExpiry: idExpiry ? new Date(idExpiry) : null,
        },
      }),
    ]);

    await logActivity(session.id, "UPDATE", "VAULT", "Updated personal emergency medical profile");

    return NextResponse.json({ message: "Profile updated successfully" });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
