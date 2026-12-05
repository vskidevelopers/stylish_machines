import Link from "next/link";
import { PublicVehicle } from "@/lib/public-vehicles";

export default function VehicleCard({ vehicle }: { vehicle: PublicVehicle }) {
    const formatPrice = (amount: number, currency: string) => {
        return new Intl.NumberFormat("en-KE", {
            style: "currency",
            currency: currency || "KES",
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const getStatusBadge = (status: string) => {
        const badges: Record<string, { label: string; className: string }> = {
            available: {
                label: "Available",
                className: "bg-green-100 text-green-800",
            },
            reserved: {
                label: "Reserved",
                className: "bg-amber-100 text-amber-800",
            },
            sold: {
                label: "Sold",
                className: "bg-red-100 text-red-800",
            },
        };
        const badge = badges[status] || badges.available;
        return (
            <span
                className={`px-2 py-1 text-xs font-semibold rounded ${badge.className}`}
            >
                {badge.label}
            </span>
        );
    };

    return (
        <Link
            href={`/vehicles/${vehicle.slug}`}
            className="group bg-white rounded-lg shadow-sm hover:shadow-lg transition-shadow overflow-hidden"
        >
            <div className="aspect-[16/10] bg-gray-100 relative overflow-hidden">
                {vehicle.cover_image_url ? (
                    <img
                        src={vehicle.cover_image_url}
                        alt={vehicle.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                        No image
                    </div>
                )}
                <div className="absolute top-3 right-3">{getStatusBadge(vehicle.sale_status)}</div>
            </div>

            <div className="p-4">
                <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1">
                    {vehicle.title}
                </h3>
                <p className="text-sm text-gray-600 mb-3">
                    {vehicle.year} {vehicle.make} {vehicle.model}
                </p>

                <div className="flex items-center justify-between mb-3">
                    <span className="text-xl font-bold text-indigo-600">
                        {formatPrice(vehicle.price_amount, vehicle.currency)}
                    </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs text-gray-600 border-t pt-3">
                    {vehicle.mileage && (
                        <div>
                            <div className="font-semibold text-gray-900">
                                {vehicle.mileage.toLocaleString()}
                            </div>
                            <div>{vehicle.mileage_unit || "km"}</div>
                        </div>
                    )}
                    {vehicle.transmission && (
                        <div>
                            <div className="font-semibold text-gray-900 capitalize">
                                {vehicle.transmission.replace("_", " ")}
                            </div>
                            <div>Transmission</div>
                        </div>
                    )}
                    {vehicle.fuel_type && (
                        <div>
                            <div className="font-semibold text-gray-900 capitalize">
                                {vehicle.fuel_type.replace("_", " ")}
                            </div>
                            <div>Fuel</div>
                        </div>
                    )}
                </div>
            </div>
        </Link>
    );
}