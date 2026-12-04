"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { logAuditEvent } from "@/lib/audit";
import { validateEmail, validateRole } from "@/lib/validation";
import {
  ServerActionResponse,
  errorResponse,
  successResponse,
} from "@/lib/server-action-response";
import { AdminUser } from "@/types";

// Helper to check if we are about to orphan the last super admin
async function isLastActiveSuperAdmin(targetUserId: string): Promise<boolean> {
  const supabase = createAdminClient();
  const { count, error } = await supabase
    .from("admin_users")
    .select("*", { count: "exact", head: true })
    .eq("role", "super_admin")
    .eq("is_active", true)
    .neq("id", targetUserId);

  if (error) return false;
  return count === 0;
}

/**
 * Lists all staff members.
 */
export async function listStaffAction(): Promise<
  ServerActionResponse<AdminUser[]>
> {
  try {
    await requireSuperAdmin();
    const supabase = createAdminClient();

    // Use "*" to fetch all columns. This perfectly matches the AdminUser type
    const { data, error } = await supabase
      .from("admin_users")
      .select("*")
      .order("created_at", { ascending: false });

    // Explicitly pass <AdminUser[]> to errorResponse
    if (error)
      return errorResponse<AdminUser[]>("Failed to fetch staff records");

    return successResponse(data || []);
  } catch {
    return errorResponse<AdminUser[]>("Unauthorized");
  }
}

/**
 * Creates a new staff member.
 */
export async function createStaffAction(
  formData: FormData,
): Promise<ServerActionResponse> {
  let actor: AdminUser;
  try {
    actor = await requireSuperAdmin();
  } catch {
    return errorResponse("Unauthorized");
  }

  const email = formData.get("email") as string;
  const fullName = formData.get("fullName") as string;
  const role = formData.get("role") as string;
  const password = formData.get("password") as string;

  // 1. Validation
  const emailError = validateEmail(email);
  if (emailError) return errorResponse(emailError);

  const roleError = validateRole(role);
  if (roleError) return errorResponse(roleError);

  if (typeof password !== "string" || password.length < 8) {
    return errorResponse("Password must be at least 8 characters");
  }

  const supabase = createAdminClient();

  // 2. Create Auth User
  const { data: authData, error: authError } =
    await supabase.auth.admin.createUser({
      email: email.trim(),
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName.trim() },
    });

  if (authError) {
    if (authError.message.includes("already been registered")) {
      return errorResponse("A user with this email already exists");
    }
    return errorResponse("Failed to create authentication account");
  }

  // 3. Create Admin Record
  const { error: dbError } = await supabase.from("admin_users").insert({
    id: authData.user.id,
    full_name: fullName.trim(),
    email: email.trim(),
    role,
    is_active: true,
  });

  if (dbError) {
    // Cleanup: If DB insert fails, delete the Auth user to prevent orphaned accounts
    await supabase.auth.admin.deleteUser(authData.user.id);
    return errorResponse("Failed to link staff record to database");
  }

  // 4. Audit Log
  await logAuditEvent(
    actor,
    "staff.created",
    "admin_users",
    authData.user.id,
    `Created staff: ${email.trim()} (${role})`,
  );

  revalidatePath("/admin/staff");
  return successResponse(null);
}

/**
 * Updates a staff member's role.
 */
export async function updateStaffRoleAction(
  formData: FormData,
): Promise<ServerActionResponse> {
  let actor: AdminUser;
  try {
    actor = await requireSuperAdmin();
  } catch {
    return errorResponse("Unauthorized");
  }

  const targetId = formData.get("targetId") as string;
  const newRole = formData.get("role") as string;

  const roleError = validateRole(newRole);
  if (roleError) return errorResponse(roleError);

  // Prevent demoting the last active super admin
  if (await isLastActiveSuperAdmin(targetId)) {
    return errorResponse(
      "Cannot change role: This is the last active super admin",
    );
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("admin_users")
    .update({ role: newRole })
    .eq("id", targetId);

  if (error) return errorResponse("Failed to update role");

  await logAuditEvent(
    actor,
    "staff.role_changed",
    "admin_users",
    targetId,
    `Changed role to ${newRole}`,
  );

  revalidatePath("/admin/staff");
  return successResponse(null);
}

/**
 * Toggles a staff member's active status.
 */
export async function toggleStaffStatusAction(
  formData: FormData,
): Promise<ServerActionResponse> {
  let actor: AdminUser;
  try {
    actor = await requireSuperAdmin();
  } catch {
    return errorResponse("Unauthorized");
  }

  const targetId = formData.get("targetId") as string;
  const newStatus = formData.get("isActive") === "true";

  // Prevent deactivating the last active super admin
  if (!newStatus && (await isLastActiveSuperAdmin(targetId))) {
    return errorResponse(
      "Cannot deactivate: This is the last active super admin",
    );
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("admin_users")
    .update({ is_active: newStatus })
    .eq("id", targetId);

  if (error) return errorResponse("Failed to update status");

  await logAuditEvent(
    actor,
    "staff.status_toggled",
    "admin_users",
    targetId,
    `Set active status to ${newStatus}`,
  );

  revalidatePath("/admin/staff");
  return successResponse(null);
}
