import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { LoginResponse, User } from '@/types/api';

interface AuthState {
    user: User | null;
    accessToken: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;
    permissions: any | null;
}

const initialState: AuthState = {
    user: null,
    accessToken: null,
    refreshToken: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
    permissions: null,
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.isLoading = action.payload;
        },
        setAuth: (state, action: PayloadAction<LoginResponse>) => {
            const { data } = action.payload;

            // Create user object from login response data
            // Create user object from login response data
            // Check for specific role fields, prioritizing strict role names over generic user types
            const rawRole =
                (data as any).Role ||
                (data as any).RoleName ||
                (data as any).role ||
                (data as any).user_role ||
                data.UserType;

            state.user = {
                id: data.Email,
                email: data.Email,
                fullName: data.Email.split('@')[0],
                userType: data.UserType,
                role: rawRole,
                isActive: data.IsActive,
            };
            state.accessToken = data.access_token;
            state.refreshToken = data.refresh_token;
            state.isAuthenticated = true;
            state.isLoading = false;
            state.error = null;
        },
        setPermissions: (state, action: PayloadAction<any>) => {
            state.permissions = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
            state.isLoading = false;
        },
        clearAuth: (state) => {
            state.user = null;
            state.accessToken = null;
            state.refreshToken = null;
            state.isAuthenticated = false;
            state.isLoading = false;
            state.error = null;
            state.permissions = null;
        },
        updateUser: (state, action: PayloadAction<Partial<User>>) => {
            if (state.user) {
                state.user = { ...state.user, ...action.payload };
            }
        },
    },
});

export const { setLoading, setAuth, setError, clearAuth, updateUser, setPermissions } = authSlice.actions;
export default authSlice.reducer;
