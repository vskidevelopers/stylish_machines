/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useActionState, useEffect, useState } from "react";
import { submitOwnerVehicleAction } from "@/app/(public)/sell-your-car/actions";
import SubmissionImageUpload from "./SubmissionImageUpload";

type SubmissionState = {
    success: boolean;
    error?: string;
    submissionId?: string;
    submissionCode?: string;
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

function OptionalLabel({ children }: { children: React.ReactNode }) {
    return <span className="font-normal text-gray-500">({children})</span>;
}

export default function SubmissionForm() {
    const [state, formAction, pending] = useActionState<SubmissionState, FormData>(
        async (_previousState, formData) => submitOwnerVehicleAction(formData),
        null,
    );
    const [idempotencyKey, setIdempotencyKey] = useState("");
    const [formStartTime, setFormStartTime] = useState("");
    const [uploadedImages, setUploadedImages] = useState(0);

    useEffect(() => {
        setIdempotencyKey(createUuidV4());
        setFormStartTime(Date.now().toString());
    }, []);

    if (state?.success && state.submissionId) {
        return (
            <div className="space-y-6">
                <section className="rounded-lg border border-green-200 bg-green-50 p-6 shadow-sm">
                    <h2 className="text-lg font-semibold text-green-900">
                        Submission received
                    </h2>
                    <p className="mt-2 text-sm text-green-800">
                        Reference: <span className="font-semibold">{state.submissionCode}</span>.
                        Upload at least one photo below to complete your submission for review.
                        Our team will then review it and contact you about the next steps.
                    </p>
                </section>

                <SubmissionImageUpload
                    submissionId={state.submissionId}
                    onImageUploaded={() => setUploadedImages((count) => count + 1)}
                />

                {uploadedImages > 0 && (
                    <section
                        aria-live="polite"
                        className="rounded-lg border border-indigo-200 bg-indigo-50 p-5"
                    >
                        <h2 className="font-semibold text-indigo-900">
                            Your vehicle is awaiting review
                        </h2>
                        <p className="mt-1 text-sm text-indigo-800">
                            Your details and {uploadedImages === 1 ? "photo are" : "photos are"} saved.
                            Our team will review the submission and contact you.
                        </p>
                    </section>
                )}
            </div>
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
                <label htmlFor="website">Leave this field empty</label>
                <input
                    id="website"
                    type="text"
                    name="honeypot"
                    tabIndex={-1}
                    autoComplete="off"
                />
            </div>

            <section className="rounded-lg bg-white p-5 shadow-sm sm:p-7">
                <h2 className="mb-5 text-xl font-semibold text-gray-900">
                    Owner Information
                </h2>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                        <label htmlFor="fullName" className={labelClassName}>
                            Full name <span className="text-red-600">*</span>
                        </label>
                        <input id="fullName" name="fullName" required minLength={2} maxLength={100} autoComplete="name" className={fieldClassName} />
                    </div>
                    <div>
                        <label htmlFor="phone" className={labelClassName}>
                            Phone number <span className="text-red-600">*</span>
                        </label>
                        <input id="phone" name="phone" type="tel" required maxLength={13} placeholder="+2547XXXXXXXX" autoComplete="tel" className={fieldClassName} />
                    </div>
                    <div>
                        <label htmlFor="email" className={labelClassName}>
                            Email <OptionalLabel>optional</OptionalLabel>
                        </label>
                        <input id="email" name="email" type="email" maxLength={254} autoComplete="email" className={fieldClassName} />
                    </div>
                    <div>
                        <label htmlFor="location" className={labelClassName}>
                            Location <OptionalLabel>optional</OptionalLabel>
                        </label>
                        <input id="location" name="location" maxLength={150} placeholder="Town or county" autoComplete="address-level2" className={fieldClassName} />
                    </div>
                </div>
            </section>

            <section className="rounded-lg bg-white p-5 shadow-sm sm:p-7">
                <h2 className="mb-5 text-xl font-semibold text-gray-900">
                    Vehicle Information
                </h2>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                        <label htmlFor="make" className={labelClassName}>Make <span className="text-red-600">*</span></label>
                        <input id="make" name="make" required maxLength={80} className={fieldClassName} />
                    </div>
                    <div>
                        <label htmlFor="model" className={labelClassName}>Model <span className="text-red-600">*</span></label>
                        <input id="model" name="model" required maxLength={80} className={fieldClassName} />
                    </div>
                    <div>
                        <label htmlFor="year" className={labelClassName}>Year <span className="text-red-600">*</span></label>
                        <input id="year" name="year" type="number" required min={1900} max={new Date().getFullYear() + 1} inputMode="numeric" className={fieldClassName} />
                    </div>
                    <div>
                        <label htmlFor="mileage" className={labelClassName}>Mileage (km) <span className="text-red-600">*</span></label>
                        <input id="mileage" name="mileage" type="number" required min={0} step={1} inputMode="numeric" className={fieldClassName} />
                    </div>
                    <div>
                        <label htmlFor="fuelType" className={labelClassName}>Fuel type <span className="text-red-600">*</span></label>
                        <select id="fuelType" name="fuelType" required defaultValue="" className={fieldClassName}>
                            <option value="" disabled>Select fuel type</option>
                            <option value="petrol">Petrol</option>
                            <option value="diesel">Diesel</option>
                            <option value="hybrid">Hybrid</option>
                            <option value="plug_in_hybrid">Plug-in hybrid</option>
                            <option value="electric">Electric</option>
                            <option value="lpg">LPG</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="transmission" className={labelClassName}>Transmission <span className="text-red-600">*</span></label>
                        <select id="transmission" name="transmission" required defaultValue="" className={fieldClassName}>
                            <option value="" disabled>Select transmission</option>
                            <option value="automatic">Automatic</option>
                            <option value="manual">Manual</option>
                            <option value="cvt">CVT</option>
                            <option value="semi_automatic">Semi-automatic</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="bodyType" className={labelClassName}>Body type <span className="text-red-600">*</span></label>
                        <select id="bodyType" name="bodyType" required defaultValue="" className={fieldClassName}>
                            <option value="" disabled>Select body type</option>
                            <option value="suv">SUV</option>
                            <option value="sedan">Sedan</option>
                            <option value="hatchback">Hatchback</option>
                            <option value="wagon">Wagon</option>
                            <option value="coupe">Coupe</option>
                            <option value="convertible">Convertible</option>
                            <option value="pickup">Pickup</option>
                            <option value="van">Van</option>
                            <option value="minibus">Minibus</option>
                            <option value="truck">Truck</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="condition" className={labelClassName}>Condition <span className="text-red-600">*</span></label>
                        <select id="condition" name="condition" required defaultValue="" className={fieldClassName}>
                            <option value="" disabled>Select condition</option>
                            <option value="new">New</option>
                            <option value="used">Used</option>
                            <option value="reconditioned">Reconditioned</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="askingPrice" className={labelClassName}>Asking price (KES) <span className="text-red-600">*</span></label>
                        <input id="askingPrice" name="askingPrice" type="number" required min={1} step="0.01" inputMode="decimal" className={fieldClassName} />
                    </div>
                    <div>
                        <label htmlFor="registrationNumber" className={labelClassName}>Registration number <OptionalLabel>optional</OptionalLabel></label>
                        <input id="registrationNumber" name="registrationNumber" maxLength={30} className={fieldClassName} />
                    </div>
                    <div>
                        <label htmlFor="vin" className={labelClassName}>VIN <OptionalLabel>optional</OptionalLabel></label>
                        <input id="vin" name="vin" maxLength={50} className={fieldClassName} />
                    </div>
                    <div>
                        <label htmlFor="engineCc" className={labelClassName}>Engine CC <OptionalLabel>optional</OptionalLabel></label>
                        <input id="engineCc" name="engineCc" type="number" min={0} max={20000} step={1} inputMode="numeric" className={fieldClassName} />
                    </div>
                    <div>
                        <label htmlFor="exteriorColour" className={labelClassName}>Exterior colour <OptionalLabel>optional</OptionalLabel></label>
                        <input id="exteriorColour" name="exteriorColour" maxLength={50} className={fieldClassName} />
                    </div>
                    <div>
                        <label htmlFor="trim" className={labelClassName}>Trim <OptionalLabel>optional</OptionalLabel></label>
                        <input id="trim" name="trim" maxLength={80} className={fieldClassName} />
                    </div>
                    <div className="sm:col-span-2">
                        <label htmlFor="description" className={labelClassName}>Description <span className="text-red-600">*</span></label>
                        <textarea id="description" name="description" required minLength={10} maxLength={2000} rows={5} placeholder="Tell us about the vehicle's features, history, and condition." className={fieldClassName} />
                    </div>
                </div>
            </section>

            {state?.error && (
                <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                    {state.error}
                </p>
            )}

            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-gray-500">
                    You will add vehicle photos after submitting these details.
                </p>
                <button
                    type="submit"
                    disabled={pending || !idempotencyKey}
                    className="w-full rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                    {pending ? "Submitting..." : "Continue to photos"}
                </button>
            </div>
        </form>
    );
}
