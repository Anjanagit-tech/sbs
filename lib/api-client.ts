import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { API_CONFIG } from './api-config';

console.log('API_CONFIG.BASE_URL:', API_CONFIG.BASE_URL);

// Create axios instance
const apiClient: AxiosInstance = axios.create({
    baseURL: API_CONFIG.BASE_URL,
    timeout: API_CONFIG.TIMEOUT,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor - Add auth token to requests
apiClient.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem('auth_token');
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        console.log(`API Request: ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`, config.params);
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor - Handle token refresh and errors
apiClient.interceptors.response.use(
    (response) => {
        return response;
    },
    async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        // Handle 401 errors (Unauthorized)
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                // Try to refresh the token
                const refreshToken = localStorage.getItem('refresh_token');
                if (refreshToken) {
                    console.log('Attempting token refresh...');
                    const payload = {
                        refresh_token: refreshToken
                    };
                    const response = await axios.post(
                        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH.REFRESH}`,
                        payload,
                        {
                            headers: {
                                'Content-Type': 'application/json'
                            }
                        }
                    );

                    // Handle potentially wrapped response
                    // Backend structure observed: { success: true, data: { access_token, refresh_token }, ... }
                    const responseData = response.data?.data || response.data;

                    if (!responseData) {
                        throw new Error('Empty response from refresh endpoint');
                    }

                    const access_token = responseData.access_token || responseData.AccessToken;
                    const newRefreshToken = responseData.refresh_token || responseData.RefreshToken;

                    if (!access_token) {
                        console.error('Refresh response missing access_token:', response.data);
                        throw new Error('Access token not found in refresh response');
                    }

                    console.log('Token refresh successful. New tokens stored.');
                    // Store new tokens
                    localStorage.setItem('auth_token', access_token);
                    if (newRefreshToken) {
                        console.log('New refresh token received and stored (Rotation enabled)');
                        localStorage.setItem('refresh_token', newRefreshToken);
                    }

                    // Retry the original request with new token
                    if (originalRequest.headers) {
                        originalRequest.headers.Authorization = `Bearer ${access_token}`;
                    }
                    console.log('Retrying original request with new token...');
                    return apiClient(originalRequest);
                } else {
                    console.warn('No refresh token available, redirecting to login');
                }
            } catch (refreshError: any) {
                console.error('Token refresh failed:', refreshError);
                if (refreshError.response) {
                    console.error('Refresh error status:', refreshError.response.status);
                    console.error('Refresh error data:', refreshError.response.data);
                }
                // If refresh fails, clear auth data and redirect to login
                localStorage.removeItem('auth_token');
                localStorage.removeItem('refresh_token');
                localStorage.removeItem('auth_user');
                localStorage.removeItem('session_expiry');
                localStorage.removeItem('token_expiry');

                // Only redirect if we're not already on the login page
                if (window.location.pathname !== '/login') {
                    window.location.href = '/login';
                }
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default apiClient;

// Helper function to handle API errors
export const handleApiError = (error: unknown): string => {
    if (axios.isAxiosError(error)) {
        // Server responded with error
        if (error.response) {
            const message = error.response.data?.message || error.response.data?.detail || error.response.statusText;
            return message;
        }
        // Request was made but no response received (network error or CORS)
        if (error.request) {
            // Check if it's a CORS error
            if (error.message.includes('Network Error') || error.code === 'ERR_NETWORK') {
                return 'Network error: Unable to reach the server. This might be a CORS issue. Please check browser console for details.';
            }
            return 'Could not connect to the server. Please ensure the backend API is running and accessible.';
        }
        // Error in setting up the request
        if (error.message) {
            return `Request error: ${error.message}`;
        }
    }
    // Something else happened (like a JS runtime error)
    console.error('Non-API Error:', error);
    return 'An unexpected error occurred. Please try again.';
};
