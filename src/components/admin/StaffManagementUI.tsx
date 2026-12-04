'use client';

import { useActionState, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminUser } from '@/types';
import {
    createStaffAction,
    updateStaffRoleAction,
    toggleStaffStatusAction,
} from '@/app/(admin)/admin/(protected)/staff/actions';

interface StaffManagementUIProps {
    staff: AdminUser[];
}

type Feedback = { type: 'success' | 'error'; message: string } | null;

export default function StaffManagementUI({ staff }: StaffManagementUIProps) {
    const router = useRouter();
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [feedback, setFeedback] = useState<Feedback>(null);

    // Explicitly typed action function to satisfy React 19 useActionState types
    const handleCreateStaff = async (_prev: Feedback, formData: FormData): Promise<Feedback> => {
        const result = await createStaffAction(formData);
        if (result.success) {
            setShowCreateForm(false);
            setFeedback({ type: 'success', message: 'Staff member created.' });
            router.refresh();
            return null;
        }
        return { type: 'error', message: result.error ?? 'Failed to create staff.' };
    };

    const [createState, createFormAction, createPending] = useActionState(
        handleCreateStaff,
        null
    );

    // Row actions must return Promise<void> to satisfy the form action type
    const handleToggle = async (formData: FormData): Promise<void> => {
        const result = await toggleStaffStatusAction(formData);
        if (result.success) {
            setFeedback({ type: 'success', message: 'Account status updated.' });
            router.refresh();
        } else {
            setFeedback({ type: 'error', message: result.error ?? 'Failed to update status.' });
        }
    };

    const handleRoleUpdate = async (formData: FormData): Promise<void> => {
        const result = await updateStaffRoleAction(formData);
        if (result.success) {
            setFeedback({ type: 'success', message: 'Role updated.' });
            router.refresh();
        } else {
            setFeedback({ type: 'error', message: result.error ?? 'Failed to update role.' });
        }
    };

    return (
        <div className="space-y-6">
            {/* Feedback banner */}
            {feedback && (
                <div
                    className={`rounded-md px-4 py-3 text-sm ${feedback.type === 'success'
                            ? 'bg-green-50 text-green-800 ring-1 ring-green-600/20'
                            : 'bg-red-50 text-red-700 ring-1 ring-red-600/20'
                        }`}
                >
                    {feedback.message}
                </div>
            )}

            {/* Header & Create Button */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-gray-900">Staff Members</h2>
                    <p className="text-sm text-gray-500">{staff.length} total accounts</p>
                </div>
                <button
                    onClick={() => setShowCreateForm((v) => !v)}
                    className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                    {showCreateForm ? 'Cancel' : '+ Add Staff Member'}
                </button>
            </div>

            {/* Create Staff Form */}
            {showCreateForm && (
                <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                    <h3 className="mb-4 text-base font-semibold text-gray-900">
                        Create New Staff Account
                    </h3>
                    <form action={createFormAction} className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    name="fullName"
                                    id="fullName"
                                    required
                                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />
                            </div>
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    id="email"
                                    required
                                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />
                            </div>
                            <div>
                                <label htmlFor="role" className="block text-sm font-medium text-gray-700">
                                    Role
                                </label>
                                <select
                                    name="role"
                                    id="role"
                                    required
                                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                >
                                    <option value="staff_admin">Staff Admin</option>
                                    <option value="super_admin">Super Admin</option>
                                </select>
                            </div>
                            <div>
                                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                                    Temporary Password
                                </label>
                                <input
                                    type="password"
                                    name="password"
                                    id="password"
                                    required
                                    minLength={8}
                                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />
                            </div>
                        </div>

                        {createState?.message && (
                            <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">
                                {createState.message}
                            </div>
                        )}

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={createPending}
                                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50"
                            >
                                {createPending ? 'Creating...' : 'Create Account'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Staff List Table */}
            <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                Name / Email
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                Role
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                Status
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                Created
                            </th>
                            <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                        {staff.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-500">
                                    No staff accounts found.
                                </td>
                            </tr>
                        ) : (
                            staff.map((user) => (
                                <tr key={user.id}>
                                    <td className="whitespace-nowrap px-6 py-4">
                                        <div className="text-sm font-medium text-gray-900">
                                            {user.full_name || 'Unnamed'}
                                        </div>
                                        <div className="text-sm text-gray-500">{user.email}</div>
                                    </td>
                                    <td className="whitespace-nowrap px-6 py-4">
                                        <span
                                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${user.role === 'super_admin'
                                                    ? 'bg-indigo-100 text-indigo-800'
                                                    : 'bg-slate-100 text-slate-800'
                                                }`}
                                        >
                                            {user.role.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="whitespace-nowrap px-6 py-4">
                                        <span
                                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${user.is_active
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-red-100 text-red-800'
                                                }`}
                                        >
                                            {user.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                                        {new Date(user.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                                        <div className="flex items-center justify-end gap-3">
                                            {/* Toggle Status */}
                                            <form action={handleToggle}>
                                                <input type="hidden" name="targetId" value={user.id} />
                                                <input
                                                    type="hidden"
                                                    name="isActive"
                                                    value={String(!user.is_active)}
                                                />
                                                <button
                                                    type="submit"
                                                    className="text-indigo-600 hover:text-indigo-900"
                                                >
                                                    {user.is_active ? 'Deactivate' : 'Activate'}
                                                </button>
                                            </form>

                                            {/* Role Change */}
                                            <form action={handleRoleUpdate} className="flex items-center gap-1">
                                                <input type="hidden" name="targetId" value={user.id} />
                                                <select
                                                    name="role"
                                                    defaultValue={user.role}
                                                    className="rounded border-gray-300 px-1 py-0.5 text-xs"
                                                >
                                                    <option value="staff_admin">Staff</option>
                                                    <option value="super_admin">Super</option>
                                                </select>
                                                <button
                                                    type="submit"
                                                    className="text-xs text-indigo-600 hover:text-indigo-900"
                                                >
                                                    Update
                                                </button>
                                            </form>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}