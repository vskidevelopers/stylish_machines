"use server";

import { revalidatePath } from "next/cache";
import { requireAdminUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { logAuditEvent } from "@/lib/audit";
import {
  ServerActionResponse,
  errorResponse,
  successResponse,
} from "@/lib/server-action-response";
import {
  IMPORT_CLOSED_STATUSES,
  IMPORT_COMMUNICATION_TYPES,
  IMPORT_STATUS_LABELS,
  canTransitionImportStatus,
  isImportRequestStatus,
} from "@/lib/import-requests";
import { AdminUser, Tables } from "@/types";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const PAGE_SIZE = 20;

type ImportRequestRow = Tables["import_requests"]["Row"];

type ImportRequestListRow = {
  id: string;
  request_code: string;
  preferred_make: string;
  preferred_model: string | null;
  min_year: number | null;
  max_year: number | null;
  budget_min: number | null;
  budget_max: number | null;
  currency: string;
  status: ImportRequestRow["status"];
  assigned_to: string | null;
  submitted_at: string;
  customer_contact_id: string;
  customer: { full_name: string; phone: string } | null;
  assignee: { full_name: string } | null;
  latest_activity: {
    activity_type: string;
    description: string;
    created_at: string;
  } | null;
};

type ImportRequestActivityRow = Tables["import_request_activities"]["Row"];

function getText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

async function getActor(): Promise<AdminUser | null> {
  try {
    return await requireAdminUser();
  } catch {
    return null;
  }
}

function revalidateImportPaths(requestId: string) {
  revalidatePath("/admin/imports");
  revalidatePath(`/admin/imports/${requestId}`);
}

export async function listImportRequestsAction(filters?: {
  status?: string;
  search?: string;
  assignedTo?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
}): Promise<
  ServerActionResponse<{
    requests: ImportRequestListRow[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }>
> {
  const actor = await getActor();
  if (!actor) return errorResponse("Unauthorized");

  const supabase = createAdminClient();
  const page = Math.max(1, filters?.page || 1);
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from("import_requests")
    .select(
      "id, request_code, preferred_make, preferred_model, min_year, max_year, budget_min, budget_max, currency, status, assigned_to, submitted_at, customer_contact_id, customer:contacts!import_requests_customer_contact_id_fkey(full_name, phone), assignee:admin_users!import_requests_assigned_to_fkey(full_name)",
      { count: "exact" },
    )
    .order("submitted_at", { ascending: false });

  if (filters?.status && isImportRequestStatus(filters.status)) {
    query = query.eq("status", filters.status);
  }

  if (filters?.assignedTo === "unassigned") {
    query = query.is("assigned_to", null);
  } else if (filters?.assignedTo && UUID_PATTERN.test(filters.assignedTo)) {
    query = query.eq("assigned_to", filters.assignedTo);
  }

  if (filters?.dateFrom && DATE_PATTERN.test(filters.dateFrom)) {
    query = query.gte("submitted_at", `${filters.dateFrom}T00:00:00.000Z`);
  }
  if (filters?.dateTo && DATE_PATTERN.test(filters.dateTo)) {
    query = query.lte("submitted_at", `${filters.dateTo}T23:59:59.999Z`);
  }

  const search = (filters?.search || "").replace(/[,()%]/g, " ").trim();
  if (search) {
    const { data: matchingContacts, error: contactError } = await supabase
      .from("contacts")
      .select("id")
      .or(`full_name.ilike.%${search}%,phone.ilike.%${search}%`)
      .limit(200);
    if (contactError) return errorResponse("Failed to fetch import requests");

    const contactIds = (matchingContacts || []).map(
      (contact: { id: string }) => contact.id,
    );
    const orParts = [
      `request_code.ilike.%${search}%`,
      `preferred_make.ilike.%${search}%`,
      `preferred_model.ilike.%${search}%`,
    ];
    if (contactIds.length > 0) {
      orParts.push(`customer_contact_id.in.(${contactIds.join(",")})`);
    }
    query = query.or(orParts.join(","));
  }

  const { data, error, count } = await query.range(from, to);

  if (error) {
    console.error("🚨 MAIN QUERY ERROR:", error);
    return errorResponse("Failed to fetch import requests");
  }

  const rows = (data || []) as unknown as ImportRequestListRow[];

  // Attach the latest activity per request for the dashboard column.
  const ids = rows.map((row) => row.id);
  const latestByRequest = new Map<string, ImportRequestActivityRow>();
  if (ids.length > 0) {
    const { data: activities, error: activitiesError } = await supabase
      .from("import_request_activities")
      .select("import_request_id, activity_type, description, created_at")
      .in("import_request_id", ids)
      .order("created_at", { ascending: false });
    if (activitiesError) {
      console.error("🚨 ACTIVITIES QUERY ERROR:", activitiesError);
      return errorResponse("Failed to fetch import requests");
    }
    for (const activity of (activities || []) as ImportRequestActivityRow[]) {
      if (!latestByRequest.has(activity.import_request_id)) {
        latestByRequest.set(activity.import_request_id, activity);
      }
    }
  }
  for (const row of rows) {
    const latest = latestByRequest.get(row.id);
    row.latest_activity = latest
      ? {
          activity_type: latest.activity_type,
          description: latest.description,
          created_at: latest.created_at,
        }
      : null;
  }

  return successResponse({
    requests: rows,
    total: count || 0,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.ceil((count || 0) / PAGE_SIZE),
  });
}

export async function listAssignableStaffAction(): Promise<
  ServerActionResponse<{ id: string; full_name: string }[]>
> {
  const actor = await getActor();
  if (!actor) return errorResponse("Unauthorized");

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("admin_users")
    .select("id, full_name")
    .eq("is_active", true)
    .in("role", ["super_admin", "staff_admin"])
    .order("full_name");
  if (error) return errorResponse("Failed to fetch staff");
  return successResponse(data || []);
}

export async function getImportRequestDetailAction(requestId: string): Promise<
  ServerActionResponse<{
    request: ImportRequestRow;
    contact: Tables["contacts"]["Row"] | null;
    activities: ImportRequestActivityRow[];
    staff: { id: string; full_name: string; role: string }[];
    actorNames: Record<string, string>;
  }>
> {
  const actor = await getActor();
  if (!actor) return errorResponse("Unauthorized");
  if (!UUID_PATTERN.test(requestId))
    return errorResponse("Import request not found");

  const supabase = createAdminClient();

  const { data: request, error: requestError } = await supabase
    .from("import_requests")
    .select("*")
    .eq("id", requestId)
    .single();
  if (requestError || !request)
    return errorResponse("Import request not found");

  const { data: activities, error: activitiesError } = await supabase
    .from("import_request_activities")
    .select("*")
    .eq("import_request_id", requestId)
    .order("created_at", { ascending: true });
  if (activitiesError) return errorResponse("Failed to fetch activities");

  let contact = null;
  if (request.customer_contact_id) {
    const { data: contactData } = await supabase
      .from("contacts")
      .select(
        "id, full_name, phone, whatsapp_phone, email, location_text, preferred_channel, created_at, updated_at, notes",
      )
      .eq("id", request.customer_contact_id)
      .single();
    contact = contactData;
  }

  const { data: staff, error: staffError } = await supabase
    .from("admin_users")
    .select("id, full_name, role")
    .eq("is_active", true)
    .in("role", ["super_admin", "staff_admin"])
    .order("full_name");
  if (staffError) return errorResponse("Failed to fetch staff");

  const { data: allAdmins } = await supabase
    .from("admin_users")
    .select("id, full_name");
  const actorNames: Record<string, string> = {};
  for (const admin of allAdmins || []) {
    actorNames[admin.id] = admin.full_name;
  }

  return successResponse({
    request: request as ImportRequestRow,
    contact: contact as Tables["contacts"]["Row"] | null,
    activities: (activities || []) as ImportRequestActivityRow[],
    staff: staff || [],
    actorNames,
  });
}

export async function changeImportRequestStatusAction(
  formData: FormData,
): Promise<ServerActionResponse> {
  const actor = await getActor();
  if (!actor) return errorResponse("Unauthorized");

  const requestId = getText(formData, "requestId");
  const newStatus = getText(formData, "status");
  const expectedStatus = getText(formData, "expectedStatus");

  if (!UUID_PATTERN.test(requestId))
    return errorResponse("Import request not found");
  if (!isImportRequestStatus(newStatus)) return errorResponse("Invalid status");
  if (!canTransitionImportStatus(expectedStatus, newStatus)) {
    return errorResponse(
      "That status change is not allowed from the current stage",
    );
  }

  const supabase = createAdminClient();
  const now = new Date().toISOString();
  const closing = (IMPORT_CLOSED_STATUSES as readonly string[]).includes(
    newStatus,
  );

  // Optimistic concurrency: only update if the status is still what the
  // staff member saw, so two staff cannot silently overwrite each other.
  const { data: updated, error } = await supabase
    .from("import_requests")
    .update({
      status: newStatus,
      closed_at: closing ? now : null,
      updated_at: now,
    })
    .eq("id", requestId)
    .eq("status", expectedStatus)
    .select("id")
    .maybeSingle();
  if (error) return errorResponse("Failed to update status");
  if (!updated) {
    return errorResponse(
      "This request was just updated by someone else. Refresh and try again.",
    );
  }

  const description = `Status changed from ${IMPORT_STATUS_LABELS[expectedStatus as keyof typeof IMPORT_STATUS_LABELS]} to ${IMPORT_STATUS_LABELS[newStatus]}.`;
  const { error: activityError } = await supabase
    .from("import_request_activities")
    .insert({
      import_request_id: requestId,
      activity_type: "status_change",
      description,
      status_after: newStatus,
      performed_by: actor.id,
    });
  if (activityError)
    console.error("Import status activity failed:", activityError.message);

  await logAuditEvent(
    actor,
    "import_request.status_changed",
    "import_requests",
    requestId,
    description,
  );

  revalidateImportPaths(requestId);
  return successResponse(null);
}

export async function assignImportRequestAction(
  formData: FormData,
): Promise<ServerActionResponse> {
  const actor = await getActor();
  if (!actor) return errorResponse("Unauthorized");

  const requestId = getText(formData, "requestId");
  const assignedTo = getText(formData, "assignedTo");
  if (!UUID_PATTERN.test(requestId))
    return errorResponse("Import request not found");

  const supabase = createAdminClient();

  let assigneeName: string | null = null;
  if (assignedTo) {
    if (!UUID_PATTERN.test(assignedTo))
      return errorResponse("Invalid staff member");
    const { data: target, error: targetError } = await supabase
      .from("admin_users")
      .select("id, full_name, role, is_active")
      .eq("id", assignedTo)
      .single();
    if (targetError || !target || !target.is_active) {
      return errorResponse("Selected staff member is not an active admin");
    }
    if (target.role !== "super_admin" && target.role !== "staff_admin") {
      return errorResponse(
        "Selected staff member cannot manage import requests",
      );
    }
    assigneeName = target.full_name;
  }

  const { data: updated, error } = await supabase
    .from("import_requests")
    .update({
      assigned_to: assignedTo || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", requestId)
    .select("id")
    .maybeSingle();
  if (error) return errorResponse("Failed to assign request");
  if (!updated) return errorResponse("Import request not found");

  const description = assigneeName
    ? `Assigned to ${assigneeName}.`
    : "Assignment removed.";
  const { error: activityError } = await supabase
    .from("import_request_activities")
    .insert({
      import_request_id: requestId,
      activity_type: "assignment",
      description,
      performed_by: actor.id,
    });
  if (activityError)
    console.error("Import assignment activity failed:", activityError.message);

  await logAuditEvent(
    actor,
    "import_request.assigned",
    "import_requests",
    requestId,
    description,
  );

  revalidateImportPaths(requestId);
  return successResponse(null);
}

export async function logImportCommunicationAction(
  formData: FormData,
): Promise<ServerActionResponse> {
  const actor = await getActor();
  if (!actor) return errorResponse("Unauthorized");

  const requestId = getText(formData, "requestId");
  const channel = getText(formData, "channel");
  const description = getText(formData, "description");

  if (!UUID_PATTERN.test(requestId))
    return errorResponse("Import request not found");
  if (!(IMPORT_COMMUNICATION_TYPES as readonly string[]).includes(channel)) {
    return errorResponse("Invalid communication channel");
  }
  if (description.length < 3 || description.length > 2000) {
    return errorResponse("Summary must be between 3 and 2000 characters");
  }

  const supabase = createAdminClient();
  const { data: request, error: requestError } = await supabase
    .from("import_requests")
    .select("id")
    .eq("id", requestId)
    .maybeSingle();
  if (requestError || !request)
    return errorResponse("Import request not found");

  // Manual logging only — nothing is sent to the customer automatically.
  const { error } = await supabase.from("import_request_activities").insert({
    import_request_id: requestId,
    activity_type: channel,
    description,
    performed_by: actor.id,
  });
  if (error) return errorResponse("Failed to log communication");

  await logAuditEvent(
    actor,
    "import_request.communication_logged",
    "import_requests",
    requestId,
    `Logged ${channel.replace("_", " ")} communication`,
  );

  revalidateImportPaths(requestId);
  return successResponse(null);
}

export async function addImportNoteAction(
  formData: FormData,
): Promise<ServerActionResponse> {
  const actor = await getActor();
  if (!actor) return errorResponse("Unauthorized");

  const requestId = getText(formData, "requestId");
  const description = getText(formData, "description");

  if (!UUID_PATTERN.test(requestId))
    return errorResponse("Import request not found");
  if (description.length < 3 || description.length > 2000) {
    return errorResponse("Note must be between 3 and 2000 characters");
  }

  const supabase = createAdminClient();
  const { data: request, error: requestError } = await supabase
    .from("import_requests")
    .select("id")
    .eq("id", requestId)
    .maybeSingle();
  if (requestError || !request)
    return errorResponse("Import request not found");

  const { error } = await supabase.from("import_request_activities").insert({
    import_request_id: requestId,
    activity_type: "note",
    description,
    performed_by: actor.id,
  });
  if (error) return errorResponse("Failed to add note");

  await logAuditEvent(
    actor,
    "import_request.note_added",
    "import_requests",
    requestId,
    "Added an internal note",
  );

  revalidateImportPaths(requestId);
  return successResponse(null);
}

export async function scheduleImportFollowUpAction(
  formData: FormData,
): Promise<ServerActionResponse> {
  const actor = await getActor();
  if (!actor) return errorResponse("Unauthorized");

  const requestId = getText(formData, "requestId");
  const nextFollowUpAt = getText(formData, "nextFollowUpAt");
  if (!UUID_PATTERN.test(requestId))
    return errorResponse("Import request not found");

  let followUpIso: string | null = null;
  if (nextFollowUpAt) {
    const parsed = new Date(nextFollowUpAt);
    if (Number.isNaN(parsed.getTime())) {
      return errorResponse("Enter a valid follow-up date and time");
    }
    if (parsed.getTime() <= Date.now()) {
      return errorResponse("Follow-up must be in the future");
    }
    followUpIso = parsed.toISOString();
  }

  const supabase = createAdminClient();
  const { data: updated, error } = await supabase
    .from("import_requests")
    .update({
      next_follow_up_at: followUpIso,
      updated_at: new Date().toISOString(),
    })
    .eq("id", requestId)
    .select("id")
    .maybeSingle();
  if (error) return errorResponse("Failed to schedule follow-up");
  if (!updated) return errorResponse("Import request not found");

  const description = followUpIso
    ? `Follow-up scheduled for ${new Date(followUpIso).toUTCString()}.`
    : "Follow-up cleared.";
  const { error: activityError } = await supabase
    .from("import_request_activities")
    .insert({
      import_request_id: requestId,
      activity_type: followUpIso ? "follow_up_scheduled" : "follow_up_cleared",
      description,
      performed_by: actor.id,
    });
  if (activityError)
    console.error("Import follow-up activity failed:", activityError.message);

  await logAuditEvent(
    actor,
    "import_request.follow_up_scheduled",
    "import_requests",
    requestId,
    description,
  );

  revalidateImportPaths(requestId);
  return successResponse(null);
}
