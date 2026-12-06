import { getPublicVehicles, getDistinctMakes, PublicVehicleFilters } from "@/lib/public-vehicles";
import VehicleCard from "@/components/public/VehicleCard";
import Link from "next/link";

export const instant = false;
interface VehiclesPageProps {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function VehiclesPage({ searchParams }: VehiclesPageProps) {
    const params = await searchParams;

    const filters: PublicVehicleFilters = {
        q: params.q as string,
        make: params.make as string,
        body_type: params.body_type as string,
        fuel_type: params.fuel_type as string,
        transmission: params.transmission as string,
        condition: params.condition as string,
        min_price: params.min_price ? Number(params.min_price) : undefined,
        max_price: params.max_price ? Number(params.max_price) : undefined,
        min_year: params.min_year ? Number(params.min_year) : undefined,
        max_year: params.max_year ? Number(params.max_year) : undefined,
        sort: (params.sort as PublicVehicleFilters["sort"]) || "newest",
        page: params.page ? Number(params.page) : 1,
    };

    const [result, makes] = await Promise.all([
        getPublicVehicles(filters),
        getDistinctMakes(),
    ]);

    const buildFilterUrl = (newFilters: Partial<PublicVehicleFilters>) => {
        const merged = { ...filters, ...newFilters, page: 1 };
        const search = new URLSearchParams();
        Object.entries(merged).forEach(([key, value]) => {
            if (value !== undefined && value !== "" && value !== null) {
                search.set(key, String(value));
            }
        });
        return `/vehicles?${search.toString()}`;
    };

    const clearFiltersUrl = "/vehicles";

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    Browse Vehicles
                </h1>
                <p className="text-gray-600">
                    {result.total} {result.total === 1 ? "vehicle" : "vehicles"} available
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Filters Sidebar */}
                <aside className="lg:col-span-1">
                    <div className="bg-white rounded-lg shadow-sm p-6 sticky top-20">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="font-semibold text-gray-900">Filters</h2>
                            <Link
                                href={clearFiltersUrl}
                                className="text-sm text-indigo-600 hover:text-indigo-800"
                            >
                                Clear all
                            </Link>
                        </div>

                        <form className="space-y-4">
                            {/* Search */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Search
                                </label>
                                <input
                                    type="text"
                                    name="q"
                                    defaultValue={filters.q || ""}
                                    placeholder="Make, model..."
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-indigo-500 focus:border-indigo-500"
                                />
                            </div>

                            {/* Make */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Make
                                </label>
                                <select
                                    name="make"
                                    defaultValue={filters.make || ""}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-indigo-500 focus:border-indigo-500"
                                >
                                    <option value="">All makes</option>
                                    {makes.map((make) => (
                                        <option key={make} value={make}>
                                            {make}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Body Type */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Body Type
                                </label>
                                <select
                                    name="body_type"
                                    defaultValue={filters.body_type || ""}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-indigo-500 focus:border-indigo-500"
                                >
                                    <option value="">All types</option>
                                    <option value="suv">SUV</option>
                                    <option value="sedan">Sedan</option>
                                    <option value="hatchback">Hatchback</option>
                                    <option value="pickup">Pickup</option>
                                    <option value="van">Van</option>
                                    <option value="truck">Truck</option>
                                </select>
                            </div>

                            {/* Transmission */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Transmission
                                </label>
                                <select
                                    name="transmission"
                                    defaultValue={filters.transmission || ""}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-indigo-500 focus:border-indigo-500"
                                >
                                    <option value="">All</option>
                                    <option value="automatic">Automatic</option>
                                    <option value="manual">Manual</option>
                                </select>
                            </div>

                            {/* Fuel Type */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Fuel Type
                                </label>
                                <select
                                    name="fuel_type"
                                    defaultValue={filters.fuel_type || ""}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-indigo-500 focus:border-indigo-500"
                                >
                                    <option value="">All</option>
                                    <option value="petrol">Petrol</option>
                                    <option value="diesel">Diesel</option>
                                    <option value="hybrid">Hybrid</option>
                                    <option value="electric">Electric</option>
                                </select>
                            </div>

                            {/* Price Range */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Price Range (KES)
                                </label>
                                <div className="grid grid-cols-2 gap-2">
                                    <input
                                        type="number"
                                        name="min_price"
                                        defaultValue={filters.min_price || ""}
                                        placeholder="Min"
                                        className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-indigo-500 focus:border-indigo-500"
                                    />
                                    <input
                                        type="number"
                                        name="max_price"
                                        defaultValue={filters.max_price || ""}
                                        placeholder="Max"
                                        className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-indigo-500 focus:border-indigo-500"
                                    />
                                </div>
                            </div>

                            {/* Sort */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Sort By
                                </label>
                                <select
                                    name="sort"
                                    defaultValue={filters.sort || "newest"}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-indigo-500 focus:border-indigo-500"
                                >
                                    <option value="newest">Newest First</option>
                                    <option value="price_asc">Price: Low to High</option>
                                    <option value="price_desc">Price: High to Low</option>
                                    <option value="year_desc">Year: Newest</option>
                                </select>
                            </div>

                            <button
                                type="submit"
                                className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 transition-colors font-medium"
                            >
                                Apply Filters
                            </button>
                        </form>
                    </div>
                </aside>

                {/* Vehicle Grid */}
                <div className="lg:col-span-3">
                    {result.vehicles.length === 0 ? (
                        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                            <p className="text-gray-500 mb-4">No vehicles found matching your criteria.</p>
                            <Link
                                href={clearFiltersUrl}
                                className="text-indigo-600 hover:text-indigo-800 font-medium"
                            >
                                Clear filters
                            </Link>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                                {result.vehicles.map((vehicle) => (
                                    <VehicleCard key={vehicle.id} vehicle={vehicle} />
                                ))}
                            </div>

                            {/* Pagination */}
                            {result.totalPages > 1 && (
                                <div className="mt-8 flex justify-center items-center space-x-2">
                                    {result.page > 1 && (
                                        <Link
                                            href={buildFilterUrl({ page: result.page - 1 })}
                                            className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                                        >
                                            Previous
                                        </Link>
                                    )}

                                    <span className="px-4 py-2 text-gray-700">
                                        Page {result.page} of {result.totalPages}
                                    </span>

                                    {result.page < result.totalPages && (
                                        <Link
                                            href={buildFilterUrl({ page: result.page + 1 })}
                                            className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                                        >
                                            Next
                                        </Link>
                                    )}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}