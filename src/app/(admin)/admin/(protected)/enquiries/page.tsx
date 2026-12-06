/* eslint-disable @typescript-eslint/no-explicit-any */
import { requireAdminUser } from "@/lib/auth";
import { listEnquiriesAction } from "./actions";
import Link from "next/link";

export const instant = false;

interface EnquiriesPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function EnquiriesPage({ searchParams }: EnquiriesPageProps) {
  await requireAdminUser();

  const params = await searchParams;
  const status = (params.status as string) || "all";
  const search = (params.search as string) || "";
  const page = Number(params.page) || 1;

  const result = await listEnquiriesAction({ status, search, page });

  if (!result.success || !result.data) {
    return <div className="p-6 text-red-600">Failed to load enquiries</div>;
  }

  const { enquiries, total, totalPages } = result.data;

  const buildFilterUrl = (newFilters: Record<string, string>) => {
    const current = { status, search, page: page.toString() };
    const merged = { ...current, ...newFilters };
    const searchParams = new URLSearchParams();
    Object.entries(merged).forEach(([key, value]) => {
      if (value && value !== "all" && value !== "") {
        searchParams.set(key, value);
      }
    });
    return `/admin/enquiries?${searchParams.toString()}`;
  };

  const getStatusBadge = (status: string) => {
    const badges: Record<string, string> = {
      new: "bg-blue-100 text-blue-800",
      contact_initiated: "bg-indigo-100 text-indigo-800",
      follow_up: "bg-amber-100 text-amber-800",
      in_progress: "bg-purple-100 text-purple-800",
      closed: "bg-gray-100 text-gray-800",
    };
    return badges[status] || "bg-gray-100 text-gray-800";
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Sales Enquiries</h1>
        <p className="text-sm text-gray-500 mt-1">
          {total} total enquiries
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <form className="flex flex-wrap gap-3">
          <input
            type="text"
            name="search"
            defaultValue={search}
            placeholder="Search by code or message..."
            className="flex-1 min-w-[200px] px-3 py-2 border border-gray-300 rounded-md text-sm"
          />
          <select
            name="status"
            defaultValue={status}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="contact_initiated">Contact Initiated</option>
            <option value="follow_up">Follow Up</option>
            <option value="in_progress">In Progress</option>
            <option value="closed">Closed</option>
          </select>
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700"
          >
            Apply
          </button>
        </form>
      </div>

      {/* Enquiries Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        {enquiries.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            No enquiries found
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Code
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Vehicle
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Message
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Date
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {enquiries.map((enquiry: any) => (
                <tr key={enquiry.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    {enquiry.enquiry_code}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {enquiry.vehicle_id ? "Vehicle linked" : "—"}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                    {enquiry.message || "—"}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(
                        enquiry.status
                      )}`}
                    >
                      {enquiry.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(enquiry.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right text-sm">
                    <Link
                      href={`/admin/enquiries/${enquiry.id}`}
                      className="text-indigo-600 hover:text-indigo-900 font-medium"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {page > 1 && (
            <Link
              href={buildFilterUrl({ page: (page - 1).toString() })}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50"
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
              className="px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50"
            >
              Next
            </Link>
          )}
        </div>
      )}
    </div>
  );
}