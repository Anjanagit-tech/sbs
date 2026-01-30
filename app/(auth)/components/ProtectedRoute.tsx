"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth, UserRole } from "@/context/auth-context";

interface ProtectedRouteProps {
    children: ReactNode;
    requiredRoles?: string[];
    permission?: string;
}

export function ProtectedRoute({ children, requiredRoles, permission }: ProtectedRouteProps) {
    const { isAuthenticated, user, isLoading, hasPermission } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.replace("/login");
        }
    }, [isAuthenticated, isLoading, router]);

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

    // Check if user has either the required role OR the required permission
    const hasAccess = (requiredRoles ? hasPermission(requiredRoles as UserRole[]) : true) ||
        (permission ? hasPermission([], permission) : false);

    if (!hasAccess) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
                <div className="text-center p-8 bg-white rounded-xl shadow-lg max-w-md w-full">
                    <div className="bg-red-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <h1 className="text-3xl font-bold text-red-600">!</h1>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
                    <p className="text-gray-600 mb-6">You do not have permission to view this page. (Role: {user?.role})</p>
                    <div className="flex flex-col gap-3">
                        <button
                            onClick={() => router.push("/")}
                            className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                        >
                            Go to Dashboard
                        </button>
                        <button
                            onClick={() => {
                                localStorage.clear();
                                window.location.href = '/login';
                            }}
                            className="w-full py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return <>{children}</>;
}
