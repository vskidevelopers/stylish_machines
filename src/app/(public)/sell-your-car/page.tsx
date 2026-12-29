import { Suspense } from "react";
import SubmissionForm from "@/components/public/SubmissionForm";

export const instant = false;

export default function SellYourCarPage() {
    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="mb-8 text-center">
                <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
                    Sell Your Car
                </h1>
                <p className="mt-3 text-gray-600">
                    Share your vehicle details and our team will review your submission.
                </p>
            </div>
            <Suspense
                fallback={
                    <div className="rounded-lg bg-white p-6 text-sm text-gray-600 shadow-sm">
                        Loading the submission form...
                    </div>
                }
            >
                <SubmissionForm />
            </Suspense>
        </div>
    );
}
