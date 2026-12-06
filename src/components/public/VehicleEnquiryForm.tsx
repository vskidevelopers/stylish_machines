/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useActionState, useState, useEffect } from "react";
import { submitPublicEnquiryAction } from "@/app/(public)/actions/enquiries";

interface VehicleEnquiryFormProps {
    vehicleId: string;
    vehicleTitle: string;
    listingCode: string;
}

type FormState = {
    success?: boolean;
    error?: string;
    enquiryCode?: string;
} | null;

export default function VehicleEnquiryForm({
    vehicleId,
    vehicleTitle,
    listingCode,
}: VehicleEnquiryFormProps) {
    const [formStartTime, setFormStartTime] = useState<number | null>(null);
    const [idempotencyKey] = useState(() => {
        // Generate UUID v4
        return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
            const r = (Math.random() * 16) | 0;
            const v = c === "x" ? r : (r & 0x3) | 0x8;
            return v.toString(16);
        });
    });

    const [isSubmitting, setIsSubmitting] = useState(false);

    const [state, formAction, pending] = useActionState(
        async (prev: FormState, formData: FormData) => {
            setIsSubmitting(true);
            formData.append("vehicleId", vehicleId);
            formData.append("formStartTime", (formStartTime ?? Date.now()).toString());
            formData.append("idempotencyKey", idempotencyKey);

            const result = await submitPublicEnquiryAction(formData);
            setIsSubmitting(false);
            return result;
        },
        null
    );

    useEffect(() => {
        setFormStartTime(Date.now());
    }, [state]);

    if (state?.success) {
        return (
            <div className="rounded-lg border border-green-200 bg-green-50 p-6">
                <div className="flex items-start gap-3">
                    <svg
                        className="h-6 w-6 text-green-600 flex-shrink-0 mt-0.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                    </svg>
                    <div>
                        <h3 className="font-semibold text-green-900">
                            Enquiry Submitted Successfully
                        </h3>
                        <p className="mt-1 text-sm text-green-800">
                            Thank you for your interest in this vehicle. Our team will contact
                            you shortly.
                        </p>
                        {state.enquiryCode && (
                            <p className="mt-2 text-xs text-green-700">
                                Reference: {state.enquiryCode}
                            </p>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">
                Enquire About This Vehicle
            </h2>
            <p className="text-sm text-gray-600 mb-4">
                {vehicleTitle} ({listingCode})
            </p>

            <form action={formAction} className="space-y-4">
                {/* Honeypot - truly hidden from users and browsers */}
                {/* Honeypot - completely invisible to users and browsers */}
                <div
                    aria-hidden="true"
                    style={{
                        position: 'absolute',
                        left: '-9999px',
                        top: '-9999px',
                        height: '0',
                        width: '0',
                        overflow: 'hidden',
                        opacity: '0',
                        pointerEvents: 'none'
                    }}
                >
                    <input
                        type="text"
                        name="honeypot"
                        tabIndex={-1}
                        autoComplete="off"
                        readOnly
                        value=""
                        onChange={() => { }}
                    />
                </div>

                <div>
                    <label
                        htmlFor="fullName"
                        className="block text-sm font-medium text-gray-700 mb-1"
                    >
                        Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        required
                        maxLength={100}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-indigo-500 focus:border-indigo-500"
                    />
                </div>

                <div>
                    <label
                        htmlFor="phone"
                        className="block text-sm font-medium text-gray-700 mb-1"
                    >
                        Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="tel"
                        id="phone"
                        name="phone"
                        required
                        placeholder="+254 7XX XXX XXX"
                        maxLength={15}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-indigo-500 focus:border-indigo-500"
                    />
                </div>

                <div>
                    <label
                        htmlFor="email"
                        className="block text-sm font-medium text-gray-700 mb-1"
                    >
                        Email Address <span className="text-gray-400">(optional)</span>
                    </label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        maxLength={254}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-indigo-500 focus:border-indigo-500"
                    />
                </div>

                <div>
                    <label
                        htmlFor="message"
                        className="block text-sm font-medium text-gray-700 mb-1"
                    >
                        Message <span className="text-red-500">*</span>
                    </label>
                    <textarea
                        id="message"
                        name="message"
                        required
                        rows={4}
                        maxLength={2000}
                        placeholder="I'm interested in this vehicle..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-indigo-500 focus:border-indigo-500"
                    />
                </div>

                {state?.error && (
                    <div className="rounded-md bg-red-50 border border-red-200 p-3">
                        <p className="text-sm text-red-800">{state.error}</p>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={isSubmitting || pending}
                    className="w-full bg-indigo-600 text-white py-2.5 px-4 rounded-md hover:bg-indigo-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isSubmitting || pending ? "Submitting..." : "Submit Enquiry"}
                </button>

                <p className="text-xs text-gray-500 text-center">
                    By submitting this form, you agree to be contacted regarding this enquiry.
                </p>
            </form>
        </div>
    );
}