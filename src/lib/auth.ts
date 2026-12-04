import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { AdminUser } from "@/types";

/**
 * Verifies that the current session belongs to an active admin user.
 * Call this at the top of any protected Server Component or Server Action.
 */
export async function requireAdminUser(): Promise<AdminUser> {
  const supabase = await createClient();

  // 1. Check if user is authenticated via Supabase Auth
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/admin/login");
  }

  // 2. Check if user exists in admin_users table and is active.
  // We use the admin client (service_role) to bypass RLS for this authorization check.
  const adminSupabase = createAdminClient();

  const { data: adminUser, error: dbError } = await adminSupabase
    .from("admin_users")
    .select("*")
    .eq("id", user.id)
    .eq("is_active", true)
    .single();

  // 3. If no record found, or not active, deny access
  if (dbError || !adminUser) {
    redirect("/admin/access-denied");
  }

  return adminUser as AdminUser;
}

/**
 * Helper for super-admin-only routes
 */
export async function requireSuperAdmin(): Promise<AdminUser> {
  const adminUser = await requireAdminUser();

  if (adminUser.role !== "super_admin") {
    redirect("/admin/access-denied");
  }

  return adminUser;
}
