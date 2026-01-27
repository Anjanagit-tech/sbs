/**
 * Example Service Template
 * Use this as a template for creating other services (users, products, etc.)
 */

import { apiClient } from '@/lib/api-client';
import type { ApiResponse, PaginatedResponse } from '@/types/api';

// Define your entity type
interface ExampleEntity {
    id: string;
    name: string;
    // Add other fields
}

export class ExampleService {
    private endpoint = '/examples'; // Update with your endpoint

    /**
     * Get all items (with optional pagination)
     */
    async getAll(params?: {
        page?: number;
        per_page?: number;
        search?: string;
    }): Promise<ApiResponse<PaginatedResponse<ExampleEntity>>> {
        const queryParams = new URLSearchParams();

        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.per_page) queryParams.append('per_page', params.per_page.toString());
        if (params?.search) queryParams.append('search', params.search);

        const query = queryParams.toString();
        const url = query ? `${this.endpoint}?${query}` : this.endpoint;

        return await apiClient.get<PaginatedResponse<ExampleEntity>>(url);
    }

    /**
     * Get single item by ID
     */
    async getById(id: string): Promise<ApiResponse<ExampleEntity>> {
        return await apiClient.get<ExampleEntity>(`${this.endpoint}/${id}`);
    }

    /**
     * Create new item
     */
    async create(data: Partial<ExampleEntity>): Promise<ApiResponse<ExampleEntity>> {
        return await apiClient.post<ExampleEntity>(this.endpoint, data);
    }

    /**
     * Update existing item
     */
    async update(id: string, data: Partial<ExampleEntity>): Promise<ApiResponse<ExampleEntity>> {
        return await apiClient.put<ExampleEntity>(`${this.endpoint}/${id}`, data);
    }

    /**
     * Delete item
     */
    async delete(id: string): Promise<ApiResponse<void>> {
        return await apiClient.delete<void>(`${this.endpoint}/${id}`);
    }
}

// Export singleton instance
export const exampleService = new ExampleService();
