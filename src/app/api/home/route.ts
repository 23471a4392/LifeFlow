import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { HomePropertySchema } from "@/lib/validation/modules";
import { logActivity } from "@/lib/activity/logger";

export async function GET() {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const homes = await db.homeProperty.findMany({
    where: { userId: session.id },
    include: {
      utilities: true,
      appliances: true,
      serviceContacts: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ homes });
}

export async function POST(request: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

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

    const home = await db.homeProperty.create({
      data: {
        userId: session.id,
        name,
        address,
        propertyType,
        emergencyShutoffNotes,
      },
    });

    await logActivity(
      session.id,
      "CREATE",
      "HOME",
      `Added property: ${home.name} (${home.address})`
    );

    return NextResponse.json({ home });
  } catch (error) {
    console.error("Create home error:", error);
    return NextResponse.json({ error: "Failed to add property" }, { status: 500 });
  }
}
