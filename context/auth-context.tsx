'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/lib/services/auth.service';
import { roleService } from '@/lib/services/role.service';
import { useAppDispatch } from '@/lib/store/hooks';
import { setAuth, clearAuth, setPermissions } from '@/lib/store/features/auth/authSlice';

import { getRoleLabel } from '@/lib/utils/role-mapper';

// Dynamic role type
export type UserRole = string;

export interface User {
  id: string;
  fullName: string;
  email: string;
  phno: string | null;
  role: UserRole;
  status: 'ACTIVE' | 'INACTIVE' | 'PENDING';
  lastLoginAt?: string;
  createdDate?: string;
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (data: any) => Promise<{ success: boolean; error?: string }>;
  forgotPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  hasPermission: (requiredRole: UserRole[], permissionKey?: string) => boolean;
  sessionExpiry: number | null;
  isLoading: boolean;
  permissions: any | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Role hierarchy
const ROLE_HIERARCHY: Record<string, number> = {
  'Super Admin': 5,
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
  const [permissions, setInternalPermissions] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const dispatch = useAppDispatch();

  // ✅ Load session from localStorage (client-only)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const storedUser = localStorage.getItem('auth_user');
    const storedToken = localStorage.getItem('auth_token');
    const storedRefreshToken = localStorage.getItem('refresh_token');
    const storedExpiry = localStorage.getItem('session_expiry');

    if (storedUser && storedToken && storedExpiry) {
      const expiryTime = parseInt(storedExpiry);
      if (Date.now() < expiryTime) {
        setIsLoading(true);
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setSessionExpiry(expiryTime);

        // Fetch permissions
        roleService.getRolePermissions(parsedUser.role as UserRole).then(perms => {
          if (perms) {
            setInternalPermissions(perms.permissions);
            dispatch(setPermissions(perms.permissions));
          }
        }).catch(err => console.error('Failed to fetch permissions during restoration:', err))
          .finally(() => setIsLoading(false));

        // Sync with Redux
        dispatch(setAuth({
          success: true,
          message: 'Session restored',
          status_code: 200,
          data: {
            Email: parsedUser.email,
            access_token: storedToken,
            refresh_token: storedRefreshToken || '',
            UserType: parsedUser.role, // This should already be normalized in storedUser
            IsActive: parsedUser.status === 'ACTIVE',
            token_type: 'Bearer'
          }
        }));
      } else {
        handleLogout();
      }
    }
    setIsLoading(false);
  }, [dispatch]);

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
      const response = await authService.login({
        Email: email,
        Password: password,
        DeviceType: 'WEB'
      });

      // Normalize role using the mapper
      const normalizedRole = getRoleLabel(response.data.UserType) as UserRole;

      // Map API response to User
      const userData: User = {
        id: response.data.Email,
        fullName: response.data.Email.split('@')[0],
        email: response.data.Email,
        phno: null,
        role: normalizedRole,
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

      // Fetch permissions for the logged in role
      try {
        const perms = await roleService.getRolePermissions(userData.role);
        if (perms) {
          setInternalPermissions(perms.permissions);
          dispatch(setPermissions(perms.permissions));
        }
      } catch (err) {
        console.error('Failed to fetch role permissions:', err);
      }

      // Sync with Redux
      dispatch(setAuth(response));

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
      setInternalPermissions(null);
      localStorage.removeItem('auth_user');
      localStorage.removeItem('auth_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('session_expiry');

      // Sync with Redux
      dispatch(clearAuth());

      router.replace('/login');
    }
  };

  // Permission check
  const hasPermission = (requiredRoles: UserRole[], permissionKey?: string): boolean => {
    if (!user) return false;

    // If a specific permission key is provided, check the dynamic permissions
    if (permissionKey && permissions) {
      const keys = permissionKey.split('.');
      let current = permissions;
      for (const key of keys) {
        if (current && typeof current === 'object' && key in current) {
          current = current[key];
        } else {
          return false;
        }
      }
      return current === true;
    }

    // Fallback to role hierarchy if no permission key or no permissions object
    // Normalize casing for the hierarchy check
    const userRoleKey = (Object.keys(ROLE_HIERARCHY).find(
      k => k.toUpperCase() === user.role.toUpperCase()
    ) as UserRole) || user.role;

    const userLevel = ROLE_HIERARCHY[userRoleKey] ?? 0;

    const requiredLevels = requiredRoles.map(role => {
      const normalizedKey = (Object.keys(ROLE_HIERARCHY).find(
        k => k.toUpperCase() === role.toUpperCase()
      ) as UserRole) || role;
      return ROLE_HIERARCHY[normalizedKey] ?? 0;
    });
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
        permissions,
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
