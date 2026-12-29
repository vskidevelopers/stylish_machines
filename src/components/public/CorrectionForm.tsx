/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useActionState, useEffect, useState } from "react";
import {
    correctOwnerVehicleAction,
    withdrawOwnerSubmissionAction,
} from "@/app/(public)/sell-your-car/actions";
import SubmissionImageUpload from "./SubmissionImageUpload";

type CorrectionState = {
    success: boolean;
    error?: string;
} | null;

interface CorrectionFormProps {
    token: string;
    submissionId: string;
    submissionCode: string;
    uploadedImageCount: number;
    owner: {
        fullName: string;
        phone: string;
        email: string;
        location: string;
    };
    vehicle: {
        make: string;
        model: string;
        year: number;
        mileage: number;
        fuelType: string;
        transmission: string;
        bodyType: string;
        condition: string;
        askingPrice: number;
        description: string;
        registrationNumber: string;
        vin: string;
        engineCc: number | null;
        exteriorColour: string;
        trim: string;
    };
    reviewNotes: string;
}

const fieldClassName =
    "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-indigo-500";
const labelClassName = "mb-1 block text-sm font-medium text-gray-700";

export default function CorrectionForm({
    token,
    submissionId,
    submissionCode,
    uploadedImageCount,
    owner,
    vehicle,
    reviewNotes,
}: CorrectionFormProps) {
    const [state, formAction, pending] = useActionState<CorrectionState, FormData>(
        async (_previousState, formData) => correctOwnerVehicleAction(formData),
        null,
    );
    const [withdrawState, withdrawFormAction, withdrawPending] = useActionState<CorrectionState, FormData>(
        async (_previousState, formData) => withdrawOwnerSubmissionAction(formData),
        null,
    );
    const [formStartTime, setFormStartTime] = useState("");

    useEffect(() => {
        setFormStartTime(Date.now().toString());
    }, []);

    if (state?.success) {
        return (
            <section aria-live="polite" className="rounded-lg border border-green-200 bg-green-50 p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-green-900">Corrections received</h2>
                <p className="mt-2 text-sm text-green-800">
                    Thank you. Submission {submissionCode} has been returned for review.
                </p>
            </section>
        );
    }
    if (withdrawState?.success) {
        return (
            <section aria-live="polite" className="rounded-lg border border-green-200 bg-green-50 p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-green-900">Submission withdrawn</h2>
                <p className="mt-2 text-sm text-green-800">
                    Submission {submissionCode} has been withdrawn.
                </p>
            </section>
        );
    }

    return (
        <div className="space-y-6">
        <form action={formAction} className="space-y-6">
            <input type="hidden" name="correctionToken" value={token} />
            <input type="hidden" name="formStartTime" value={formStartTime} />
            <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
                <label htmlFor="correction-website">Leave this field empty</label>
                <input id="correction-website" type="text" name="honeypot" tabIndex={-1} autoComplete="off" />
            </div>

            <section className="rounded-lg border border-amber-200 bg-amber-50 p-5">
                <h2 className="font-semibold text-amber-900">Requested changes</h2>
                <p className="mt-2 whitespace-pre-wrap text-sm text-amber-900">{reviewNotes}</p>
            </section>

            <section className="rounded-lg bg-white p-5 shadow-sm sm:p-7">
                <h2 className="mb-5 text-xl font-semibold text-gray-900">Owner information</h2>
                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <label htmlFor="fullName" className={labelClassName}>Full name</label>
                        <input id="fullName" name="fullName" required minLength={2} maxLength={100} defaultValue={owner.fullName} className={fieldClassName} />
                    </div>
                    <div>
                        <label htmlFor="phone" className={labelClassName}>Phone number</label>
                        <input id="phone" name="phone" type="tel" required maxLength={15} defaultValue={owner.phone} className={fieldClassName} />
                    </div>
                    <div>
                        <label htmlFor="email" className={labelClassName}>Email (optional)</label>
                        <input id="email" name="email" type="email" maxLength={254} defaultValue={owner.email} className={fieldClassName} />
                    </div>
                    <div>
                        <label htmlFor="location" className={labelClassName}>Location (optional)</label>
                        <input id="location" name="location" maxLength={150} defaultValue={owner.location} className={fieldClassName} />
                    </div>
                </div>
            </section>

            <section className="rounded-lg bg-white p-5 shadow-sm sm:p-7">
                <h2 className="mb-5 text-xl font-semibold text-gray-900">Vehicle information</h2>
                <div className="grid gap-5 sm:grid-cols-2">
                    <div><label htmlFor="make" className={labelClassName}>Make</label><input id="make" name="make" required maxLength={80} defaultValue={vehicle.make} className={fieldClassName} /></div>
                    <div><label htmlFor="model" className={labelClassName}>Model</label><input id="model" name="model" required maxLength={80} defaultValue={vehicle.model} className={fieldClassName} /></div>
                    <div><label htmlFor="year" className={labelClassName}>Year</label><input id="year" name="year" type="number" required min={1900} max={new Date().getFullYear() + 1} defaultValue={vehicle.year} className={fieldClassName} /></div>
                    <div><label htmlFor="mileage" className={labelClassName}>Mileage (km)</label><input id="mileage" name="mileage" type="number" required min={0} step={1} defaultValue={vehicle.mileage} className={fieldClassName} /></div>
                    <div>
                        <label htmlFor="fuelType" className={labelClassName}>Fuel type</label>
                        <select id="fuelType" name="fuelType" required defaultValue={vehicle.fuelType} className={fieldClassName}>
                            <option value="petrol">Petrol</option><option value="diesel">Diesel</option><option value="hybrid">Hybrid</option><option value="plug_in_hybrid">Plug-in hybrid</option><option value="electric">Electric</option><option value="lpg">LPG</option><option value="other">Other</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="transmission" className={labelClassName}>Transmission</label>
                        <select id="transmission" name="transmission" required defaultValue={vehicle.transmission} className={fieldClassName}>
                            <option value="automatic">Automatic</option><option value="manual">Manual</option><option value="cvt">CVT</option><option value="semi_automatic">Semi-automatic</option><option value="other">Other</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="bodyType" className={labelClassName}>Body type</label>
                        <select id="bodyType" name="bodyType" required defaultValue={vehicle.bodyType} className={fieldClassName}>
                            <option value="suv">SUV</option><option value="sedan">Sedan</option><option value="hatchback">Hatchback</option><option value="wagon">Wagon</option><option value="coupe">Coupe</option><option value="convertible">Convertible</option><option value="pickup">Pickup</option><option value="van">Van</option><option value="minibus">Minibus</option><option value="truck">Truck</option><option value="other">Other</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="condition" className={labelClassName}>Condition</label>
                        <select id="condition" name="condition" required defaultValue={vehicle.condition} className={fieldClassName}>
                            <option value="new">New</option><option value="used">Used</option><option value="reconditioned">Reconditioned</option>
                        </select>
                    </div>
                    <div><label htmlFor="askingPrice" className={labelClassName}>Asking price (KES)</label><input id="askingPrice" name="askingPrice" type="number" required min={1} step="0.01" defaultValue={vehicle.askingPrice} className={fieldClassName} /></div>
                    <div><label htmlFor="registrationNumber" className={labelClassName}>Registration number (optional)</label><input id="registrationNumber" name="registrationNumber" maxLength={30} defaultValue={vehicle.registrationNumber} className={fieldClassName} /></div>
                    <div><label htmlFor="vin" className={labelClassName}>VIN (optional)</label><input id="vin" name="vin" maxLength={50} defaultValue={vehicle.vin} className={fieldClassName} /></div>
                    <div><label htmlFor="engineCc" className={labelClassName}>Engine CC (optional)</label><input id="engineCc" name="engineCc" type="number" min={0} max={20000} step={1} defaultValue={vehicle.engineCc ?? ""} className={fieldClassName} /></div>
                    <div><label htmlFor="exteriorColour" className={labelClassName}>Exterior colour (optional)</label><input id="exteriorColour" name="exteriorColour" maxLength={50} defaultValue={vehicle.exteriorColour} className={fieldClassName} /></div>
                    <div><label htmlFor="trim" className={labelClassName}>Trim (optional)</label><input id="trim" name="trim" maxLength={80} defaultValue={vehicle.trim} className={fieldClassName} /></div>
                    <div className="sm:col-span-2"><label htmlFor="description" className={labelClassName}>Description</label><textarea id="description" name="description" required minLength={10} maxLength={2000} rows={5} defaultValue={vehicle.description} className={fieldClassName} /></div>
                </div>
            </section>

            <SubmissionImageUpload
                submissionId={submissionId}
                correctionToken={token}
                initialUploadedCount={uploadedImageCount}
                onImageUploaded={() => undefined}
            />

            {state?.error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">{state.error}</p>}
            <button type="submit" disabled={pending || !formStartTime} className="w-full rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 sm:w-auto">
                {pending ? "Saving corrections..." : "Resubmit corrections"}
            </button>
        </form>
        <form action={withdrawFormAction} className="border-t border-gray-200 pt-5">
            <input type="hidden" name="correctionToken" value={token} />
            {withdrawState?.error && <p role="alert" className="mb-3 text-sm text-red-700">{withdrawState.error}</p>}
            <button type="submit" disabled={withdrawPending} className="text-sm font-medium text-red-700 hover:text-red-900 disabled:opacity-60">
                {withdrawPending ? "Withdrawing..." : "Withdraw this submission"}
            </button>
        </form>
        </div>
    );
}
