/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useActionState, useEffect, useState } from "react";
import { submitImportRequestAction } from "@/app/(public)/import-vehicle/actions";
import {
    IMPORT_BODY_TYPES,
    IMPORT_CONDITIONS,
    IMPORT_CURRENCIES,
    IMPORT_FUEL_TYPES,
    IMPORT_TRANSMISSIONS,
} from "@/lib/import-requests";

type ImportRequestState = {
    success: boolean;
    error?: string;
    requestCode?: string;
} | null;

const fieldClassName =
    "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-indigo-500";
const labelClassName = "mb-1 block text-sm font-medium text-gray-700";

function createUuidV4() {
    if (typeof crypto.randomUUID === "function") return crypto.randomUUID();

    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function OptionalLabel() {
    return <span className="font-normal text-gray-500">(optional)</span>;
}

export default function ImportRequestForm() {
    const [state, formAction, pending] = useActionState<ImportRequestState, FormData>(
        async (_previousState, formData) => submitImportRequestAction(formData),
        null,
    );
    const [idempotencyKey, setIdempotencyKey] = useState("");
    const [formStartTime, setFormStartTime] = useState("");

    useEffect(() => {
        setIdempotencyKey(createUuidV4());
        setFormStartTime(Date.now().toString());
    }, []);

    if (state?.success && state.requestCode) {
        return (
            <section
                aria-live="polite"
                className="rounded-lg border border-green-200 bg-green-50 p-6 shadow-sm sm:p-8"
            >
                <h2 className="text-lg font-semibold text-green-900">
                    Request received
                </h2>
                <p className="mt-2 text-sm text-green-800">
                    Your reference:{" "}
                    <span className="font-semibold">{state.requestCode}</span>
                </p>
                <p className="mt-3 text-sm text-green-800">
                    Keep this reference for follow-ups. Our team will review your
                    request and contact you using the details you provided to
                    discuss options and pricing. No payment is required at this
                    stage.
                </p>
            </section>
        );
    }

    return (
        <form action={formAction} className="space-y-6">
            <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
            <input type="hidden" name="formStartTime" value={formStartTime} />

            <div
                aria-hidden="true"
                className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
            >
                <label htmlFor="import-website">Leave this field empty</label>
                <input
                    id="import-website"
                    type="text"
                    name="honeypot"
                    tabIndex={-1}
                    autoComplete="off"
                />
            </div>

            <section className="rounded-lg bg-white p-5 shadow-sm sm:p-7">
                <h2 className="mb-1 text-xl font-semibold text-gray-900">
                    Your Details
                </h2>
                <p className="mb-5 text-sm text-gray-500">
                    How our team can reach you about this request.
                </p>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                        <label htmlFor="import-fullName" className={labelClassName}>
                            Full name <span className="text-red-600">*</span>
                        </label>
                        <input id="import-fullName" name="fullName" required minLength={2} maxLength={100} autoComplete="name" className={fieldClassName} />
                    </div>
                    <div>
                        <label htmlFor="import-phone" className={labelClassName}>
                            Phone number <span className="text-red-600">*</span>
                        </label>
                        <input id="import-phone" name="phone" type="tel" required maxLength={13} placeholder="+2547XXXXXXXX" autoComplete="tel" className={fieldClassName} />
                    </div>
                    <div>
                        <label htmlFor="import-whatsapp" className={labelClassName}>
                            WhatsApp number <OptionalLabel />
                        </label>
                        <input id="import-whatsapp" name="whatsapp" type="tel" maxLength={13} placeholder="+2547XXXXXXXX" className={fieldClassName} />
                    </div>
                    <div>
                        <label htmlFor="import-email" className={labelClassName}>
                            Email <OptionalLabel />
                        </label>
                        <input id="import-email" name="email" type="email" maxLength={254} autoComplete="email" className={fieldClassName} />
                    </div>
                    <div>
                        <label htmlFor="import-location" className={labelClassName}>
                            Location <OptionalLabel />
                        </label>
                        <input id="import-location" name="location" maxLength={150} placeholder="Town or county" autoComplete="address-level2" className={fieldClassName} />
                    </div>
                </div>
            </section>

            <section className="rounded-lg bg-white p-5 shadow-sm sm:p-7">
                <h2 className="mb-1 text-xl font-semibold text-gray-900">
                    Vehicle You Want
                </h2>
                <p className="mb-5 text-sm text-gray-500">
                    Tell us what to look for. Only make and model are required —
                    everything else helps us narrow the search.
                </p>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                        <label htmlFor="import-make" className={labelClassName}>
                            Make <span className="text-red-600">*</span>
                        </label>
                        <input id="import-make" name="make" required maxLength={80} placeholder="e.g. Toyota" className={fieldClassName} />
                    </div>
                    <div>
                        <label htmlFor="import-model" className={labelClassName}>
                            Model <span className="text-red-600">*</span>
                        </label>
                        <input id="import-model" name="model" required maxLength={80} placeholder="e.g. Harrier" className={fieldClassName} />
                    </div>
                    <div>
                        <label htmlFor="import-year" className={labelClassName}>
                            Preferred year <OptionalLabel />
                        </label>
                        <input id="import-year" name="year" type="number" min={1900} max={new Date().getFullYear() + 1} inputMode="numeric" placeholder="e.g. 2020" className={fieldClassName} />
                        <p className="mt-1 text-xs text-gray-500">
                            If set, this overrides the year range below.
                        </p>
                    </div>
                    <div>
                        <span className={labelClassName}>
                            Or a year range <OptionalLabel />
                        </span>
                        <div className="flex items-center gap-2">
                            <input aria-label="Year from" name="minYear" type="number" min={1900} max={new Date().getFullYear() + 1} inputMode="numeric" placeholder="From" className={fieldClassName} />
                            <span className="text-sm text-gray-500">to</span>
                            <input aria-label="Year to" name="maxYear" type="number" min={1900} max={new Date().getFullYear() + 1} inputMode="numeric" placeholder="To" className={fieldClassName} />
                        </div>
                    </div>
                    <div>
                        <label htmlFor="import-bodyType" className={labelClassName}>
                            Body style <OptionalLabel />
                        </label>
                        <select id="import-bodyType" name="bodyType" defaultValue="" className={fieldClassName}>
                            <option value="">No preference</option>
                            {IMPORT_BODY_TYPES.map((option) => (
                                <option key={option.value} value={option.value}>{option.label}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="import-transmission" className={labelClassName}>
                            Transmission <OptionalLabel />
                        </label>
                        <select id="import-transmission" name="transmission" defaultValue="" className={fieldClassName}>
                            <option value="">No preference</option>
                            {IMPORT_TRANSMISSIONS.map((option) => (
                                <option key={option.value} value={option.value}>{option.label}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="import-fuelType" className={labelClassName}>
                            Fuel type <OptionalLabel />
                        </label>
                        <select id="import-fuelType" name="fuelType" defaultValue="" className={fieldClassName}>
                            <option value="">No preference</option>
                            {IMPORT_FUEL_TYPES.map((option) => (
                                <option key={option.value} value={option.value}>{option.label}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="import-condition" className={labelClassName}>
                            Condition <OptionalLabel />
                        </label>
                        <select id="import-condition" name="condition" defaultValue="" className={fieldClassName}>
                            <option value="">No preference</option>
                            {IMPORT_CONDITIONS.map((option) => (
                                <option key={option.value} value={option.value}>{option.label}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </section>

            <section className="rounded-lg bg-white p-5 shadow-sm sm:p-7">
                <h2 className="mb-1 text-xl font-semibold text-gray-900">
                    Budget &amp; Additional Requirements
                </h2>
                <p className="mb-5 text-sm text-gray-500">
                    A budget range helps us suggest realistic options. It is a
                    guide, not a commitment.
                </p>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                    <div>
                        <label htmlFor="import-budgetMin" className={labelClassName}>
                            Budget min <OptionalLabel />
                        </label>
                        <input id="import-budgetMin" name="budgetMin" type="number" min={0} step="any" inputMode="decimal" className={fieldClassName} />
                    </div>
                    <div>
                        <label htmlFor="import-budgetMax" className={labelClassName}>
                            Budget max <OptionalLabel />
                        </label>
                        <input id="import-budgetMax" name="budgetMax" type="number" min={0} step="any" inputMode="decimal" className={fieldClassName} />
                    </div>
                    <div>
                        <label htmlFor="import-currency" className={labelClassName}>
                            Currency
                        </label>
                        <select id="import-currency" name="currency" defaultValue="KES" className={fieldClassName}>
                            {IMPORT_CURRENCIES.map((code) => (
                                <option key={code} value={code}>{code}</option>
                            ))}
                        </select>
                    </div>
                    <div className="sm:col-span-3">
                        <label htmlFor="import-requirements" className={labelClassName}>
                            Additional requirements <OptionalLabel />
                        </label>
                        <textarea
                            id="import-requirements"
                            name="requirements"
                            rows={4}
                            maxLength={2000}
                            placeholder="Preferred colour, trim, mileage, features, source country, or anything else we should know."
                            className={fieldClassName}
                        />
                    </div>
                </div>
            </section>

            {state?.error && (
                <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {state.error}
                </p>
            )}

            <button
                type="submit"
                disabled={pending || !idempotencyKey}
                className="w-full rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
                {pending ? "Submitting your request..." : "Submit Import Request"}
            </button>
        </form>
    );
}
