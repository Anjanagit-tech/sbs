/**
 * API Client
 * Base HTTP client with interceptors for authentication and error handling
 */

import { API_BASE_URL, REQUEST_TIMEOUT, STORAGE_KEYS } from './api-config';
import type { ApiResponse, ApiError } from '@/types/api';

class ApiClient {
    private baseURL: string;
    private timeout: number;

    constructor(baseURL: string = API_BASE_URL, timeout: number = REQUEST_TIMEOUT) {
        this.baseURL = baseURL;
        this.timeout = timeout;
    }

    /**
     * Get authentication token from localStorage
     */
    private getAuthToken(): string | null {
        if (typeof window === 'undefined') return null;
        return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    }

    /**
     * Build headers for the request
     */
    private buildHeaders(customHeaders?: HeadersInit): Record<string, string> {
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        };

        // Merge custom headers if provided
        if (customHeaders) {
            Object.assign(headers, customHeaders);
        }

        const token = this.getAuthToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        return headers;
    }

    /**
     * Handle API response
     */
    private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
        const contentType = response.headers.get('content-type');
        const isJson = contentType?.includes('application/json');

        let data: any;
        if (isJson) {
            data = await response.json();
        } else {
            data = await response.text();
        }

        if (!response.ok) {
            const error: ApiError = {
                message: data.message || data.error || 'An error occurred',
                errors: data.errors,
                status: response.status,
            };

            // Handle 401 Unauthorized - token expired
            if (response.status === 401) {
                // Clear auth data
                if (typeof window !== 'undefined') {
                    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
                    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
                    localStorage.removeItem(STORAGE_KEYS.USER);
                    localStorage.removeItem(STORAGE_KEYS.SESSION_EXPIRY);
                }
                // Optionally redirect to login
                // window.location.href = '/';
            }

            throw error;
        }

        return {
            success: true,
            data: data.data || data,
            message: data.message,
        };
    }

    /**
     * Make a GET request
     */
    async get<T = any>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);

        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, {
                method: 'GET',
                headers: this.buildHeaders(options?.headers),
                signal: controller.signal,
                ...options,
            });

            return await this.handleResponse<T>(response);
        } catch (error) {
            if (error instanceof Error && error.name === 'AbortError') {
                throw { message: 'Request timeout', status: 408 } as ApiError;
            }
            throw error;
        } finally {
            clearTimeout(timeoutId);
        }
    }

    /**
     * Make a POST request
     */
    async post<T = any>(endpoint: string, body?: any, options?: RequestInit): Promise<ApiResponse<T>> {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);

        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, {
                method: 'POST',
                headers: this.buildHeaders(options?.headers),
                body: JSON.stringify(body),
                signal: controller.signal,
                ...options,
            });

            return await this.handleResponse<T>(response);
        } catch (error) {
            if (error instanceof Error && error.name === 'AbortError') {
                throw { message: 'Request timeout', status: 408 } as ApiError;
            }
            throw error;
        } finally {
            clearTimeout(timeoutId);
        }
    }

    /**
     * Make a PUT request
     */
    async put<T = any>(endpoint: string, body?: any, options?: RequestInit): Promise<ApiResponse<T>> {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);

        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, {
                method: 'PUT',
                headers: this.buildHeaders(options?.headers),
                body: JSON.stringify(body),
                signal: controller.signal,
                ...options,
            });

            return await this.handleResponse<T>(response);
        } catch (error) {
            if (error instanceof Error && error.name === 'AbortError') {
                throw { message: 'Request timeout', status: 408 } as ApiError;
            }
            throw error;
        } finally {
            clearTimeout(timeoutId);
        }
    }

    /**
     * Make a DELETE request
     */
    async delete<T = any>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);

        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, {
                method: 'DELETE',
                headers: this.buildHeaders(options?.headers),
                signal: controller.signal,
                ...options,
            });

            return await this.handleResponse<T>(response);
        } catch (error) {
            if (error instanceof Error && error.name === 'AbortError') {
                throw { message: 'Request timeout', status: 408 } as ApiError;
            }
            throw error;
        } finally {
            clearTimeout(timeoutId);
        }
    }

    /**
     * Make a PATCH request
     */
    async patch<T = any>(endpoint: string, body?: any, options?: RequestInit): Promise<ApiResponse<T>> {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);

        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, {
                method: 'PATCH',
                headers: this.buildHeaders(options?.headers),
                body: JSON.stringify(body),
                signal: controller.signal,
                ...options,
            });

            return await this.handleResponse<T>(response);
        } catch (error) {
            if (error instanceof Error && error.name === 'AbortError') {
                throw { message: 'Request timeout', status: 408 } as ApiError;
            }
            throw error;
        } finally {
            clearTimeout(timeoutId);
        }
    }
}

// Export a singleton instance
export const apiClient = new ApiClient();
