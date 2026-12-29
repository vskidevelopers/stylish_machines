import Link from "next/link";

export default function PublicHeader() {
    return (
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    <Link href="/" className="flex items-center space-x-2">
                        <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-xl">SM</span>
                        </div>
                        <span className="text-xl font-bold text-gray-900">
                            Stylish Motors
                        </span>
                    </Link>

                    <nav className="flex items-center gap-6">
                        <Link
                            href="/vehicles"
                            className="text-gray-700 hover:text-indigo-600 font-medium transition-colors"
                        >
                            Vehicles
                        </Link>

                        <Link
                            href="/sell-your-car"
                            className="text-gray-700 hover:text-indigo-600 font-medium transition-colors"
                        >
                            Sell Your Car
                        </Link>

                        <Link
                            href="/import-vehicle"
                            className="text-gray-700 hover:text-indigo-600 font-medium transition-colors"
                        >
                            Import a Vehicle
                        </Link>

                        <Link
                            href="/admin/login"
                            className="text-sm text-gray-600 hover:text-gray-900"
                        >
                            Staff Login
                        </Link>
                    </nav>
                </div>
            </div>
        </header>
    );
}