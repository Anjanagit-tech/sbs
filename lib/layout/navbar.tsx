"use client";

import { useAppSelector } from '@/lib/store/hooks';
import { LogOut, User } from 'lucide-react';
import { useAuth } from '@/context/auth-context';

export function Navbar() {
    const { user } = useAppSelector((state) => state.auth);
    const { logout } = useAuth();

    const handleLogout = async () => {
        await logout();
    };



    const getRoleBadgeColor = (role: string) => {
        const normalizedRole = role.toUpperCase();
        switch (normalizedRole) {
            case 'ADMIN':
            case 'SUPER_ADMIN':
                return 'bg-purple-100 text-purple-800 border-purple-300';
            case 'MANAGER':
                return 'bg-blue-100 text-blue-800 border-blue-300';
            case 'USER':
                return 'bg-green-100 text-green-800 border-green-300';
            case 'READ-ONLY':
                return 'bg-gray-100 text-gray-800 border-gray-300';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-300';
        }
    };

    return (
        <nav className="bg-white border-b border-gray-200 shadow-sm">
            <div className="px-4 md:px-6 py-3 md:py-4">
                <div className="flex items-center justify-between gap-4">
                    {/* Logo */}
                    <div className="flex items-center">
                        <img src="/logo.png" alt="SBS Logo" className="h-10 md:h-12 w-auto" />
                    </div>

                    {/* User Info - Desktop */}
                    <div className="hidden md:flex items-center gap-4">


                        {/* User Details */}
                        <div className="text-right">
                            <p className="text-sm font-semibold text-gray-900 tracking-tight">
                                {user?.fullName ? (user.fullName.charAt(0).toUpperCase() + user.fullName.slice(1)) : 'User'}
                            </p>
                            <p className="text-[11px] text-gray-500 font-medium">{user?.email}</p>
                        </div>

                        {/* Role Badge */}
                        <div className={`px-2.5 py-1 rounded-full border-2 text-[10px] font-bold uppercase tracking-wider ${getRoleBadgeColor(user?.role || '')}`}>
                            {user?.role || ''}
                        </div>

                        {/* Logout Button */}
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors border border-red-200"
                        >
                            <LogOut className="w-4 h-4" />
                            <span className="text-sm font-medium">Logout</span>
                        </button>
                    </div>

                    {/* Mobile - Compact View */}
                    <div className="flex md:hidden items-center gap-2">
                        {/* Role Badge */}
                        <div className={`px-2 py-1 rounded-full border-2 text-xs font-medium ${getRoleBadgeColor(user?.role || '')}`}>
                            {user?.role ? user.role.toUpperCase() : ''}
                        </div>

                        {/* Logout Button */}
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-1 px-3 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors border border-red-200"
                        >
                            <LogOut className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile user info row */}
            <div className="md:hidden border-t border-gray-100 bg-gray-50 px-4 py-3">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-semibold text-gray-900">
                            {user?.fullName ? (user.fullName.charAt(0).toUpperCase() + user.fullName.slice(1)) : 'User'}
                        </p>
                        <p className="text-[11px] text-gray-500">{user?.email}</p>
                    </div>

                </div>
            </div>
        </nav>
    );
}
