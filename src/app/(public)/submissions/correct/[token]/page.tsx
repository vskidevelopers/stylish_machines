import CorrectionForm from "@/components/public/CorrectionForm";
import { createAdminClient } from "@/lib/supabase/admin";

export const instant = false;

type CorrectionPageProps = {
    params: Promise<{ token: string }>;
};

const TOKEN_PATTERN = /^[0-9a-f]{32}$/i;

export default async function SubmissionCorrectionPage({ params }: CorrectionPageProps) {
    const { token } = await params;
    if (!TOKEN_PATTERN.test(token)) {
        return <InvalidCorrectionLink />;
    }

    const supabase = createAdminClient();
    const { data: tokenResult, error: tokenError } = await supabase.rpc(
        "validate_correction_token",
        { p_token: token },
    );
    if (tokenError) {
        console.error("Correction token validation failed:", tokenError.message);
        return <InvalidCorrectionLink />;
    }
    if (!tokenResult?.valid || typeof tokenResult.submission_id !== "string") {
        return <InvalidCorrectionLink />;
    }

    const submissionId = tokenResult.submission_id;
    const { data: submission, error: submissionError } = await supabase
        .from("staff_admin_submissions")
        .select("*")
        .eq("id", submissionId)
        .eq("status", "changes_requested")
        .maybeSingle();
    if (submissionError) {
        console.error("Correction submission could not be loaded:", submissionError.message);
        return <InvalidCorrectionLink />;
    }
    if (!submission) return <InvalidCorrectionLink />;

    const [contactResult, imageResult, identityResult] = await Promise.all([
        submission.owner_contact_id
            ? supabase
                .from("contacts")
                .select("full_name, phone, email, location_text")
                .eq("id", submission.owner_contact_id)
                .maybeSingle()
            : Promise.resolve({ data: null, error: null }),
        supabase
            .from("owner_submission_images")
            .select("id", { count: "exact", head: true })
            .eq("submission_id", submissionId),
        supabase.rpc("rpc_get_submission_identity_details", { p_submission_id: submissionId }),
    ]);
    if (contactResult.error) console.error("Correction owner details could not be loaded:", contactResult.error.message);
    if (imageResult.error) console.error("Correction image count could not be loaded:", imageResult.error.message);
    const contact = contactResult.data;
    if (identityResult.error) console.error("Correction identity details could not be loaded:", identityResult.error.message);
    const identity = identityResult.data?.[0];

    return (
        <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
            <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">
                    Submission {submission.submission_code}
                </p>
                <h1 className="mt-2 text-3xl font-bold text-gray-900">Update your submission</h1>
                <p className="mt-3 text-gray-600">
                    Make the requested changes and resubmit for review. This secure link can only be used once and expires after seven days.
                </p>
            </div>
            <CorrectionForm
                token={token}
                submissionId={submissionId}
                submissionCode={submission.submission_code || ""}
                uploadedImageCount={imageResult.count || 0}
                owner={{
                    fullName: contact?.full_name || "",
                    phone: contact?.phone || "",
                    email: contact?.email || "",
                    location: contact?.location_text || "",
                }}
                vehicle={{
                    make: submission.make || "",
                    model: submission.model || "",
                    year: submission.year || 1900,
                    mileage: submission.mileage || 0,
                    fuelType: submission.fuel_type || "other",
                    transmission: submission.transmission || "other",
                    bodyType: submission.body_type || "other",
                    condition: submission.condition || "used",
                    askingPrice: submission.asking_price || 1,
                    description: submission.description || "",
                    registrationNumber: identity?.registration_number || "",
                    vin: identity?.vin || "",
                    engineCc: submission.engine_cc,
                    exteriorColour: submission.exterior_colour || "",
                    trim: submission.trim || "",
                }}
                reviewNotes={submission.review_notes || "Please review the vehicle details and update any requested information."}
            />
        </div>
    );
}

function InvalidCorrectionLink() {
    return (
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
            <h1 className="text-2xl font-bold text-gray-900">Correction link unavailable</h1>
            <p className="mt-3 text-gray-600">
                This link may have expired, already been used, or no longer be valid. Contact Stylish Motors for assistance.
            </p>
        </div>
    );
}
