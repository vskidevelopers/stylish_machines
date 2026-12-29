"use client";

import { useActionState } from "react";
import { uploadPaymentEvidenceAction } from "@/app/(admin)/admin/(protected)/submissions/actions";

type UploadState = {
    success: boolean;
    error?: string;
} | null;

interface PaymentEvidenceUploadProps {
    paymentId: string;
    currentEvidencePath?: string;
}

export default function PaymentEvidenceUpload({
    paymentId,
    currentEvidencePath,
}: PaymentEvidenceUploadProps) {
    const [state, formAction, pending] = useActionState<UploadState, FormData>(
        async (_previousState, formData) => uploadPaymentEvidenceAction(formData),
        null,
    );

    return (
        <div className="space-y-3">
            {currentEvidencePath && (
                <a
                    href={`/api/payment-evidence?payment_id=${encodeURIComponent(paymentId)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex text-sm font-medium text-indigo-600 hover:text-indigo-800"
                >
                    View current payment evidence
                </a>
            )}
            <form action={formAction} className="space-y-3">
                <input type="hidden" name="paymentId" value={paymentId} />
                <label htmlFor={`payment-evidence-${paymentId}`} className="block text-sm font-medium text-gray-700">
                    Upload evidence (JPG, PNG, or PDF; up to 10 MB)
                </label>
                <input
                    id={`payment-evidence-${paymentId}`}
                    name="file"
                    type="file"
                    required
                    accept="image/jpeg,image/png,application/pdf"
                    className="block w-full text-sm text-gray-700 file:mr-3 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:font-medium file:text-indigo-700"
                />
                {state?.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
                {state?.success && <p role="status" className="text-sm text-green-700">Evidence uploaded.</p>}
                <button
                    type="submit"
                    disabled={pending}
                    className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                    {pending ? "Uploading..." : "Upload evidence"}
                </button>
            </form>
        </div>
    );
}
