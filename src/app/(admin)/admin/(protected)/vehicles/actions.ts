/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { revalidatePath } from "next/cache";
import { requireAdminUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { logAuditEvent } from "@/lib/audit";
import {
  ServerActionResponse,
  errorResponse,
  successResponse,
} from "@/lib/server-action-response";
import { AdminUser, Vehicle } from "@/types";
import {
  validatePrice,
  validateYear,
  validateListingStatus,
  validateSaleStatus,
  validateRequiredString,
} from "@/lib/validation";

export async function listVehiclesAction(): Promise<
  ServerActionResponse<Vehicle[]>
> {
  try {
    await requireAdminUser();
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("vehicles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) return errorResponse<Vehicle[]>("Failed to fetch vehicles");
    return successResponse(data || []);
  } catch {
    return errorResponse<Vehicle[]>("Unauthorized");
  }
}

export async function createVehicleAction(
  formData: FormData,
): Promise<ServerActionResponse<Vehicle>> {
  let actor: AdminUser;
  try {
    actor = await requireAdminUser();
  } catch {
    return errorResponse("Unauthorized");
  }

  // 1. Extract Data
  const listing_code = formData.get("listing_code") as string;
  const title = formData.get("title") as string;
  const make = formData.get("make") as string;
  const model = formData.get("model") as string;
  const year = formData.get("year") as string;
  const price_amount = formData.get("price_amount") as string;
  const mileage = formData.get("mileage") as string;
  const description = formData.get("description") as string;

  const listing_status = (formData.get("listing_status") as string) || "draft";
  const sale_status = (formData.get("sale_status") as string) || "available";
  const condition = (formData.get("condition") as string) || "used";
  const body_type = (formData.get("body_type") as string) || "suv";
  const fuel_type = (formData.get("fuel_type") as string) || "petrol";
  const transmission = (formData.get("transmission") as string) || "automatic";
  const mileage_unit = (formData.get("mileage_unit") as string) || "km";

  // 2. Validate
  const codeError = validateRequiredString(listing_code, "Listing Code");
  if (codeError) return errorResponse(codeError);
  const titleError = validateRequiredString(title, "Title");
  if (titleError) return errorResponse(titleError);
  const makeError = validateRequiredString(make, "Make");
  if (makeError) return errorResponse(makeError);
  const modelError = validateRequiredString(model, "Model");
  if (modelError) return errorResponse(modelError);
  const yearError = validateYear(year);
  if (yearError) return errorResponse(yearError);
  const priceError = validatePrice(price_amount);
  if (priceError) return errorResponse(priceError);
  const mileageError = validatePrice(mileage); // Reusing price validator for numeric check
  if (mileageError) return errorResponse("Mileage must be a valid number");

  const statusError = validateListingStatus(listing_status);
  if (statusError) return errorResponse(statusError);

  // 3. Insert (Providing defaults for NOT NULL columns not in the basic form)
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("vehicles")
    .insert({
      listing_code: listing_code.trim(),
      title: title.trim(),
      make: make.trim(),
      model: model.trim(),
      year: Number(year),
      price_amount: Number(price_amount),
      mileage: Number(mileage),
      description: description?.trim() || "",
      listing_status,
      sale_status,
      condition,
      body_type,
      fuel_type,
      transmission,
      mileage_unit,
      currency: "KES",
      price_negotiable: false,
      listing_source: "dealer",
      is_featured: false,
      created_by: actor.id,
    })
    .select()
    .single();

  if (error) {
    if (error.message.includes("duplicate key"))
      return errorResponse("A vehicle with this Listing Code already exists");
    return errorResponse(`Failed to create vehicle: ${error.message}`);
  }

  await logAuditEvent(
    actor,
    "vehicle.created",
    "vehicles",
    data.id,
    `Created vehicle: ${data.title} (${listing_status})`,
  );
  revalidatePath("/admin/vehicles");
  return successResponse(data);
}

export async function updateVehicleAction(
  formData: FormData,
): Promise<ServerActionResponse<Vehicle>> {
  let actor: AdminUser;
  try {
    actor = await requireAdminUser();
  } catch {
    return errorResponse("Unauthorized");
  }

  const id = formData.get("id") as string;
  if (!id) return errorResponse("Vehicle ID is required");

  const title = formData.get("title") as string;
  const make = formData.get("make") as string;
  const model = formData.get("model") as string;
  const year = formData.get("year") as string;
  const price_amount = formData.get("price_amount") as string;
  const mileage = formData.get("mileage") as string;
  const description = formData.get("description") as string;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("vehicles")
    .update({
      title: title?.trim(),
      make: make?.trim(),
      model: model?.trim(),
      year: year ? Number(year) : undefined,
      price_amount: price_amount ? Number(price_amount) : undefined,
      mileage: mileage ? Number(mileage) : undefined,
      description: description?.trim(),
      updated_by: actor.id,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) return errorResponse("Failed to update vehicle record");

  await logAuditEvent(
    actor,
    "vehicle.updated",
    "vehicles",
    id,
    `Updated vehicle details`,
  );
  revalidatePath("/admin/vehicles");
  return successResponse(data);
}

export async function changeVehicleStatusAction(
  formData: FormData,
): Promise<ServerActionResponse> {
  let actor: AdminUser;
  try {
    actor = await requireAdminUser();
  } catch {
    return errorResponse("Unauthorized");
  }

  const id = formData.get("id") as string;
  const newListingStatus = formData.get("listing_status") as string;
  const newSaleStatus = formData.get("sale_status") as string;

  if (!id) return errorResponse("Vehicle ID is required");

  const supabase = createAdminClient();
  const updatePayload: any = {
    updated_by: actor.id,
    updated_at: new Date().toISOString(),
  };
  const changes: string[] = [];

  if (newListingStatus) {
    const statusError = validateListingStatus(newListingStatus);
    if (statusError) return errorResponse(statusError);
    updatePayload.listing_status = newListingStatus;
    changes.push(`listing_status to ${newListingStatus}`);
  }

  if (newSaleStatus) {
    const saleError = validateSaleStatus(newSaleStatus);
    if (saleError) return errorResponse(saleError);
    updatePayload.sale_status = newSaleStatus;
    changes.push(`sale_status to ${newSaleStatus}`);
  }

  if (Object.keys(updatePayload).length <= 2)
    return errorResponse("No status changes provided");

  const { error } = await supabase
    .from("vehicles")
    .update(updatePayload)
    .eq("id", id);
  if (error) return errorResponse("Failed to update status");

  await logAuditEvent(
    actor,
    "vehicle.status_changed",
    "vehicles",
    id,
    `Changed ${changes.join(", ")}`,
  );
  revalidatePath("/admin/vehicles");
  return successResponse(null);
}

export async function deleteVehicleAction(
  formData: FormData,
): Promise<ServerActionResponse> {
  let actor: AdminUser;
  try {
    actor = await requireAdminUser();
  } catch {
    return errorResponse("Unauthorized");
  }

  const id = formData.get("id") as string;
  if (!id) return errorResponse("Vehicle ID is required");

  const supabase = createAdminClient();
  const { error } = await supabase.from("vehicles").delete().eq("id", id);
  if (error) return errorResponse("Failed to delete vehicle");

  await logAuditEvent(
    actor,
    "vehicle.deleted",
    "vehicles",
    id,
    `Deleted vehicle record`,
  );
  revalidatePath("/admin/vehicles");
  return successResponse(null);
}
