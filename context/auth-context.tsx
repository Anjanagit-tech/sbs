'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useRef } from 'react';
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
  userType?: string;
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

// Session timeout configurations
const SESSION_DURATION = 30 * 60 * 1000; // 30 minutes
const IDLE_TIMEOUT = 5 * 60 * 1000; // 5 minutes inactivity
const MAX_SESSION_DURATION = 30 * 24 * 60 * 60 * 1000; // 30 days max lifespan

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
      const sessionStart = localStorage.getItem('session_start');
      const now = Date.now();

      // 1. Check if session has exceeded 30 days
      if (sessionStart) {
        const startTime = parseInt(sessionStart);
        if (now - startTime > MAX_SESSION_DURATION) {
          console.warn('Session exceeded 30 days validity. Logging out.');
          handleLogout();
          setIsLoading(false);
          return;
        }
      } else {
        // Migration: set session start if missing
        localStorage.setItem('session_start', now.toString());
      }

      // 2. Check if current session is still valid (based on expiry)
      if (now < expiryTime) {
        setIsLoading(true);
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setSessionExpiry(expiryTime);
        lastActivityRef.current = now;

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

  // Use ref for last activity to avoid re-rendering/resetting effect on every interaction
  const lastActivityRef = useRef<number>(Date.now());

  // ✅ Monitor session expiry and idle state
  useEffect(() => {
    if (!user || typeof window === 'undefined') return;

    // Monitor absolute session expiry
    const expiryInterval = setInterval(() => {
      const now = Date.now();
      if (sessionExpiry) {
        // Automatically refresh when approaching expiry (e.g., 2 minutes before)
        if (now >= sessionExpiry - (2 * 60 * 1000) && now < sessionExpiry) {
          console.log('Session nearing expiry, refreshing in background...');
          handleContinueSession();
        }
        // Strict expiry check
        else if (now >= sessionExpiry) {
          console.warn('Session expired based on expiry time.');
          handleLogout();
        }
      }
    }, 5000); // Check every 5 seconds for background maintenance

    // Monitor idle state
    const idleInterval = setInterval(() => {
      if (Date.now() - lastActivityRef.current >= IDLE_TIMEOUT) {
        console.log('User idle for too long, refreshing session or logging out...');
        // Instead of a prompt, we can try to refresh to keep it alive if active, 
        // OR we can choose to logout if we want strict idle policy.
        // Given user's request "refresh login actual login working correctly", 
        // we'll try to refresh background-style or just let it be.
        // For now, let's keep it simple: if idle, just try to refresh once.
        handleContinueSession();
      }
    }, 30000); // Check every 30 seconds for idle

    // Event listeners to reset idle timer
    const resetTimer = () => {
      lastActivityRef.current = Date.now();
    };

    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('keypress', resetTimer);
    window.addEventListener('scroll', resetTimer);
    window.addEventListener('click', resetTimer);

    return () => {
      clearInterval(expiryInterval);
      clearInterval(idleInterval);
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('keypress', resetTimer);
      window.removeEventListener('scroll', resetTimer);
      window.removeEventListener('click', resetTimer);
    };
  }, [sessionExpiry, user]); // Removed lastActivity dependency

  const handleContinueSession = async () => {
    lastActivityRef.current = Date.now();

    try {
      // Get current refresh token
      const currentRefreshToken = localStorage.getItem('refresh_token');

      if (!currentRefreshToken) {
        console.error('No refresh token found. Logging out.');
        handleLogout();
        return;
      }

      // Call refresh token API
      console.log('🔄 Refreshing session tokens...');
      const response = await authService.refreshToken(currentRefreshToken);

      if (response.success && response.data) {
        // Update tokens in localStorage
        localStorage.setItem('auth_token', response.data.access_token);
        if (response.data.refresh_token) {
          localStorage.setItem('refresh_token', response.data.refresh_token);
        }

        // Update session expiry time
        const newExpiry = Date.now() + SESSION_DURATION;
        setSessionExpiry(newExpiry);
        localStorage.setItem('session_expiry', newExpiry.toString());

        // Update Redux store with new tokens
        if (user) {
          dispatch(setAuth({
            success: true,
            message: 'Session refreshed',
            status_code: 200,
            data: {
              Email: user.email,
              access_token: response.data.access_token,
              refresh_token: response.data.refresh_token || currentRefreshToken,
              UserType: user.role, // role is already normalized
              IsActive: user.status === 'ACTIVE',
              token_type: 'Bearer'
            }
          }));
        }

        console.log('✅ Session refreshed successfully.');
      } else {
        console.warn('⚠️ Refresh token response not structured as expected. Continuing session with existing tokens.');
      }
    } catch (error: any) {
      console.error('❌ Error refreshing session:', error);
      // We catch the error so the user isn't logged out immediately if the backend fails, 
      // allowing them to continue until the soft-fail or hard timeout.
    }
  };

  // Login
  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      const response = await authService.login({
        Email: email,
        Password: password,
        DeviceType: 'WEB'
      });

      const body = (response as any);
      const data = (response.data as any) || {};

      console.log('--- LOGIN DEBUG START ---');
      console.log('Raw API response body:', body);
      console.log('Raw API response data payload:', data);

      // Robust multi-level detection
      const rolesArray = (data.roles || data.Roles || body.roles || body.Roles || []);
      const detectedRoleFromList = rolesArray.length > 0 ? rolesArray[0].name : null;

      let rawRole =
        detectedRoleFromList ||
        data.Role || data.RoleName || data.role || data.user_role || data.userType || data.UserType ||
        body.Role || body.RoleName || body.role || body.user_role || body.userType || body.UserType ||
        (data.user?.userType) || (data.user?.role) || (body.user?.userType) || (body.user?.role) ||
        'User';

      console.log('Initial detected rawRole:', rawRole);

      // 1. Check for Role ID and resolve to name if possible
      const roleId = data.RoleID || data.RoleId || data.role_id || body.RoleID || body.RoleId || body.role_id;
      console.log('Detected Role ID:', roleId);

      if (roleId) {
        try {
          const allRoles = await roleService.getRoles();
          const matchingRole = allRoles.find(r => r.id === roleId.toString() || r.id === roleId);
          if (matchingRole) {
            console.log(`Resolved Role ID ${roleId} to:`, matchingRole.name);
            rawRole = matchingRole.name;
          }
        } catch (err) {
          console.error('Failed to resolve role ID:', err);
        }
      }

      // 2. Fetch full user profile for accurate role and full name
      // This matches the "User List" role as it uses the same backend data structure
      let profileData: any = null;
      try {
        const profileResponse = await authService.getProfile();
        profileData = profileResponse?.data || profileResponse;
      } catch (profErr) {
        console.warn('Silent failure fetching profile for header sync:', profErr);
      }

      // 3. Robust Name Detection
      let detectedFullName =
        profileData?.fullName ||
        profileData?.FullName ||
        profileData?.Name ||
        profileData?.name ||
        (response.data as any).FullName ||
        (response.data as any).fullName ||
        (response.data as any).Name ||
        (response.data as any).name ||
        response.data.Email.split('@')[0];

      // 4. Multi-level Role Detection (syncing with what the user sees in lists)
      const profileRoles = profileData?.roles || profileData?.Roles || [];
      const profileUserType = profileData?.userType || profileData?.UserType;

      let finalRawRole =
        (profileRoles.length > 0 ? profileRoles[0].name : null) ||
        profileUserType ||
        rawRole || // from step 1
        'User';

      // Fallback: If still "User", try one last search in user list (if permitted)
      if (finalRawRole.toUpperCase() === 'USER' && response.data.Email) {
        try {
          const { userService } = await import('@/lib/services/user.service');
          const userList = await userService.getUsers({ search: response.data.Email });
          if (userList.data && userList.data.length > 0) {
            const foundUser = userList.data.find(u => u.email === response.data.Email);
            if (foundUser) {
              finalRawRole = foundUser.role || finalRawRole;
              detectedFullName = foundUser.fullName || detectedFullName;
            }
          }
        } catch (listErr) {
          // Ignore - we tried our best
        }
      }

      const normalizedRole = getRoleLabel(finalRawRole) as UserRole;

      // Map API response to User object used by the app
      const userData: User = {
        id: profileData?.id || response.data.Email,
        fullName: detectedFullName,
        email: response.data.Email,
        phno: profileData?.phno || (response.data as any).phno || null,
        role: normalizedRole,
        userType: finalRawRole,
        status: (profileData?.status || (response.data.IsActive ? 'ACTIVE' : 'INACTIVE')) as any,
      };

      // Absolute session limit
      const expiry = Date.now() + SESSION_DURATION;

      if (typeof window !== 'undefined') {
        localStorage.setItem('auth_token', response.data.access_token);
        if (response.data.refresh_token) {
          localStorage.setItem('refresh_token', response.data.refresh_token);
        }
        localStorage.setItem('auth_user', JSON.stringify(userData));
        localStorage.setItem('session_expiry', expiry.toString());
        localStorage.setItem('session_start', Date.now().toString());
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
      // Sync with Redux
      // Inject the resolved role name back into the data so the reducer picks it up
      const reduxPayload = {
        ...response,
        data: {
          ...response.data,
          RoleName: normalizedRole // Inject resolved role
        }
      };
      dispatch(setAuth(reduxPayload));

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
      localStorage.removeItem('session_start');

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
