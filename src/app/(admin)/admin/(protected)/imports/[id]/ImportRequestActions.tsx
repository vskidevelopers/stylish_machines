"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import {
    assignImportRequestAction,
    addImportNoteAction,
    changeImportRequestStatusAction,
    logImportCommunicationAction,
    scheduleImportFollowUpAction,
} from "../actions";
import {
    IMPORT_COMMUNICATION_LABELS,
    IMPORT_COMMUNICATION_TYPES,
    IMPORT_STATUS_LABELS,
    IMPORT_STATUS_TRANSITIONS,
    isImportRequestStatus,
} from "@/lib/import-requests";
import type { ServerActionResponse } from "@/lib/server-action-response";

interface ImportRequestActionsProps {
    requestId: string;
    currentStatus: string;
    assignedTo: string | null;
    nextFollowUpAt: string | null;
    staff: { id: string; full_name: string }[];
}

type ActionState = ServerActionResponse | null;

const cardClassName = "rounded-lg border border-gray-200 bg-white p-6";
const fieldClassName =
    "w-full rounded-md border border-gray-300 px-3 py-2 text-sm";
const buttonClassName =
    "w-full rounded-md bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50";

export default function ImportRequestActions({
    requestId,
    currentStatus,
    assignedTo,
    nextFollowUpAt,
    staff,
}: ImportRequestActionsProps) {
    const router = useRouter();

    const withRequest =
        (action: (formData: FormData) => Promise<ServerActionResponse>) =>
            async (_previous: ActionState, formData: FormData) => {
                formData.append("requestId", requestId);
                const result = await action(formData);
                if (result.success) router.refresh();
                return result;
            };

    const [statusState, statusAction, statusPending] = useActionState(
        withRequest(changeImportRequestStatusAction),
        null,
    );
    const [assignState, assignAction, assignPending] = useActionState(
        withRequest(assignImportRequestAction),
        null,
    );
    const [communicationState, communicationAction, communicationPending] = useActionState(
        withRequest(logImportCommunicationAction),
        null,
    );
    const [noteState, noteAction, notePending] = useActionState(
        withRequest(addImportNoteAction),
        null,
    );
    const [followUpState, followUpAction, followUpPending] = useActionState(
        withRequest(scheduleImportFollowUpAction),
        null,
    );
    const [clearFollowUpState, clearFollowUpAction, clearFollowUpPending] = useActionState(
        withRequest(scheduleImportFollowUpAction),
        null,
    );

    const nextStatuses = isImportRequestStatus(currentStatus)
        ? IMPORT_STATUS_TRANSITIONS[currentStatus]
        : [];

    return (
        <>
            {/* Change Status */}
            <div className={cardClassName}>
                <h3 className="mb-3 font-semibold text-gray-900">Change Status</h3>
                {nextStatuses.length === 0 ? (
                    <p className="text-sm text-gray-500">
                        This request is {IMPORT_STATUS_LABELS[currentStatus as keyof typeof IMPORT_STATUS_LABELS] || currentStatus} and
                        has no further status changes.
                    </p>
                ) : (
                    <form action={statusAction} className="space-y-3">
                        <input type="hidden" name="expectedStatus" value={currentStatus} />
                        <select
                            name="status"
                            required
                            defaultValue=""
                            className={fieldClassName}
                        >
                            <option value="" disabled>
                                Move to...
                            </option>
                            {nextStatuses.map((value) => (
                                <option key={value} value={value}>
                                    {IMPORT_STATUS_LABELS[value]}
                                </option>
                            ))}
                        </select>
                        <button type="submit" disabled={statusPending} className={buttonClassName}>
                            {statusPending ? "Updating..." : "Update Status"}
                        </button>
                    </form>
                )}
                {statusState?.error && (
                    <p className="mt-2 text-sm text-red-600">{statusState.error}</p>
                )}
            </div>

            {/* Assign Staff */}
            <div className={cardClassName}>
                <h3 className="mb-3 font-semibold text-gray-900">Assign Staff</h3>
                <form action={assignAction} className="space-y-3">
                    <select
                        name="assignedTo"
                        defaultValue={assignedTo || ""}
                        className={fieldClassName}
                    >
                        <option value="">Unassigned</option>
                        {staff.map((member) => (
                            <option key={member.id} value={member.id}>
                                {member.full_name}
                            </option>
                        ))}
                    </select>
                    <button type="submit" disabled={assignPending} className={buttonClassName}>
                        {assignPending ? "Saving..." : "Save Assignment"}
                    </button>
                </form>
                {assignState?.error && (
                    <p className="mt-2 text-sm text-red-600">{assignState.error}</p>
                )}
            </div>

            {/* Log Communication */}
            <div className={cardClassName}>
                <h3 className="mb-1 font-semibold text-gray-900">Log Communication</h3>
                <p className="mb-3 text-xs text-gray-500">
                    Record a call, message or meeting that already happened.
                    Nothing is sent to the customer from here.
                </p>
                <form action={communicationAction} className="space-y-3">
                    <select name="channel" required defaultValue="" className={fieldClassName}>
                        <option value="" disabled>
                            Channel...
                        </option>
                        {IMPORT_COMMUNICATION_TYPES.map((value) => (
                            <option key={value} value={value}>
                                {IMPORT_COMMUNICATION_LABELS[value]}
                            </option>
                        ))}
                    </select>
                    <textarea
                        name="description"
                        required
                        minLength={3}
                        maxLength={2000}
                        rows={3}
                        placeholder="What was discussed, outcome, next steps..."
                        className={fieldClassName}
                    />
                    <button type="submit" disabled={communicationPending} className={buttonClassName}>
                        {communicationPending ? "Logging..." : "Log Communication"}
                    </button>
                </form>
                {communicationState?.error && (
                    <p className="mt-2 text-sm text-red-600">{communicationState.error}</p>
                )}
                {communicationState?.success && (
                    <p className="mt-2 text-sm text-green-600">Communication logged.</p>
                )}
            </div>

            {/* Internal Note */}
            <div className={cardClassName}>
                <h3 className="mb-3 font-semibold text-gray-900">Add Internal Note</h3>
                <form action={noteAction} className="space-y-3">
                    <textarea
                        name="description"
                        required
                        minLength={3}
                        maxLength={2000}
                        rows={3}
                        placeholder="Visible to staff only..."
                        className={fieldClassName}
                    />
                    <button type="submit" disabled={notePending} className={buttonClassName}>
                        {notePending ? "Adding..." : "Add Note"}
                    </button>
                </form>
                {noteState?.error && (
                    <p className="mt-2 text-sm text-red-600">{noteState.error}</p>
                )}
                {noteState?.success && (
                    <p className="mt-2 text-sm text-green-600">Note added.</p>
                )}
            </div>

            {/* Follow-up */}
            <div className={cardClassName}>
                <h3 className="mb-3 font-semibold text-gray-900">Schedule Follow-up</h3>
                {nextFollowUpAt && (
                    <p className="mb-3 text-sm text-gray-600">
                        Currently:{" "}
                        <span className="font-medium">
                            {new Date(nextFollowUpAt).toLocaleString()}
                        </span>
                    </p>
                )}
                <form action={followUpAction} className="space-y-3">
                    <input
                        type="datetime-local"
                        name="nextFollowUpAt"
                        required
                        aria-label="Follow-up date and time"
                        className={fieldClassName}
                    />
                    <button type="submit" disabled={followUpPending} className={buttonClassName}>
                        {followUpPending ? "Saving..." : "Save Follow-up"}
                    </button>
                </form>
                {nextFollowUpAt && (
                    <form action={clearFollowUpAction} className="mt-2">
                        <input type="hidden" name="nextFollowUpAt" value="" />
                        <button
                            type="submit"
                            disabled={clearFollowUpPending}
                            className="w-full rounded-md border border-gray-300 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                        >
                            {clearFollowUpPending ? "Clearing..." : "Clear Follow-up"}
                        </button>
                    </form>
                )}
                {(followUpState?.error || clearFollowUpState?.error) && (
                    <p className="mt-2 text-sm text-red-600">
                        {followUpState?.error || clearFollowUpState?.error}
                    </p>
                )}
            </div>
        </>
    );
}
