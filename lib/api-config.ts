// API Configuration
export const API_CONFIG = {
    // Use relative URL to leverage Next.js proxy (bypasses CORS)
    // The proxy is configured in next.config.ts to forward to the actual API
    BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL!,
    TIMEOUT: parseInt(process.env.NEXT_PUBLIC_API_TIMEOUT || '30000', 10),

    // API endpoints
    ENDPOINTS: {
        // Authentication
        AUTH: {
            LOGIN: '/auth/login',
            SIGNUP: '/auth/signup',
            LOGOUT: '/auth/logout',
            REFRESH: '/auth/refresh',
            ME: '/auth/me',
            FORGOT_PASSWORD: '/auth/forgot-password',
            RESET_PASSWORD: '/auth/reset-password',
            RESEND_OTP: '/auth/resend-otp',
        },
        // User Management
        USERS: {
            BASE: '/users',
            PROFILE: '/users/profile',
            BY_ID: (id: string) => `/users/${id}`,
            BULK_DELETE: '/users/bulk-delete',
            EXPORT: '/users/export',
        },
        // Client Management
        CLIENTS: {
            BASE: '/clients',
            BY_ID: (id: string) => `/clients/${id}`,
            BULK_DELETE: '/clients/bulk-delete',
            EXPORT: '/clients/export',
        },
        // Project Management
        PROJECTS: {
            BASE: '/projects',
            BY_ID: (id: string) => `/projects/${id}`,
            BULK_DELETE: '/projects/bulk-delete',
            EXPORT: '/projects/export',
            SMARTSHEET_SYNC: (id: string) => `/projects/${id}/smartsheet-sync`,
        },
        // Sub-job Management
        SUBJOBS: {
            BASE: '/subjobs',
            BY_ID: (id: string) => `/subjobs/${id}`,
            BY_PROJECT: (projectId: string) => `/subjobs/project/${projectId}`,
            BULK_DELETE: '/subjobs/bulk-delete',
            EXPORT: '/subjobs/export',
        },
        // Role Permissions
        ROLES: {
            BASE: '/common/roles',
            BY_ID: (id: string) => `/rbac/roles/${id}`,
            PERMISSIONS: (id: string) => `/rbac/roles/${id}/permissions`,
        },
        // Integration Settings
        INTEGRATIONS: {
            BASE: '/integrations',
            SMARTSHEET: '/integrations/smartsheet',
            EXCEL: '/integrations/excel',
            ONEDRIVE: '/integrations/onedrive',
            TEST_CONNECTION: (type: string) => `/integrations/${type}/test`,
        },
        // General Configuration
        CONFIG: {
            BASE: '/config',
            EMAIL: '/config/email',
            FILE_FORMATS: '/config/file-formats',
            SYSTEM: '/config/system',
        },
        // Audit Trail
        AUDIT: {
            BASE: '/audit',
            BY_USER: (userId: string) => `/audit/user/${userId}`,
            EXPORT: '/audit/export',
        },
    },
};
