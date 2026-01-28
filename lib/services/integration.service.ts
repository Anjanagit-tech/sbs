import apiClient, { handleApiError } from '../api-client';
import { API_CONFIG } from '../api-config';

export interface IntegrationSettings {
    id: string;
    type: 'smartsheet' | 'excel' | 'onedrive';
    name: string;
    status: 'Active' | 'Inactive';
    apiKey?: string;
    clientId?: string;
    clientSecret?: string;
    tenantId?: string;
    autoSync: boolean;
    syncFrequency?: 'hourly' | 'daily' | 'weekly' | 'manual';
    lastSyncDate?: string;
    createdDate: string;
    updatedDate: string;
}

export interface CreateIntegrationRequest {
    type: 'smartsheet' | 'excel' | 'onedrive';
    name: string;
    status: 'Active' | 'Inactive';
    apiKey?: string;
    clientId?: string;
    clientSecret?: string;
    tenantId?: string;
    autoSync: boolean;
    syncFrequency?: 'hourly' | 'daily' | 'weekly' | 'manual';
}

export interface UpdateIntegrationRequest extends Partial<CreateIntegrationRequest> {
    id: string;
}

export interface TestConnectionResponse {
    success: boolean;
    message: string;
    details?: Record<string, any>;
}

export const integrationService = {
    /**
     * Get all integrations
     */
    async getAllIntegrations(): Promise<IntegrationSettings[]> {
        try {
            const response = await apiClient.get<IntegrationSettings[]>(
                API_CONFIG.ENDPOINTS.INTEGRATIONS.BASE
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Get Smartsheet integration settings
     */
    async getSmartsheetSettings(): Promise<IntegrationSettings> {
        try {
            const response = await apiClient.get<IntegrationSettings>(
                API_CONFIG.ENDPOINTS.INTEGRATIONS.SMARTSHEET
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Get Excel integration settings
     */
    async getExcelSettings(): Promise<IntegrationSettings> {
        try {
            const response = await apiClient.get<IntegrationSettings>(
                API_CONFIG.ENDPOINTS.INTEGRATIONS.EXCEL
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Get OneDrive integration settings
     */
    async getOneDriveSettings(): Promise<IntegrationSettings> {
        try {
            const response = await apiClient.get<IntegrationSettings>(
                API_CONFIG.ENDPOINTS.INTEGRATIONS.ONEDRIVE
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Create new integration
     */
    async createIntegration(data: CreateIntegrationRequest): Promise<IntegrationSettings> {
        try {
            const response = await apiClient.post<IntegrationSettings>(
                API_CONFIG.ENDPOINTS.INTEGRATIONS.BASE,
                data
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Update integration settings
     */
    async updateIntegration(data: UpdateIntegrationRequest): Promise<IntegrationSettings> {
        try {
            const { id, ...updateData } = data;
            const response = await apiClient.put<IntegrationSettings>(
                `${API_CONFIG.ENDPOINTS.INTEGRATIONS.BASE}/${id}`,
                updateData
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Test integration connection
     */
    async testConnection(type: 'smartsheet' | 'excel' | 'onedrive', credentials: any): Promise<TestConnectionResponse> {
        try {
            const response = await apiClient.post<TestConnectionResponse>(
                API_CONFIG.ENDPOINTS.INTEGRATIONS.TEST_CONNECTION(type),
                credentials
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Delete integration
     */
    async deleteIntegration(id: string): Promise<void> {
        try {
            await apiClient.delete(`${API_CONFIG.ENDPOINTS.INTEGRATIONS.BASE}/${id}`);
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },
};
