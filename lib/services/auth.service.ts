import apiClient, { handleApiError } from '../api-client';
import { API_CONFIG } from '../api-config';
import { LoginRequest, LoginResponse, SignupRequest, RefreshTokenResponse, User } from '@/types/api';

export const authService = {
    /**
     * Login with email and password
     */
    async login(credentials: LoginRequest): Promise<LoginResponse> {
        try {
            const response = await apiClient.post<LoginResponse>(
                API_CONFIG.ENDPOINTS.AUTH.LOGIN,
                {
                    Email: credentials.Email,
                    Password: credentials.Password,
                    DeviceType: credentials.DeviceType || 'WEB'
                }
            );

            // Store tokens in localStorage
            if (response.data.success && response.data.data) {
                localStorage.setItem('auth_token', response.data.data.access_token);
                localStorage.setItem('refresh_token', response.data.data.refresh_token);
            }

            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Signup a new user
     */
    async signup(data: SignupRequest): Promise<string> {
        try {
            const response = await apiClient.post<string>(
                API_CONFIG.ENDPOINTS.AUTH.SIGNUP,
                data
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Logout user
     */
    async logout(refreshToken: string): Promise<void> {
        try {
            await apiClient.post(API_CONFIG.ENDPOINTS.AUTH.LOGOUT, { refresh_token: refreshToken });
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
     * Note: Backend doesn't provide /auth/me endpoint
     * User info is included in the login response
     */
    async getCurrentUser(): Promise<User | null> {
        try {
            // Try to get user from localStorage
            const userStr = localStorage.getItem('auth_user');
            if (userStr) {
                return JSON.parse(userStr);
            }
            return null;
        } catch (error) {
            console.error('Error getting current user:', error);
            return null;
        }
    },

    /**
     * Request password reset
     */
    async forgotPassword(email: string): Promise<{ success: boolean; message: string }> {
        try {
            const response = await apiClient.post<{ success: boolean; message: string }>(
                API_CONFIG.ENDPOINTS.AUTH.FORGOT_PASSWORD,
                { Email: email }
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Reset password with OTP
     */
    async resetPassword(data: { Email: string; OTP: string; NewPassword: string }): Promise<{ success: boolean; message: string }> {
        try {
            const response = await apiClient.post<{ success: boolean; message: string }>(
                API_CONFIG.ENDPOINTS.AUTH.RESET_PASSWORD,
                data
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Resend OTP
     */
    async resendOtp(email: string): Promise<{ success: boolean; message: string }> {
        try {
            const response = await apiClient.post<{ success: boolean; message: string }>(
                API_CONFIG.ENDPOINTS.AUTH.RESEND_OTP,
                { Email: email }
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },
};
