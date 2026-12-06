/* eslint-disable @typescript-eslint/no-explicit-any */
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
import { AdminUser } from "@/types";

export async function listEnquiriesAction(filters?: {
  status?: string;
  search?: string;
  page?: number;
}): Promise<ServerActionResponse<any>> {
  try {
    await requireAdminUser();
    const supabase = createAdminClient();

    const page = filters?.page || 1;
    const pageSize = 20;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    let query = supabase
      .from("staff_admin_enquiries")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false });

    if (filters?.status && filters.status !== "all") {
      query = query.eq("status", filters.status);
    }

    if (filters?.search) {
      const search = `%${filters.search}%`;
      query = query.or(`enquiry_code.ilike.${search},message.ilike.${search}`);
    }

    query = query.range(from, to);

    const { data, error, count } = await query;

    if (error) return errorResponse("Failed to fetch enquiries");

    return successResponse({
      enquiries: data || [],
      total: count || 0,
      page,
      pageSize,
      totalPages: Math.ceil((count || 0) / pageSize),
    });
  } catch {
    return errorResponse("Unauthorized");
  }
}

export async function getEnquiryDetailAction(
  enquiryId: string,
): Promise<ServerActionResponse<any>> {
  try {
    await requireAdminUser();
    const supabase = createAdminClient();

    // Get the enquiry
    const { data: enquiry, error: enquiryError } = await supabase
      .from("staff_admin_enquiries")
      .select("*")
      .eq("id", enquiryId)
      .single();

    if (enquiryError || !enquiry) {
      return errorResponse("Enquiry not found");
    }

    // Get activities
    const { data: activities, error: activitiesError } = await supabase
      .from("enquiry_activities")
      .select("*")
      .eq("enquiry_id", enquiryId)
      .order("created_at", { ascending: true });

    if (activitiesError) {
      return errorResponse("Failed to fetch activities");
    }

    // Get contact details
    let contact = null;
    if (enquiry.buyer_contact_id) {
      const { data: contactData } = await supabase
        .from("contacts")
        .select(
          "id, full_name, phone, whatsapp_phone, email, location_text, preferred_channel",
        )
        .eq("id", enquiry.buyer_contact_id)
        .single();
      contact = contactData;
    }

    // Get vehicle details
    let vehicle = null;
    if (enquiry.vehicle_id) {
      const { data: vehicleData } = await supabase
        .from("vehicles")
        .select(
          "id, title, make, model, year, price_amount, currency, listing_code, slug",
        )
        .eq("id", enquiry.vehicle_id)
        .single();
      vehicle = vehicleData;
    }

    return successResponse({
      enquiry,
      activities: activities || [],
      contact,
      vehicle,
    });
  } catch {
    return errorResponse("Unauthorized");
  }
}

export async function changeEnquiryStatusAction(
  formData: FormData,
): Promise<ServerActionResponse> {
  let actor: AdminUser;
  try {
    actor = await requireAdminUser();
  } catch {
    return errorResponse("Unauthorized");
  }

  const enquiryId = formData.get("enquiryId") as string;
  const newStatus = formData.get("status") as string;

  if (!enquiryId || !newStatus) {
    return errorResponse("Missing required fields");
  }

  const validStatuses = [
    "new",
    "contact_initiated",
    "follow_up",
    "in_progress",
    "closed",
  ];
  if (!validStatuses.includes(newStatus)) {
    return errorResponse("Invalid status");
  }

  const supabase = createAdminClient();

  // Update status
  const { error } = await supabase
    .from("sales_enquiries")
    .update({
      status: newStatus,
      updated_at: new Date().toISOString(),
    })
    .eq("id", enquiryId);

  if (error) return errorResponse("Failed to update status");

  // Record activity
  await supabase.from("enquiry_activities").insert({
    enquiry_id: enquiryId,
    activity_type: "status_change",
    description: `Status changed to ${newStatus.replace("_", " ")}`,
    performed_by: actor.id,
  });

  await logAuditEvent(
    actor,
    "enquiry.status_changed",
    "sales_enquiries",
    enquiryId,
    `Changed status to ${newStatus}`,
  );

  revalidatePath("/admin/enquiries");
  revalidatePath(`/admin/enquiries/${enquiryId}`);
  return successResponse(null);
}

export async function addEnquiryActivityAction(
  formData: FormData,
): Promise<ServerActionResponse> {
  let actor: AdminUser;
  try {
    actor = await requireAdminUser();
  } catch {
    return errorResponse("Unauthorized");
  }

  const enquiryId = formData.get("enquiryId") as string;
  const activityType = formData.get("activityType") as string;
  const description = formData.get("description") as string;
  const nextActionAt = formData.get("nextActionAt") as string;

  if (!enquiryId || !activityType || !description) {
    return errorResponse("Missing required fields");
  }

  const validTypes = [
    "note",
    "phone_call",
    "email",
    "whatsapp_click",
    "follow_up",
    "customer_contacted",
    "seller_contacted",
  ];

  if (!validTypes.includes(activityType)) {
    return errorResponse("Invalid activity type");
  }

  if (description.trim().length < 3 || description.trim().length > 2000) {
    return errorResponse("Description must be between 3 and 2000 characters");
  }

  const supabase = createAdminClient();

  const { error } = await supabase.from("enquiry_activities").insert({
    enquiry_id: enquiryId,
    activity_type: activityType,
    description: description.trim(),
    next_action_at: nextActionAt || null,
    performed_by: actor.id,
  });

  if (error) return errorResponse("Failed to add activity");

  // Update follow_up_at if specified
  if (nextActionAt) {
    await supabase
      .from("sales_enquiries")
      .update({
        follow_up_at: nextActionAt,
        updated_at: new Date().toISOString(),
      })
      .eq("id", enquiryId);
  }

  revalidatePath(`/admin/enquiries/${enquiryId}`);
  return successResponse(null);
}

export async function assignEnquiryAction(
  formData: FormData,
): Promise<ServerActionResponse> {
  let actor: AdminUser;
  try {
    actor = await requireAdminUser();
  } catch {
    return errorResponse("Unauthorized");
  }

  const enquiryId = formData.get("enquiryId") as string;
  const assignedTo = formData.get("assignedTo") as string;

  if (!enquiryId) {
    return errorResponse("Missing enquiry ID");
  }

  const supabase = createAdminClient();

  const { error } = await supabase
    .from("sales_enquiries")
    .update({
      assigned_to: assignedTo || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", enquiryId);

  if (error) return errorResponse("Failed to assign enquiry");

  await logAuditEvent(
    actor,
    "enquiry.assigned",
    "sales_enquiries",
    enquiryId,
    assignedTo ? `Assigned to staff member` : "Unassigned",
  );

  revalidatePath(`/admin/enquiries/${enquiryId}`);
  return successResponse(null);
}
