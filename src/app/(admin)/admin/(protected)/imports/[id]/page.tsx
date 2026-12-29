import Link from "next/link";
import { requireAdminUser } from "@/lib/auth";
import {
    IMPORT_ACTIVITY_LABELS,
    IMPORT_BODY_TYPES,
    IMPORT_CONDITIONS,
    IMPORT_FUEL_TYPES,
    IMPORT_STATUS_BADGES,
    IMPORT_STATUS_LABELS,
    IMPORT_TRANSMISSIONS,
    isImportRequestStatus,
} from "@/lib/import-requests";
import { getImportRequestDetailAction } from "../actions";
import ImportRequestActions from "./ImportRequestActions";

export const instant = false;

interface ImportRequestDetailPageProps {
    params: Promise<{ id: string }>;
}

function enumLabel(
    options: readonly { value: string; label: string }[],
    value: string | null,
) {
    if (!value) return "No preference";
    return options.find((option) => option.value === value)?.label || value;
}

function DetailField({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div>
            <p className="text-xs text-gray-500">{label}</p>
            <p className="text-sm font-medium text-gray-900">{value || "—"}</p>
        </div>
    );
}

export default async function ImportRequestDetailPage({ params }: ImportRequestDetailPageProps) {
    await requireAdminUser();

    const { id } = await params;
    const result = await getImportRequestDetailAction(id);

    if (!result.success || !result.data) {
        return (
            <div className="space-y-4 p-6">
                <Link href="/admin/imports" className="text-sm text-indigo-600 hover:text-indigo-800">
                    ← Back to import requests
                </Link>
                <p className="text-red-600">Import request not found.</p>
            </div>
        );
    }

    const { request, contact, activities, staff, actorNames } = result.data;

    const assigneeName = request.assigned_to
        ? actorNames[request.assigned_to] || "Unknown staff member"
        : null;

    const yearText =
        request.min_year !== null && request.max_year !== null
            ? request.min_year === request.max_year
                ? String(request.min_year)
                : `${request.min_year}–${request.max_year}`
            : request.min_year !== null
                ? `${request.min_year} or newer`
                : request.max_year !== null
                    ? `${request.max_year} or older`
                    : "Any year";

    const budgetText =
        request.budget_min !== null && request.budget_max !== null
            ? `${request.currency} ${Number(request.budget_min).toLocaleString()} – ${Number(request.budget_max).toLocaleString()}`
            : request.budget_max !== null
                ? `${request.currency} up to ${Number(request.budget_max).toLocaleString()}`
                : request.budget_min !== null
                    ? `${request.currency} ${Number(request.budget_min).toLocaleString()}+`
                    : "Not specified";

    return (
        <div className="space-y-6">
            <div>
                <Link href="/admin/imports" className="text-sm text-indigo-600 hover:text-indigo-800">
                    ← Back to import requests
                </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Main content */}
                <div className="space-y-6 lg:col-span-2">
                    {/* Header */}
                    <div className="rounded-lg border border-gray-200 bg-white p-6">
                        <div className="flex items-start justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">
                                    {request.request_code}
                                </h1>
                                <p className="mt-1 text-sm text-gray-500">
                                    Submitted {new Date(request.submitted_at).toLocaleString()}
                                </p>
                            </div>
                            <span
                                className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${isImportRequestStatus(request.status) ? IMPORT_STATUS_BADGES[request.status] : "bg-gray-100 text-gray-800"}`}
                            >
                                {isImportRequestStatus(request.status)
                                    ? IMPORT_STATUS_LABELS[request.status]
                                    : request.status}
                            </span>
                        </div>
                    </div>

                    {/* Vehicle requirements */}
                    <div className="rounded-lg border border-gray-200 bg-white p-6">
                        <h2 className="mb-4 text-lg font-semibold text-gray-900">
                            Vehicle Requirements
                        </h2>
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                            <DetailField label="Make" value={request.preferred_make} />
                            <DetailField label="Model" value={request.preferred_model} />
                            <DetailField label="Year" value={yearText} />
                            <DetailField label="Body style" value={enumLabel(IMPORT_BODY_TYPES, request.body_type)} />
                            <DetailField label="Transmission" value={enumLabel(IMPORT_TRANSMISSIONS, request.transmission)} />
                            <DetailField label="Fuel type" value={enumLabel(IMPORT_FUEL_TYPES, request.fuel_type)} />
                            <DetailField label="Condition" value={enumLabel(IMPORT_CONDITIONS, request.preferred_condition)} />
                            <DetailField label="Budget" value={budgetText} />
                            {request.preferred_trim && (
                                <DetailField label="Trim" value={request.preferred_trim} />
                            )}
                            {request.preferred_colour && (
                                <DetailField label="Preferred colour" value={request.preferred_colour} />
                            )}
                            {request.source_country && (
                                <DetailField label="Source country" value={request.source_country} />
                            )}
                        </div>
                        {request.requirements && (
                            <div className="mt-4 border-t border-gray-200 pt-4">
                                <p className="text-xs text-gray-500">Additional requirements</p>
                                <p className="mt-1 whitespace-pre-line text-sm text-gray-900">
                                    {request.requirements}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Management info */}
                    <div className="rounded-lg border border-gray-200 bg-white p-6">
                        <h2 className="mb-4 text-lg font-semibold text-gray-900">
                            Management
                        </h2>
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                            <DetailField label="Assigned to" value={assigneeName || "Unassigned"} />
                            <DetailField
                                label="Next follow-up"
                                value={
                                    request.next_follow_up_at
                                        ? new Date(request.next_follow_up_at).toLocaleString()
                                        : "Not scheduled"
                                }
                            />
                            <DetailField
                                label="Closed at"
                                value={
                                    request.closed_at
                                        ? new Date(request.closed_at).toLocaleString()
                                        : null
                                }
                            />
                            <DetailField
                                label="Last updated"
                                value={new Date(request.updated_at).toLocaleString()}
                            />
                        </div>
                        {request.internal_notes && (
                            <div className="mt-4 border-t border-gray-200 pt-4">
                                <p className="text-xs text-gray-500">Internal notes (staff only)</p>
                                <p className="mt-1 whitespace-pre-line text-sm text-gray-900">
                                    {request.internal_notes}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Activity timeline */}
                    <div className="rounded-lg border border-gray-200 bg-white p-6">
                        <h2 className="mb-4 text-lg font-semibold text-gray-900">
                            Activity Timeline
                        </h2>
                        {activities.length === 0 ? (
                            <p className="text-sm text-gray-500">No activities recorded</p>
                        ) : (
                            <div className="space-y-4">
                                {activities.map((activity) => (
                                    <div key={activity.id} className="flex gap-3">
                                        <div className="mt-2 h-2 w-2 flex-shrink-0 rounded-full bg-indigo-600" />
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-gray-900">
                                                {IMPORT_ACTIVITY_LABELS[activity.activity_type] || activity.activity_type}
                                                {activity.status_after && (
                                                    <span className="ml-2 text-xs font-normal text-gray-500">
                                                        → {isImportRequestStatus(activity.status_after)
                                                            ? IMPORT_STATUS_LABELS[activity.status_after]
                                                            : activity.status_after}
                                                    </span>
                                                )}
                                            </p>
                                            <p className="mt-1 whitespace-pre-line text-sm text-gray-600">
                                                {activity.description}
                                            </p>
                                            <p className="mt-1 text-xs text-gray-400">
                                                {new Date(activity.created_at).toLocaleString()}
                                                {activity.performed_by
                                                    ? ` · ${actorNames[activity.performed_by] || "Staff"}`
                                                    : " · Customer"}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {/* Customer info */}
                    <div className="rounded-lg border border-gray-200 bg-white p-6">
                        <h3 className="mb-3 font-semibold text-gray-900">Customer</h3>
                        {contact ? (
                            <div className="space-y-3">
                                <DetailField label="Name" value={contact.full_name} />
                                <div>
                                    <p className="text-xs text-gray-500">Phone</p>
                                    <a
                                        href={`tel:${contact.phone}`}
                                        className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
                                    >
                                        {contact.phone}
                                    </a>
                                </div>
                                {contact.whatsapp_phone && (
                                    <div>
                                        <p className="text-xs text-gray-500">WhatsApp</p>
                                        <a
                                            href={`https://wa.me/${contact.whatsapp_phone.replace(/\D/g, "")}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
                                        >
                                            {contact.whatsapp_phone}
                                        </a>
                                    </div>
                                )}
                                {contact.email && (
                                    <div>
                                        <p className="text-xs text-gray-500">Email</p>
                                        <a
                                            href={`mailto:${contact.email}`}
                                            className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
                                        >
                                            {contact.email}
                                        </a>
                                    </div>
                                )}
                                <DetailField label="Location" value={contact.location_text} />
                                {contact.preferred_channel && (
                                    <DetailField
                                        label="Preferred channel"
                                        value={contact.preferred_channel.replace("_", " ")}
                                    />
                                )}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500">Contact details unavailable</p>
                        )}
                    </div>

                    <ImportRequestActions
                        requestId={request.id}
                        currentStatus={request.status}
                        assignedTo={request.assigned_to}
                        nextFollowUpAt={request.next_follow_up_at}
                        staff={staff}
                    />
                </div>
            </div>
        </div>
    );
}
