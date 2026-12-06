import { createAdminClient } from "@/lib/supabase/admin";
import { createHash, createHmac } from "crypto";
import { headers } from "next/headers";

const RATE_LIMIT_SECRET =
  process.env.ENQUIRY_RATE_LIMIT_SECRET || "change-this-secret-in-production";
const MAX_ATTEMPTS_PER_HOUR = 5;

export interface EnquirySubmissionInput {
  vehicleId: string;
  fullName: string;
  phone: string;
  email?: string;
  message: string;
  honeypot: string;
  formStartTime: number;
  idempotencyKey: string;
}

export interface EnquirySubmissionResult {
  success: boolean;
  enquiryCode?: string;
  error?: string;
}

// Get client IP fingerprint (HMAC-hashed, never raw IP)
async function getClientIpFingerprint(): Promise<string> {
  const headersList = await headers();

  // Use x-forwarded-for if available (common in production), fallback to IP
  const forwarded = headersList.get("x-forwarded-for");
  const rawIp =
    forwarded?.split(",")[0]?.trim() ||
    headersList.get("x-real-ip") ||
    "unknown";

  // HMAC-SHA256 with dedicated secret - never expose raw IP
  return createHmac("sha256", RATE_LIMIT_SECRET)
    .update(rawIp)
    .digest("hex")
    .substring(0, 32);
}

// Validate input
// Validate input
function validateSubmission(input: EnquirySubmissionInput): string | null {
  console.log("Honeypot value:", JSON.stringify(input.honeypot));
  console.log("All input:", {
    hasVehicleId: !!input.vehicleId,
    hasFullName: !!input.fullName,
    hasPhone: !!input.phone,
    hasEmail: !!input.email,
    hasMessage: !!input.message,
    honeypot: input.honeypot,
    formStartTime: input.formStartTime,
    hasIdempotencyKey: !!input.idempotencyKey,
  });

  if (!input.vehicleId || typeof input.vehicleId !== "string") {
    return "Invalid vehicle reference";
  }

  if (!input.fullName || typeof input.fullName !== "string") {
    return "Full name is required";
  }

  if (input.fullName.trim().length < 2 || input.fullName.trim().length > 100) {
    return "Full name must be between 2 and 100 characters";
  }

  if (!input.phone || typeof input.phone !== "string") {
    return "Phone number is required";
  }

  // Kenyan phone validation: +254XXXXXXXXX or 0XXXXXXXXX
  const phoneRegex = /^(\+254|0)[17]\d{8}$/;
  if (!phoneRegex.test(input.phone.trim())) {
    return "Please enter a valid Kenyan phone number";
  }

  if (input.email && input.email.trim() !== "") {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(input.email.trim())) {
      return "Please enter a valid email address";
    }
    if (input.email.trim().length > 254) {
      return "Email address is too long";
    }
  }

  if (!input.message || typeof input.message !== "string") {
    return "Message is required";
  }

  if (input.message.trim().length < 10 || input.message.trim().length > 2000) {
    return "Message must be between 10 and 2000 characters";
  }

  // Honeypot check - must be empty
  if (input.honeypot && input.honeypot.trim() !== "") {
    console.log("HONEYPOT TRIGGERED:", input.honeypot);
    return "Submission rejected";
  }

  // Timing check (minimum 2 seconds to fill form)
  const elapsedMs = Date.now() - input.formStartTime;
  if (elapsedMs < 2000) {
    return "Please complete the form more carefully";
  }

  // Idempotency key validation
  if (!input.idempotencyKey || typeof input.idempotencyKey !== "string") {
    return "Invalid submission token";
  }

  // UUID format check
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(input.idempotencyKey)) {
    return "Invalid submission token";
  }

  return null;
}

export async function submitPublicEnquiry(
  input: EnquirySubmissionInput,
): Promise<EnquirySubmissionResult> {
  // 1. Validate input
  const validationError = validateSubmission(input);
  if (validationError) {
    return { success: false, error: validationError };
  }

  try {
    const supabase = createAdminClient();
    const ipFingerprint = await getClientIpFingerprint();

    // 2. Check rate limit
    const { data: rateLimitOk, error: rateLimitError } = await supabase.rpc(
      "check_enquiry_rate_limit",
      {
        p_ip_fingerprint: ipFingerprint,
        p_max_attempts: MAX_ATTEMPTS_PER_HOUR,
        p_window_minutes: 60,
      },
    );

    if (rateLimitError) {
      console.error("Rate limit check failed:", rateLimitError);
      return { success: false, error: "Please try again later" };
    }

    if (!rateLimitOk) {
      return {
        success: false,
        error: "Too many enquiries submitted. Please try again later.",
      };
    }

    // 3. Submit enquiry atomically (attempt record created inside RPC)
    const { data, error } = await supabase.rpc("submit_public_enquiry", {
      p_vehicle_id: input.vehicleId,
      p_full_name: input.fullName.trim(),
      p_phone: input.phone.trim(),
      p_email: input.email?.trim() || null,
      p_message: input.message.trim(),
      p_idempotency_key: input.idempotencyKey,
      p_ip_fingerprint: ipFingerprint,
    });

    if (error) {
      console.error("Enquiry submission failed:", error);

      // Map database errors to user-friendly messages
      if (error.message.includes("not found")) {
        return { success: false, error: "This vehicle is no longer available" };
      }
      if (error.message.includes("not available")) {
        return {
          success: false,
          error: "This vehicle is no longer accepting enquiries",
        };
      }

      return {
        success: false,
        error: "Failed to submit enquiry. Please try again.",
      };
    }

    return {
      success: true,
      enquiryCode: data?.enquiry_code,
    };
  } catch (err) {
    console.error("Enquiry submission error:", err);
    return { success: false, error: "An unexpected error occurred" };
  }
}
