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
    Email: string;
    Password: string;
    DeviceType: string;
}

export interface SignupRequest {
    UserName: string;
    Email: string;
    Password: string;
    UserGroupID: string;
}

export interface User {
    id?: string;
    fullName?: string;
    email: string;
    phno?: string;
    userType: string; // e.g., "SUPER_ADMIN", "ADMIN", "USER"
    role?: string;
    isActive: boolean;
    lastLoginAt?: string;
}

export interface LoginResponseData {
    access_token: string;
    refresh_token: string;
    token_type: string;
    Email: string;
    UserType: string;
    IsActive: boolean;
    expires_in?: number; // Duration in seconds
}

export interface LoginResponse {
    data: LoginResponseData;
    message: string;
    status_code: number;
    success: boolean;
}

export interface RefreshTokenResponseData {
    access_token: string;
    refresh_token: string;
    token_type: string;
}

export interface RefreshTokenResponse {
    success: boolean;
    message: string;
    status_code: number;
    data: RefreshTokenResponseData;
}

export interface ForgotPasswordRequest {
    email: string;
}

export interface ResetPasswordRequest {
    Email: string;
    OTP: string;
    NewPassword: string;
}

// Error Response
export interface ApiError {
    message: string;
    errors?: Record<string, string[]>;
    status?: number;
}
