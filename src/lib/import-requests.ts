// Shared constants for the vehicle importation workflow (Milestone 1F).
// Lives outside "use server" modules so both client and server can import it.

export const IMPORT_REQUEST_STATUSES = [
  "new",
  "reviewing",
  "contacted",
  "sourcing",
  "options_provided",
  "quotation_provided",
  "awaiting_customer",
  "confirmed",
  "in_progress",
  "completed",
  "cancelled",
  "closed_no_response",
] as const;

export type ImportRequestStatus = (typeof IMPORT_REQUEST_STATUSES)[number];

export const IMPORT_STATUS_LABELS: Record<ImportRequestStatus, string> = {
  new: "New",
  reviewing: "Reviewing",
  contacted: "Contacted",
  sourcing: "Sourcing",
  options_provided: "Options Provided",
  quotation_provided: "Quotation Sent",
  awaiting_customer: "Awaiting Customer",
  confirmed: "Confirmed",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
  closed_no_response: "Closed (No Response)",
};

export const IMPORT_STATUS_BADGES: Record<ImportRequestStatus, string> = {
  new: "bg-blue-100 text-blue-800",
  reviewing: "bg-indigo-100 text-indigo-800",
  contacted: "bg-cyan-100 text-cyan-800",
  sourcing: "bg-amber-100 text-amber-800",
  options_provided: "bg-orange-100 text-orange-800",
  quotation_provided: "bg-purple-100 text-purple-800",
  awaiting_customer: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-teal-100 text-teal-800",
  in_progress: "bg-violet-100 text-violet-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-gray-100 text-gray-800",
  closed_no_response: "bg-gray-100 text-gray-500",
};

// Server-enforced lifecycle. Terminal states stay terminal except
// cancelled / closed_no_response, which may be reopened for review.
export const IMPORT_STATUS_TRANSITIONS: Record<
  ImportRequestStatus,
  readonly ImportRequestStatus[]
> = {
  new: ["reviewing", "contacted", "cancelled"],
  reviewing: ["contacted", "sourcing", "cancelled"],
  contacted: ["reviewing", "sourcing", "awaiting_customer", "cancelled", "closed_no_response"],
  sourcing: ["options_provided", "quotation_provided", "awaiting_customer", "cancelled"],
  options_provided: ["quotation_provided", "sourcing", "awaiting_customer", "cancelled", "closed_no_response"],
  quotation_provided: ["awaiting_customer", "confirmed", "sourcing", "cancelled", "closed_no_response"],
  awaiting_customer: ["confirmed", "quotation_provided", "sourcing", "cancelled", "closed_no_response"],
  confirmed: ["in_progress", "cancelled"],
  in_progress: ["completed", "cancelled"],
  completed: [],
  cancelled: ["reviewing"],
  closed_no_response: ["reviewing"],
};

export const IMPORT_CLOSED_STATUSES: readonly ImportRequestStatus[] = [
  "completed",
  "cancelled",
  "closed_no_response",
];

export function isImportRequestStatus(value: unknown): value is ImportRequestStatus {
  return (
    typeof value === "string" &&
    (IMPORT_REQUEST_STATUSES as readonly string[]).includes(value)
  );
}

export function canTransitionImportStatus(
  from: unknown,
  to: unknown,
): boolean {
  if (!isImportRequestStatus(from) || !isImportRequestStatus(to)) return false;
  return IMPORT_STATUS_TRANSITIONS[from].includes(to);
}

export const IMPORT_COMMUNICATION_TYPES = [
  "phone_call",
  "whatsapp",
  "email",
  "in_person",
  "other",
] as const;

export type ImportCommunicationType = (typeof IMPORT_COMMUNICATION_TYPES)[number];

export const IMPORT_COMMUNICATION_LABELS: Record<ImportCommunicationType, string> = {
  phone_call: "Phone Call",
  whatsapp: "WhatsApp",
  email: "Email",
  in_person: "In Person",
  other: "Other",
};

export const IMPORT_ACTIVITY_LABELS: Record<string, string> = {
  submitted: "Request Submitted",
  status_change: "Status Changed",
  assignment: "Assignment Updated",
  note: "Internal Note",
  follow_up_scheduled: "Follow-up Scheduled",
  follow_up_cleared: "Follow-up Cleared",
  ...IMPORT_COMMUNICATION_LABELS,
};

// Public form option lists — values must match the database enums exactly.
export const IMPORT_BODY_TYPES = [
  { value: "suv", label: "SUV" },
  { value: "sedan", label: "Sedan" },
  { value: "hatchback", label: "Hatchback" },
  { value: "wagon", label: "Wagon" },
  { value: "coupe", label: "Coupe" },
  { value: "convertible", label: "Convertible" },
  { value: "pickup", label: "Pickup" },
  { value: "van", label: "Van" },
  { value: "minibus", label: "Minibus" },
  { value: "truck", label: "Truck" },
  { value: "other", label: "Other" },
] as const;

export const IMPORT_FUEL_TYPES = [
  { value: "petrol", label: "Petrol" },
  { value: "diesel", label: "Diesel" },
  { value: "hybrid", label: "Hybrid" },
  { value: "plug_in_hybrid", label: "Plug-in Hybrid" },
  { value: "electric", label: "Electric" },
  { value: "lpg", label: "LPG" },
  { value: "other", label: "Other" },
] as const;

export const IMPORT_TRANSMISSIONS = [
  { value: "automatic", label: "Automatic" },
  { value: "manual", label: "Manual" },
  { value: "cvt", label: "CVT" },
  { value: "semi_automatic", label: "Semi-automatic" },
  { value: "other", label: "Other" },
] as const;

export const IMPORT_CONDITIONS = [
  { value: "new", label: "New" },
  { value: "used", label: "Used" },
  { value: "reconditioned", label: "Reconditioned" },
] as const;

export const IMPORT_CURRENCIES = ["KES", "USD", "GBP", "EUR", "JPY", "AED"] as const;
