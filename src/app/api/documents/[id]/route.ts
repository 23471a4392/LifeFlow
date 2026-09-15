import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { DocumentSchema } from "@/lib/validation/modules";
import { logActivity } from "@/lib/activity/logger";
import { computeDocStatus } from "../route";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const existing = await db.document.findFirst({
    where: { id, userId: session.id },
  });

  if (!existing) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const result = DocumentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0]?.message || "Invalid document data" },
        { status: 400 }
      );
    }

    const { name, category, documentNumber, issueDate, expiryDate, issuingOrg, notes, fileName } = result.data;
    const expiry = expiryDate ? new Date(expiryDate) : null;
    const computedStatus = computeDocStatus(expiry);

    const document = await db.document.update({
      where: { id },
      data: {
        name,
        category,
        documentNumber,
        issueDate: issueDate ? new Date(issueDate) : null,
        expiryDate: expiry,
        issuingOrg,
        notes,
        fileName: fileName || existing.fileName,
        status: computedStatus,
      },
    });

    await logActivity(
      session.id,
      "UPDATE",
      "DOCUMENTS",
      `Updated document record: ${document.name}`
    );

    return NextResponse.json({ document });
  } catch (error) {
    console.error("Update document error:", error);
    return NextResponse.json({ error: "Failed to update document" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const existing = await db.document.findFirst({
    where: { id, userId: session.id },
  });

  if (!existing) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  await db.document.delete({
    where: { id },
  });

  await logActivity(
    session.id,
    "DELETE",
    "DOCUMENTS",
    `Removed document: ${existing.name}`
  );

  return NextResponse.json({ message: "Document deleted successfully" });
}
