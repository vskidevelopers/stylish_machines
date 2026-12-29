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

// Simple helper to generate URL-friendly slugs without external dependencies
const generateSlug = (str: string) =>
  str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
export async function listVehiclesAction(): Promise<
  ServerActionResponse<Vehicle[]>
> {
  try {
    await requireAdminUser();
    const supabase = await createAdminClient();

    const { data, error } = await supabase
      .from("vehicles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Supabase Error:", error);
      return errorResponse<Vehicle[]>("Failed to fetch vehicles");
    }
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
      listing_source: "dealer_owned",
      is_featured: false,
      created_by: actor.id,
      slug: generateSlug(`${listing_code}-${title}-${model}`),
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

  // 1. Get current vehicle state and its images
  const { data: currentVehicle, error: fetchError } = await supabase
    .from("vehicles")
    .select("listing_status, sale_status")
    .eq("id", id)
    .single();

  if (fetchError || !currentVehicle) return errorResponse("Vehicle not found");

  const { data: images, error: imagesError } = await supabase
    .from("vehicle_images")
    .select("id, storage_path, public_storage_path")
    .eq("vehicle_id", id);

  if (imagesError) return errorResponse("Failed to fetch vehicle images");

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

  // 2. Handle Public Image Copying (Transitioning TO 'published')
  if (
    newListingStatus === "published" &&
    currentVehicle.listing_status !== "published"
  ) {
    if (!images || images.length === 0) {
      return errorResponse("Cannot publish a vehicle without images.");
    }

    for (const img of images) {
      if (!img.public_storage_path) {
        const publicPath = img.storage_path; // Keep the same path structure in the public bucket

        // A. Download from private bucket
        const { data: fileData, error: downloadError } = await supabase.storage
          .from("private-vehicles")
          .download(img.storage_path);

        if (downloadError || !fileData) {
          console.error(
            "Failed to download image from private bucket (skipping orphan record):",
            img.storage_path,
            downloadError?.message,
          );

          // Clean up the orphan database record so it doesn't block future publishes
          await supabase.from("vehicle_images").delete().eq("id", img.id);

          continue; // Skip to the next image instead of failing the whole publish
        }

        // B. Upload to public bucket
        const { error: uploadError } = await supabase.storage
          .from("public-vehicles")
          .upload(publicPath, fileData, {
            cacheControl: "3600",
            upsert: true,
          });

        if (uploadError) {
          console.error(
            "Failed to upload image to public bucket:",
            uploadError,
          );
          return errorResponse(
            `Failed to publish: Could not upload image to public storage.`,
          );
        }

        // C. Update the image record with the public path
        await supabase
          .from("vehicle_images")
          .update({ public_storage_path: publicPath })
          .eq("id", img.id);
      }
    }
  }

  // 3. Handle Public Image Cleanup (Transitioning AWAY FROM 'published')
  const isUnpublishing =
    currentVehicle.listing_status === "published" &&
    newListingStatus !== "published";

  if (isUnpublishing && images && images.length > 0) {
    const publicImages = images.filter((img) => img.public_storage_path);

    if (publicImages.length > 0) {
      const pathsToDelete = publicImages.map((img) => img.public_storage_path!);

      // Delete from public bucket
      const { error: deleteError } = await supabase.storage
        .from("public-vehicles")
        .remove(pathsToDelete);

      if (deleteError) {
        console.error("Failed to delete public images:", deleteError);
      }

      // Nullify the public paths in the database
      await supabase
        .from("vehicle_images")
        .update({ public_storage_path: null })
        .in(
          "id",
          publicImages.map((img) => img.id),
        );
    }
  }

  // 4. Update Vehicle Status
  const { error: updateError } = await supabase
    .from("vehicles")
    .update(updatePayload)
    .eq("id", id);

  if (updateError) return errorResponse("Failed to update vehicle status");

  // 5. Record History and Audit
  await supabase.from("vehicle_status_history").insert({
    vehicle_id: id,
    from_status: currentVehicle.listing_status,
    to_status: newListingStatus || currentVehicle.listing_status,
    changed_by: actor.id,
  });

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
