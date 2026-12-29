/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import Image from "next/image";
import { useEffect, useState, useTransition } from "react";
import { uploadSubmissionImageAction } from "@/app/(public)/sell-your-car/actions";

type UploadItem = {
    key: string;
    file: File;
    status: "queued" | "uploading" | "uploaded" | "error";
    error?: string;
};

type PreviewItem = {
    key: string;
    url: string;
};

interface SubmissionImageUploadProps {
    submissionId: string;
    onImageUploaded: (imageId: string) => void;
    correctionToken?: string;
    initialUploadedCount?: number;
}

const MAX_IMAGES = 10;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export default function SubmissionImageUpload({
    submissionId,
    onImageUploaded,
    correctionToken,
    initialUploadedCount = 0,
}: SubmissionImageUploadProps) {
    const [items, setItems] = useState<UploadItem[]>([]);
    const [previews, setPreviews] = useState<PreviewItem[]>([]);
    const [uploadedCount, setUploadedCount] = useState(initialUploadedCount);
    const [error, setError] = useState("");
    const [uploading, startTransition] = useTransition();

    useEffect(() => {
        const nextPreviews = items.map((item) => ({
            key: item.key,
            url: URL.createObjectURL(item.file),
        }));
        setPreviews(nextPreviews);

        return () => nextPreviews.forEach(({ url }) => URL.revokeObjectURL(url));
    }, [items]);

    function selectFiles(files: FileList | null) {
        setError("");
        const selected = Array.from(files ?? []);
        const remainingQueued = items.filter((item) => item.status !== "uploaded").length;
        if (uploadedCount + remainingQueued + selected.length > MAX_IMAGES) {
            setError(`You can upload up to ${MAX_IMAGES} photos in total.`);
            return;
        }

        const invalid = selected.find(
            (file) => !ACCEPTED_TYPES.has(file.type) || file.size > MAX_FILE_SIZE,
        );
        if (invalid) {
            setError("Choose JPG, PNG, or WebP images no larger than 5 MB each.");
            return;
        }

        setItems((current) => [
            ...current,
            ...selected.map((file) => ({
                key: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`,
                file,
                status: "queued" as const,
            })),
        ]);
    }

    async function uploadQueued() {
        setError("");
        startTransition(async () => {
            let nextOrder = uploadedCount;

            for (const item of items) {
                if (item.status === "uploaded") continue;
                setItems((current) =>
                    current.map((candidate) =>
                        candidate.key === item.key
                            ? { ...candidate, status: "uploading", error: undefined }
                            : candidate,
                    ),
                );

                const formData = new FormData();
                formData.set("submissionId", submissionId);
                formData.set("file", item.file);
                if (correctionToken) formData.set("correctionToken", correctionToken);

                const result = await uploadSubmissionImageAction(formData);
                if (!result.success || !result.imageId) {
                    const message = result.error || "Could not upload this photo.";
                    setItems((current) =>
                        current.map((candidate) =>
                            candidate.key === item.key
                                ? { ...candidate, status: "error", error: message }
                                : candidate,
                        ),
                    );
                    setError(message);
                    continue;
                }

                nextOrder += 1;
                setUploadedCount(nextOrder);
                setItems((current) =>
                    current.map((candidate) =>
                        candidate.key === item.key
                            ? { ...candidate, status: "uploaded" }
                            : candidate,
                    ),
                );
                onImageUploaded(result.imageId);
            }
        });
    }

    function removeQueued(key: string) {
        setItems((current) => current.filter((item) => item.key !== key));
    }

    return (
        <section className="rounded-lg bg-white p-5 shadow-sm sm:p-7">
            <h2 className="text-xl font-semibold text-gray-900">Vehicle Photos</h2>
            <p className="mt-1 text-sm text-gray-600">
                Choose up to {MAX_IMAGES} JPG, PNG, or WebP photos (5 MB maximum each).
                The first photo is used as the cover.
            </p>

            {uploadedCount > 0 && (
                <p className="mt-3 text-sm text-green-700" aria-live="polite">
                    {uploadedCount} of {MAX_IMAGES} photos uploaded.
                </p>
            )}

            <label htmlFor="submission-photos" className="mb-1 mt-5 block text-sm font-medium text-gray-700">
                Select photos
            </label>
            <input
                id="submission-photos"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={
                    uploadedCount +
                        items.filter((item) => item.status !== "uploaded").length >=
                    MAX_IMAGES
                }
                onChange={(event) => {
                    selectFiles(event.currentTarget.files);
                    event.currentTarget.value = "";
                }}
                className="block w-full text-sm text-gray-700 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
            />

            {previews.length > 0 && (
                <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {previews.map(({ key, url }) => {
                        const item = items.find((candidate) => candidate.key === key);
                        if (!item) return null;

                        return (
                            <li key={key} className="overflow-hidden rounded-lg border border-gray-200">
                                <div className="relative aspect-[4/3] bg-gray-100">
                                    <Image
                                        src={url}
                                        alt={`Preview of ${item.file.name}`}
                                        fill
                                        unoptimized
                                        sizes="(max-width: 640px) 50vw, 25vw"
                                        className="object-cover"
                                    />
                                </div>
                                <div className="flex items-center justify-between gap-2 p-2">
                                    <span className="min-w-0 truncate text-xs text-gray-600">
                                        {item.file.name}
                                    </span>
                                    <span className="shrink-0 text-xs text-gray-500">
                                        {item.status === "uploading" ? "Uploading..." : item.status === "uploaded" ? "Uploaded" : item.status === "error" ? "Failed" : "Ready"}
                                    </span>
                                </div>
                                {item.status === "uploading" && (
                                    <progress className="block h-1 w-full" aria-label={`Uploading ${item.file.name}`} />
                                )}
                                {item.error && <p className="px-2 pb-2 text-xs text-red-700">{item.error}</p>}
                                {item.status !== "uploaded" && item.status !== "uploading" && (
                                    <button
                                        type="button"
                                        onClick={() => removeQueued(item.key)}
                                        className="px-2 pb-2 text-xs font-medium text-red-700 hover:text-red-900"
                                    >
                                        Remove
                                    </button>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}

            {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}

            {items.some((item) => item.status !== "uploaded") && (
                <button
                    type="button"
                    disabled={uploading}
                    onClick={uploadQueued}
                    className="mt-5 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {uploading ? "Uploading photos..." : "Upload selected photos"}
                </button>
            )}
        </section>
    );
}
