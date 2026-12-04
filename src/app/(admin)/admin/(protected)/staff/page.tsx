import { requireSuperAdmin } from '@/lib/auth';
import { listStaffAction } from './actions';
import StaffManagementUI from '@/components/admin/StaffManagementUI';

// Opt out of static prerendering for this sensitive admin page
export const instant = false;

export default async function StaffPage() {
  // Tier 2 Authorization: Ensure only super_admin can access this page
  await requireSuperAdmin();

  // Fetch initial data
  const response = await listStaffAction();
  const staffList = response.success && response.data ? response.data : [];

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          Staff & Roles
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage administrative accounts, roles, and access. Only visible to Super Admins.
        </p>
      </div>

      <StaffManagementUI staff={staffList} />
    </div>
  );
}