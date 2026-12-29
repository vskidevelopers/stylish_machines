"use client";

import { useActionState } from "react";
import { saveListingFeeAction } from "@/app/(admin)/admin/(protected)/submissions/actions";

type FeeFormState = {
    success: boolean;
    error?: string;
} | null;

interface ListingFeeFormProps {
    amount: number;
    currency: string;
    enabled: boolean;
    description: string;
}

export default function ListingFeeForm({
    amount,
    currency,
    enabled,
    description,
}: ListingFeeFormProps) {
    const [state, formAction, pending] = useActionState<FeeFormState, FormData>(
        async (_previousState, formData) => saveListingFeeAction(formData),
        null,
    );

    return (
        <form action={formAction} className="space-y-5 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <div>
                <label htmlFor="fee-amount" className="mb-1 block text-sm font-medium text-gray-700">Fee amount</label>
                <input id="fee-amount" name="amount" type="number" min={0} step="0.01" required defaultValue={amount} className="w-full rounded-md border border-gray-300 px-3 py-2 sm:max-w-xs" />
                <p className="mt-1 text-xs text-gray-500">A zero amount makes approved listings free.</p>
            </div>
            <div>
                <label htmlFor="fee-currency" className="mb-1 block text-sm font-medium text-gray-700">Currency</label>
                <input id="fee-currency" name="currency" required maxLength={3} defaultValue={currency || "KES"} className="w-full rounded-md border border-gray-300 px-3 py-2 uppercase sm:max-w-xs" />
            </div>
            <div>
                <label htmlFor="fee-description" className="mb-1 block text-sm font-medium text-gray-700">Description</label>
                <textarea id="fee-description" name="description" rows={3} maxLength={500} defaultValue={description} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            </div>
            <label className="flex items-center gap-3 text-sm text-gray-700">
                <input type="checkbox" name="enabled" value="true" defaultChecked={enabled} className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                Enable listing fee for newly approved submissions
            </label>
            {state?.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
            {state?.success && <p role="status" className="text-sm text-green-700">Fee settings saved.</p>}
            <button type="submit" disabled={pending} className="rounded-md bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
                {pending ? "Saving..." : "Save fee settings"}
            </button>
        </form>
    );
}
