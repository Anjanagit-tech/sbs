import apiClient, { handleApiError } from '../api-client';
import { API_CONFIG } from '../api-config';

export interface AuditLog {
    id: string;
    userId: string;
    userName: string;
    userEmail: string;
    action: string;
    module: string;
    details?: string;
    ipAddress: string;
    timestamp: string;
}

export interface AuditListParams {
    page?: number;
    limit?: number;
    search?: string;
    userId?: string;
    action?: string;
    module?: string;
    startDate?: string;
    endDate?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

export interface AuditListResponse {
    logs: AuditLog[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export const auditService = {
    /**
     * Get audit logs with pagination and filters
     */
    async getAuditLogs(params: AuditListParams = {}): Promise<AuditListResponse> {
        try {
            const response = await apiClient.get<AuditListResponse>(
                API_CONFIG.ENDPOINTS.AUDIT.BASE,
                { params }
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Get audit logs by user ID
     */
    async getAuditLogsByUser(userId: string, params: AuditListParams = {}): Promise<AuditListResponse> {
        try {
            const response = await apiClient.get<AuditListResponse>(
                API_CONFIG.ENDPOINTS.AUDIT.BY_USER(userId),
                { params }
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Export audit logs to CSV
     */
    async exportAuditLogs(params: AuditListParams = {}): Promise<Blob> {
        try {
            const response = await apiClient.get(
                API_CONFIG.ENDPOINTS.AUDIT.EXPORT,
                {
                    params,
                    responseType: 'blob',
                }
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },
};
