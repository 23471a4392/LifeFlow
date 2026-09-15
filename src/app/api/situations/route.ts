import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { createSituationWorkflow } from "@/lib/situations/engine";
import { SITUATION_CATALOG } from "@/lib/situations/catalog";
import { SituationStartSchema } from "@/lib/validation/modules";

export async function GET() {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const situations = await db.situation.findMany({
    where: { userId: session.id },
    include: {
      actions: {
        orderBy: { order: "asc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    situations,
    catalog: SITUATION_CATALOG,
  });
}

export async function POST(request: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const result = SituationStartSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0]?.message || "Invalid situation data" },
        { status: 400 }
      );
    }

    const { situationKey, triageAnswers, linkedEntityIds } = result.data;

    const { situation, actions } = await createSituationWorkflow(
      session.id,
      situationKey,
      triageAnswers,
      linkedEntityIds
    );

    return NextResponse.json({
      situation,
      actions,
      message: `Emergency workflow initiated: ${situation.title}`,
    });
  } catch (error: any) {
    console.error("Start situation error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to start situation workflow" },
      { status: 500 }
    );
  }
}
