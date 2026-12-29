"use server";

import { randomBytes, randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { requireAdminUser, requireSuperAdmin } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { createAdminClient } from "@/lib/supabase/admin";
import {
    errorResponse,
    ServerActionResponse,
    successResponse,
} from "@/lib/server-action-response";
import { AdminUser } from "@/types";

const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
type SubmissionStatus =
    | "submitted"
    | "under_review"
    | "changes_requested"
    | "approved_awaiting_payment"
    | "payment_pending_confirmation"
    | "ready_to_publish"
    | "published"
    | "rejected"
    | "withdrawn";

function readFormText(formData: FormData, key: string) {
    const value = formData.get(key);
    return typeof value === "string" ? value.trim() : "";
}

function validId(value: string) {
    return UUID_PATTERN.test(value);
}

async function updateSubmissionStatus(
    submissionId: string,
    allowedStatuses: readonly SubmissionStatus[],
    values: Record<string, unknown>,
) {
    const supabase = createAdminClient();
    return supabase
        .from("owner_listing_submissions")
        .update(values)
        .eq("id", submissionId)
        .in("status", [...allowedStatuses])
        .select("id")
        .maybeSingle();
}

function auditAndRevalidate(
    actor: AdminUser,
    action: string,
    submissionId: string,
    description: string,
) {
    return Promise.all([
        logAuditEvent(actor, action, "owner_listing_submissions", submissionId, description),
        Promise.resolve(revalidatePath("/admin/submissions")),
        Promise.resolve(revalidatePath(`/admin/submissions/${submissionId}`)),
        Promise.resolve(revalidatePath("/admin/payments")),
    ]);
}

export async function startReviewAction(
    formData: FormData,
): Promise<ServerActionResponse> {
    let actor: AdminUser;
    try {
        actor = await requireAdminUser();
    } catch {
        return errorResponse("Unauthorized");
    }

    const submissionId = readFormText(formData, "submissionId");
    if (!validId(submissionId)) return errorResponse("Invalid submission.");

    const { data, error } = await updateSubmissionStatus(submissionId, ["submitted"], {
        status: "under_review",
        reviewed_by: actor.id,
        reviewed_at: new Date().toISOString(),
    });
    if (error || !data) return errorResponse("This submission can no longer be started for review.");

    await auditAndRevalidate(actor, "submission.review_started", submissionId, "Started reviewing owner submission.");
    return successResponse(null);
}

export async function requestChangesAction(
    formData: FormData,
): Promise<ServerActionResponse<{ token: string; correctionUrl: string }>> {
    let actor: AdminUser;
    try {
        actor = await requireAdminUser();
    } catch {
        return errorResponse("Unauthorized");
    }

    const submissionId = readFormText(formData, "submissionId");
    const notes = readFormText(formData, "reviewNotes");
    if (!validId(submissionId)) return errorResponse("Invalid submission.");
    if (notes.length < 3 || notes.length > 2000) {
        return errorResponse("Explain the requested changes (3 to 2,000 characters).");
    }

    const supabase = createAdminClient();
    const { data: current, error: currentError } = await supabase
        .from("owner_listing_submissions")
        .select("id, status")
        .eq("id", submissionId)
        .in("status", ["submitted", "under_review"])
        .maybeSingle();
    if (currentError || !current) return errorResponse("This submission cannot be updated.");

    const token = randomBytes(16).toString("hex");
    const { error: revokeError } = await supabase
        .from("submission_correction_tokens")
        .update({ used_at: new Date().toISOString() })
        .eq("submission_id", submissionId)
        .is("used_at", null);
    if (revokeError) {
        console.error("Could not revoke previous submission correction tokens:", revokeError.message);
        return errorResponse("Could not create a correction link. Please try again.");
    }

    const { error: tokenError } = await supabase
        .from("submission_correction_tokens")
        .insert({
            token,
            submission_id: submissionId,
            expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        });
    if (tokenError) {
        console.error("Could not create submission correction token:", tokenError.message);
        return errorResponse("Could not create a correction link. Please try again.");
    }

    const { data, error } = await supabase
        .from("owner_listing_submissions")
        .update({
            status: "changes_requested",
            review_notes: notes,
            reviewed_by: actor.id,
            reviewed_at: new Date().toISOString(),
        })
        .eq("id", submissionId)
        .in("status", ["submitted", "under_review"])
        .select("id")
        .maybeSingle();
    if (error || !data) {
        await supabase
            .from("submission_correction_tokens")
            .update({ used_at: new Date().toISOString() })
            .eq("token", token);
        return errorResponse("This submission can no longer be updated.");
    }

    await auditAndRevalidate(actor, "submission.changes_requested", submissionId, "Requested owner corrections.");
    const correctionUrl = `/submissions/correct/${token}`;
    return successResponse({ token, correctionUrl });
}

export async function approveSubmissionAction(
    formData: FormData,
): Promise<ServerActionResponse> {
    let actor: AdminUser;
    try {
        actor = await requireAdminUser();
    } catch {
        return errorResponse("Unauthorized");
    }

    const submissionId = readFormText(formData, "submissionId");
    if (!validId(submissionId)) return errorResponse("Invalid submission.");

    const supabase = createAdminClient();
    const { data: setting, error: settingsError } = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", "listing_fee")
        .maybeSingle();
    if (settingsError) {
        console.error("Could not load listing fee settings:", settingsError.message);
        return errorResponse("Listing fee settings could not be loaded.");
    }
    const fee = setting?.value;
    if (
        !fee ||
        typeof fee !== "object" ||
        typeof fee.amount !== "number" ||
        !Number.isFinite(fee.amount) ||
        fee.amount < 0 ||
        typeof fee.currency !== "string" ||
        !/^[A-Z]{3}$/.test(fee.currency) ||
        typeof fee.enabled !== "boolean"
    ) {
        return errorResponse("Listing fees are not configured or are disabled.");
    }

    const { data: submission, error: fetchError } = await supabase
        .from("owner_listing_submissions")
        .select("id, status")
        .eq("id", submissionId)
        .in("status", ["submitted", "under_review"])
        .maybeSingle();
    if (fetchError || !submission) return errorResponse("This submission cannot be approved.");

    const { data: existingPayment, error: paymentLookupError } = await supabase
        .from("listing_payments")
        .select("id")
        .eq("submission_id", submissionId)
        .maybeSingle();
    if (paymentLookupError) return errorResponse("Could not verify the listing payment.");
    if (existingPayment) return errorResponse("A listing payment already exists for this submission.");

    const feeAmount = fee.enabled ? fee.amount : 0;
    const isFreeListing = feeAmount === 0;
    const now = new Date().toISOString();
    const { data: payment, error: paymentError } = await supabase
        .from("listing_payments")
        .insert({
            submission_id: submissionId,
            amount: feeAmount,
            currency: fee.currency,
            payment_method: "other",
            status: isFreeListing ? "waived" : "awaiting_payment",
            confirmed_by: isFreeListing ? actor.id : null,
            confirmed_at: isFreeListing ? now : null,
        })
        .select("id")
        .single();
    if (paymentError || !payment) {
        console.error("Listing payment creation failed:", paymentError?.message);
        return errorResponse("Could not create the listing payment.");
    }

    const { data: updated, error: updateError } = await updateSubmissionStatus(
        submissionId,
        ["submitted", "under_review"],
        {
            status: isFreeListing ? "ready_to_publish" : "approved_awaiting_payment",
            approved_at: now,
            reviewed_by: actor.id,
            reviewed_at: now,
        },
    );
    if (updateError || !updated) {
        const { error: cleanupError } = await supabase
            .from("listing_payments")
            .delete()
            .eq("id", payment.id);
        if (cleanupError) console.error("Uncommitted listing payment cleanup failed:", cleanupError.message);
        return errorResponse("This submission can no longer be approved.");
    }

    await auditAndRevalidate(
        actor,
        "submission.approved",
        submissionId,
        isFreeListing
            ? "Approved a free owner listing."
            : `Approved submission with a ${feeAmount} ${fee.currency} listing fee.`,
    );
    return successResponse(null);
}

export async function rejectSubmissionAction(
    formData: FormData,
): Promise<ServerActionResponse> {
    let actor: AdminUser;
    try {
        actor = await requireAdminUser();
    } catch {
        return errorResponse("Unauthorized");
    }

    const submissionId = readFormText(formData, "submissionId");
    const reason = readFormText(formData, "reviewNotes");
    if (!validId(submissionId)) return errorResponse("Invalid submission.");
    if (reason.length < 3 || reason.length > 2000) return errorResponse("Enter a rejection reason.");

    const { data, error } = await updateSubmissionStatus(submissionId, ["submitted", "under_review"], {
        status: "rejected",
        review_notes: reason,
        rejected_at: new Date().toISOString(),
        reviewed_by: actor.id,
        reviewed_at: new Date().toISOString(),
    });
    if (error || !data) return errorResponse("This submission cannot be rejected.");

    await auditAndRevalidate(actor, "submission.rejected", submissionId, "Rejected owner submission.");
    return successResponse(null);
}

export async function withdrawSubmissionAction(
    formData: FormData,
): Promise<ServerActionResponse> {
    let actor: AdminUser;
    try {
        actor = await requireAdminUser();
    } catch {
        return errorResponse("Unauthorized");
    }

    const submissionId = readFormText(formData, "submissionId");
    if (!validId(submissionId)) return errorResponse("Invalid submission.");

    const supabase = createAdminClient();
    const { data: current, error: fetchError } = await supabase
        .from("owner_listing_submissions")
        .select("id, status, published_vehicle_id")
        .eq("id", submissionId)
        .maybeSingle();
    if (fetchError || !current || current.status === "withdrawn") {
        return errorResponse("This submission cannot be withdrawn.");
    }

    if (current.published_vehicle_id) {
        const { data: vehicle, error: vehicleError } = await supabase
            .from("vehicles")
            .update({
                listing_status: "withdrawn",
                withdrawn_at: new Date().toISOString(),
            })
            .eq("id", current.published_vehicle_id)
            .eq("listing_status", "published")
            .select("id")
            .maybeSingle();
        if (vehicleError || !vehicle) {
            return errorResponse("The published vehicle could not be withdrawn.");
        }
    }

    const { data: withdrawn, error: updateError } = await supabase
        .from("owner_listing_submissions")
        .update({ status: "withdrawn", updated_at: new Date().toISOString() })
        .eq("id", submissionId)
        .eq("status", current.status)
        .select("id")
        .maybeSingle();
    if (updateError || !withdrawn) {
        if (current.published_vehicle_id) {
            const { error: restoreError } = await supabase
                .from("vehicles")
                .update({ listing_status: "published", withdrawn_at: null })
                .eq("id", current.published_vehicle_id)
                .eq("listing_status", "withdrawn");
            if (restoreError) console.error("Could not restore vehicle after failed withdrawal:", restoreError.message);
        }
        return errorResponse("This submission changed and could not be withdrawn.");
    }

    await auditAndRevalidate(actor, "submission.withdrawn", submissionId, "Withdrew owner vehicle submission.");
    revalidatePath("/admin/vehicles");
    revalidatePath("/vehicles");
    return successResponse(null);
}

export async function verifyPaymentAction(
    formData: FormData,
): Promise<ServerActionResponse> {
    let actor: AdminUser;
    try {
        actor = await requireAdminUser();
    } catch {
        return errorResponse("Unauthorized");
    }

    const paymentId = readFormText(formData, "paymentId");
    if (!validId(paymentId)) return errorResponse("Invalid payment.");

    const supabase = createAdminClient();
    const { data: payment, error: lookupError } = await supabase
        .from("listing_payments")
        .select("id, submission_id, status")
        .eq("id", paymentId)
        .eq("status", "pending_confirmation")
        .maybeSingle();
    if (lookupError || !payment) return errorResponse("This payment is not awaiting confirmation.");

    const { data: submission, error: submissionError } = await supabase
        .from("owner_listing_submissions")
        .select("id, status")
        .eq("id", payment.submission_id)
        .eq("status", "payment_pending_confirmation")
        .maybeSingle();
    if (submissionError || !submission) return errorResponse("This submission is not awaiting payment confirmation.");

    const now = new Date().toISOString();
    const { data: updatedPayment, error: paymentUpdateError } = await supabase
        .from("listing_payments")
        .update({ status: "paid", confirmed_by: actor.id, confirmed_at: now })
        .eq("id", paymentId)
        .eq("status", "pending_confirmation")
        .select("id")
        .maybeSingle();
    if (paymentUpdateError || !updatedPayment) return errorResponse("Could not verify this payment.");

    const { data: updatedSubmission, error: statusError } = await updateSubmissionStatus(
        payment.submission_id,
        ["payment_pending_confirmation"],
        { status: "ready_to_publish" },
    );
    if (statusError || !updatedSubmission) {
        await supabase
            .from("listing_payments")
            .update({ status: "pending_confirmation", confirmed_by: null, confirmed_at: null })
            .eq("id", paymentId);
        return errorResponse("The submission status changed; payment verification was not saved.");
    }

    await logAuditEvent(actor, "listing_payment.verified", "listing_payments", paymentId, "Verified owner listing payment.");
    await auditAndRevalidate(actor, "submission.ready_to_publish", payment.submission_id, "Payment verified; submission ready to publish.");
    return successResponse(null);
}

export async function rejectPaymentAction(
    formData: FormData,
): Promise<ServerActionResponse> {
    let actor: AdminUser;
    try {
        actor = await requireAdminUser();
    } catch {
        return errorResponse("Unauthorized");
    }

    const paymentId = readFormText(formData, "paymentId");
    const notes = readFormText(formData, "notes");
    if (!validId(paymentId)) return errorResponse("Invalid payment.");

    const supabase = createAdminClient();
    const { data: payment, error: lookupError } = await supabase
        .from("listing_payments")
        .select("id, submission_id")
        .eq("id", paymentId)
        .eq("status", "pending_confirmation")
        .maybeSingle();
    if (lookupError || !payment) return errorResponse("This payment is not awaiting confirmation.");

    const now = new Date().toISOString();
    const { data: updatedPayment, error: paymentError } = await supabase
        .from("listing_payments")
        .update({
            status: "rejected",
            confirmed_by: actor.id,
            confirmed_at: now,
            notes: notes.slice(0, 2000) || null,
        })
        .eq("id", paymentId)
        .eq("status", "pending_confirmation")
        .select("id")
        .maybeSingle();
    if (paymentError || !updatedPayment) return errorResponse("Could not reject this payment.");

    const { data: updatedSubmission, error: statusError } = await updateSubmissionStatus(
        payment.submission_id,
        ["payment_pending_confirmation"],
        { status: "approved_awaiting_payment" },
    );
    if (statusError || !updatedSubmission) {
        await supabase
            .from("listing_payments")
            .update({ status: "pending_confirmation", confirmed_by: null, confirmed_at: null })
            .eq("id", paymentId);
        return errorResponse("The submission status changed; payment rejection was not saved.");
    }

    await logAuditEvent(actor, "listing_payment.rejected", "listing_payments", paymentId, "Rejected owner listing payment evidence.");
    await auditAndRevalidate(actor, "submission.payment_rejected", payment.submission_id, "Payment rejected; resubmission required.");
    return successResponse(null);
}

export async function waiveFeeAction(
    formData: FormData,
): Promise<ServerActionResponse> {
    let actor: AdminUser;
    try {
        actor = await requireSuperAdmin();
    } catch {
        return errorResponse("Unauthorized");
    }

    const paymentId = readFormText(formData, "paymentId");
    if (!validId(paymentId)) return errorResponse("Invalid payment.");

    const supabase = createAdminClient();
    const { data: payment, error: lookupError } = await supabase
        .from("listing_payments")
        .select("id, submission_id")
        .eq("id", paymentId)
        .eq("status", "awaiting_payment")
        .maybeSingle();
    if (lookupError || !payment) return errorResponse("This fee cannot be waived.");

    const { data: updatedPayment, error: paymentError } = await supabase
        .from("listing_payments")
        .update({
            status: "waived",
            confirmed_by: actor.id,
            confirmed_at: new Date().toISOString(),
        })
        .eq("id", paymentId)
        .eq("status", "awaiting_payment")
        .select("id")
        .maybeSingle();
    if (paymentError || !updatedPayment) return errorResponse("Could not waive this fee.");

    const { data: updatedSubmission, error: statusError } = await updateSubmissionStatus(
        payment.submission_id,
        ["approved_awaiting_payment"],
        { status: "ready_to_publish" },
    );
    if (statusError || !updatedSubmission) {
        await supabase
            .from("listing_payments")
            .update({ status: "awaiting_payment", confirmed_by: null, confirmed_at: null })
            .eq("id", paymentId);
        return errorResponse("The submission status changed; the fee was not waived.");
    }

    await logAuditEvent(actor, "listing_payment.waived", "listing_payments", paymentId, "Waived owner listing fee.");
    await auditAndRevalidate(actor, "submission.ready_to_publish", payment.submission_id, "Listing fee waived; submission ready to publish.");
    return successResponse(null);
}

export async function convertToVehicleAction(
    formData: FormData,
): Promise<ServerActionResponse<{ vehicleId: string; listingCode: string; slug: string; imageErrors: number }>> {
    let actor: AdminUser;
    try {
        actor = await requireAdminUser();
    } catch {
        return errorResponse("Unauthorized");
    }

    const submissionId = readFormText(formData, "submissionId");
    if (!validId(submissionId)) return errorResponse("Invalid submission.");

    const supabase = createAdminClient();
    const { data: submission, error: submissionError } = await supabase
        .from("owner_listing_submissions")
        .select("id, status")
        .eq("id", submissionId)
        .eq("status", "ready_to_publish")
        .maybeSingle();
    if (submissionError || !submission) return errorResponse("This submission is not ready to publish.");

    const { data: payment, error: paymentError } = await supabase
        .from("listing_payments")
        .select("status")
        .eq("submission_id", submissionId)
        .maybeSingle();
    if (paymentError || !payment || !["paid", "waived"].includes(payment.status)) {
        return errorResponse("A paid or waived listing fee is required before publishing.");
    }

    const { data: conversion, error: conversionError } = await supabase.rpc(
        "convert_submission_to_vehicle",
        { p_submission_id: submissionId, p_staff_id: actor.id },
    );
    if (conversionError) {
        console.error("Submission conversion failed:", conversionError.message);
        return errorResponse("Could not publish this vehicle.");
    }

    const vehicleId = typeof conversion?.vehicle_id === "string" ? conversion.vehicle_id : "";
    const listingCode = typeof conversion?.listing_code === "string" ? conversion.listing_code : "";
    const slug = typeof conversion?.slug === "string" ? conversion.slug : "";
    if (!validId(vehicleId) || !listingCode || !slug) {
        console.error("Vehicle conversion returned an invalid result.");
        return errorResponse("Could not confirm the vehicle publication.");
    }

    const { data: convertedSubmission, error: convertedStateError } = await supabase
        .from("owner_listing_submissions")
        .select("status, published_vehicle_id")
        .eq("id", submissionId)
        .maybeSingle();
    if (convertedStateError || !convertedSubmission) {
        console.error("Converted submission state could not be verified:", convertedStateError?.message);
        return errorResponse("The vehicle was created, but its submission status could not be verified.");
    }
    if (convertedSubmission.status === "ready_to_publish") {
        const { data: published, error: publishError } = await supabase
            .from("owner_listing_submissions")
            .update({ status: "published", published_vehicle_id: vehicleId })
            .eq("id", submissionId)
            .eq("status", "ready_to_publish")
            .select("id")
            .maybeSingle();
        if (publishError || !published) {
            console.error("Could not mark converted submission as published:", publishError?.message);
            return errorResponse("The vehicle was created, but its submission status could not be updated.");
        }
    } else if (
        convertedSubmission.status !== "published" ||
        convertedSubmission.published_vehicle_id !== vehicleId
    ) {
        console.error("Conversion RPC returned without publishing the submission.");
        return errorResponse("The vehicle was created, but its submission status is inconsistent.");
    }

    const { data: images, error: imageFetchError } = await supabase
        .from("owner_submission_images")
        .select("id, storage_path, alt_text, display_order, is_cover")
        .eq("submission_id", submissionId)
        .order("display_order", { ascending: true });
    let imageErrors = imageFetchError ? 1 : 0;
    if (imageFetchError) console.error("Could not load submission images for copy:", imageFetchError.message);

    for (const image of images || []) {
        const sourcePattern = new RegExp(
            `^submissions/${submissionId}/[0-9a-f-]{36}\\.(jpg|png|webp)$`,
            "i",
        );
        if (!sourcePattern.test(image.storage_path)) {
            imageErrors += 1;
            console.error("Skipped an invalid submission image path during publishing.");
            continue;
        }

        const extension = image.storage_path.split(".").pop() || "jpg";
        const { data: file, error: downloadError } = await supabase.storage
            .from("private-submissions")
            .download(image.storage_path);
        if (downloadError || !file) {
            imageErrors += 1;
            console.error("Submission image download failed:", downloadError?.message);
            continue;
        }

        const newPath = `vehicles/${vehicleId}/${randomUUID()}.${extension}`;
        const contentTypeByExtension: Record<string, string> = {
            jpg: "image/jpeg",
            png: "image/png",
            webp: "image/webp",
        };
        const { error: uploadError } = await supabase.storage
            .from("private-vehicles")
            .upload(newPath, file, {
                contentType: contentTypeByExtension[extension] || file.type,
                cacheControl: "3600",
                upsert: false,
            });
        if (uploadError) {
            imageErrors += 1;
            console.error("Vehicle image copy failed:", uploadError.message);
            continue;
        }

        const { data: updatedImages, error: updateImageError } = await supabase
            .from("vehicle_images")
            .update({ storage_path: newPath })
            .eq("vehicle_id", vehicleId)
            .eq("storage_path", image.storage_path)
            .select("id");
        if (updateImageError || !updatedImages?.length) {
            const { error: insertImageError } = await supabase
                .from("vehicle_images")
                .insert({
                    vehicle_id: vehicleId,
                    storage_path: newPath,
                    display_order: image.display_order,
                    is_cover: image.is_cover,
                    alt_text: image.alt_text,
                    image_category: "exterior",
                    uploaded_by: actor.id,
                });
            if (insertImageError) {
                imageErrors += 1;
                console.error("Vehicle image record update failed:", updateImageError?.message);
                console.error("Vehicle image record creation failed:", insertImageError.message);
                const { error: cleanupError } = await supabase.storage
                    .from("private-vehicles")
                    .remove([newPath]);
                if (cleanupError) console.error("Copied vehicle image cleanup failed:", cleanupError.message);
            }
        }
    }

    await logAuditEvent(
        actor,
        "submission.converted_to_vehicle",
        "vehicles",
        vehicleId,
        `Published owner submission ${submissionId} as ${listingCode}. Image copy errors: ${imageErrors}.`,
    );
    revalidatePath("/admin/submissions");
    revalidatePath(`/admin/submissions/${submissionId}`);
    revalidatePath("/admin/vehicles");
    revalidatePath("/vehicles");
    return successResponse({ vehicleId, listingCode, slug, imageErrors });
}

export async function uploadPaymentEvidenceAction(
    formData: FormData,
): Promise<ServerActionResponse> {
    let actor: AdminUser;
    try {
        actor = await requireAdminUser();
    } catch {
        return errorResponse("Unauthorized");
    }

    const paymentId = readFormText(formData, "paymentId");
    const file = formData.get("file");
    if (!validId(paymentId) || !(file instanceof File) || file.size === 0) {
        return errorResponse("Choose a valid payment evidence file.");
    }
    if (file.size > 10 * 1024 * 1024) return errorResponse("Evidence files must be no larger than 10 MB.");

    const extensionByType = new Map([
        ["image/jpeg", "jpg"],
        ["image/png", "png"],
        ["application/pdf", "pdf"],
    ]);
    const extension = extensionByType.get(file.type);
    const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
    const signatureValid =
        (file.type === "image/jpeg" && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) ||
        (file.type === "image/png" && bytes.length >= 8 &&
            bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
            bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a) ||
        (file.type === "application/pdf" && new TextDecoder().decode(bytes.slice(0, 5)) === "%PDF-");
    if (!extension || !signatureValid) {
        return errorResponse("Evidence must be a valid JPG, PNG, or PDF file.");
    }

    const supabase = createAdminClient();
    const { data: payment, error: lookupError } = await supabase
        .from("listing_payments")
        .select("id, submission_id, status, proof_storage_path")
        .eq("id", paymentId)
        .maybeSingle();
    if (lookupError || !payment) return errorResponse("Payment not found.");
    if (!["awaiting_payment", "rejected", "pending_confirmation"].includes(payment.status)) {
        return errorResponse("This payment cannot accept new evidence.");
    }

    const path = `payments/${paymentId}/${randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage
        .from("private-payments")
        .upload(path, file, {
            contentType: file.type,
            cacheControl: "3600",
            upsert: false,
        });
    if (uploadError) {
        console.error("Payment evidence upload failed:", uploadError.message);
        return errorResponse("Could not upload payment evidence.");
    }

    const nextPaymentStatus = payment.status === "awaiting_payment" || payment.status === "rejected"
        ? "pending_confirmation"
        : payment.status;
    const { error: updateError } = await supabase
        .from("listing_payments")
        .update({ proof_storage_path: path, status: nextPaymentStatus })
        .eq("id", paymentId);
    if (updateError) {
        console.error("Payment evidence update failed:", updateError.message);
        await supabase.storage.from("private-payments").remove([path]);
        return errorResponse("Could not save payment evidence.");
    }

    if (payment.status !== "pending_confirmation") {
        const { data: updatedSubmission, error: statusError } = await supabase
            .from("owner_listing_submissions")
            .update({ status: "payment_pending_confirmation" })
            .eq("id", payment.submission_id)
            .eq("status", "approved_awaiting_payment")
            .select("id")
            .maybeSingle();
        if (statusError || !updatedSubmission) {
            console.error("Submission payment status update failed:", statusError?.message);
            const { error: rollbackError } = await supabase
                .from("listing_payments")
                .update({
                    proof_storage_path: payment.proof_storage_path,
                    status: payment.status,
                })
                .eq("id", paymentId);
            if (rollbackError) console.error("Payment evidence rollback failed:", rollbackError.message);
            const { error: cleanupError } = await supabase.storage
                .from("private-payments")
                .remove([path]);
            if (cleanupError) console.error("Uncommitted payment evidence cleanup failed:", cleanupError.message);
            return errorResponse("Could not move this submission to payment review.");
        }
    }

    if (payment.proof_storage_path) {
        const safePath = new RegExp(`^payments/${paymentId}/[0-9a-f-]{36}\\.(jpg|png|pdf)$`, "i");
        if (safePath.test(payment.proof_storage_path)) {
            const { error: removeError } = await supabase.storage
                .from("private-payments")
                .remove([payment.proof_storage_path]);
            if (removeError) console.error("Old payment evidence cleanup failed:", removeError.message);
        }
    }

    await logAuditEvent(actor, "listing_payment.evidence_uploaded", "listing_payments", paymentId, "Uploaded payment evidence.");
    revalidatePath("/admin/payments");
    revalidatePath(`/admin/submissions/${payment.submission_id}`);
    return successResponse(null);
}

export async function saveListingFeeAction(
    formData: FormData,
): Promise<ServerActionResponse> {
    let actor: AdminUser;
    try {
        actor = await requireSuperAdmin();
    } catch {
        return errorResponse("Unauthorized");
    }

    const amount = Number(readFormText(formData, "amount"));
    const currency = readFormText(formData, "currency").toUpperCase();
    const enabled = formData.get("enabled") === "true";
    const description = readFormText(formData, "description").slice(0, 500);
    if (!Number.isFinite(amount) || amount < 0 || !/^[A-Z]{3}$/.test(currency)) {
        return errorResponse("Enter a valid fee amount and three-letter currency.");
    }

    const supabase = createAdminClient();
    const { data: existing, error: readError } = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", "listing_fee")
        .maybeSingle();
    if (readError) return errorResponse("Could not load the current fee settings.");

    const oldValue = existing?.value ?? null;
    const newValue = { amount, currency, enabled, description };
    const { error: upsertError } = await supabase
        .from("site_settings")
        .upsert(
            {
                key: "listing_fee",
                value: newValue,
                description: description || null,
                updated_by: actor.id,
                updated_at: new Date().toISOString(),
            },
            { onConflict: "key" },
        );
    if (upsertError) {
        console.error("Listing fee settings update failed:", upsertError.message);
        return errorResponse("Could not save fee settings.");
    }

    const { error: auditError } = await supabase.from("activity_logs").insert({
        actor_admin_id: actor.id,
        action: "listing_fee.updated",
        entity_type: "site_settings",
        entity_id: "listing_fee",
        before_data: oldValue,
        after_data: newValue,
        description: "Updated owner listing fee settings.",
    });
    if (auditError) console.error("Listing fee audit log failed:", auditError.message);

    revalidatePath("/admin/settings/fees");
    return successResponse(null);
}
