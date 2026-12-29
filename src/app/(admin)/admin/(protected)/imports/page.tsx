import Link from "next/link";
import { requireAdminUser } from "@/lib/auth";
import {
    IMPORT_ACTIVITY_LABELS,
    IMPORT_REQUEST_STATUSES,
    IMPORT_STATUS_BADGES,
    IMPORT_STATUS_LABELS,
    isImportRequestStatus,
} from "@/lib/import-requests";
import { listAssignableStaffAction, listImportRequestsAction } from "./actions";

export const instant = false;

interface ImportsPageProps {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

function formatYearRange(min: number | null, max: number | null) {
    if (min !== null && max !== null) {
        return min === max ? String(min) : `${min}–${max}`;
    }
    if (min !== null) return `${min}+`;
    if (max !== null) return `Up to ${max}`;
    return "Any";
}

function formatBudget(
    min: number | null,
    max: number | null,
    currency: string,
) {
    const format = (amount: number) =>
        new Intl.NumberFormat("en-KE", { maximumFractionDigits: 0 }).format(amount);
    if (min !== null && max !== null) {
        return `${currency} ${format(min)}–${format(max)}`;
    }
    if (max !== null) return `${currency} up to ${format(max)}`;
    if (min !== null) return `${currency} ${format(min)}+`;
    return "Not specified";
}

export default async function ImportRequestsPage({ searchParams }: ImportsPageProps) {
    await requireAdminUser();

    const params = await searchParams;
    const status = typeof params.status === "string" ? params.status : "all";
    const search = typeof params.search === "string" ? params.search : "";
    const assignedTo = typeof params.assignedTo === "string" ? params.assignedTo : "all";
    const dateFrom = typeof params.dateFrom === "string" ? params.dateFrom : "";
    const dateTo = typeof params.dateTo === "string" ? params.dateTo : "";
    const page = Number(params.page) || 1;

    const [result, staffResult] = await Promise.all([
        listImportRequestsAction({ status, search, assignedTo, dateFrom, dateTo, page }),
        listAssignableStaffAction(),
    ]);

    console.log("🚨 LIST IMPORT REQUESTS lo:", result);

    if (!result.success || !result.data) {
        return (
            <div className="p-6 text-red-600">
                Failed to load import requests. Refresh the page to try again.
            </div>
        );
    }

    const { requests, total, totalPages } = result.data;
    const staff = staffResult.success && staffResult.data ? staffResult.data : [];

    const buildFilterUrl = (newFilters: Record<string, string>) => {
        const current = { status, search, assignedTo, dateFrom, dateTo, page: page.toString() };
        const merged = { ...current, ...newFilters };
        const query = new URLSearchParams();
        Object.entries(merged).forEach(([key, value]) => {
            if (value && value !== "all" && value !== "") {
                query.set(key, value);
            }
        });
        const queryString = query.toString();
        return queryString ? `/admin/imports?${queryString}` : "/admin/imports";
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Import Requests</h1>
                <p className="mt-1 text-sm text-gray-500">
                    {total} total request{total === 1 ? "" : "s"}
                </p>
            </div>

            {/* Filters */}
            <div className="rounded-lg border border-gray-200 bg-white p-4">
                <form className="flex flex-wrap items-end gap-3">
                    <div className="min-w-[200px] flex-1">
                        <label htmlFor="filter-search" className="mb-1 block text-xs font-medium text-gray-500">
                            Search
                        </label>
                        <input
                            id="filter-search"
                            type="text"
                            name="search"
                            defaultValue={search}
                            placeholder="Code, make, model, customer or phone..."
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label htmlFor="filter-status" className="mb-1 block text-xs font-medium text-gray-500">
                            Status
                        </label>
                        <select
                            id="filter-status"
                            name="status"
                            defaultValue={status}
                            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
                        >
                            <option value="all">All Statuses</option>
                            {IMPORT_REQUEST_STATUSES.map((value) => (
                                <option key={value} value={value}>
                                    {IMPORT_STATUS_LABELS[value]}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="filter-staff" className="mb-1 block text-xs font-medium text-gray-500">
                            Assigned staff
                        </label>
                        <select
                            id="filter-staff"
                            name="assignedTo"
                            defaultValue={assignedTo}
                            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
                        >
                            <option value="all">All Staff</option>
                            <option value="unassigned">Unassigned</option>
                            {staff.map((member) => (
                                <option key={member.id} value={member.id}>
                                    {member.full_name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="filter-date-from" className="mb-1 block text-xs font-medium text-gray-500">
                            From
                        </label>
                        <input
                            id="filter-date-from"
                            type="date"
                            name="dateFrom"
                            defaultValue={dateFrom}
                            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label htmlFor="filter-date-to" className="mb-1 block text-xs font-medium text-gray-500">
                            To
                        </label>
                        <input
                            id="filter-date-to"
                            type="date"
                            name="dateTo"
                            defaultValue={dateTo}
                            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
                        />
                    </div>
                    <button
                        type="submit"
                        className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        Apply
                    </button>
                </form>
            </div>

            {/* Requests table */}
            <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
                {requests.length === 0 ? (
                    <div className="p-12 text-center text-gray-500">
                        No import requests found
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    {["Ref", "Customer", "Phone", "Make / Model", "Year", "Budget", "Status", "Assigned", "Submitted", "Latest Activity", ""].map((heading, index) => (
                                        <th
                                            key={index}
                                            className="whitespace-nowrap px-4 py-3 text-left text-xs font-medium uppercase text-gray-500"
                                        >
                                            {heading}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {requests.map((request) => (
                                    <tr key={request.id} className="hover:bg-gray-50">
                                        <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-gray-900">
                                            {request.request_code}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                                            {request.customer?.full_name || "—"}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">
                                            {request.customer?.phone || "—"}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                                            {request.preferred_make}
                                            {request.preferred_model ? ` ${request.preferred_model}` : ""}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">
                                            {formatYearRange(request.min_year, request.max_year)}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">
                                            {formatBudget(request.budget_min, request.budget_max, request.currency)}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3">
                                            <span
                                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${isImportRequestStatus(request.status) ? IMPORT_STATUS_BADGES[request.status] : "bg-gray-100 text-gray-800"}`}
                                            >
                                                {isImportRequestStatus(request.status)
                                                    ? IMPORT_STATUS_LABELS[request.status]
                                                    : request.status}
                                            </span>
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">
                                            {request.assignee?.full_name || "Unassigned"}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-500">
                                            {new Date(request.submitted_at).toLocaleDateString()}
                                        </td>
                                        <td className="max-w-[220px] px-4 py-3 text-sm text-gray-600">
                                            {request.latest_activity ? (
                                                <div>
                                                    <p className="truncate font-medium text-gray-700">
                                                        {IMPORT_ACTIVITY_LABELS[request.latest_activity.activity_type] || request.latest_activity.activity_type}
                                                    </p>
                                                    <p className="text-xs text-gray-400">
                                                        {new Date(request.latest_activity.created_at).toLocaleString()}
                                                    </p>
                                                </div>
                                            ) : (
                                                "—"
                                            )}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3 text-right text-sm">
                                            <Link
                                                href={`/admin/imports/${request.id}`}
                                                className="font-medium text-indigo-600 hover:text-indigo-900"
                                            >
                                                View
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex justify-center gap-2">
                    {page > 1 && (
                        <Link
                            href={buildFilterUrl({ page: (page - 1).toString() })}
                            className="rounded-md border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
                        >
                            Previous
                        </Link>
                    )}
                    <span className="px-4 py-2 text-sm text-gray-700">
                        Page {page} of {totalPages}
                    </span>
                    {page < totalPages && (
                        <Link
                            href={buildFilterUrl({ page: (page + 1).toString() })}
                            className="rounded-md border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
                        >
                            Next
                        </Link>
                    )}
                </div>
            )}
        </div>
    );
}
