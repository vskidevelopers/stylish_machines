import { config } from "dotenv";
import { readFileSync } from "fs";

// Force load .env.local
config({ path: ".env.local" });

const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!key) {
  console.error("❌ SUPABASE_SERVICE_ROLE_KEY is missing in .env.local");
  process.exit(1);
}

try {
  // Decode the JWT payload
  const payload = JSON.parse(
    Buffer.from(key.split(".")[1], "base64").toString(),
  );

  console.log("\n🔍 Analyzing SUPABASE_SERVICE_ROLE_KEY from .env.local:");
  console.log("-------------------------------------------");
  console.log("JWT Role:", payload.role);
  console.log("-------------------------------------------\n");

  if (payload.role === "service_role") {
    console.log("✅ SUCCESS: This is the correct SERVICE ROLE key.");
    console.log(
      'If you are still getting "permission denied", the issue is elsewhere.',
    );
  } else if (payload.role === "anon") {
    console.log("❌ CRITICAL ERROR: This is the ANON (public) key!");
    console.log(
      "The anon key is subject to Row Level Security (RLS) and cannot read admin_users.",
    );
    console.log(
      "\n👉 FIX: Go to Supabase Dashboard -> Settings -> API -> Project API keys.",
    );
    console.log(
      '   Click "Reveal" next to "service_role" and copy THAT key into .env.local.',
    );
  } else {
    console.log("⚠️ Unknown role found in JWT:", payload.role);
  }
} catch (e) {
  console.error("❌ Invalid JWT format. The key is malformed.");
}
