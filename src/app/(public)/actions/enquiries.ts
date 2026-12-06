"use server";

import { submitPublicEnquiry } from "@/lib/public-enquiries";
import { createClient } from "@/lib/supabase/server";

export async function submitPublicEnquiryAction(formData: FormData) {
  try {
    const vehicleId = formData.get("vehicleId") as string;
    const fullName = formData.get("fullName") as string;
    const phone = formData.get("phone") as string;
    const email = formData.get("email") as string;
    const message = formData.get("message") as string;
    const honeypot = formData.get("honeypot") as string;
    const formStartTime = Number(formData.get("formStartTime"));
    const idempotencyKey = formData.get("idempotencyKey") as string;

    // Verify vehicle is still published (server-side check)
    const supabase = await createClient();
    const { data: vehicle, error } = await supabase
      .from("public_vehicles")
      .select("id, listing_status")
      .eq("id", vehicleId)
      .eq("listing_status", "published")
      .single();

    if (error || !vehicle) {
      return {
        success: false,
        error: "This vehicle is no longer available for enquiries",
      };
    }

    const result = await submitPublicEnquiry({
      vehicleId,
      fullName,
      phone,
      email,
      message,
      honeypot,
      formStartTime,
      idempotencyKey,
    });

    if (result.success) {
      return {
        success: true,
        enquiryCode: result.enquiryCode,
      };
    }

    return {
      success: false,
      error: result.error || "Failed to submit enquiry",
    };
  } catch (err) {
    console.error("Enquiry action error:", err);
    return {
      success: false,
      error: "An unexpected error occurred",
    };
  }
}
