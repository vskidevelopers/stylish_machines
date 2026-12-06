import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicVehicleBySlug } from "@/lib/public-vehicles";
import VehicleGallery from "@/components/public/VehicleGallery";
import VehicleEnquiryForm from "@/components/public/VehicleEnquiryForm";

export const instant = false;
interface VehicleDetailPageProps {
    params: Promise<{
        slug: string;
    }>;
}

function formatLabel(value: string | null): string | null {
    if (!value) return null;
    return value.replace(/_/g, " ");
}

function formatPrice(amount: number, currency: string): string {
    return new Intl.NumberFormat("en-KE", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
    }).format(amount);
}

function getAvailabilityCopy(saleStatus: string): {
    label: string;
    description: string;
    className: string;
} {
    switch (saleStatus) {
        case "sold":
            return {
                label: "Sold",
                description: "This vehicle has been sold and is no longer available.",
                className: "bg-red-50 text-red-800 ring-red-600/20",
            };
        case "reserved":
            return {
                label: "Reserved",
                description: "This vehicle is currently reserved.",
                className: "bg-amber-50 text-amber-800 ring-amber-600/20",
            };
        case "available":
        default:
            return {
                label: "Available",
                description: "This vehicle is currently available.",
                className: "bg-green-50 text-green-800 ring-green-600/20",
            };
    }
}

export default async function VehicleDetailPage({
    params,
}: VehicleDetailPageProps) {
    const { slug } = await params;
    const vehicle = await getPublicVehicleBySlug(slug);

    if (!vehicle) {
        notFound();
    }

    const availability = getAvailabilityCopy(vehicle.sale_status);

    const specs = [
        { label: "Make", value: vehicle.make },
        { label: "Model", value: vehicle.model },
        { label: "Year", value: vehicle.year?.toString() },
        { label: "Trim", value: vehicle.trim },
        { label: "Body Type", value: formatLabel(vehicle.body_type) },
        { label: "Fuel Type", value: formatLabel(vehicle.fuel_type) },
        { label: "Transmission", value: formatLabel(vehicle.transmission) },
        {
            label: "Mileage",
            value:
                vehicle.mileage !== null
                    ? `${vehicle.mileage.toLocaleString()} ${vehicle.mileage_unit || "km"}`
                    : null,
        },
        {
            label: "Engine Capacity",
            value: vehicle.engine_cc ? `${vehicle.engine_cc.toLocaleString()} cc` : null,
        },
        { label: "Drivetrain", value: formatLabel(vehicle.drivetrain) },
        { label: "Exterior Colour", value: vehicle.exterior_colour },
        { label: "Interior Colour", value: vehicle.interior_colour },
        { label: "Seats", value: vehicle.seats?.toString() },
        { label: "Doors", value: vehicle.doors?.toString() },
        { label: "Steering", value: formatLabel(vehicle.steering_position) },
        { label: "Condition", value: formatLabel(vehicle.condition) },
        {
            label: "Listing Source",
            value:
                vehicle.listing_source === "dealer_owned"
                    ? "Stylish Motors Owned"
                    : "Owner Listed",
        },
    ].filter((spec) => spec.value);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="mb-6">
                <Link
                    href="/vehicles"
                    className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
                >
                    ← Back to vehicles
                </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <VehicleGallery images={vehicle.images} title={vehicle.title} />

                    <section className="bg-white rounded-xl shadow-sm p-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">
                            Vehicle Description
                        </h2>
                        <p className="whitespace-pre-line text-gray-700 leading-7">
                            {vehicle.description}
                        </p>
                    </section>

                    <section className="bg-white rounded-xl shadow-sm p-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">
                            Specifications
                        </h2>

                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {specs.map((spec) => (
                                <div
                                    key={spec.label}
                                    className="border-b border-gray-100 pb-3"
                                >
                                    <dt className="text-sm text-gray-500">{spec.label}</dt>
                                    <dd className="mt-1 font-medium text-gray-900 capitalize">
                                        {spec.value}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </section>

                    {vehicle.features.length > 0 && (
                        <section className="bg-white rounded-xl shadow-sm p-6">
                            <h2 className="text-xl font-semibold text-gray-900 mb-4">
                                Features
                            </h2>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {vehicle.features.map((feature) => (
                                    <div
                                        key={feature.id}
                                        className="flex items-center gap-2 text-gray-700"
                                    >
                                        <span className="h-2 w-2 rounded-full bg-indigo-600" />
                                        <span>{feature.feature_name}</span>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </div>

                <aside className="lg:col-span-1">
                    <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24 space-y-6">
                        <div>
                            <p className="text-sm text-gray-500 mb-1">
                                Ref: {vehicle.listing_code}
                            </p>
                            <h1 className="text-2xl font-bold text-gray-900">
                                {vehicle.title}
                            </h1>
                            <p className="mt-2 text-gray-600">
                                {vehicle.year} {vehicle.make} {vehicle.model}
                            </p>
                        </div>

                        <div>
                            <p className="text-3xl font-bold text-indigo-600">
                                {formatPrice(vehicle.price_amount, vehicle.currency)}
                            </p>
                            {vehicle.price_negotiable && (
                                <p className="mt-1 text-sm text-gray-500">
                                    Price negotiable
                                </p>
                            )}
                        </div>

                        <div
                            className={`rounded-lg px-4 py-3 text-sm ring-1 ${availability.className}`}
                        >
                            <p className="font-semibold">{availability.label}</p>
                            <p className="mt-1">{availability.description}</p>
                        </div>

                        {/* Only show enquiry form if vehicle is available */}
                        {vehicle.sale_status === "available" ? (
                            <VehicleEnquiryForm
                                vehicleId={vehicle.id}
                                vehicleTitle={vehicle.title}
                                listingCode={vehicle.listing_code}
                            />
                        ) : (
                            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                                <p className="text-sm text-gray-600">
                                    This vehicle is currently {vehicle.sale_status}.
                                    {vehicle.sale_status === "sold" && " It is no longer available for purchase."}
                                    {vehicle.sale_status === "reserved" && " Please contact us for more information."}
                                </p>
                            </div>
                        )}
                    </div>
                </aside>
            </div>
        </div>
    );
}