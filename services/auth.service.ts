/**
 * Authentication Service
 * Handles all authentication-related API calls
 */

import { apiClient } from '@/lib/api-client';
import { API_ENDPOINTS, STORAGE_KEYS } from '@/lib/api-config';
import type {
    LoginRequest,
    LoginResponse,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    ApiResponse,
} from '@/types/api';

export class AuthService {
    /**
     * Login user
     * @param credentials - Email and password
     * @returns Login response with user data and tokens
     */
    async login(credentials: LoginRequest): Promise<ApiResponse<LoginResponse>> {
        const response = await apiClient.post<LoginResponse>(
            API_ENDPOINTS.AUTH.LOGIN,
            credentials
        );

        // Store tokens if login successful
        if (response.success && response.data) {
            this.storeAuthData(response.data);
        }

        return response;
    }

    /**
     * Logout user
     */
    async logout(): Promise<ApiResponse<void>> {
        try {
            const response = await apiClient.post<void>(API_ENDPOINTS.AUTH.LOGOUT);
            this.clearAuthData();
            return response;
        } catch (error) {
            // Clear auth data even if API call fails
            this.clearAuthData();
            throw error;
        }
    }

    /**
     * Get current user data
     */
    async getCurrentUser(): Promise<ApiResponse<LoginResponse['user']>> {
        return await apiClient.get<LoginResponse['user']>(API_ENDPOINTS.AUTH.ME);
    }

    /**
     * Refresh access token
     */
    async refreshToken(): Promise<ApiResponse<LoginResponse>> {
        const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);

        if (!refreshToken) {
            throw new Error('No refresh token available');
        }

        const response = await apiClient.post<LoginResponse>(
            API_ENDPOINTS.AUTH.REFRESH,
            { refresh_token: refreshToken }
        );

        if (response.success && response.data) {
            this.storeAuthData(response.data);
        }

        return response;
    }

    /**
     * Request password reset
     */
    async forgotPassword(data: ForgotPasswordRequest): Promise<ApiResponse<void>> {
        return await apiClient.post<void>(
            API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
            data
        );
    }

    /**
     * Reset password with token
     */
    async resetPassword(data: ResetPasswordRequest): Promise<ApiResponse<void>> {
        return await apiClient.post<void>(
            API_ENDPOINTS.AUTH.RESET_PASSWORD,
            data
        );
    }

    /**
     * Store authentication data in localStorage
     */
    private storeAuthData(data: LoginResponse): void {
        if (typeof window === 'undefined') return;

        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, data.access_token);

        if (data.refresh_token) {
            localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, data.refresh_token);
        }

        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data.user));

        // Calculate session expiry
        const expiryTime = Date.now() + (data.expires_in * 1000);
        localStorage.setItem(STORAGE_KEYS.SESSION_EXPIRY, expiryTime.toString());
    }

    /**
     * Clear authentication data from localStorage
     */
    private clearAuthData(): void {
        if (typeof window === 'undefined') return;

        localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
        localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
        localStorage.removeItem(STORAGE_KEYS.USER);
        localStorage.removeItem(STORAGE_KEYS.SESSION_EXPIRY);
    }

    /**
     * Check if user is authenticated
     */
    isAuthenticated(): boolean {
        if (typeof window === 'undefined') return false;

        const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
        const expiry = localStorage.getItem(STORAGE_KEYS.SESSION_EXPIRY);

        if (!token || !expiry) return false;

        // Check if token is expired
        return Date.now() < parseInt(expiry);
    }
}

// Export singleton instance
export const authService = new AuthService();
