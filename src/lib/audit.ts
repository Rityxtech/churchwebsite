import { getDb, hasDatabaseConfigured } from "@/db";
import { auditLogs } from "@/db/schema";

export async function recordAuditLog(params: {
  userId: number;
  userEmail: string;
  action: string;
  targetTable: string;
  targetId?: string | number;
  details?: string;
}): Promise<void> {
  if (!hasDatabaseConfigured()) return;
  try {
    const db = getDb();
    await db.insert(auditLogs).values({
      userId: params.userId,
      userEmail: params.userEmail,
      action: params.action,
      targetTable: params.targetTable,
      targetId: params.targetId !== undefined ? String(params.targetId) : null,
      details: params.details ?? null,
    });
  } catch (error) {
    console.error("Failed to write audit log:", error);
  }
}
