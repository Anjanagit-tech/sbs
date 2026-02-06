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
                console.log('Login Response Data:', response.data.data); // Debugging role field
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
            console.log('🔄 Calling refresh token API...');

            const payload = {
                refresh_token: refreshToken
            };

            const response = await apiClient.post<any>(
                API_CONFIG.ENDPOINTS.AUTH.REFRESH,
                payload
            );

            console.log('✅ API Raw Response:', response.data);

            // Robust response parsing
            const responseData = response.data?.data || response.data;
            const access_token = responseData?.access_token || responseData?.AccessToken;
            const new_refresh_token = responseData?.refresh_token || responseData?.RefreshToken;

            if (access_token) {
                return {
                    success: true,
                    status_code: 200,
                    message: 'Token refreshed successfully',
                    data: {
                        access_token: access_token,
                        refresh_token: new_refresh_token || refreshToken, // Fallback to existing if not rotated
                        token_type: 'Bearer'
                    }
                };
            }

            // If we couldn't find the token, return the raw response assuming it might be an error structure
            // or let the validation in the caller fail
            return response.data;

        } catch (error: any) {
            console.error('❌ Refresh token error:', error);
            console.error('Error response:', error.response?.data);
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

    /**
     * Get current user profile from API
     */
    async getProfile(): Promise<any> {
        try {
            const response = await apiClient.get<any>(API_CONFIG.ENDPOINTS.USERS.PROFILE);
            return response.data;
        } catch (error) {
            console.error('Error fetching profile:', error);
            throw new Error(handleApiError(error));
        }
    },
};
