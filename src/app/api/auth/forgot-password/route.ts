import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ForgotPasswordSchema } from "@/lib/validation/auth";
import crypto from "crypto";
import { addHours } from "date-fns";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = ForgotPasswordSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Please provide a valid email address" },
        { status: 400 }
      );
    }

    const { email } = result.data;
    const user = await db.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      // Return success anyway to prevent user enumeration
      return NextResponse.json({
        message: "If an account exists with this email, a reset token has been issued.",
      });
    }

    // Generate secure token
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = addHours(new Date(), 2);

    await db.passwordResetToken.create({
      data: {
        userId: user.id,
        token,
        expiresAt,
      },
    });

    // In a production setup, send email via SendGrid/SES. For development/demo, return token in response.
    return NextResponse.json({
      message: "Password reset token generated successfully.",
      resetToken: token, // Provided for easy local verification
    });
  } catch (error: any) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { error: "Failed to process request" },
      { status: 500 }
    );
  }
}
