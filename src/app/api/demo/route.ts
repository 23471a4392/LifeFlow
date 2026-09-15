import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { seedDemoDataForUser, wipeUserData } from "@/lib/demo/seeder";

export async function POST() {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const result = await seedDemoDataForUser(session.id);
    return NextResponse.json({
      message: "Demonstration scenario imported successfully!",
      result,
    });
  } catch (error: any) {
    console.error("Demo seed error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to seed demo data" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await wipeUserData(session.id);
    return NextResponse.json({
      message: "All operational data wiped. Your account is now fresh and empty.",
    });
  } catch (error: any) {
    console.error("Wipe data error:", error);
    return NextResponse.json(
      { error: "Failed to wipe user data" },
      { status: 500 }
    );
  }
}
