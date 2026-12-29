import { config } from "dotenv";
config({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const service = process.env.SUPABASE_SERVICE_ROLE_KEY;

async function req(path, key, options = {}) {
  const res = await fetch(`${url}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  return { status: res.status, body: text.slice(0, 500) };
}

console.log("anon select import_requests:", await req("import_requests?select=id&limit=1", anon));
console.log("anon select staff_admin_import_requests:", await req("staff_admin_import_requests?select=id&limit=1", anon));
console.log("anon select import_request_activities:", await req("import_request_activities?select=id&limit=1", anon));

const probe = await req("activity_logs", service, {
  method: "POST",
  body: JSON.stringify({
    action: "import_request.schema_probe",
    entity_type: "import_requests",
    description: "Milestone 1F temporary schema probe",
  }),
});
console.log("service insert activity_logs(import_requests):", probe);
if (probe.status === 201) {
  const row = JSON.parse(probe.body)[0];
  const del = await req(`activity_logs?id=eq.${row.id}`, service, { method: "DELETE" });
  console.log("probe cleanup:", del.status);
}

const contact = await req("contacts?select=id&limit=1", service);
if (contact.status === 200) {
  const rows = JSON.parse(contact.body);
  if (rows.length > 0) {
    const commProbe = await req("communication_logs", service, {
      method: "POST",
      body: JSON.stringify({
        contact_id: rows[0].id,
        related_entity_type: "import_request",
        channel: "other",
        direction: "outgoing",
        summary: "Milestone 1F temporary schema probe",
      }),
    });
    console.log("service insert communication_logs(import_request):", commProbe);
    if (commProbe.status === 201) {
      const row = JSON.parse(commProbe.body)[0];
      const del = await req(`communication_logs?id=eq.${row.id}`, service, { method: "DELETE" });
      console.log("probe cleanup:", del.status);
    }
  } else {
    console.log("no contacts available for communication_logs probe");
  }
}

console.log("import_submission_attempts exists:", await req("import_submission_attempts?select=id&limit=1", service));
