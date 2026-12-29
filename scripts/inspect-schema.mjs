import { config } from "dotenv";
config({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

const res = await fetch(`${url}/rest/v1/`, {
  headers: { apikey: key, Authorization: `Bearer ${key}` },
});
if (!res.ok) {
  console.error("OpenAPI fetch failed:", res.status, await res.text());
  process.exit(1);
}
const spec = await res.json();

const wanted = [
  "import_requests",
  "import_request_activities",
  "contacts",
  "admin_users",
  "activity_logs",
  "staff_admin_import_requests",
  "communication_logs",
];
for (const name of wanted) {
  const def = spec.definitions?.[name];
  if (!def) {
    console.log(`\n== ${name}: NOT FOUND ==`);
    continue;
  }
  console.log(`\n== ${name} ==`);
  for (const [col, meta] of Object.entries(def.properties || {})) {
    const bits = [meta.type || meta.$ref || "?"];
    if (meta.format) bits.push(meta.format);
    if (meta.enum) bits.push(`enum(${meta.enum.join("|")})`);
    if (meta.description) bits.push(meta.description.replace(/\n/g, " ").slice(0, 120));
    console.log(`  ${col}: ${bits.join(" ")}`);
  }
  console.log(`  required: ${(def.required || []).join(", ")}`);
}

console.log("\n== RPC paths ==");
for (const p of Object.keys(spec.paths || {})) {
  if (p.startsWith("/rpc/")) console.log(" ", p);
}
