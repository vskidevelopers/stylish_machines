import Link from "next/link";
import { requireAdminUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export const instant = false;

const STATUSES = [
    "submitted",
    "under_review",
    "changes_requested",
    "approved_awaiting_payment",
    "payment_pending_confirmation",
    "ready_to_publish",
    "published",
    "rejected",
    "withdrawn",
] as const;

const STATUS_STYLES: Record<string, string> = {
    submitted: "bg-blue-100 text-blue-800",
    under_review: "bg-indigo-100 text-indigo-800",
    changes_requested: "bg-amber-100 text-amber-800",
    approved_awaiting_payment: "bg-purple-100 text-purple-800",
    payment_pending_confirmation: "bg-orange-100 text-orange-800",
    ready_to_publish: "bg-green-100 text-green-800",
    published: "bg-emerald-100 text-emerald-800",
    rejected: "bg-red-100 text-red-800",
    withdrawn: "bg-gray-100 text-gray-700",
};

type SubmissionsPageProps = {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

function single(value: string | string[] | undefined) {
    return Array.isArray(value) ? value[0] : value;
}

function formatCurrency(amount: number | null, currency: string | null) {
    if (amount === null) return "—";
    try {
        return new Intl.NumberFormat("en-KE", {
            style: "currency",
            currency: currency || "KES",
            maximumFractionDigits: 0,
        }).format(Number(amount));
    } catch {
        return `${currency || "KES"} ${Number(amount).toLocaleString("en-KE")}`;
    }
}

export default async function SubmissionsPage({ searchParams }: SubmissionsPageProps) {
    const admin = await requireAdminUser();
    const params = await searchParams;
    const search = (single(params.search) || "").trim().slice(0, 100);
    const selectedStatus = single(params.status) || "all";
    const status = (STATUSES as readonly string[]).includes(selectedStatus)
        ? selectedStatus
        : "all";
    const requestedPage = Number(single(params.page) || 1);
    const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    const pageSize = 20;
    const from = (page - 1) * pageSize;
    const supabase = createAdminClient();

    let query = supabase
        .from("staff_admin_submissions")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false });
    if (status !== "all") query = query.eq("status", status);
    if (search) {
        const safeSearch = search.replace(/[,%()_*\\]/g, " ").trim();
        if (safeSearch) {
            const pattern = `%${safeSearch}%`;
            query = query.or(
                `submission_code.ilike.${pattern},make.ilike.${pattern},model.ilike.${pattern}`,
            );
        }
    }

    const { data: submissions, error, count } = await query.range(from, from + pageSize - 1);
    if (error) {
        console.error("Could not load owner submissions:", error.message);
        return <p className="rounded-lg bg-red-50 p-4 text-sm text-red-800">Submissions could not be loaded.</p>;
    }

    const contactIds = Array.from(
        new Set((submissions || []).map((submission) => submission.owner_contact_id).filter(Boolean)),
    );
    const { data: contacts, error: contactError } = contactIds.length
        ? await supabase
            .from("contacts")
            .select("id, full_name, phone")
            .in("id", contactIds)
        : { data: [], error: null };
    if (contactError) {
        console.error("Could not load submission contacts:", contactError.message);
    }
    const contactById = new Map((contacts || []).map((contact) => [contact.id, contact]));
    const total = count || 0;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const baseParams = new URLSearchParams();
    if (search) baseParams.set("search", search);
    if (status !== "all") baseParams.set("status", status);
    const pageHref = (nextPage: number) => {
        const nextParams = new URLSearchParams(baseParams);
        nextParams.set("page", String(nextPage));
        return `/admin/submissions?${nextParams.toString()}`;
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Owner Submissions</h1>
                    <p className="mt-1 text-sm text-gray-600">
                        Review third-party vehicle listing requests.
                    </p>
                </div>
                <p className="text-sm text-gray-500">{total} total</p>
            </div>

            <form method="get" className="grid grid-cols-1 gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm sm:grid-cols-[1fr_240px_auto]">
                <input
                    type="search"
                    name="search"
                    defaultValue={search}
                    placeholder="Search reference, make, or model"
                    className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
                <select
                    name="status"
                    defaultValue={status}
                    className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                >
                    <option value="all">All statuses</option>
                    {STATUSES.map((value) => (
                        <option key={value} value={value}>{value.replaceAll("_", " ")}</option>
                    ))}
                </select>
                <button className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
                    Search
                </button>
            </form>

            <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                {["Reference", "Owner", "Vehicle", "Asking price", "Status", "Received", ""].map((heading) => (
                                    <th key={heading} scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        {heading}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {(submissions || []).map((submission) => {
                                const contact = contactById.get(submission.owner_contact_id || "");
                                const label = submission.status || "unknown";
                                return (
                                    <tr key={submission.id}>
                                        <td className="whitespace-nowrap px-4 py-4 text-sm font-semibold text-gray-900">
                                            {submission.submission_code}
                                        </td>
                                        <td className="px-4 py-4 text-sm">
                                            <p className="font-medium text-gray-900">{contact?.full_name || "—"}</p>
                                            <p className="text-gray-500">{contact?.phone || "—"}</p>
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-700">
                                            {[submission.year, submission.make, submission.model].filter(Boolean).join(" ")}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-4 text-sm font-medium text-gray-900">
                                            {formatCurrency(submission.asking_price, submission.currency)}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-4">
                                            <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[label] || "bg-gray-100 text-gray-700"}`}>
                                                {label.replaceAll("_", " ")}
                                            </span>
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-500">
                                            {submission.created_at ? new Date(submission.created_at).toLocaleDateString() : "—"}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-4 text-right text-sm">
                                            <Link href={`/admin/submissions/${submission.id}`} className="font-medium text-indigo-600 hover:text-indigo-800">
                                                View
                                            </Link>
                                        </td>
                                    </tr>
                                );
                            })}
                            {(!submissions || submissions.length === 0) && (
                                <tr>
                                    <td colSpan={7} className="px-4 py-12 text-center text-sm text-gray-500">
                                        No submissions match these filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3">
                    <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
                    <div className="flex gap-2">
                        {page > 1 && <Link href={pageHref(page - 1)} className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50">Previous</Link>}
                        {page < totalPages && <Link href={pageHref(page + 1)} className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50">Next</Link>}
                    </div>
                </div>
            </div>
            <span className="sr-only">Signed in as {admin.full_name}</span>
        </div>
    );
}
