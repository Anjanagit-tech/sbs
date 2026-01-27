"use client";

import { ReactNode } from 'react';
import { useAuth, UserRole } from '@/context/auth-context';

interface ProtectedRouteProps {
    children: ReactNode;
    requiredRoles?: UserRole[];
}

export function ProtectedRoute({ children, requiredRoles }: ProtectedRouteProps) {
    const { isAuthenticated, hasPermission } = useAuth();

    if (!isAuthenticated) {
        return null; // App.tsx will handle showing login
    }

    if (requiredRoles && !hasPermission(requiredRoles)) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-lg border-2 border-red-500 p-8 max-w-md text-center shadow-lg">
                    <h2 className="text-2xl mb-4 font-bold text-red-700">Access Denied</h2>
                    <p className="text-gray-600 mb-4">
                        You don't have permission to access this resource.
                    </p>
                    <p className="text-sm text-gray-500">
                        Required roles: {requiredRoles.join(', ')}
                    </p>
                </div>
            </div>
        );
    }

    return <>{children}</>;
}
