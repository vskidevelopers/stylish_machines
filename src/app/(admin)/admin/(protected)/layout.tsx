import { requireAdminUser } from '@/lib/auth';
import Sidebar from '@/components/admin/Sidebar';
import Header from '@/components/admin/Header';

// Tell Next.js 16 NOT to statically prerender this layout at build time.
// It must be rendered at request time because it relies on dynamic auth cookies.
export const instant = false;

export default async function ProtectedAdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const adminUser = await requireAdminUser();

    return (
        <div className="h-screen flex bg-gray-50">
            {/* Sidebar */}
            <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-72 lg:flex-col">
                <Sidebar adminUser={adminUser} currentPath="/admin/dashboard" />
            </div>

            {/* Main Content Area */}
            <div className="flex flex-1 flex-col lg:pl-72">
                <Header adminUser={adminUser} />
                <main className="flex-1 py-8 px-4 sm:px-6 lg:px-8">
                    {children}
                </main>
            </div>
        </div>
    );
}