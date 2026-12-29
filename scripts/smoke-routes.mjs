const base = "http://localhost:3100";

const routes = [
  { path: "/", expect: 200, contains: ["Import a Vehicle", "Stylish Motors"] },
  { path: "/vehicles", expect: 200, contains: [] },
  { path: "/sell-your-car", expect: 200, contains: ["Sell Your Car"] },
  { path: "/import-vehicle", expect: 200, contains: ["Import Your Next Vehicle", "fullName", "honeypot", "idempotencyKey", "budgetMin"] },
  { path: "/admin/login", expect: 200, contains: [] },
  { path: "/admin/imports", expectRedirect: true },
  { path: "/admin/dashboard", expectRedirect: true },
  { path: "/admin/enquiries", expectRedirect: true },
  { path: "/admin/submissions", expectRedirect: true },
];

let failures = 0;
for (const route of routes) {
  const res = await fetch(base + route.path, { redirect: "manual" });
  const location = res.headers.get("location") || "";
  if (route.expectRedirect) {
    const ok = [302, 307, 308].includes(res.status) && location.includes("/admin/login");
    console.log(`${ok ? "PASS" : "FAIL"} ${route.path} -> ${res.status} ${location}`);
    if (!ok) failures++;
    continue;
  }
  const body = await res.text();
  const missing = (route.contains || []).filter((text) => !body.includes(text));
  const ok = res.status === route.expect && missing.length === 0;
  console.log(`${ok ? "PASS" : "FAIL"} ${route.path} -> ${res.status}${missing.length ? ` missing: ${missing.join(", ")}` : ""}`);
  if (!ok) failures++;
}
console.log(failures === 0 ? "All route smoke checks passed." : `${failures} smoke check(s) FAILED.`);
process.exit(failures === 0 ? 0 : 1);
