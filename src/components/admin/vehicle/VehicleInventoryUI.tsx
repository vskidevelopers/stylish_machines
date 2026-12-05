/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/immutability */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useActionState, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Vehicle } from '@/types';
import {
    createVehicleAction,
    updateVehicleAction,
    changeVehicleStatusAction,
} from '@/app/(admin)/admin/(protected)/vehicles/actions';
import {
    uploadVehicleImageAction,
    deleteVehicleImageAction,
    setCoverImageAction,
    getVehicleImagesAction,
} from '@/app/(admin)/admin/(protected)/vehicles/images/actions';
import { compressImage, validateImageFile } from '@/lib/image-compression';
import { createClient } from '@/lib/supabase/client';

interface VehicleInventoryUIProps {
    initialVehicles: Vehicle[];
}

type Feedback = { type: 'success' | 'error'; message: string } | null;

export default function VehicleInventoryUI({ initialVehicles }: VehicleInventoryUIProps) {
    const router = useRouter();
    const [vehicles, setVehicles] = useState<Vehicle[]>(initialVehicles);
    const [showForm, setShowForm] = useState(false);
    const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
    const [activeVehicleId, setActiveVehicleId] = useState<string | null>(null);
    const [feedback, setFeedback] = useState<Feedback>(null);
    const [vehicleImages, setVehicleImages] = useState<any[]>([]);
    const [loadingImages, setLoadingImages] = useState(false);

    // Fetch images when activeVehicleId changes
    useEffect(() => {
        if (activeVehicleId) {
            loadImages(activeVehicleId);
        } else {
            setVehicleImages([]);
        }
    }, [activeVehicleId]);

    const loadImages = async (vehicleId: string) => {
        setLoadingImages(true);
        const result = await getVehicleImagesAction(vehicleId);
        if (result.success && result.data) {
            setVehicleImages(result.data);
        }
        setLoadingImages(false);
    };

    const handleFormSubmit = async (_prev: Feedback, formData: FormData): Promise<Feedback> => {
        const result = editingVehicle
            ? await updateVehicleAction(formData)
            : await createVehicleAction(formData);

        if (result.success && result.data) {
            setVehicles(prev => editingVehicle
                ? prev.map(v => v.id === result.data!.id ? result.data! : v)
                : [result.data!, ...prev]
            );
            setShowForm(false);
            setEditingVehicle(null);
            setFeedback({ type: 'success', message: editingVehicle ? 'Vehicle updated.' : 'Vehicle created.' });
            router.refresh();
            return null;
        }
        return { type: 'error', message: result.error ?? 'Operation failed.' };
    };

    const [formState, formAction, formPending] = useActionState(handleFormSubmit, null);

    // Replace handleDelete with this:
    const handleArchive = async (formData: FormData): Promise<void> => {
        if (!confirm('Are you sure you want to archive this vehicle? It will be removed from active listings but retained in the database.')) return;

        // Reuse the existing status change action to ensure history and audit logs are preserved
        formData.append('listing_status', 'archived');
        const result = await changeVehicleStatusAction(formData);

        if (result.success) {
            setFeedback({ type: 'success', message: 'Vehicle archived successfully.' });
            router.refresh();
        } else {
            setFeedback({ type: 'error', message: result.error ?? 'Failed to archive vehicle.' });
        }
    };


    const handleStatusChange = async (formData: FormData): Promise<void> => {
        const result = await changeVehicleStatusAction(formData);
        if (result.success) {
            setFeedback({ type: 'success', message: 'Status updated.' });
            router.refresh();
        } else {
            setFeedback({ type: 'error', message: result.error ?? 'Failed to update status.' });
        }
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !activeVehicleId) return;

        const validationError = validateImageFile(file);
        if (validationError) {
            setFeedback({ type: 'error', message: validationError });
            return;
        }

        try {
            setFeedback({ type: 'success', message: 'Compressing and uploading...' });
            const compressedBlob = await compressImage(file);
            const compressedFile = new File([compressedBlob], file.name, { type: 'image/jpeg' });

            const formData = new FormData();
            formData.append('file', compressedFile);
            formData.append('vehicleId', activeVehicleId);
            formData.append('isCover', vehicleImages.length === 0 ? 'true' : 'false');

            const result = await uploadVehicleImageAction(formData);
            if (result.success) {
                setFeedback({ type: 'success', message: 'Image uploaded successfully.' });
                await loadImages(activeVehicleId);
            } else {
                setFeedback({ type: 'error', message: result.error ?? 'Upload failed.' });
            }
        } catch (err) {
            setFeedback({ type: 'error', message: 'Image processing failed.' });
        }
    };

    const handleDeleteImage = async (imageId: string): Promise<void> => {
        if (!confirm('Delete this image?')) return;
        const formData = new FormData();
        formData.append('imageId', imageId);
        formData.append('vehicleId', activeVehicleId!);

        const result = await deleteVehicleImageAction(formData);
        if (result.success) {
            setFeedback({ type: 'success', message: 'Image deleted.' });
            await loadImages(activeVehicleId!);
        } else {
            setFeedback({ type: 'error', message: result.error ?? 'Failed to delete image.' });
        }
    };

    const handleSetCover = async (imageId: string): Promise<void> => {
        const formData = new FormData();
        formData.append('imageId', imageId);
        formData.append('vehicleId', activeVehicleId!);

        const result = await setCoverImageAction(formData);
        if (result.success) {
            setFeedback({ type: 'success', message: 'Cover image updated.' });
            await loadImages(activeVehicleId!);
        } else {
            setFeedback({ type: 'error', message: result.error ?? 'Failed to update cover.' });
        }
    };

    return (
        <div className="mx-auto max-w-7xl space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900">Vehicle Inventory</h1>
                    <p className="mt-1 text-sm text-gray-500">{vehicles.length} vehicles in database</p>
                </div>
                <button
                    onClick={() => { setShowForm(!showForm); setEditingVehicle(null); }}
                    className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
                >
                    {showForm ? 'Cancel' : '+ Add Vehicle'}
                </button>
            </div>

            {feedback && (
                <div className={`rounded-md px-4 py-3 text-sm ${feedback.type === 'success' ? 'bg-green-50 text-green-800 ring-1 ring-green-600/20' : 'bg-red-50 text-red-700 ring-1 ring-red-600/20'}`}>
                    {feedback.message}
                </div>
            )}

            {showForm && (
                <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                    <h3 className="mb-4 text-base font-semibold text-gray-900">{editingVehicle ? 'Edit Vehicle' : 'Create New Vehicle'}</h3>
                    <form action={formAction} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <input type="hidden" name="id" value={editingVehicle?.id || ''} />
                        <InputField label="Listing Code" name="listing_code" defaultValue={editingVehicle?.listing_code} required />
                        <InputField label="Title" name="title" defaultValue={editingVehicle?.title} required />
                        <InputField label="Make" name="make" defaultValue={editingVehicle?.make} required />
                        <InputField label="Model" name="model" defaultValue={editingVehicle?.model} required />
                        <InputField label="Year" name="year" type="number" defaultValue={editingVehicle?.year?.toString()} required />
                        <InputField label="Price Amount" name="price_amount" type="number" defaultValue={editingVehicle?.price_amount?.toString()} required />
                        <InputField label="Mileage" name="mileage" type="number" defaultValue={editingVehicle?.mileage?.toString()} required />

                        <div className="sm:col-span-2">
                            <label className="block text-sm font-medium text-gray-700">Description</label>
                            <textarea name="description" rows={3} defaultValue={editingVehicle?.description || ''} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
                        </div>

                        <div className="sm:col-span-2 flex justify-end">
                            <button type="submit" disabled={formPending} className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50">
                                {formPending ? 'Saving...' : (editingVehicle ? 'Update Vehicle' : 'Create Vehicle')}
                            </button>
                        </div>
                        {formState?.message && <div className="sm:col-span-2 text-sm text-red-700">{formState.message}</div>}
                    </form>
                </div>
            )}

            <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Vehicle</th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Price</th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Listing Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Sale Status</th>
                            <th className="px-6 py-3 text-right text-xs font-medium uppercase text-gray-500">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                        {vehicles.length === 0 ? (
                            <tr><td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-500">No vehicles found.</td></tr>
                        ) : (
                            vehicles.map((v) => (
                                <tr key={v.id} className={activeVehicleId === v.id ? 'bg-indigo-50' : ''}>
                                    <td className="whitespace-nowrap px-6 py-4">
                                        <div className="text-sm font-medium text-gray-900">{v.title}</div>
                                        <div className="text-xs text-gray-500">{v.listing_code} • {v.year} {v.make} {v.model}</div>
                                    </td>
                                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{v.price_amount?.toLocaleString()} {v.currency}</td>
                                    <td className="whitespace-nowrap px-6 py-4">
                                        <form action={handleStatusChange} className="flex items-center gap-1">
                                            <input type="hidden" name="id" value={v.id} />
                                            <select name="listing_status" defaultValue={v.listing_status} onChange={(e) => e.target.form?.requestSubmit()} className="rounded border-gray-300 px-2 py-1 text-xs">
                                                <option value="draft">Draft</option>
                                                <option value="pending_review">Pending</option>
                                                <option value="approved">Approved</option>
                                                <option value="published">Published</option>
                                                <option value="archived">Archived</option>
                                                <option value="withdrawn">Withdrawn</option>
                                            </select>
                                        </form>
                                    </td>
                                    <td className="whitespace-nowrap px-6 py-4">
                                        <form action={handleStatusChange} className="flex items-center gap-1">
                                            <input type="hidden" name="id" value={v.id} />
                                            <select name="sale_status" defaultValue={v.sale_status} onChange={(e) => e.target.form?.requestSubmit()} className="rounded border-gray-300 px-2 py-1 text-xs">
                                                <option value="available">Available</option>
                                                <option value="reserved">Reserved</option>
                                                <option value="sold">Sold</option>
                                            </select>
                                        </form>
                                    </td>
                                    <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium space-x-2">
                                        <button onClick={() => { setActiveVehicleId(activeVehicleId === v.id ? null : v.id); }} className="text-indigo-600 hover:text-indigo-900">
                                            {activeVehicleId === v.id ? 'Close Images' : 'Images'}
                                        </button>
                                        <button onClick={() => { setEditingVehicle(v); setShowForm(true); }} className="text-gray-600 hover:text-gray-900">Edit</button>

                                        <form action={handleArchive} className="inline">
                                            <input type="hidden" name="id" value={v.id} />
                                            <button type="submit" className="text-amber-600 hover:text-amber-900">Archive</button>
                                        </form>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {activeVehicleId && (
                <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                    <h3 className="mb-4 text-base font-semibold text-gray-900">Manage Images</h3>

                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Upload New Image</label>
                        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageUpload} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" />
                    </div>

                    {loadingImages ? (
                        <div className="text-center py-8 text-gray-500">Loading images...</div>
                    ) : vehicleImages.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">No images uploaded yet.</div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                            {vehicleImages.map((img) => (
                                <div key={img.id} className="relative group border border-gray-200 rounded-lg overflow-hidden">
                                    <div className="aspect-square bg-gray-100">
                                        <img
                                            src={img.public_url || `/api/image?path=${encodeURIComponent(img.storage_path)}`}
                                            alt={img.alt_text || 'Vehicle image'}
                                            className="w-full h-full object-cover"
                                            onError={(e) => {
                                                e.currentTarget.src = '/placeholder-image.jpg';
                                            }}
                                        />
                                    </div>
                                    {img.is_cover && (
                                        <div className="absolute top-2 left-2 bg-indigo-600 text-white text-xs px-2 py-1 rounded">
                                            Cover
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                                        <div className="flex gap-2">
                                            {!img.is_cover && (
                                                <button
                                                    onClick={() => handleSetCover(img.id)}
                                                    className="bg-white text-gray-900 px-3 py-1 rounded text-sm hover:bg-gray-100"
                                                >
                                                    Set Cover
                                                </button>
                                            )}
                                            <button
                                                onClick={() => handleDeleteImage(img.id)}
                                                className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

function InputField({ label, name, type = 'text', defaultValue, required }: { label: string; name: string; type?: string; defaultValue?: string; required?: boolean }) {
    return (
        <div>
            <label className="block text-sm font-medium text-gray-700">{label}</label>
            <input type={type} name={name} defaultValue={defaultValue} required={required} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
        </div>
    );
}