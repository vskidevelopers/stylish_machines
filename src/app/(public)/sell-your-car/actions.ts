"use server";

import { createHmac, randomUUID } from "crypto";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";

const UUID_V4_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PHONE_PATTERN = /^(\+254|0)[17]\d{8}$/;
const MAX_IMAGES = 10;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const IMAGE_TYPES = new Map([
    ["image/jpeg", "jpg"],
    ["image/png", "png"],
    ["image/webp", "webp"],
]);
const FUEL_TYPES = [
    "petrol",
    "diesel",
    "hybrid",
    "plug_in_hybrid",
    "electric",
    "lpg",
    "other",
] as const;
const TRANSMISSIONS = [
    "automatic",
    "manual",
    "cvt",
    "semi_automatic",
    "other",
] as const;
const BODY_TYPES = [
    "suv",
    "sedan",
    "hatchback",
    "wagon",
    "coupe",
    "convertible",
    "pickup",
    "van",
    "minibus",
    "truck",
    "other",
] as const;
const CONDITIONS = ["new", "used", "reconditioned"] as const;

type PublicActionResult = {
    success: boolean;
    error?: string;
    submissionId?: string;
    submissionCode?: string;
    imageId?: string;
};

function getText(formData: FormData, key: string) {
    const value = formData.get(key);
    return typeof value === "string" ? value.trim() : "";
}

function validEnum<T extends readonly string[]>(
    value: string,
    choices: T,
): value is T[number] {
    return choices.includes(value);
}

function escapeText(value: string) {
    return value
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function validateSubmission(formData: FormData) {
    const data = {
        fullName: escapeText(getText(formData, "fullName")),
        phone: getText(formData, "phone"),
        email: escapeText(getText(formData, "email")),
        location: escapeText(getText(formData, "location")),
        make: escapeText(getText(formData, "make")),
        model: escapeText(getText(formData, "model")),
        year: Number(getText(formData, "year")),
        mileage: Number(getText(formData, "mileage")),
        fuelType: getText(formData, "fuelType"),
        transmission: getText(formData, "transmission"),
        bodyType: getText(formData, "bodyType"),
        condition: getText(formData, "condition"),
        askingPrice: Number(getText(formData, "askingPrice")),
        description: escapeText(getText(formData, "description")),
        registrationNumber: escapeText(getText(formData, "registrationNumber")),
        vin: escapeText(getText(formData, "vin")),
        engineCc: getText(formData, "engineCc"),
        exteriorColour: escapeText(getText(formData, "exteriorColour")),
        trim: escapeText(getText(formData, "trim")),
    };

    const currentYear = new Date().getFullYear();
    if (data.fullName.length < 2 || data.fullName.length > 100) {
        return { error: "Enter your full name (2 to 100 characters)." };
    }
    if (!PHONE_PATTERN.test(data.phone)) {
        return { error: "Enter a valid Kenyan phone number." };
    }
    if (data.email && (data.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))) {
        return { error: "Enter a valid email address." };
    }
    if (data.location.length > 150) return { error: "Location is too long." };
    if (!data.make || data.make.length > 80 || !data.model || data.model.length > 80) {
        return { error: "Enter a make and model (up to 80 characters each)." };
    }
    if (!Number.isInteger(data.year) || data.year < 1900 || data.year > currentYear + 1) {
        return { error: `Year must be between 1900 and ${currentYear + 1}.` };
    }
    if (!getText(formData, "mileage") || !Number.isInteger(data.mileage) || data.mileage < 0) {
        return { error: "Mileage must be a non-negative whole number." };
    }
    if (!validEnum(data.fuelType, FUEL_TYPES)) return { error: "Select a valid fuel type." };
    if (!validEnum(data.transmission, TRANSMISSIONS)) return { error: "Select a valid transmission." };
    if (!validEnum(data.bodyType, BODY_TYPES)) return { error: "Select a valid body type." };
    if (!validEnum(data.condition, CONDITIONS)) return { error: "Select a valid condition." };
    if (!Number.isFinite(data.askingPrice) || data.askingPrice <= 0) {
        return { error: "Asking price must be greater than zero." };
    }
    if (data.description.length < 10 || data.description.length > 2000) {
        return { error: "Description must be between 10 and 2,000 characters." };
    }
    if (data.registrationNumber.length > 30 || data.vin.length > 50) {
        return { error: "Registration number or VIN is too long." };
    }
    if (
        data.engineCc &&
        (!Number.isInteger(Number(data.engineCc)) ||
            Number(data.engineCc) < 0 ||
            Number(data.engineCc) > 20000)
    ) {
        return { error: "Engine CC must be between 0 and 20,000." };
    }
    if (data.exteriorColour.length > 50 || data.trim.length > 80) {
        return { error: "Exterior colour or trim is too long." };
    }

    return { data };
}

async function getIpFingerprint() {
    const secret =
        process.env.SUBMISSION_RATE_LIMIT_SECRET ||
        process.env.ENQUIRY_RATE_LIMIT_SECRET ||
        process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!secret) throw new Error("Missing submission rate-limit secret");

    const requestHeaders = await headers();
    const rawIp =
        requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        requestHeaders.get("x-real-ip") ||
        "unknown";
    return createHmac("sha256", secret).update(rawIp).digest("hex").slice(0, 32);
}

async function isValidCorrectionToken(token: string, submissionId?: string) {
    const supabase = createAdminClient();
    const { data, error } = await supabase.rpc("validate_correction_token", {
        p_token: token,
    });
    if (error || !data || data.valid !== true) return false;
    return !submissionId || data.submission_id === submissionId;
}

function hasExpectedImageSignature(fileType: string, bytes: Uint8Array) {
    if (fileType === "image/jpeg") {
        return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    }
    if (fileType === "image/png") {
        return bytes.length >= 8 &&
            bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
            bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
    }
    if (fileType === "image/webp") {
        return bytes.length >= 12 &&
            String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
            String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
    }
    return false;
}

export async function submitOwnerVehicleAction(
    formData: FormData,
): Promise<PublicActionResult> {
    try {
        const idempotencyKey = getText(formData, "idempotencyKey");
        const honeypot = getText(formData, "honeypot");
        const startedAt = Number(getText(formData, "formStartTime"));

        if (!UUID_V4_PATTERN.test(idempotencyKey)) {
            return { success: false, error: "Refresh the page and try again." };
        }
        if (honeypot) return { success: false, error: "We could not accept this submission." };
        if (!Number.isFinite(startedAt) || startedAt <= 0 || Date.now() - startedAt < 3000) {
            return { success: false, error: "Please review the form before submitting." };
        }

        const validation = validateSubmission(formData);
        if ("error" in validation) return { success: false, error: validation.error };

        const data = validation.data;
        const supabase = createAdminClient();
        const ipFingerprint = await getIpFingerprint();
        const { data: allowed, error: rateLimitError } = await supabase.rpc(
            "check_enquiry_rate_limit",
            {
                p_ip_fingerprint: ipFingerprint,
                p_max_attempts: 5,
                p_window_minutes: 60,
            },
        );
        if (rateLimitError) {
            console.error("Owner submission rate-limit check failed:", rateLimitError.message);
            return { success: false, error: "Submissions are temporarily unavailable. Please try again later." };
        }
        if (!allowed) {
            return { success: false, error: "Too many submissions. Please try again later." };
        }

        const { data: result, error } = await supabase.rpc("create_owner_submission", {
            p_full_name: data.fullName,
            p_phone: data.phone,
            p_email: data.email || null,
            p_location: data.location || null,
            p_make: data.make,
            p_model: data.model,
            p_year: data.year,
            p_mileage: data.mileage,
            p_fuel_type: data.fuelType,
            p_transmission: data.transmission,
            p_body_type: data.bodyType,
            p_condition: data.condition,
            p_asking_price: data.askingPrice,
            p_description: data.description,
            p_registration_number: data.registrationNumber || null,
            p_vin: data.vin || null,
            p_engine_cc: data.engineCc ? Number(data.engineCc) : null,
            p_exterior_colour: data.exteriorColour || null,
            p_trim: data.trim || null,
            p_idempotency_key: idempotencyKey,
            p_ip_fingerprint: ipFingerprint,
        });

        if (error) {
            console.error("Owner submission RPC failed:", error.message);
            return { success: false, error: "We could not submit your vehicle. Please try again." };
        }

        const submissionId = typeof result?.submission_id === "string" ? result.submission_id : "";
        const submissionCode = typeof result?.submission_code === "string" ? result.submission_code : "";
        if (!UUID_V4_PATTERN.test(submissionId) || !submissionCode) {
            console.error("Owner submission RPC returned an invalid result.");
            return { success: false, error: "We could not confirm your submission. Please contact our team." };
        }

        return { success: true, submissionId, submissionCode };
    } catch (error) {
        console.error("Owner vehicle submission failed:", error);
        return { success: false, error: "We could not submit your vehicle. Please try again." };
    }
}

export async function uploadSubmissionImageAction(
    formData: FormData,
): Promise<PublicActionResult> {
    const submissionId = getText(formData, "submissionId");
    const file = formData.get("file");
    const correctionToken = getText(formData, "correctionToken");
    if (!UUID_V4_PATTERN.test(submissionId) || !(file instanceof File) || file.size === 0) {
        return { success: false, error: "Choose a valid image to upload." };
    }
    const extension = IMAGE_TYPES.get(file.type);
    if (!extension || file.size > MAX_IMAGE_SIZE) {
        return { success: false, error: "Images must be JPG, PNG, or WebP and no larger than 5 MB." };
    }
    if (!hasExpectedImageSignature(file.type, new Uint8Array(await file.slice(0, 12).arrayBuffer()))) {
        return { success: false, error: "The selected file is not a valid image." };
    }

    const supabase = createAdminClient();
    const { data: submission, error: submissionError } = await supabase
        .from("owner_listing_submissions")
        .select("id, status, year, make, model")
        .eq("id", submissionId)
        .maybeSingle();
    if (submissionError || !submission) {
        return { success: false, error: "Submission is unavailable for photo upload." };
    }
    if (correctionToken) {
        if (!(await isValidCorrectionToken(correctionToken, submissionId)) || submission.status !== "changes_requested") {
            return { success: false, error: "This correction link is invalid or expired." };
        }
    } else if (submission.status !== "submitted") {
        return { success: false, error: "Submission is unavailable for photo upload." };
    }

    const { count, error: countError } = await supabase
        .from("owner_submission_images")
        .select("id", { count: "exact", head: true })
        .eq("submission_id", submissionId);
    if (countError) {
        console.error("Submission image count failed:", countError.message);
        return { success: false, error: "Could not upload this image. Please try again." };
    }
    if ((count || 0) >= MAX_IMAGES) {
        return { success: false, error: "A submission can have no more than 10 photos." };
    }

    const storagePath = `submissions/${submissionId}/${randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage
        .from("private-submissions")
        .upload(storagePath, file, {
            contentType: file.type,
            cacheControl: "3600",
            upsert: false,
        });
    if (uploadError) {
        console.error("Submission image upload failed:", uploadError.message);
        return { success: false, error: "Could not upload this image. Please try again." };
    }

    const { data: image, error: imageError } = await supabase
        .from("owner_submission_images")
        .insert({
            submission_id: submissionId,
            storage_path: storagePath,
            alt_text: `${submission.year || ""} ${submission.make} ${submission.model}`.trim(),
            display_order: count || 0,
            is_cover: (count || 0) === 0,
        })
        .select("id")
        .single();

    if (imageError || !image) {
        console.error("Submission image record creation failed:", imageError?.message);
        const { error: cleanupError } = await supabase.storage
            .from("private-submissions")
            .remove([storagePath]);
        if (cleanupError) console.error("Submission image cleanup failed:", cleanupError.message);
        return { success: false, error: "Could not save this image. Please try again." };
    }

    return { success: true, imageId: image.id };
}

export async function correctOwnerVehicleAction(
    formData: FormData,
): Promise<PublicActionResult> {
    const token = getText(formData, "correctionToken");
    if (!/^[0-9a-f]{32}$/i.test(token)) {
        return { success: false, error: "This correction link is invalid or expired." };
    }
    if (getText(formData, "honeypot")) {
        return { success: false, error: "We could not accept this correction." };
    }
    const startedAt = Number(getText(formData, "formStartTime"));
    if (!Number.isFinite(startedAt) || startedAt <= 0 || Date.now() - startedAt < 3000) {
        return { success: false, error: "Please review your corrections before submitting." };
    }
    const supabase = createAdminClient();
    const { data: tokenResult, error: tokenError } = await supabase.rpc(
        "validate_correction_token",
        { p_token: token },
    );
    if (tokenError || !tokenResult?.valid || typeof tokenResult.submission_id !== "string") {
        return { success: false, error: "This correction link is invalid or expired." };
    }

    const validation = validateSubmission(formData);
    if ("error" in validation) return { success: false, error: validation.error };
    const data = validation.data;
    const ipFingerprint = await getIpFingerprint();
    const { data: rateAllowed, error: rateError } = await supabase.rpc(
        "check_enquiry_rate_limit",
        {
            p_ip_fingerprint: ipFingerprint,
            p_max_attempts: 5,
            p_window_minutes: 60,
        },
    );
    if (rateError) {
        console.error("Correction rate-limit check failed:", rateError.message);
        return { success: false, error: "Corrections are temporarily unavailable." };
    }
    if (!rateAllowed) {
        return { success: false, error: "Too many correction attempts. Please try again later." };
    }

    const { data: submission, error: getError } = await supabase
        .from("owner_listing_submissions")
        .select("owner_contact_id")
        .eq("id", tokenResult.submission_id)
        .eq("status", "changes_requested")
        .maybeSingle();
    if (getError || !submission) {
        return { success: false, error: "This submission is no longer available for correction." };
    }

    const { data: previousContact, error: previousContactError } = await supabase
        .from("contacts")
        .select("full_name, phone, email, location_text")
        .eq("id", submission.owner_contact_id)
        .maybeSingle();
    if (previousContactError || !previousContact) {
        return { success: false, error: "Could not load the owner contact for correction." };
    }

    const { error: contactError } = await supabase
        .from("contacts")
        .update({
            full_name: data.fullName,
            phone: data.phone,
            email: data.email || null,
            location_text: data.location || null,
        })
        .eq("id", submission.owner_contact_id);
    if (contactError) {
        console.error("Correction contact update failed:", contactError.message);
        return { success: false, error: "Could not save your corrections. Please try again." };
    }

    const { data: updated, error: updateError } = await supabase
        .from("owner_listing_submissions")
        .update({
            make: data.make,
            model: data.model,
            year: data.year,
            mileage: data.mileage,
            mileage_unit: "km",
            fuel_type: data.fuelType,
            transmission: data.transmission,
            body_type: data.bodyType,
            condition: data.condition,
            asking_price: data.askingPrice,
            description: data.description,
            registration_number: data.registrationNumber || null,
            vin: data.vin || null,
            engine_cc: data.engineCc ? Number(data.engineCc) : null,
            exterior_colour: data.exteriorColour || null,
            trim: data.trim || null,
            status: "submitted",
            updated_at: new Date().toISOString(),
        })
        .eq("id", tokenResult.submission_id)
        .eq("status", "changes_requested")
        .select("id")
        .maybeSingle();
    if (updateError || !updated) {
        console.error("Correction submission update failed:", updateError?.message);
        const { error: rollbackError } = await supabase
            .from("contacts")
            .update(previousContact)
            .eq("id", submission.owner_contact_id);
        if (rollbackError) console.error("Correction contact rollback failed:", rollbackError.message);
        return { success: false, error: "Could not save your corrections. Please try again." };
    }

    const { error: usedError } = await supabase.rpc("mark_correction_token_used", {
        p_token: token,
    });
    if (usedError) {
        console.error("Correction token invalidation failed:", usedError.message);
    }

    const { error: auditError } = await supabase.from("activity_logs").insert({
        actor_admin_id: null,
        action: "owner_submission.corrected",
        entity_type: "owner_listing_submissions",
        entity_id: updated.id,
        description: "Owner resubmitted a corrected vehicle listing.",
    });
    if (auditError) console.error("Owner correction audit log failed:", auditError.message);

    return { success: true };
}

export async function withdrawOwnerSubmissionAction(
    formData: FormData,
): Promise<PublicActionResult> {
    const token = getText(formData, "correctionToken");
    if (!/^[0-9a-f]{32}$/i.test(token)) {
        return { success: false, error: "This correction link is invalid or expired." };
    }

    const supabase = createAdminClient();
    const { data: tokenResult, error: tokenError } = await supabase.rpc(
        "validate_correction_token",
        { p_token: token },
    );
    if (tokenError || !tokenResult?.valid || typeof tokenResult.submission_id !== "string") {
        return { success: false, error: "This correction link is invalid or expired." };
    }

    const { data: withdrawn, error: updateError } = await supabase
        .from("owner_listing_submissions")
        .update({ status: "withdrawn", updated_at: new Date().toISOString() })
        .eq("id", tokenResult.submission_id)
        .eq("status", "changes_requested")
        .select("id")
        .maybeSingle();
    if (updateError || !withdrawn) {
        return { success: false, error: "This submission can no longer be withdrawn." };
    }

    const { error: usedError } = await supabase.rpc("mark_correction_token_used", {
        p_token: token,
    });
    if (usedError) console.error("Withdrawal correction token invalidation failed:", usedError.message);
    const { error: auditError } = await supabase.from("activity_logs").insert({
        actor_admin_id: null,
        action: "owner_submission.withdrawn",
        entity_type: "owner_listing_submissions",
        entity_id: withdrawn.id,
        description: "Owner withdrew a vehicle listing submission.",
    });
    if (auditError) console.error("Owner withdrawal audit log failed:", auditError.message);

    return { success: true };
}
