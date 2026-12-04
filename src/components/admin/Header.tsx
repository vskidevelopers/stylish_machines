import { AdminUser } from '@/types';
import { logout } from '@/app/(admin)/admin/actions';

interface HeaderProps {
    adminUser: AdminUser;
}

export default function Header({ adminUser }: HeaderProps) {
    const roleLabel = adminUser.role === 'super_admin' ? 'Super Admin' : 'Staff Admin';
    const roleColor = adminUser.role === 'super_admin' ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 text-slate-800';

    return (
        <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
            <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
                <div className="flex flex-1"></div>
                <div className="flex items-center gap-x-4 lg:gap-x-6">
                    {/* User Profile */}
                    <div className="hidden lg:flex lg:flex-1 lg:items-center lg:justify-end lg:gap-x-6">
                        <div className="text-right">
                            <p className="text-sm font-semibold leading-6 text-gray-900">{adminUser.full_name}</p>
                            <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ${roleColor}`}>
                                {roleLabel}
                            </span>
                        </div>
                    </div>

                    {/* Logout Button */}
                    <form action={logout}>
                        <button
                            type="submit"
                            className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
                        >
                            Sign out
                        </button>
                    </form>
                </div>
            </div>
        </header>
    );
}