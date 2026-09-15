import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { detectUserAssetsForSituation } from "@/lib/situations/engine";
import { SituationKey } from "@/types";

export async function POST(request: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const situationKey = body.situationKey as SituationKey;

    if (!situationKey) {
      return NextResponse.json({ error: "Missing situationKey" }, { status: 400 });
    }

    const detectedAssets = await detectUserAssetsForSituation(session.id, situationKey);

    return NextResponse.json({ assets: detectedAssets });
  } catch (error) {
    console.error("Asset detection error:", error);
    return NextResponse.json({ error: "Failed to detect assets" }, { status: 500 });
  }
}
