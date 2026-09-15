import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { DocumentSchema } from "@/lib/validation/modules";
import { logActivity } from "@/lib/activity/logger";
import { addDays, isBefore, differenceInDays } from "date-fns";

export function computeDocStatus(expiryDate: Date | null | undefined): string {
  if (!expiryDate) return "VALID";
  const now = new Date();
  if (isBefore(expiryDate, now)) return "EXPIRED";
  const daysLeft = differenceInDays(expiryDate, now);
  if (daysLeft <= 30) return "EXPIRING_SOON";
  return "VALID";
}

export async function GET(request: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const status = searchParams.get("status") || "";

  const docs = await db.document.findMany({
    where: {
      userId: session.id,
      category: category ? category : undefined,
      OR: search
        ? [
            { name: { contains: search } },
            { documentNumber: { contains: search } },
            { issuingOrg: { contains: search } },
          ]
        : undefined,
    },
    orderBy: [{ expiryDate: "asc" }, { createdAt: "desc" }],
  });

  // Dynamically ensure computed status
  const documentsWithStatus = docs.map((doc) => {
    const computed = computeDocStatus(doc.expiryDate);
    return {
      ...doc,
      computedStatus: computed,
      daysRemaining: doc.expiryDate ? differenceInDays(doc.expiryDate, new Date()) : null,
    };
  });

  const filtered = status
    ? documentsWithStatus.filter((d) => d.computedStatus === status)
    : documentsWithStatus;

  return NextResponse.json({ documents: filtered });
}

export async function POST(request: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const result = DocumentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0]?.message || "Invalid document data" },
        { status: 400 }
      );
    }

    const { name, category, documentNumber, issueDate, expiryDate, issuingOrg, notes, fileName, fileUrl } = result.data;

    const expiry = expiryDate ? new Date(expiryDate) : null;
    const computedStatus = computeDocStatus(expiry);

    const document = await db.document.create({
      data: {
        userId: session.id,
        name,
        category,
        documentNumber,
        issueDate: issueDate ? new Date(issueDate) : null,
        expiryDate: expiry,
        issuingOrg,
        notes,
        fileName: fileName || "document_record.pdf",
        fileUrl: fileUrl || "#",
        fileSize: 1024 * 128,
        status: computedStatus,
      },
    });

    await logActivity(
      session.id,
      "CREATE",
      "DOCUMENTS",
      `Saved document: ${document.name} (${document.category})`
    );

    return NextResponse.json({ document });
  } catch (error) {
    console.error("Create document error:", error);
    return NextResponse.json({ error: "Failed to save document" }, { status: 500 });
  }
}
