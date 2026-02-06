import apiClient, { handleApiError } from '../api-client';
import { API_CONFIG } from '../api-config';

export interface Client {
    id: string;
    name: string;
    type: 'Individual' | 'Company';
    address: string;
    contactPerson: string;
    mobile: string;
    email: string;
    status: 'Active' | 'Inactive';
    createdDate: string;
}

export interface CreateClientRequest {
    name: string;
    type: 'Individual' | 'Company';
    address: string;
    contactPerson: string;
    mobile: string;
    email: string;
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
    data: Client[];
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
            const apiParams = {
                page: params.page,
                limit: params.limit,
                search: params.search,
                status: params.status,
            };

            const response = await apiClient.get<any>(
                API_CONFIG.ENDPOINTS.CLIENTS.BASE,
                { params: apiParams }
            );

            // Handle potential variations in API response structure
            const responseData = response?.data;
            const clientData = responseData?.data || (Array.isArray(responseData) ? responseData : []);

            // Map API response to frontend Client model
            const mappedClients = clientData.map((client: any) => ({
                ...client,
                // Ensure proper field mapping for API-specific fields
                id: client.id || client.Id || String(Date.now()),
                name: client.name || client.Name || '',
                type: client.type || client.Type || 'Company',
                address: client.address || client.Address || '',
                contactPerson: client.contactPerson || client.ContactPerson || client.contact_person || '',
                mobile: client.mobile || client.Mobile || client.phone || client.Phone || '',
                email: client.email || client.Email || '',
                status: client.status || client.Status || 'Active',
                createdDate: client.createdDate || client.created_at || client.CreatedAt || new Date().toISOString(),
            }));

            return {
                data: mappedClients,
                total: responseData?.total_record || responseData?.total || 0,
                page: responseData?.page || 1,
                limit: responseData?.limit || 10,
                totalPages: responseData?.total_page || responseData?.totalPages || 1
            };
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
