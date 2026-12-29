import ListingFeeForm from "@/components/admin/submissions/ListingFeeForm";
import { requireSuperAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export const instant = false;

export default async function ListingFeeSettingsPage() {
    await requireSuperAdmin();
    const supabase = createAdminClient();
    const { data: setting, error } = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", "listing_fee")
        .maybeSingle();

    if (error) {
        console.error("Could not load listing fee settings:", error.message);
        return <p className="rounded-lg bg-red-50 p-4 text-sm text-red-800">Fee settings could not be loaded.</p>;
    }

    const value = setting?.value;
    const fee =
        value && typeof value === "object" && !Array.isArray(value)
            ? value as { amount?: unknown; currency?: unknown; enabled?: unknown; description?: unknown }
            : null;
    const configured =
        fee &&
        typeof fee.amount === "number" &&
        typeof fee.currency === "string" &&
        typeof fee.enabled === "boolean";
    const amount = fee && typeof fee.amount === "number" ? fee.amount : 0;
    const currency = fee && typeof fee.currency === "string" ? fee.currency : "KES";
    const enabled = fee && typeof fee.enabled === "boolean" ? fee.enabled : false;
    const description = fee && typeof fee.description === "string" ? fee.description : "";

    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Listing Fee Settings</h1>
                <p className="mt-1 text-sm text-gray-600">
                    Configure the fee attached to future owner submissions approved for listing.
                </p>
            </div>
            {!configured && (
                <p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                    Listing fee is not configured. New approvals will remain unavailable until you save an enabled fee.
                </p>
            )}
            {configured && (
                <div className="rounded-lg border border-gray-200 bg-white p-4 text-sm text-gray-700 shadow-sm">
                    Current fee: {currency} {amount} · {enabled ? "Enabled" : "Disabled"}
                    {description && ` — ${description}`}
                </div>
            )}
            <ListingFeeForm
                amount={amount}
                currency={currency}
                enabled={enabled}
                description={description}
            />
        </div>
    );
}
