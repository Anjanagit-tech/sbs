/**
 * API Types and Interfaces
 * Define all API request/response types here
 */

// Generic API Response wrapper
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
    errors?: Record<string, string[]>; // For validation errors
}

// Pagination
export interface PaginatedResponse<T> {
    data: T[];
    meta: {
        current_page: number;
        from: number;
        last_page: number;
        per_page: number;
        to: number;
        total: number;
    };
    links?: {
        first: string;
        last: string;
        prev: string | null;
        next: string | null;
    };
}

// Auth Types
export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    user: {
        id: string;
        email: string;
        name: string;
        role: string;
        isActive: boolean;
    };
    access_token: string;
    refresh_token?: string;
    token_type: string;
    expires_in: number;
}

export interface ForgotPasswordRequest {
    email: string;
}

export interface ResetPasswordRequest {
    email: string;
    token: string;
    password: string;
    password_confirmation: string;
}

// Error Response
export interface ApiError {
    message: string;
    errors?: Record<string, string[]>;
    status?: number;
}
