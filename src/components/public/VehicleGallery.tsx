"use client";

import { useState } from "react";
import { PublicVehicleImage } from "@/lib/public-vehicles";

interface VehicleGalleryProps {
    images: PublicVehicleImage[];
    title: string;
}

export default function VehicleGallery({ images, title }: VehicleGalleryProps) {
    const [activeImage, setActiveImage] = useState<PublicVehicleImage | null>(
        images[0] || null,
    );

    if (!activeImage) {
        return (
            <div className="aspect-[16/10] rounded-xl bg-gray-100 flex items-center justify-center text-gray-400">
                No images available
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="aspect-[16/10] overflow-hidden rounded-xl bg-gray-100">
                <img
                    src={activeImage.public_url}
                    alt={activeImage.alt_text || title}
                    className="h-full w-full object-cover"
                />
            </div>

            {images.length > 1 && (
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                    {images.map((image) => (
                        <button
                            key={image.id}
                            type="button"
                            onClick={() => setActiveImage(image)}
                            className={`aspect-square overflow-hidden rounded-lg border-2 ${activeImage.id === image.id
                                ? "border-indigo-600"
                                : "border-transparent"
                                }`}
                        >
                            <img
                                src={image.public_url}
                                alt={image.alt_text || title}
                                className="h-full w-full object-cover"
                            />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}