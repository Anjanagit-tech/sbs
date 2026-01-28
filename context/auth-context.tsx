"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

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
  forgotPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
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
    const storedToken = localStorage.getItem('auth_token');
    const storedExpiry = localStorage.getItem('session_expiry');

    if (storedUser && storedToken && storedExpiry) {
      const expiryTime = parseInt(storedExpiry);
      if (Date.now() < expiryTime) {
        setUser(JSON.parse(storedUser));
        setSessionExpiry(expiryTime);

        // Log audit trail
        logAuditTrail(JSON.parse(storedUser).email, 'SESSION_RESTORED');
      } else {
        // Session expired, clear storage
        handleLogout();
      }
    }
    setIsLoading(false); // Set loading to false after checking session
  }, []);

  // Monitor session expiry
  useEffect(() => {
    if (!sessionExpiry) return;

    const checkExpiry = setInterval(() => {
      if (Date.now() >= sessionExpiry) {
        alert('Your session has expired. Please login again.');
        handleLogout();
      }
    }, 10000); // Check every 10 seconds

    return () => clearInterval(checkExpiry);
  }, [sessionExpiry]);

  const logAuditTrail = (email: string, action: string, details?: string) => {
    const auditLog = {
      timestamp: new Date().toISOString(),
      email,
      action,
      details,
      ipAddress: 'Mock IP', // In production, this would be real
    };

    console.log('AUDIT TRAIL:', auditLog);

    // Store in localStorage (in production, this would go to backend)
    const existingLogs = JSON.parse(localStorage.getItem('audit_trail') || '[]');
    existingLogs.push(auditLog);
    localStorage.setItem('audit_trail', JSON.stringify(existingLogs));
  };

  const validatePassword = (password: string): { valid: boolean; message?: string } => {
    // Password policy: minimum 8 characters, 1 uppercase, 1 lowercase, 1 number, 1 special char
    if (password.length < 8) {
      return { valid: false, message: 'Password must be at least 8 characters' };
    }
    if (!/[A-Z]/.test(password)) {
      return { valid: false, message: 'Password must contain at least one uppercase letter' };
    }
    if (!/[a-z]/.test(password)) {
      return { valid: false, message: 'Password must contain at least one lowercase letter' };
    }
    if (!/[0-9]/.test(password)) {
      return { valid: false, message: 'Password must contain at least one number' };
    }
    if (!/[!@#$%^&*]/.test(password)) {
      return { valid: false, message: 'Password must contain at least one special character (!@#$%^&*)' };
    }
    return { valid: true };
  };

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);

      // Try to use API first, but fallback to mock if not available
      let authenticatedUser: User;
      let expiry: number;

      // Check if API is available (has .env configured)
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
      const useApi = apiBaseUrl && apiBaseUrl !== '';

      if (useApi) {
        try {
          // Dynamically import the auth service only if API is configured
          const { authService } = await import('@/lib/services/auth.service');
          const response = await authService.login({ email, password });

          // Store tokens
          localStorage.setItem('auth_token', response.access_token);
          if (response.refresh_token) {
            localStorage.setItem('refresh_token', response.refresh_token);
          }

          // Set session expiry
          expiry = Date.now() + SESSION_TIMEOUT;

          // Create user object from API response
          authenticatedUser = {
            id: response.user.id,
            email: response.user.email,
            name: response.user.name,
            role: response.user.role,
            isActive: response.user.is_active,
            lastLogin: response.user.last_login || new Date().toISOString(),
          };

          console.log('✅ Using API authentication');
        } catch (apiError) {
          console.warn('API authentication failed, falling back to mock mode:', apiError);
          throw apiError; // Re-throw to use mock fallback
        }
      } else {
        // Use mock authentication
        console.log('📝 Using mock authentication (API not configured)');

        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Find user in mock database
        const mockUser = MOCK_USERS.find(u => u.email === email);

        if (!mockUser) {
          logAuditTrail(email, 'LOGIN_FAILED', 'User not found');
          return { success: false, error: 'Invalid email or password' };
        }

        // Check if user is active
        if (!mockUser.isActive) {
          logAuditTrail(email, 'LOGIN_FAILED', 'User account is deactivated');
          return { success: false, error: 'Your account has been deactivated. Please contact administrator.' };
        }

        // Verify password
        if (mockUser.password !== password) {
          logAuditTrail(email, 'LOGIN_FAILED', 'Invalid password');
          return { success: false, error: 'Invalid email or password' };
        }

        // Generate mock JWT token
        const token = btoa(JSON.stringify({
          userId: mockUser.id,
          email: mockUser.email,
          role: mockUser.role,
          iat: Date.now(),
        }));

        // Store mock token
        localStorage.setItem('auth_token', token);

        // Set session expiry
        expiry = Date.now() + SESSION_TIMEOUT;

        // Create user object from mock data
        authenticatedUser = {
          id: mockUser.id,
          email: mockUser.email,
          name: mockUser.name,
          role: mockUser.role,
          isActive: mockUser.isActive,
          lastLogin: new Date().toISOString(),
        };
      }

      // Store in state and localStorage
      setUser(authenticatedUser);
      setSessionExpiry(expiry);
      localStorage.setItem('auth_user', JSON.stringify(authenticatedUser));
      localStorage.setItem('session_expiry', expiry.toString());

      // Log successful login
      logAuditTrail(email, 'LOGIN_SUCCESS', `Role: ${authenticatedUser.role}`);

      return { success: true };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      logAuditTrail(email, 'LOGIN_FAILED', errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };



  const forgotPassword = async (email: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);

      // Check if API is available
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
      const useApi = apiBaseUrl && apiBaseUrl !== '';

      if (useApi) {
        try {
          const { authService } = await import('@/lib/services/auth.service');
          await authService.forgotPassword(email);
          return { success: true };
        } catch (apiError) {
          console.warn('API forgot password failed, falling back to mock mode:', apiError);
          // Fallback to mock
        }
      }

      // Mock implementation
      console.log('📝 Using mock forgot password');
      await new Promise(resolve => setTimeout(resolve, 1000));

      const userExists = MOCK_USERS.some(u => u.email === email);
      if (!userExists) {
        // For security reasons, we might want to return success even if email doesn't exist
        // But for this demo/mock, we'll be explicit
        return { success: false, error: 'Email not found' };
      }

      return { success: true };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to process request';
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    if (user) {
      logAuditTrail(user.email, 'LOGOUT');

      // Try to call API logout if available
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
      if (apiBaseUrl && apiBaseUrl !== '') {
        try {
          const { authService } = await import('@/lib/services/auth.service');
          await authService.logout();
        } catch (error) {
          console.log('Logout API not available, using local logout only');
        }
      }
    }

    setUser(null);
    setSessionExpiry(null);
    localStorage.removeItem('auth_user');
    localStorage.removeItem('auth_token');
    localStorage.removeItem('refresh_token');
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