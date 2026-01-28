import apiClient, { handleApiError } from '../api-client';
import { API_CONFIG } from '../api-config';
import { UserRole } from '@/context/auth-context';

export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    access_token: string;
    refresh_token?: string;
    token_type: string;
    user: {
        id: string;
        email: string;
        name: string;
        role: UserRole;
        is_active: boolean;
        last_login?: string;
    };
}

export interface RefreshTokenResponse {
    access_token: string;
    refresh_token?: string;
    token_type: string;
}

export const authService = {
    /**
     * Login with email and password
     */
    async login(credentials: LoginRequest): Promise<LoginResponse> {
        try {
            const response = await apiClient.post<LoginResponse>(
                API_CONFIG.ENDPOINTS.AUTH.LOGIN,
                credentials
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Logout user
     */
    async logout(): Promise<void> {
        try {
            await apiClient.post(API_CONFIG.ENDPOINTS.AUTH.LOGOUT);
        } catch (error) {
            // Log error but don't throw - we still want to clear local storage
            console.error('Logout error:', handleApiError(error));
        }
    },

    /**
     * Refresh access token
     */
    async refreshToken(refreshToken: string): Promise<RefreshTokenResponse> {
        try {
            const response = await apiClient.post<RefreshTokenResponse>(
                API_CONFIG.ENDPOINTS.AUTH.REFRESH,
                { refresh_token: refreshToken }
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Get current user info
     */
    async getCurrentUser(): Promise<LoginResponse['user']> {
        try {
            const response = await apiClient.get<LoginResponse['user']>(
                API_CONFIG.ENDPOINTS.AUTH.ME
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Request password reset
     */
    async forgotPassword(email: string): Promise<{ success: boolean; message: string }> {
        try {
            const response = await apiClient.post<{ success: boolean; message: string }>(
                API_CONFIG.ENDPOINTS.AUTH.FORGOT_PASSWORD,
                { email }
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },
};
