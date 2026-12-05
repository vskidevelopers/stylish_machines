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
import { AdminUser } from "@/types";

/**
 * Uploads an image to the private-vehicles bucket and links it to the vehicle.
 */
export async function uploadVehicleImageAction(
  formData: FormData,
): Promise<ServerActionResponse<{ id: string; storage_path: string }>> {
  let actor: AdminUser;
  try {
    actor = await requireAdminUser();
  } catch {
    return errorResponse("Unauthorized");
  }

  const vehicleId = formData.get("vehicleId") as string;
  const file = formData.get("file") as File;
  const isCover = formData.get("isCover") === "true";

  if (!vehicleId || !file)
    return errorResponse("Vehicle ID and file are required");

  // 1. Generate unique path
  const fileExt = file.name.split(".").pop() || "jpg";
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
  const filePath = `vehicles/${vehicleId}/${fileName}`;

  const supabase = await createClient();

  // 2. Upload to private-vehicles bucket
  const { error: uploadError } = await supabase.storage
    .from("private-vehicles")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    console.error("Storage Upload Error:", uploadError);
    return errorResponse(`Failed to upload image: ${uploadError.message}`);
  }

  // 3. Insert database record
  const adminSupabase = createAdminClient();

  // If this is the cover, unset existing covers for this vehicle first
  if (isCover) {
    await adminSupabase
      .from("vehicle_images")
      .update({ is_cover: false })
      .eq("vehicle_id", vehicleId);
  }

  const { data, error: dbError } = await adminSupabase
    .from("vehicle_images")
    .insert({
      vehicle_id: vehicleId,
      storage_path: filePath,
      is_cover: isCover,
      // display_order can be handled via a separate reorder action or default to 0
    })
    .select("id, storage_path")
    .single();

  if (dbError) {
    // Rollback: Delete the uploaded file if DB insert fails
    await supabase.storage.from("private-vehicles").remove([filePath]);
    return errorResponse("Failed to save image record to database");
  }

  await logAuditEvent(
    actor,
    "vehicle.image_uploaded",
    "vehicle_images",
    data.id,
    `Uploaded image for vehicle ${vehicleId}`,
  );

  revalidatePath("/admin/vehicles");
  return successResponse(data);
}

/**
 * Deletes an image from the database and storage.
 */
export async function deleteVehicleImageAction(
  formData: FormData,
): Promise<ServerActionResponse> {
  let actor: AdminUser;
  try {
    actor = await requireAdminUser();
  } catch {
    return errorResponse("Unauthorized");
  }

  const imageId = formData.get("imageId") as string;
  const vehicleId = formData.get("vehicleId") as string;

  if (!imageId || !vehicleId)
    return errorResponse("Image ID and Vehicle ID are required");

  const adminSupabase = createAdminClient();
  const browserSupabase = await createClient();

  // 1. Get storage path
  const { data: image, error: fetchError } = await adminSupabase
    .from("vehicle_images")
    .select("storage_path")
    .eq("id", imageId)
    .single();

  if (fetchError || !image) return errorResponse("Image record not found");

  // 2. Delete from DB
  const { error: dbError } = await adminSupabase
    .from("vehicle_images")
    .delete()
    .eq("id", imageId);

  if (dbError) return errorResponse("Failed to delete image record");

  // 3. Delete from Storage
  const { error: storageError } = await browserSupabase.storage
    .from("private-vehicles")
    .remove([image.storage_path]);

  if (storageError) {
    // Note: DB record is already deleted. Storage orphan is a minor issue.
    console.error("Storage deletion failed for path:", image.storage_path);
  }

  await logAuditEvent(
    actor,
    "vehicle.image_deleted",
    "vehicle_images",
    imageId,
    `Deleted image for vehicle ${vehicleId}`,
  );

  revalidatePath("/admin/vehicles");
  return successResponse(null);
}

/**
 * Sets a specific image as the cover image for a vehicle.
 */
export async function setCoverImageAction(
  formData: FormData,
): Promise<ServerActionResponse> {
  let actor: AdminUser;
  try {
    actor = await requireAdminUser();
  } catch {
    return errorResponse("Unauthorized");
  }

  const imageId = formData.get("imageId") as string;
  const vehicleId = formData.get("vehicleId") as string;

  if (!imageId || !vehicleId)
    return errorResponse("Image ID and Vehicle ID are required");

  const supabase = createAdminClient();

  // 1. Unset all current covers for this vehicle
  await supabase
    .from("vehicle_images")
    .update({ is_cover: false })
    .eq("vehicle_id", vehicleId);

  // 2. Set the new cover
  const { error } = await supabase
    .from("vehicle_images")
    .update({ is_cover: true })
    .eq("id", imageId)
    .eq("vehicle_id", vehicleId); // Extra safety check

  if (error) return errorResponse("Failed to update cover image");

  await logAuditEvent(
    actor,
    "vehicle.cover_changed",
    "vehicle_images",
    imageId,
    `Set new cover image for vehicle ${vehicleId}`,
  );

  revalidatePath("/admin/vehicles");
  return successResponse(null);
}

/**
 * Fetches all images for a specific vehicle
 */
export async function getVehicleImagesAction(
  vehicleId: string,
): Promise<ServerActionResponse<any[]>> {
  try {
    await requireAdminUser();
    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from("vehicle_images")
      .select("*")
      .eq("vehicle_id", vehicleId)
      .order("display_order", { ascending: true });

    if (error) return errorResponse("Failed to fetch images");
    return successResponse(data || []);
  } catch {
    return errorResponse("Unauthorized");
  }
}
