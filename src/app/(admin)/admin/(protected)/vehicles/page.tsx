import { requireAdminUser } from '@/lib/auth';
import { listVehiclesAction } from './actions';
import VehicleInventoryUI from '@/components/admin/vehicle/VehicleInventoryUI';

// Opt out of static prerendering for this dynamic admin page
export const instant = false;

export default async function VehiclesPage() {
  // Tier 2 Authorization
  await requireAdminUser();

  // Fetch initial data
  const response = await listVehiclesAction();
  const vehicles = response.success && response.data ? response.data : [];

  return <VehicleInventoryUI initialVehicles={vehicles} />;
}