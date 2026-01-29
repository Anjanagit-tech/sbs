'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/lib/services/auth.service';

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

// Role hierarchy
const ROLE_HIERARCHY: Partial<Record<UserRole, number>> = {
  'Admin': 4,
  'Manager': 3,
  'User': 2,
  'Read-only': 1,
};

// Session timeout (30 minutes)
const SESSION_TIMEOUT = 30 * 60 * 1000;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [sessionExpiry, setSessionExpiry] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // ✅ Load session from localStorage (client-only)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const storedUser = localStorage.getItem('auth_user');
    const storedToken = localStorage.getItem('auth_token');
    const storedExpiry = localStorage.getItem('session_expiry');

    if (storedUser && storedToken && storedExpiry) {
      const expiryTime = parseInt(storedExpiry);
      if (Date.now() < expiryTime) {
        setUser(JSON.parse(storedUser));
        setSessionExpiry(expiryTime);
      } else {
        handleLogout();
      }
    }
    setIsLoading(false);
  }, []);

  // ✅ Monitor session expiry
  useEffect(() => {
    if (!sessionExpiry || typeof window === 'undefined') return;

    const interval = setInterval(() => {
      if (Date.now() >= sessionExpiry) {
        alert('Your session has expired. Please login again.');
        handleLogout();
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [sessionExpiry]);

  // Login
  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      const response = await authService.login({ Email: email, Password: password });

      // Map API response to User
      const userData: User = {
        id: response.data.Email,
        fullName: response.data.Email.split('@')[0],
        email: response.data.Email,
        phno: null,
        role: response.data.UserType as UserRole,
        status: response.data.IsActive ? 'ACTIVE' : 'INACTIVE',
      };

      const expiry = Date.now() + SESSION_TIMEOUT;

      if (typeof window !== 'undefined') {
        localStorage.setItem('auth_token', response.data.access_token);
        if (response.data.refresh_token) {
          localStorage.setItem('refresh_token', response.data.refresh_token);
        }
        localStorage.setItem('auth_user', JSON.stringify(userData));
        localStorage.setItem('session_expiry', expiry.toString());
      }

      setUser(userData);
      setSessionExpiry(expiry);

      return { success: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed';
      return { success: false, error: message };
    } finally {
      setIsLoading(false);
    }
  };

  // Signup
  const signup = async (data: any) => {
    setIsLoading(true);
    try {
      await authService.signup(data);
      return { success: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Signup failed';
      return { success: false, error: message };
    } finally {
      setIsLoading(false);
    }
  };

  // Forgot password
  const forgotPassword = async (email: string) => {
    setIsLoading(true);
    try {
      await authService.forgotPassword(email);
      return { success: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Request failed';
      return { success: false, error: message };
    } finally {
      setIsLoading(false);
    }
  };

  // Logout
  const handleLogout = async () => {
    if (typeof window !== 'undefined') {
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        try {
          await authService.logout(refreshToken);
        } catch (err) {
          console.error('Logout API failed:', err);
        }
      }

      setUser(null);
      setSessionExpiry(null);
      localStorage.removeItem('auth_user');
      localStorage.removeItem('auth_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('session_expiry');
      router.replace('/');
    }
  };

  // Permission check
  const hasPermission = (requiredRoles: UserRole[]): boolean => {
    if (!user) return false;

    // Default level if role not in hierarchy
    const userLevel = ROLE_HIERARCHY[user.role] ?? 0;

    // Map required roles to numbers, default to 0
    const requiredLevels = requiredRoles.map(role => ROLE_HIERARCHY[role] ?? 0);

    const requiredLevel = Math.min(...requiredLevels);

    return userLevel >= requiredLevel;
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

// Hook
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
