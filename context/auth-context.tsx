"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService } from '@/services/auth.service';
import type { ApiError } from '@/types/api';

export type UserRole = 'Admin' | 'Manager' | 'User' | 'Read-only';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  isActive: boolean;
  lastLogin?: string;
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  hasPermission: (requiredRole: UserRole[]) => boolean;
  sessionExpiry: number | null;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock user database for fallback/demo mode
const MOCK_USERS = [
  {
    id: '1',
    email: 'admin@sbs.com',
    password: 'Admin@123',
    name: 'Admin User',
    role: 'Admin' as UserRole,
    isActive: true,
  },
  {
    id: '2',
    email: 'manager@sbs.com',
    password: 'Manager@123',
    name: 'Manager User',
    role: 'Manager' as UserRole,
    isActive: true,
  },
  {
    id: '3',
    email: 'user@sbs.com',
    password: 'User@123',
    name: 'Standard User',
    role: 'User' as UserRole,
    isActive: true,
  },
  {
    id: '4',
    email: 'readonly@sbs.com',
    password: 'ReadOnly@123',
    name: 'Read Only User',
    role: 'Read-only' as UserRole,
    isActive: true,
  },
];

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

  // Check for existing session on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('auth_user');
    const storedExpiry = localStorage.getItem('session_expiry');

    if (storedUser && storedExpiry) {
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
        // In a real app we might show a modal or redirect
        // For now just logout
        handleLogout();
      }
    }, 10000); // Check every 10 seconds

    return () => clearInterval(checkExpiry);
  }, [sessionExpiry]);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);

      // Try to use the real API first
      try {
        const response = await authService.login({ email, password });

        if (response.success && response.data) {
          // Map API response to our User type
          const authenticatedUser: User = {
            id: response.data.user.id,
            email: response.data.user.email,
            name: response.data.user.name,
            role: response.data.user.role as UserRole,
            isActive: response.data.user.isActive,
            lastLogin: new Date().toISOString(),
          };

          // Calculate session expiry from token expiration
          const expiry = Date.now() + (response.data.expires_in * 1000);

          // Store in state
          setUser(authenticatedUser);
          setSessionExpiry(expiry);

          return { success: true };
        }

        return { success: false, error: response.error || 'Login failed' };
      } catch (apiError) {
        // If API fails, fall back to mock authentication for development
        console.warn('API login failed, using mock authentication:', apiError);

        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Find user in mock database
        const mockUser = MOCK_USERS.find(u => u.email === email);

        if (!mockUser) {
          return { success: false, error: 'Invalid email or password' };
        }

        // Check if user is active
        if (!mockUser.isActive) {
          return { success: false, error: 'Your account has been deactivated. Please contact administrator.' };
        }

        // Verify password
        if (mockUser.password !== password) {
          return { success: false, error: 'Invalid email or password' };
        }

        // Set session expiry
        const expiry = Date.now() + SESSION_TIMEOUT;

        // Create user object from mock data
        const authenticatedUser: User = {
          id: mockUser.id,
          email: mockUser.email,
          name: mockUser.name,
          role: mockUser.role,
          isActive: mockUser.isActive,
          lastLogin: new Date().toISOString(),
        };

        // Store in state and localStorage
        setUser(authenticatedUser);
        setSessionExpiry(expiry);
        localStorage.setItem('auth_user', JSON.stringify(authenticatedUser));
        localStorage.setItem('session_expiry', expiry.toString());

        return { success: true };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setSessionExpiry(null);
    localStorage.removeItem('auth_user');
    localStorage.removeItem('session_expiry');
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
