/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function PublicFooter() {
    // Defer date calculation to the client to avoid Next.js 16 prerendering errors
    const [year, setYear] = useState("2026");

    useEffect(() => {
        setYear(new Date().getFullYear().toString());
    }, []);

    return (
        <footer className="bg-gray-900 text-gray-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                        <h3 className="text-white font-bold text-lg mb-3">
                            Stylish Motors
                        </h3>
                        <p className="text-sm max-w-md">
                            Vehicle sales and hire platform for Kenya. Browse approved vehicle
                            listings from Stylish Motors and verified owner submissions.
                        </p>
                    </div>

                    <div>
                        <h4 className="text-white font-semibold mb-3">Browse</h4>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link
                                    href="/vehicles"
                                    className="hover:text-white transition-colors"
                                >
                                    Vehicle Catalogue
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
                    <p>
                        &copy; {year} Stylish Motors. All rights reserved.
                    </p>
                </div>
            </div>
        </footer>
    );
}