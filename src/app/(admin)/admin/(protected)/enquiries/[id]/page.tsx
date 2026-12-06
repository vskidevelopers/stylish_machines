/* eslint-disable @typescript-eslint/no-explicit-any */
import { requireAdminUser } from "@/lib/auth";
import { getEnquiryDetailAction } from "../actions";
import Link from "next/link";
import EnquiryActions from "./EnquiryActions";

export const instant = false;

interface EnquiryDetailPageProps {
    params: Promise<{ id: string }>;
}

export default async function EnquiryDetailPage({ params }: EnquiryDetailPageProps) {
    await requireAdminUser();

    const { id } = await params;
    const result = await getEnquiryDetailAction(id);

    if (!result.success || !result.data) {
        return <div className="p-6 text-red-600">Enquiry not found</div>;
    }

    const { enquiry, activities, contact, vehicle } = result.data;

    return (
        <div className="p-6 space-y-6">
            <div>
                <Link
                    href="/admin/enquiries"
                    className="text-sm text-indigo-600 hover:text-indigo-800"
                >
                    ← Back to enquiries
                </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Enquiry Details */}
                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">
                                    {enquiry.enquiry_code}
                                </h1>
                                <p className="text-sm text-gray-500 mt-1">
                                    Received {new Date(enquiry.created_at).toLocaleString()}
                                </p>
                            </div>
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                                {enquiry.status.replace("_", " ")}
                            </span>
                        </div>

                        <div className="border-t border-gray-200 pt-4 space-y-3">
                            <div>
                                <p className="text-sm font-medium text-gray-700">Message</p>
                                <p className="mt-1 text-gray-900 whitespace-pre-line">
                                    {enquiry.message}
                                </p>
                            </div>

                            {enquiry.internal_notes && (
                                <div>
                                    <p className="text-sm font-medium text-gray-700">
                                        Internal Notes
                                    </p>
                                    <p className="mt-1 text-gray-900 whitespace-pre-line">
                                        {enquiry.internal_notes}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Activity Timeline */}
                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">
                            Activity Timeline
                        </h2>

                        {activities.length === 0 ? (
                            <p className="text-gray-500 text-sm">No activities recorded</p>
                        ) : (
                            <div className="space-y-4">
                                {activities.map((activity: any) => (
                                    <div key={activity.id} className="flex gap-3">
                                        <div className="flex-shrink-0 w-2 h-2 rounded-full bg-indigo-600 mt-2" />
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-gray-900">
                                                {activity.activity_type.replace("_", " ")}
                                            </p>
                                            <p className="text-sm text-gray-600 mt-1">
                                                {activity.description}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-1">
                                                {new Date(activity.created_at).toLocaleString()}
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
                    {/* Vehicle Information */}
                    {vehicle && (
                        <div className="bg-white rounded-lg border border-gray-200 p-6">
                            <h3 className="font-semibold text-gray-900 mb-3">Vehicle</h3>
                            <div className="space-y-2">
                                <div>
                                    <p className="text-xs text-gray-500">Listing Code</p>
                                    <p className="text-sm font-medium text-gray-900">
                                        {vehicle.listing_code}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Title</p>
                                    <p className="text-sm font-medium text-gray-900">
                                        {vehicle.title}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Details</p>
                                    <p className="text-sm text-gray-700">
                                        {vehicle.year} {vehicle.make} {vehicle.model}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Price</p>
                                    <p className="text-sm font-semibold text-indigo-600">
                                        {new Intl.NumberFormat("en-KE", {
                                            style: "currency",
                                            currency: vehicle.currency || "KES",
                                            maximumFractionDigits: 0,
                                        }).format(Number(vehicle.price_amount))}
                                    </p>
                                </div>
                                <div className="pt-2">
                                    <Link
                                        href={`/vehicles/${vehicle.slug}`}
                                        target="_blank"
                                        className="text-sm text-indigo-600 hover:text-indigo-800"
                                    >
                                        View public listing →
                                    </Link>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Contact Information */}
                    {contact && (
                        <div className="bg-white rounded-lg border border-gray-200 p-6">
                            <h3 className="font-semibold text-gray-900 mb-3">
                                Contact Details
                            </h3>
                            <div className="space-y-3">
                                <div>
                                    <p className="text-xs text-gray-500">Name</p>
                                    <p className="text-sm font-medium text-gray-900">
                                        {contact.full_name}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Phone</p>
                                    <p className="text-sm text-gray-900">
                                        <a
                                            href={`tel:${contact.phone}`}
                                            className="text-indigo-600 hover:text-indigo-800"
                                        >
                                            {contact.phone}
                                        </a>
                                    </p>
                                </div>
                                {contact.whatsapp_phone && (
                                    <div>
                                        <p className="text-xs text-gray-500">WhatsApp</p>
                                        <p className="text-sm text-gray-900">
                                            <a
                                                href={`https://wa.me/${contact.whatsapp_phone.replace(/\D/g, "")}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-indigo-600 hover:text-indigo-800"
                                            >
                                                {contact.whatsapp_phone}
                                            </a>
                                        </p>
                                    </div>
                                )}
                                {contact.email && (
                                    <div>
                                        <p className="text-xs text-gray-500">Email</p>
                                        <p className="text-sm text-gray-900">
                                            <a
                                                href={`mailto:${contact.email}`}
                                                className="text-indigo-600 hover:text-indigo-800"
                                            >
                                                {contact.email}
                                            </a>
                                        </p>
                                    </div>
                                )}
                                {contact.location_text && (
                                    <div>
                                        <p className="text-xs text-gray-500">Location</p>
                                        <p className="text-sm text-gray-900">
                                            {contact.location_text}
                                        </p>
                                    </div>
                                )}
                                {contact.preferred_channel && (
                                    <div>
                                        <p className="text-xs text-gray-500">Preferred Contact</p>
                                        <p className="text-sm text-gray-900 capitalize">
                                            {contact.preferred_channel.replace("_", " ")}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Status Management */}
                    <EnquiryActions enquiry={enquiry} />
                </div>
            </div>
        </div>
    );
}