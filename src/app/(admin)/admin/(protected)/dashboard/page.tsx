import { requireAdminUser } from '@/lib/auth';

export default async function DashboardPage() {
    const adminUser = await requireAdminUser();

    return (
        <div className="mx-auto max-w-4xl">
            <div className="mb-8">
                <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                    Dashboard
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                    Welcome back, {adminUser.full_name}. Here is an overview of your workspace.
                </p>
            </div>

            <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-gray-900">Authorization Verified</h2>
                <p className="mt-2 text-sm text-gray-600">
                    You have passed both the middleware session check (Tier 1) and the server-side
                    database authorization check (Tier 2).
                </p>
                <dl className="mt-4 grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                    <div className="rounded-md bg-gray-50 p-3">
                        <dt className="text-xs font-medium text-gray-500">Role</dt>
                        <dd className="mt-1 text-sm font-semibold capitalize text-gray-900">
                            {adminUser.role.replace('_', ' ')}
                        </dd>
                    </div>
                    <div className="rounded-md bg-gray-50 p-3">
                        <dt className="text-xs font-medium text-gray-500">Status</dt>
                        <dd className="mt-1 text-sm font-semibold text-green-700">Active</dd>
                    </div>
                </dl>
            </div>
        </div>
    );
}