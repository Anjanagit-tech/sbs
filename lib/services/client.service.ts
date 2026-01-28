import apiClient, { handleApiError } from '../api-client';
import { API_CONFIG } from '../api-config';

export interface Client {
    id: string;
    name: string;
    email: string;
    phone: string;
    company: string;
    address: string;
    status: 'Active' | 'Inactive';
    createdDate: string;
    lastUpdated: string;
}

export interface CreateClientRequest {
    name: string;
    email: string;
    phone: string;
    company: string;
    address: string;
    status: 'Active' | 'Inactive';
}

export interface UpdateClientRequest extends Partial<CreateClientRequest> {
    id: string;
}

export interface ClientListParams {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

export interface ClientListResponse {
    clients: Client[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export const clientService = {
    /**
     * Get list of clients with pagination and filters
     */
    async getClients(params: ClientListParams = {}): Promise<ClientListResponse> {
        try {
            const response = await apiClient.get<ClientListResponse>(
                API_CONFIG.ENDPOINTS.CLIENTS.BASE,
                { params }
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Get a single client by ID
     */
    async getClientById(id: string): Promise<Client> {
        try {
            const response = await apiClient.get<Client>(
                API_CONFIG.ENDPOINTS.CLIENTS.BY_ID(id)
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Create a new client
     */
    async createClient(data: CreateClientRequest): Promise<Client> {
        try {
            const response = await apiClient.post<Client>(
                API_CONFIG.ENDPOINTS.CLIENTS.BASE,
                data
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Update an existing client
     */
    async updateClient(data: UpdateClientRequest): Promise<Client> {
        try {
            const { id, ...updateData } = data;
            const response = await apiClient.put<Client>(
                API_CONFIG.ENDPOINTS.CLIENTS.BY_ID(id),
                updateData
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Delete a client
     */
    async deleteClient(id: string): Promise<void> {
        try {
            await apiClient.delete(API_CONFIG.ENDPOINTS.CLIENTS.BY_ID(id));
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Bulk delete clients
     */
    async bulkDeleteClients(ids: string[]): Promise<void> {
        try {
            await apiClient.post(API_CONFIG.ENDPOINTS.CLIENTS.BULK_DELETE, { ids });
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Export clients to CSV
     */
    async exportClients(params: ClientListParams = {}): Promise<Blob> {
        try {
            const response = await apiClient.get(
                API_CONFIG.ENDPOINTS.CLIENTS.EXPORT,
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
