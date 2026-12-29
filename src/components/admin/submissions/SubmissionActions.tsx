"use client";

import { useState, useTransition } from "react";
import {
    approveSubmissionAction,
    convertToVehicleAction,
    rejectPaymentAction,
    rejectSubmissionAction,
    requestChangesAction,
    startReviewAction,
    verifyPaymentAction,
    waiveFeeAction,
    withdrawSubmissionAction,
} from "@/app/(admin)/admin/(protected)/submissions/actions";
import { ServerActionResponse } from "@/lib/server-action-response";

type ActionResult = ServerActionResponse<{
    token?: string;
    correctionUrl?: string;
    vehicleId?: string;
    listingCode?: string;
    slug?: string;
    imageErrors?: number;
}> | null;
interface SubmissionActionsProps {
    submissionId: string;
    status: string;
    paymentId?: string;
    paymentStatus?: string;
    role: string;
}

function Feedback({ state }: { state: ActionResult }) {
    if (!state) return null;
    if (!state.success) {
        return <p role="alert" className="mt-2 text-sm text-red-700">{state.error}</p>;
    }

    const tokenData = state.data as { token?: string; correctionUrl?: string } | undefined;
    const vehicleData = state.data as { listingCode?: string; imageErrors?: number } | undefined;
    return (
        <div role="status" className="mt-2 space-y-1 text-sm text-green-700">
            <p>Update saved.</p>
            {tokenData?.token && tokenData.correctionUrl && (
                <p className="break-all">
                    Share this correction link within 7 days:{" "}
                    <a className="underline" href={tokenData.correctionUrl}>
                        {typeof window === "undefined" ? tokenData.correctionUrl : `${window.location.origin}${tokenData.correctionUrl}`}
                    </a>
                </p>
            )}
            {vehicleData?.listingCode && (
                <p>
                    Published as {vehicleData.listingCode}
                    {vehicleData.imageErrors ? `; ${vehicleData.imageErrors} image(s) need attention.` : "."}
                </p>
            )}
        </div>
    );
}

function useActionFeedback(action: (formData: FormData) => Promise<ServerActionResponse<unknown>>) {
    const [state, setState] = useState<ActionResult>(null);
    const [pending, startTransition] = useTransition();
    const formAction = (formData: FormData) => {
        startTransition(async () => {
            const result = await action(formData);
            setState(result as ActionResult);
        });
    };
    return { state, pending, formAction };
}

export default function SubmissionActions({
    submissionId,
    status,
    paymentId,
    paymentStatus,
    role,
}: SubmissionActionsProps) {
    const startReview = useActionFeedback(startReviewAction);
    const requestChanges = useActionFeedback(requestChangesAction);
    const approve = useActionFeedback(approveSubmissionAction);
    const reject = useActionFeedback(rejectSubmissionAction);
    const verify = useActionFeedback(verifyPaymentAction);
    const rejectPayment = useActionFeedback(rejectPaymentAction);
    const waive = useActionFeedback(waiveFeeAction);
    const convert = useActionFeedback(convertToVehicleAction);
    const withdraw = useActionFeedback(withdrawSubmissionAction);
    const reviewable = status === "submitted" || status === "under_review";

    return (
        <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">Actions</h2>
            <div className="mt-4 space-y-4">
                {status === "submitted" && (
                    <form action={startReview.formAction}>
                        <input type="hidden" name="submissionId" value={submissionId} />
                        <button disabled={startReview.pending} className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
                            {startReview.pending ? "Starting..." : "Start review"}
                        </button>
                        <Feedback state={startReview.state} />
                    </form>
                )}

                {reviewable && (
                    <>
                        <form action={requestChanges.formAction} className="space-y-2 border-t border-gray-100 pt-4">
                            <input type="hidden" name="submissionId" value={submissionId} />
                            <label htmlFor="reviewNotes" className="block text-sm font-medium text-gray-700">
                                Changes requested / reason for rejection
                            </label>
                            <textarea id="reviewNotes" name="reviewNotes" required minLength={3} maxLength={2000} rows={3} className="w-full rounded-md border border-gray-300 p-2 text-sm" />
                            <button disabled={requestChanges.pending} className="rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
                                {requestChanges.pending ? "Saving..." : "Request changes"}
                            </button>
                            <Feedback state={requestChanges.state} />
                        </form>
                        <form action={approve.formAction}>
                            <input type="hidden" name="submissionId" value={submissionId} />
                            <button disabled={approve.pending} className="rounded-md bg-green-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
                                {approve.pending ? "Approving..." : "Approve and create fee"}
                            </button>
                            <Feedback state={approve.state} />
                        </form>
                        <form action={reject.formAction} className="space-y-2">
                            <input type="hidden" name="submissionId" value={submissionId} />
                            <label htmlFor="rejectNotes" className="block text-sm font-medium text-gray-700">Rejection reason</label>
                            <textarea id="rejectNotes" name="reviewNotes" required minLength={3} maxLength={2000} rows={2} className="w-full rounded-md border border-gray-300 p-2 text-sm" />
                            <button disabled={reject.pending} className="rounded-md bg-red-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
                                {reject.pending ? "Rejecting..." : "Reject submission"}
                            </button>
                            <Feedback state={reject.state} />
                        </form>
                    </>
                )}

                {paymentId && status === "payment_pending_confirmation" && (
                    <div className="space-y-3 border-t border-gray-100 pt-4">
                        <form action={verify.formAction}>
                            <input type="hidden" name="paymentId" value={paymentId} />
                            <button disabled={verify.pending} className="rounded-md bg-green-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
                                {verify.pending ? "Verifying..." : "Verify payment"}
                            </button>
                            <Feedback state={verify.state} />
                        </form>
                        <form action={rejectPayment.formAction} className="space-y-2">
                            <input type="hidden" name="paymentId" value={paymentId} />
                            <label htmlFor="paymentNotes" className="block text-sm font-medium text-gray-700">Payment issue (optional)</label>
                            <textarea id="paymentNotes" name="notes" maxLength={2000} rows={2} className="w-full rounded-md border border-gray-300 p-2 text-sm" />
                            <button disabled={rejectPayment.pending} className="rounded-md bg-red-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
                                {rejectPayment.pending ? "Rejecting..." : "Reject payment"}
                            </button>
                            <Feedback state={rejectPayment.state} />
                        </form>
                    </div>
                )}

                {paymentId && role === "super_admin" && status === "approved_awaiting_payment" && paymentStatus === "awaiting_payment" && (
                    <form action={waive.formAction} className="border-t border-gray-100 pt-4">
                        <input type="hidden" name="paymentId" value={paymentId} />
                        <button disabled={waive.pending} className="rounded-md bg-slate-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
                            {waive.pending ? "Waiving..." : "Waive listing fee"}
                        </button>
                        <Feedback state={waive.state} />
                    </form>
                )}

                {status === "ready_to_publish" && (
                    <form action={convert.formAction} className="border-t border-gray-100 pt-4">
                        <input type="hidden" name="submissionId" value={submissionId} />
                        <button disabled={convert.pending} className="rounded-md bg-indigo-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
                            {convert.pending ? "Publishing..." : "Publish vehicle"}
                        </button>
                        <Feedback state={convert.state} />
                    </form>
                )}

                {status !== "withdrawn" && (
                    <form
                        action={withdraw.formAction}
                        className="border-t border-gray-100 pt-4"
                    >
                        <input type="hidden" name="submissionId" value={submissionId} />
                        <button
                            disabled={withdraw.pending}
                            className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
                        >
                            {withdraw.pending ? "Withdrawing..." : "Withdraw submission"}
                        </button>
                        <Feedback state={withdraw.state} />
                    </form>
                )}
            </div>
        </section>
    );
}
