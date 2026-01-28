"use client";

import { useAppDispatch, useAppSelector } from '@/lib/store/hooks';
import { clearAuth } from '@/lib/store/features/auth/authSlice';
import { authService } from '@/lib/services/auth.service';
import { LogOut, User, Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
// import logoImage from 'figma:asset/d5eb8a4d87325de49bbcf34f8c649e11adf67abf.png'; // Placeholder

export function Navbar() {
    const { user, refreshToken } = useAppSelector((state) => state.auth);
    const dispatch = useAppDispatch();
    const router = useRouter();
    const [sessionExpiry, setSessionExpiry] = useState<number | null>(null);
    const [timeRemaining, setTimeRemaining] = useState<string>('');

    useEffect(() => {
        const expiry = localStorage.getItem('session_expiry');
        if (expiry) {
            setSessionExpiry(parseInt(expiry));
        }
    }, []);

    const handleLogout = async () => {
        try {
            if (refreshToken) {
                await authService.logout(refreshToken);
            }
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            dispatch(clearAuth());
            router.push('/login');
        }
    };

    useEffect(() => {
        if (!sessionExpiry) return;

        const updateTimer = () => {
            const remaining = sessionExpiry - Date.now();
            if (remaining <= 0) {
                setTimeRemaining('Expired');
                return;
            }

            const minutes = Math.floor(remaining / 60000);
            const seconds = Math.floor((remaining % 60000) / 1000);
            setTimeRemaining(`${minutes}m ${seconds}s`);
        };

        updateTimer();
        const interval = setInterval(updateTimer, 1000);

        return () => clearInterval(interval);
    }, [sessionExpiry]);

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
                        {/* Session Timer */}
                        <div className="flex items-center gap-2 bg-blue-50 px-3 py-2 rounded-lg border border-blue-200">
                            <Clock className="w-4 h-4 text-blue-600" />
                            <span className="text-sm text-blue-700 font-medium">{timeRemaining}</span>
                        </div>

                        {/* User Details */}
                        <div className="text-right">
                            <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                            <p className="text-xs text-gray-500">{user?.email}</p>
                        </div>

                        {/* Role Badge */}
                        <div className={`px-3 py-1.5 rounded-full border-2 text-sm font-medium ${getRoleBadgeColor(user?.role || '')}`}>
                            {user?.role}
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
                            {user?.role}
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
                        <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                        <p className="text-xs text-gray-500">{user?.email}</p>
                    </div>
                    <div className="flex items-center gap-2 bg-blue-50 px-2 py-1 rounded border border-blue-200">
                        <Clock className="w-3 h-3 text-blue-600" />
                        <span className="text-xs text-blue-700 font-medium">{timeRemaining}</span>
                    </div>
                </div>
            </div>
        </nav>
    );
}
