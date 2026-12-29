"use server";

import { createHmac } from "crypto";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import {
    IMPORT_BODY_TYPES,
    IMPORT_CONDITIONS,
    IMPORT_CURRENCIES,
    IMPORT_FUEL_TYPES,
    IMPORT_TRANSMISSIONS,
} from "@/lib/import-requests";

const UUID_V4_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PHONE_PATTERN = /^(\+254|0)[17]\d{8}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ImportRequestResult = {
    success: boolean;
    error?: string;
    requestCode?: string;
};

function getText(formData: FormData, key: string) {
    const value = formData.get(key);
    return typeof value === "string" ? value.trim() : "";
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

function normalizePhone(value: string) {
    return value.startsWith("0") ? `+254${value.slice(1)}` : value;
}

function validEnumValue(
    value: string,
    options: readonly { value: string }[],
): boolean {
    return options.some((option) => option.value === value);
}

function optionalInteger(
    raw: string,
    min: number,
    max: number,
): number | null | undefined {
    if (!raw) return null;
    const num = Number(raw);
    if (!Number.isInteger(num) || num < min || num > max) return undefined;
    return num;
}

function optionalAmount(raw: string): number | null | undefined {
    if (!raw) return null;
    const num = Number(raw);
    if (!Number.isFinite(num) || num < 0 || num > 1_000_000_000_000) {
        return undefined;
    }
    return num;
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

function validateImportRequest(formData: FormData) {
    const currentYear = new Date().getFullYear();

    const fullName = escapeText(getText(formData, "fullName"));
    const phone = getText(formData, "phone");
    const whatsapp = getText(formData, "whatsapp");
    const email = escapeText(getText(formData, "email"));
    const location = escapeText(getText(formData, "location"));
    const make = escapeText(getText(formData, "make"));
    const model = escapeText(getText(formData, "model"));
    const year = optionalInteger(getText(formData, "year"), 1900, currentYear + 1);
    const minYear = optionalInteger(getText(formData, "minYear"), 1900, currentYear + 1);
    const maxYear = optionalInteger(getText(formData, "maxYear"), 1900, currentYear + 1);
    const bodyType = getText(formData, "bodyType");
    const transmission = getText(formData, "transmission");
    const fuelType = getText(formData, "fuelType");
    const condition = getText(formData, "condition");
    const budgetMin = optionalAmount(getText(formData, "budgetMin"));
    const budgetMax = optionalAmount(getText(formData, "budgetMax"));
    const currency = getText(formData, "currency") || "KES";
    const requirements = escapeText(getText(formData, "requirements"));

    if (fullName.length < 2 || fullName.length > 100) {
        return { error: "Enter your full name (2 to 100 characters)." };
    }
    if (!PHONE_PATTERN.test(phone)) {
        return { error: "Enter a valid Kenyan phone number." };
    }
    if (whatsapp && !PHONE_PATTERN.test(whatsapp)) {
        return { error: "Enter a valid Kenyan WhatsApp number." };
    }
    if (email && (email.length > 254 || !EMAIL_PATTERN.test(email))) {
        return { error: "Enter a valid email address." };
    }
    if (location.length > 150) {
        return { error: "Location is too long." };
    }
    if (!make || make.length > 80 || !model || model.length > 80) {
        return { error: "Enter a make and model (up to 80 characters each)." };
    }
    if (year === undefined || minYear === undefined || maxYear === undefined) {
        return { error: `Year must be between 1900 and ${currentYear + 1}.` };
    }
    if (minYear !== null && maxYear !== null && minYear > maxYear) {
        return { error: "The 'from' year must not be after the 'to' year." };
    }
    if (bodyType && !validEnumValue(bodyType, IMPORT_BODY_TYPES)) {
        return { error: "Select a valid body style." };
    }
    if (transmission && !validEnumValue(transmission, IMPORT_TRANSMISSIONS)) {
        return { error: "Select a valid transmission." };
    }
    if (fuelType && !validEnumValue(fuelType, IMPORT_FUEL_TYPES)) {
        return { error: "Select a valid fuel type." };
    }
    if (condition && !validEnumValue(condition, IMPORT_CONDITIONS)) {
        return { error: "Select a valid condition." };
    }
    if (budgetMin === undefined || budgetMax === undefined) {
        return { error: "Budget must be a valid positive amount." };
    }
    if (budgetMin !== null && budgetMax !== null && budgetMin > budgetMax) {
        return { error: "Minimum budget must not exceed maximum budget." };
    }
    if (!(IMPORT_CURRENCIES as readonly string[]).includes(currency)) {
        return { error: "Select a valid currency." };
    }
    if (requirements.length > 2000) {
        return { error: "Additional requirements must be under 2,000 characters." };
    }

    // An exact year takes precedence over a range.
    const effectiveMinYear = year !== null ? year : minYear;
    const effectiveMaxYear = year !== null ? year : maxYear;

    return {
        data: {
            fullName,
            phone: normalizePhone(phone),
            whatsapp: whatsapp ? normalizePhone(whatsapp) : null,
            email: email || null,
            location: location || null,
            make,
            model,
            minYear: effectiveMinYear,
            maxYear: effectiveMaxYear,
            bodyType: bodyType || null,
            transmission: transmission || null,
            fuelType: fuelType || null,
            condition: condition || null,
            budgetMin,
            budgetMax,
            currency,
            requirements: requirements || null,
        },
    };
}

export async function submitImportRequestAction(
    formData: FormData,
): Promise<ImportRequestResult> {
    try {
        const idempotencyKey = getText(formData, "idempotencyKey");
        const honeypot = getText(formData, "honeypot");
        const startedAt = Number(getText(formData, "formStartTime"));

        if (!UUID_V4_PATTERN.test(idempotencyKey)) {
            return { success: false, error: "Refresh the page and try again." };
        }
        if (honeypot) {
            return { success: false, error: "We could not accept this request." };
        }
        if (!Number.isFinite(startedAt) || startedAt <= 0 || Date.now() - startedAt < 3000) {
            return { success: false, error: "Please review the form before submitting." };
        }

        const validation = validateImportRequest(formData);
        if ("error" in validation) {
            return { success: false, error: validation.error };
        }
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
            console.error("Import request rate-limit check failed:", rateLimitError.message);
            return { success: false, error: "Requests are temporarily unavailable. Please try again later." };
        }
        if (!allowed) {
            return { success: false, error: "Too many requests submitted. Please try again later." };
        }

        const { data: result, error } = await supabase.rpc("create_import_request", {
            p_full_name: data.fullName,
            p_phone: data.phone,
            p_whatsapp: data.whatsapp,
            p_email: data.email,
            p_location: data.location,
            p_make: data.make,
            p_model: data.model,
            p_min_year: data.minYear,
            p_max_year: data.maxYear,
            p_body_type: data.bodyType,
            p_transmission: data.transmission,
            p_fuel_type: data.fuelType,
            p_condition: data.condition,
            p_budget_min: data.budgetMin,
            p_budget_max: data.budgetMax,
            p_currency: data.currency,
            p_requirements: data.requirements,
            p_idempotency_key: idempotencyKey,
            p_ip_fingerprint: ipFingerprint,
        });

        if (error) {
            console.error("Import request RPC failed:", error.message);
            return { success: false, error: "We could not submit your request. Please try again." };
        }

        const requestCode =
            result && typeof result === "object" && "request_code" in result
                ? String(result.request_code)
                : "";
        if (!requestCode) {
            console.error("Import request RPC returned an invalid result.");
            return { success: false, error: "We could not confirm your request. Please contact our team." };
        }

        return { success: true, requestCode };
    } catch (error) {
        console.error("Import request submission failed:", error);
        return { success: false, error: "We could not submit your request. Please try again." };
    }
}
