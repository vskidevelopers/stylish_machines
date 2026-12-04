import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";

// Explicitly load .env.local
config({ path: ".env.local" });

console.log("🔍 Testing SUPABASE_SERVICE_ROLE_KEY from .env.local...\n");

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
console.log("Supabase URL:", supabaseUrl);
console.log("Service Role Key:", serviceRoleKey ? "✅ Present" : "❌ Missing");
console.log("Anon Key:", anonKey ? "✅ Present" : "❌ Missing");

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "❌ Error: NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing in .env.local",
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data, error } = await supabase.from("admin_users").select("*").limit(1);

if (error) {
  console.error("❌ Database Error:", error.message);
  console.log(
    "\n👉 CONCLUSION: Your SUPABASE_SERVICE_ROLE_KEY in .env.local is incorrect, missing, or is actually the anon key.",
  );
} else {
  console.log(
    "✅ Success! The service role key is working. Found user:",
    data[0]?.email,
  );
}
