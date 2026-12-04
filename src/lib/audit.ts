import { createAdminClient } from "./supabase/admin";
import { AdminUser } from "@/types";

/**
 * Records an administrative action in the activity_logs table.
 * Uses the service_role client to bypass RLS, ensuring logs are never blocked.
 */
export async function logAuditEvent(
  actor: AdminUser,
  action: string,
  entityType: string,
  entityId?: string | null,
  description?: string,
) {
  const supabase = createAdminClient();

  const { error } = await supabase.from("activity_logs").insert({
    actor_admin_id: actor.id,
    action,
    entity_type: entityType,
    entity_id: entityId || null,
    description: description || `Action: ${action} on ${entityType}`,
  });

  if (error) {
    // In a production environment, you might send this to an external monitoring service
    console.error("CRITICAL: Audit log failed to write", error);
  }
}
