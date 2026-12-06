/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import {
    changeEnquiryStatusAction,
    addEnquiryActivityAction,
    assignEnquiryAction,
} from "../actions";

interface EnquiryActionsProps {
    enquiry: any;
}

export default function EnquiryActions({ enquiry }: EnquiryActionsProps) {
    const router = useRouter();

    const [statusState, statusAction, statusPending] = useActionState(
        async (prev: any, formData: FormData) => {
            formData.append("enquiryId", enquiry.id);
            const result = await changeEnquiryStatusAction(formData);
            if (result.success) router.refresh();
            return result;
        },
        null
    );

    const [activityState, activityAction, activityPending] = useActionState(
        async (prev: any, formData: FormData) => {
            formData.append("enquiryId", enquiry.id);
            const result = await addEnquiryActivityAction(formData);
            if (result.success) {
                router.refresh();
                return { success: true };
            }
            return result;
        },
        null
    );

    return (
        <>
            {/* Change Status */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="font-semibold text-gray-900 mb-3">Change Status</h3>
                <form action={statusAction} className="space-y-3">
                    <select
                        name="status"
                        defaultValue={enquiry.status}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    >
                        <option value="new">New</option>
                        <option value="contact_initiated">Contact Initiated</option>
                        <option value="follow_up">Follow Up</option>
                        <option value="in_progress">In Progress</option>
                        <option value="closed">Closed</option>
                    </select>
                    <button
                        type="submit"
                        disabled={statusPending}
                        className="w-full bg-indigo-600 text-white py-2 rounded-md text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
                    >
                        {statusPending ? "Updating..." : "Update Status"}
                    </button>
                </form>
            </div>

            {/* Add Activity */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="font-semibold text-gray-900 mb-3">Add Activity</h3>
                <form action={activityAction} className="space-y-3">
                    <select
                        name="activityType"
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    >
                        <option value="">Select type...</option>
                        <option value="note">Internal Note</option>
                        <option value="phone_call">Phone Call</option>
                        <option value="email">Email</option>
                        <option value="whatsapp_click">WhatsApp</option>
                        <option value="customer_contacted">Customer Contacted</option>
                        <option value="follow_up">Follow Up Scheduled</option>
                    </select>
                    <textarea
                        name="description"
                        required
                        rows={3}
                        placeholder="Activity description..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    />
                    <input
                        type="datetime-local"
                        name="nextActionAt"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    />
                    <button
                        type="submit"
                        disabled={activityPending}
                        className="w-full bg-indigo-600 text-white py-2 rounded-md text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
                    >
                        {activityPending ? "Adding..." : "Add Activity"}
                    </button>
                    {activityState?.error && (
                        <p className="text-sm text-red-600">{activityState.error}</p>
                    )}
                </form>
            </div>
        </>
    );
}