import { db } from "@/lib/db";
import { ActivityAction, ActivityModule } from "@/types";

export async function logActivity(
  userId: string,
  action: ActivityAction,
  module: ActivityModule,
  description: string,
  metadata?: Record<string, any>
) {
  try {
    await db.activityLog.create({
      data: {
        userId,
        action,
        module,
        description,
        metadata: metadata ? JSON.stringify(metadata) : null,
      },
    });
  } catch (error) {
    console.error("Failed to log activity:", error);
  }
}
