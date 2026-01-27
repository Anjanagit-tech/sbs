"use client";

import { useAuth } from '@/context/auth-context';
import { Login } from '@/components/auth/login';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { Navbar } from '@/components/layout/navbar';
import { AdminPortal } from '@/components/admin/admin-portal';

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <>
      <Navbar />
      <ProtectedRoute requiredRoles={['Admin', 'Manager']}>
        <AdminPortal />
      </ProtectedRoute>
    </>
  );
}

export default function App() {
  return <AppContent />;
}
