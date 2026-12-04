import { mkdirSync, writeFileSync } from "fs";
import { join } from "path";

const modules = [
  {
    path: "vehicles",
    title: "Sales Vehicles",
    desc: "Manage dealer-owned inventory, vehicle details, images, and publication status.",
  },
  {
    path: "submissions",
    title: "Owner Submissions",
    desc: "Review, approve, or reject third-party owner listing requests.",
  },
  {
    path: "payments",
    title: "Listing Payments",
    desc: "Verify payment proofs and manage listing fee statuses.",
  },
  {
    path: "enquiries",
    title: "Sales Enquiries",
    desc: "Track customer interest, follow-ups, and sales pipeline.",
  },
  {
    path: "imports",
    title: "Import Requests",
    desc: "Manage vehicle sourcing requests and customer quotations.",
  },
  {
    path: "hire-fleet",
    title: "Hire Fleet",
    desc: "Manage hire vehicles, availability blocks, and fleet status.",
  },
  {
    path: "hire-requests",
    title: "Hire Requests",
    desc: "Process customer booking requests and confirmations.",
  },
  {
    path: "contacts",
    title: "Contacts",
    desc: "View and manage centralized customer and owner contact records.",
  },
  {
    path: "content",
    title: "Content & Settings",
    desc: "Manage website pages, FAQs, featured placements, and system configuration.",
  },
  {
    path: "activity-logs",
    title: "Activity Logs",
    desc: "Review system audit trails and sensitive data access logs.",
  },
  {
    path: "staff",
    title: "Staff & Roles",
    desc: "Provision staff accounts, assign roles, and manage access (Super Admin only).",
  },
];

const basePath = "src/app/(admin)/admin/(protected)";

console.log("🏗️  Generating placeholder pages...\n");

modules.forEach((mod) => {
  const dir = join(basePath, mod.path);
  const filePath = join(dir, "page.tsx");

  mkdirSync(dir, { recursive: true });

  const content = `import Placeholder from '@/components/admin/Placeholder';

export default function ${mod.path.replace(/-([a-z])/g, (g) => g[1].toUpperCase())}Page() {
  return (
    <Placeholder 
      title="${mod.title}" 
      description="${mod.desc}" 
    />
  );
}
`;

  writeFileSync(filePath, content);
  console.log(`✅ Created: ${filePath}`);
});

console.log("\n🎉 All placeholder pages generated successfully.");
