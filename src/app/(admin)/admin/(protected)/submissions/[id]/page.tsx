import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PaymentEvidenceUpload from "@/components/admin/submissions/PaymentEvidenceUpload";
import SubmissionActions from "@/components/admin/submissions/SubmissionActions";
import { requireAdminUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export const instant = false;

type SubmissionDetailPageProps = {
    params: Promise<{ id: string }>;
};

const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function LabelValue({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</dt>
            <dd className="mt-1 whitespace-pre-wrap text-sm text-gray-900">
                {children === null || children === undefined || children === "" ? "—" : children}
            </dd>
        </div>
    );
}

function formatPrice(amount: number | null, currency: string | null) {
    if (amount === null) return "—";
    try {
        return new Intl.NumberFormat("en-KE", {
            style: "currency",
            currency: currency || "KES",
            maximumFractionDigits: 0,
        }).format(Number(amount));
    } catch {
        return `${currency || "KES"} ${Number(amount).toLocaleString("en-KE")}`;
    }
}

export default async function SubmissionDetailPage({ params }: SubmissionDetailPageProps) {
    const admin = await requireAdminUser();
    const { id } = await params;
    if (!UUID_PATTERN.test(id)) notFound();

    const supabase = createAdminClient();
    const { data: submission, error: submissionError } = await supabase
        .from("staff_admin_submissions")
        .select("*")
        .eq("id", id)
        .maybeSingle();
    if (submissionError) {
        console.error("Could not load owner submission:", submissionError.message);
        notFound();
    }
    if (!submission) notFound();

    const [contactResult, imageResult, paymentResult, identityResult] = await Promise.all([
        submission.owner_contact_id
            ? supabase
                .from("contacts")
                .select("id, full_name, phone, email, location_text")
                .eq("id", submission.owner_contact_id)
                .maybeSingle()
            : Promise.resolve({ data: null, error: null }),
        supabase
            .from("owner_submission_images")
            .select("id, alt_text, display_order, is_cover")
            .eq("submission_id", id)
            .order("display_order", { ascending: true }),
        supabase
            .from("staff_admin_payments")
            .select("*")
            .eq("submission_id", id)
            .maybeSingle(),
        supabase.rpc("rpc_get_submission_identity_details", { p_submission_id: id }),
    ]);

    if (contactResult.error) console.error("Could not load submission owner:", contactResult.error.message);
    if (imageResult.error) console.error("Could not load submission images:", imageResult.error.message);
    if (paymentResult.error) console.error("Could not load submission payment:", paymentResult.error.message);
    if (identityResult.error) console.error("Could not load sensitive submission details:", identityResult.error.message);

    const contact = contactResult.data;
    const images = imageResult.data || [];
    const payment = paymentResult.data;
    const identity = identityResult.data?.[0];
    const status = submission.status || "unknown";
    const statusColor =
        status === "published" || status === "ready_to_publish"
            ? "bg-green-100 text-green-800"
            : status === "rejected" || status === "withdrawn"
                ? "bg-red-100 text-red-800"
                : status === "changes_requested" || status === "payment_pending_confirmation"
                    ? "bg-amber-100 text-amber-800"
                    : "bg-indigo-100 text-indigo-800";

    return (
        <div className="space-y-6">
            <Link href="/admin/submissions" className="text-sm font-medium text-indigo-600 hover:text-indigo-800">
                ← Back to submissions
            </Link>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">{submission.submission_code}</h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Received {submission.created_at ? new Date(submission.created_at).toLocaleString() : "—"}
                    </p>
                </div>
                <span className={`inline-flex w-fit rounded-full px-3 py-1 text-sm font-medium ${statusColor}`}>
                    {status.replaceAll("_", " ")}
                </span>
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                <div className="space-y-6 xl:col-span-2">
                    <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                        <h2 className="mb-5 text-lg font-semibold text-gray-900">Vehicle details</h2>
                        <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <LabelValue label="Make">{submission.make}</LabelValue>
                            <LabelValue label="Model">{submission.model}</LabelValue>
                            <LabelValue label="Year">{submission.year}</LabelValue>
                            <LabelValue label="Mileage">{submission.mileage !== null ? `${submission.mileage.toLocaleString()} ${submission.mileage_unit || "km"}` : "—"}</LabelValue>
                            <LabelValue label="Fuel type">{submission.fuel_type?.replaceAll("_", " ")}</LabelValue>
                            <LabelValue label="Transmission">{submission.transmission?.replaceAll("_", " ")}</LabelValue>
                            <LabelValue label="Body type">{submission.body_type}</LabelValue>
                            <LabelValue label="Condition">{submission.condition}</LabelValue>
                            <LabelValue label="Asking price">{formatPrice(submission.asking_price, submission.currency)}</LabelValue>
                            <LabelValue label="Engine CC">{submission.engine_cc}</LabelValue>
                            <LabelValue label="Exterior colour">{submission.exterior_colour}</LabelValue>
                            <LabelValue label="Trim">{submission.trim}</LabelValue>
                            <LabelValue label="Registration number">{identity?.registration_number}</LabelValue>
                            <LabelValue label="VIN">{identity?.vin}</LabelValue>
                            <div className="sm:col-span-2">
                                <LabelValue label="Description">{submission.description}</LabelValue>
                            </div>
                        </dl>
                    </section>

                    <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                        <h2 className="mb-4 text-lg font-semibold text-gray-900">Vehicle images</h2>
                        {images.length ? (
                            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                {images.map((image) => (
                                    <li key={image.id} className="overflow-hidden rounded-lg border border-gray-200">
                                        <a
                                            href={`/api/submission-image?submission_id=${encodeURIComponent(id)}&image_id=${encodeURIComponent(image.id)}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="block"
                                        >
                                            <div className="relative aspect-[4/3] bg-gray-100">
                                                <Image
                                                    src={`/api/submission-image?submission_id=${encodeURIComponent(id)}&image_id=${encodeURIComponent(image.id)}`}
                                                    alt={image.alt_text || "Submitted vehicle"}
                                                    fill
                                                    unoptimized
                                                    sizes="(max-width: 640px) 50vw, 33vw"
                                                    className="object-cover"
                                                />
                                            </div>
                                            <p className="p-2 text-xs text-gray-600">
                                                {image.is_cover ? "Cover photo" : `Photo ${image.display_order + 1}`}
                                            </p>
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm text-gray-500">No photos have been uploaded.</p>
                        )}
                    </section>

                    <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                        <h2 className="mb-2 text-lg font-semibold text-gray-900">Review notes</h2>
                        <p className="whitespace-pre-wrap text-sm text-gray-700">
                            {submission.review_notes || "No review notes."}
                        </p>
                    </section>
                </div>

                <aside className="space-y-6">
                    <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                        <h2 className="mb-4 text-lg font-semibold text-gray-900">Owner</h2>
                        <dl className="space-y-4">
                            <LabelValue label="Name">{contact?.full_name}</LabelValue>
                            <LabelValue label="Phone">{contact?.phone}</LabelValue>
                            <LabelValue label="Email">{contact?.email}</LabelValue>
                            <LabelValue label="Location">{contact?.location_text || submission.location_text}</LabelValue>
                        </dl>
                    </section>

                    <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                        <h2 className="mb-4 text-lg font-semibold text-gray-900">Listing payment</h2>
                        {!payment ? (
                            <p className="text-sm text-gray-500">No listing payment has been created.</p>
                        ) : (
                            <div className="space-y-4">
                                <dl className="grid grid-cols-2 gap-4">
                                    <LabelValue label="Amount">{formatPrice(payment.amount, payment.currency)}</LabelValue>
                                    <LabelValue label="Status">{payment.status?.replaceAll("_", " ")}</LabelValue>
                                    <LabelValue label="Method">{payment.payment_method?.replaceAll("_", " ")}</LabelValue>
                                    <LabelValue label="Reference">{payment.payment_reference}</LabelValue>
                                </dl>
                                <PaymentEvidenceUpload
                                    paymentId={payment.id}
                                    currentEvidencePath={payment.proof_storage_path ? "available" : undefined}
                                />
                            </div>
                        )}
                    </section>

                    <SubmissionActions
                        submissionId={id}
                        status={status}
                        paymentId={payment?.id || undefined}
                        paymentStatus={payment?.status || undefined}
                        role={admin.role}
                    />
                </aside>
            </div>
        </div>
    );
}
