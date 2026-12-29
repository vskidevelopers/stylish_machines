/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS Node script, run directly with node */
const readline = require("readline");
const { createClient } = require("@supabase/supabase-js");

// Load environment variables from .env.local
require("dotenv").config({ path: ".env.local" });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "❌ Error: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env.local",
  );
  process.exit(1);
}

// Initialize admin client (bypasses RLS, requires service role key)
const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const question = (query) =>
  new Promise((resolve) => rl.question(query, resolve));

async function provisionSuperAdmin() {
  console.log("\n🔒 Stylish Motors: First Super Admin Provisioning\n");

  try {
    const email = await question("Enter admin email: ");
    const fullName = await question("Enter full name: ");
    // Note: readline hides password input poorly in Windows Git Bash,
    // but we will mask it in the console output manually if needed, or just rely on local terminal security.
    const password = await question("Enter secure password: ");

    console.log("\n⏳ Creating Supabase Auth user...");

    // 1. Create Auth User (email_confirm: true skips the email verification step for this admin)
    const { data: authData, error: authError } =
      await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName },
      });

    if (authError) {
      console.error("❌ Auth creation failed:", authError.message);
      process.exit(1);
    }

    const userId = authData.user.id;
    console.log(`✅ Auth user created with ID: ${userId}`);

    console.log("⏳ Linking to admin_users table as super_admin...");

    // 2. Create admin_users record
    const { data: adminData, error: adminError } = await supabase
      .from("admin_users")
      .insert({
        id: userId,
        full_name: fullName,
        email: email,
        role: "super_admin",
        is_active: true,
      })
      .select()
      .single();

    if (adminError) {
      console.error("❌ Database insertion failed:", adminError.message);
      // Cleanup: Optionally delete the auth user if DB insert fails
      await supabase.auth.admin.deleteUser(userId);
      process.exit(1);
    }

    console.log("\n🎉 SUCCESS! Super Admin provisioned successfully.");
    console.log("---------------------------------------------------");
    console.log(`Email:      ${adminData.email}`);
    console.log(`Name:       ${adminData.full_name}`);
    console.log(`Role:       ${adminData.role}`);
    console.log(`Active:     ${adminData.is_active}`);
    console.log("---------------------------------------------------");
    console.log("You may now log in at http://localhost:3000/admin/login");
  } catch (err) {
    console.error("❌ Unexpected error:", err);
  } finally {
    rl.close();
  }
}

provisionSuperAdmin();
