import { Suspense } from "react";
import ImportRequestForm from "@/components/public/ImportRequestForm";

export const instant = false;

const steps = [
    {
        title: "1. Tell us what you want",
        description:
            "Share the make, model and preferences of the vehicle you are looking for, plus how we can reach you.",
    },
    {
        title: "2. We review and contact you",
        description:
            "Our team reviews every request and contacts you to discuss availability, options and pricing before any commitment.",
    },
    {
        title: "3. Sourcing with updates",
        description:
            "Once you agree on an option, we handle the sourcing process and keep you updated as your request progresses.",
    },
];

export default function ImportVehiclePage() {
    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="mb-8 text-center">
                <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
                    Import Your Next Vehicle
                </h1>
                <p className="mt-3 text-gray-600">
                    Can&apos;t find what you want in our stock? Tell us the vehicle
                    you are looking for and our team will work on sourcing it for
                    you.
                </p>
            </div>

            <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {steps.map((step) => (
                    <div
                        key={step.title}
                        className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm"
                    >
                        <h2 className="text-sm font-semibold text-indigo-700">
                            {step.title}
                        </h2>
                        <p className="mt-2 text-sm text-gray-600">
                            {step.description}
                        </p>
                    </div>
                ))}
            </div>

            <Suspense
                fallback={
                    <div className="rounded-lg bg-white p-6 text-sm text-gray-600 shadow-sm">
                        Loading the request form...
                    </div>
                }
            >
                <ImportRequestForm />
            </Suspense>
        </div>
    );
}
