import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import { setAuth, clearAuth } from './authSlice';
import { LoginResponse } from '@/types/api';

export const authListenerMiddleware = createListenerMiddleware();

// Handle side effects for login/signup
authListenerMiddleware.startListening({
    matcher: isAnyOf(setAuth),
    effect: (action, listenerApi) => {
        if (typeof window === 'undefined') return;

        const payload = action.payload as LoginResponse;

        // Store tokens and user info
        const { data } = payload;
        localStorage.setItem('auth_token', data.access_token);
        localStorage.setItem('refresh_token', data.refresh_token);

        // Store user info
        const user = {
            Email: data.Email,
            email: data.Email,
            name: data.Email.split('@')[0],
            UserType: data.UserType,
            role: data.UserType,
            IsActive: data.IsActive,
        };
        localStorage.setItem('auth_user', JSON.stringify(user));

        // Set session expiry to 24 hours
        // Note: The API doesn't provide expires_in, so we use a fixed duration
        const SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 hours
        const expiry = new Date().getTime() + SESSION_DURATION;
        localStorage.setItem('session_expiry', expiry.toString());
    },
});

// Handle side effects for logout
authListenerMiddleware.startListening({
    matcher: isAnyOf(clearAuth),
    effect: () => {
        if (typeof window === 'undefined') return;

        localStorage.removeItem('auth_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('auth_user');
        localStorage.removeItem('session_expiry');
    },
});
