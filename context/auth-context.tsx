"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

export type UserRole =
  | 'Site Team'
  | 'Project Manager'
  | 'Subcontractor'
  | 'Fabrication'
  | 'QS'
  | 'Delivery Driver'
  | 'Designer'
  | 'Management'
  | 'Admin'
  | 'Manager'
  | 'User'
  | 'Read-only';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phno: string | null;
  role: UserRole;
  status: 'ACTIVE' | 'INACTIVE' | 'PENDING';
  lastLogin?: string;
  createdDate?: string;
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (data: any) => Promise<{ success: boolean; error?: string }>;
  forgotPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  hasPermission: (requiredRole: UserRole[]) => boolean;
  sessionExpiry: number | null;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Role hierarchy for permission checking
const ROLE_HIERARCHY: Record<UserRole, number> = {
  'Admin': 4,
  'Manager': 3,
  'User': 2,
  'Read-only': 1,
};

// Session timeout in milliseconds (30 minutes)
const SESSION_TIMEOUT = 30 * 60 * 1000;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [sessionExpiry, setSessionExpiry] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Check for existing session on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('auth_user');
    const storedToken = localStorage.getItem('auth_token');
    const storedExpiry = localStorage.getItem('session_expiry');

    if (storedUser && storedToken && storedExpiry) {
      const expiryTime = parseInt(storedExpiry);
      if (Date.now() < expiryTime) {
        setUser(JSON.parse(storedUser));
        setSessionExpiry(expiryTime);
      } else {
        // Session expired, clear storage
        handleLogout();
      }
    }
    setIsLoading(false);
  }, []);

  // Monitor session expiry
  useEffect(() => {
    if (!sessionExpiry) return;

    const checkExpiry = setInterval(() => {
      if (Date.now() >= sessionExpiry) {
        alert('Your session has expired. Please login again.');
        handleLogout();
      }
    }, 10000);

    return () => clearInterval(checkExpiry);
  }, [sessionExpiry]);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      const { authService } = await import('@/lib/services/auth.service');
      const response = await authService.login({ Email: email, Password: password });

      // Store tokens
      if (typeof response === 'string') {
        localStorage.setItem('auth_token', response);
        // Note: User info will be fetched separately if needed
        // For now, we might not have user info if only a token is returned
        setIsLoading(false);
        return { success: true };
      }

      localStorage.setItem('auth_token', response.data.access_token);
      if (response.data.refresh_token) {
        localStorage.setItem('refresh_token', response.data.refresh_token);
      }

      // Set session expiry
      const expiry = Date.now() + SESSION_TIMEOUT;

      // Create user object from API response
      const userData: User = {
        id: response.data.Email, // Using Email as ID since API doesn't return ID
        email: response.data.Email,
        name: response.data.Email.split('@')[0],
        role: response.data.UserType as UserRole,
        isActive: response.data.IsActive,
      };

      // Store in state and localStorage
      setUser(userData);
      setSessionExpiry(expiry);
      localStorage.setItem('auth_user', JSON.stringify(userData));
      localStorage.setItem('session_expiry', expiry.toString());

      return { success: true };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (data: any): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      const { authService } = await import('@/lib/services/auth.service');
      await authService.signup(data);
      return { success: true };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Signup failed';
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const forgotPassword = async (email: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      const { authService } = await import('@/lib/services/auth.service');
      await authService.forgotPassword(email);
      return { success: true };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to process request';
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    const refreshToken = localStorage.getItem('refresh_token');
    if (refreshToken) {
      try {
        const { authService } = await import('@/lib/services/auth.service');
        await authService.logout(refreshToken);
      } catch (error) {
        console.error('Logout API failed:', error);
      }
    }

    setUser(null);
    setSessionExpiry(null);
    localStorage.removeItem('auth_user');
    localStorage.removeItem('auth_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('session_expiry');
    router.replace('/');
  };

  const hasPermission = (requiredRoles: UserRole[]): boolean => {
    if (!user) return false;
    const userRoleLevel = ROLE_HIERARCHY[user.role];
    const requiredLevel = Math.min(...requiredRoles.map(role => ROLE_HIERARCHY[role]));
    return userRoleLevel >= requiredLevel;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        signup,
        forgotPassword,
        logout: handleLogout,
        hasPermission,
        sessionExpiry,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}