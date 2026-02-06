"use client";

import { ReactNode, useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks';
import { clearAuth } from '@/lib/store/features/auth/authSlice';
import { ProtectedRoute } from '@/app/(auth)/components/ProtectedRoute';
import { Navbar } from '@/lib/layout/navbar';
import {
    Users,
    Building2,
    FolderKanban,
    Layers,
    Shield,
    Settings,
    LayoutDashboard,
    Menu,
    X,
    Activity
} from 'lucide-react';

const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
    { id: 'users', label: 'User Management', icon: Users, href: '/users' },
    { id: 'clients', label: 'Client Master', icon: Building2, href: '/clients' },
    { id: 'projects', label: 'Project / Job Master', icon: FolderKanban, href: '/projects' },
    { id: 'subjobs', label: 'Sub Job Master', icon: Layers, href: '/subjobs' },
    { id: 'roles', label: 'Role Permissions', icon: Shield, href: '/roles' },
    { id: 'integration', label: 'Integration Settings', icon: Settings, href: '/integration' },
    { id: 'configuration', label: 'General Configuration', icon: Settings, href: '/configuration' },
    { id: 'audit', label: 'Audit Trail', icon: Activity, href: '/audit' },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
    const { user, isAuthenticated, isLoading } = useAppSelector((state) => state.auth);
    const dispatch = useAppDispatch();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const pathname = usePathname();
    const router = useRouter();

    // Handle authentication redirect in useEffect to avoid setState during render
    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.replace('/login');
        }
    }, [isLoading, isAuthenticated, router]);

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    return (
        <div className="flex flex-col h-screen">
            <Navbar />
            <ProtectedRoute requiredRoles={['Admin', 'Super Admin', 'Site Team', 'ADMIN', 'SUPER_ADMIN']} permission="users.view">
                <div className="flex flex-1 overflow-hidden bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50">
                    {/* Mobile Sidebar Overlay */}
                    {sidebarOpen && (
                        <div
                            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden backdrop-blur-sm"
                            onClick={() => setSidebarOpen(false)}
                        />
                    )}

                    {/* Sidebar */}
                    <aside className={`
                        fixed lg:static inset-y-0 left-0 z-50
                        w-64 bg-white border-r border-gray-200 shadow-xl
                        transform transition-transform duration-200 ease-in-out
                        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
                    `}>
                        <div className="h-full flex flex-col">
                            {/* Sidebar Header */}
                            <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-blue-700">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h2 className="text-xl text-white">Admin Portal</h2>
                                        <p className="text-xs text-blue-100 mt-1">{user?.role?.toUpperCase()}</p>
                                    </div>
                                    <button
                                        onClick={() => setSidebarOpen(false)}
                                        className="lg:hidden p-1 hover:bg-white/20 rounded text-white"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Navigation Menu */}
                            <nav className="flex-1 overflow-y-auto p-4">
                                <ul className="space-y-1">
                                    {menuItems.map((item) => {
                                        const Icon = item.icon;
                                        const isActive = pathname === item.href;

                                        return (
                                            <li key={item.id}>
                                                <Link
                                                    href={item.href}
                                                    onClick={() => setSidebarOpen(false)}
                                                    className={`
                                                        w-full flex items-center gap-3 px-4 py-3 rounded-xl
                                                        transition-all duration-200 text-left group
                                                        ${isActive
                                                            ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/30'
                                                            : 'text-gray-700 hover:bg-blue-50 hover:text-blue-600'
                                                        }
                                                    `}
                                                >
                                                    <Icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${isActive ? '' : 'text-gray-400 group-hover:text-blue-600'}`} />
                                                    <span className="text-sm font-medium">{item.label}</span>
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </nav>

                            {/* Sidebar Footer */}
                            <div className="p-4 border-t border-gray-200 bg-gray-50">
                                <div className="text-xs text-gray-500">
                                    <p className="font-medium">Version 1.0.0</p>
                                    <p className="mt-1">© 2026 SBS</p>
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Main Content Area */}
                    <div className="flex-1 flex flex-col overflow-hidden">
                        {/* Top Bar */}
                        <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between lg:justify-end shadow-sm">
                            <button
                                onClick={() => setSidebarOpen(true)}
                                className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <Menu className="w-6 h-6" />
                            </button>

                            <div className="flex items-center gap-4">
                                <div className="hidden md:block text-sm text-gray-600 bg-blue-50 px-4 py-2 rounded-lg border border-blue-200 shadow-sm transition-all hover:shadow-md">
                                    Logged in as: <span className="font-semibold text-blue-700">
                                        {user?.fullName ? (user.fullName.charAt(0).toUpperCase() + user.fullName.slice(1)) : 'User'}
                                    </span>
                                    {user?.userType && (
                                        <span className="ml-2 px-2.5 py-1 bg-blue-100 text-blue-800 text-[10px] font-bold uppercase tracking-wider rounded-full border border-blue-200">
                                            {user.userType}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Content */}
                        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
                            {children}
                        </main>
                    </div>
                </div>
            </ProtectedRoute>
        </div>
    );
}
