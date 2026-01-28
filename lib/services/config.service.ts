import apiClient, { handleApiError } from '../api-client';
import { API_CONFIG } from '../api-config';

export interface EmailConfig {
    smtpHost: string;
    smtpPort: number;
    smtpUsername: string;
    smtpPassword: string;
    fromEmail: string;
    fromName: string;
    useTLS: boolean;
}

export interface FileFormatConfig {
    allowedUploadFormats: string[];
    maxFileSize: number;
    defaultExportFormat: 'csv' | 'xlsx' | 'pdf';
}

export interface SystemConfig {
    appName: string;
    supportEmail: string;
    sessionTimeout: number;
    maxLoginAttempts: number;
    passwordPolicy: {
        minLength: number;
        requireUppercase: boolean;
        requireLowercase: boolean;
        requireNumbers: boolean;
        requireSpecialChars: boolean;
    };
}

export interface GeneralConfig {
    email: EmailConfig;
    fileFormats: FileFormatConfig;
    system: SystemConfig;
}

export const configService = {
    /**
     * Get all configurations
     */
    async getAllConfig(): Promise<GeneralConfig> {
        try {
            const response = await apiClient.get<GeneralConfig>(
                API_CONFIG.ENDPOINTS.CONFIG.BASE
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Get email configuration
     */
    async getEmailConfig(): Promise<EmailConfig> {
        try {
            const response = await apiClient.get<EmailConfig>(
                API_CONFIG.ENDPOINTS.CONFIG.EMAIL
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Update email configuration
     */
    async updateEmailConfig(data: EmailConfig): Promise<EmailConfig> {
        try {
            const response = await apiClient.put<EmailConfig>(
                API_CONFIG.ENDPOINTS.CONFIG.EMAIL,
                data
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Get file format configuration
     */
    async getFileFormatConfig(): Promise<FileFormatConfig> {
        try {
            const response = await apiClient.get<FileFormatConfig>(
                API_CONFIG.ENDPOINTS.CONFIG.FILE_FORMATS
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Update file format configuration
     */
    async updateFileFormatConfig(data: FileFormatConfig): Promise<FileFormatConfig> {
        try {
            const response = await apiClient.put<FileFormatConfig>(
                API_CONFIG.ENDPOINTS.CONFIG.FILE_FORMATS,
                data
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Get system configuration
     */
    async getSystemConfig(): Promise<SystemConfig> {
        try {
            const response = await apiClient.get<SystemConfig>(
                API_CONFIG.ENDPOINTS.CONFIG.SYSTEM
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Update system configuration
     */
    async updateSystemConfig(data: SystemConfig): Promise<SystemConfig> {
        try {
            const response = await apiClient.put<SystemConfig>(
                API_CONFIG.ENDPOINTS.CONFIG.SYSTEM,
                data
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },
};
