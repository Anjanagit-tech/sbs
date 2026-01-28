import apiClient, { handleApiError } from '../api-client';
import { API_CONFIG } from '../api-config';
import { UserRole } from '@/context/auth-context';

export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    status: 'Active' | 'Inactive' | 'Pending';
    lastLogin: string;
    createdDate: string;
}

export interface CreateUserRequest {
    name: string;
    email: string;
    role: UserRole;
    status: 'Active' | 'Inactive' | 'Pending';
}

export interface UpdateUserRequest extends Partial<CreateUserRequest> {
    id: string;
}

export interface UserListParams {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    role?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

export interface UserListResponse {
    users: User[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export const userService = {
    /**
     * Get list of users with pagination and filters
     */
    async getUsers(params: UserListParams = {}): Promise<UserListResponse> {
        try {
            const response = await apiClient.get<UserListResponse>(
                API_CONFIG.ENDPOINTS.USERS.BASE,
                { params }
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Get a single user by ID
     */
    async getUserById(id: string): Promise<User> {
        try {
            const response = await apiClient.get<User>(
                API_CONFIG.ENDPOINTS.USERS.BY_ID(id)
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Create a new user
     */
    async createUser(data: CreateUserRequest): Promise<User> {
        try {
            const response = await apiClient.post<User>(
                API_CONFIG.ENDPOINTS.USERS.BASE,
                data
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Update an existing user
     */
    async updateUser(data: UpdateUserRequest): Promise<User> {
        try {
            const { id, ...updateData } = data;
            const response = await apiClient.put<User>(
                API_CONFIG.ENDPOINTS.USERS.BY_ID(id),
                updateData
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Delete a user
     */
    async deleteUser(id: string): Promise<void> {
        try {
            await apiClient.delete(API_CONFIG.ENDPOINTS.USERS.BY_ID(id));
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Bulk delete users
     */
    async bulkDeleteUsers(ids: string[]): Promise<void> {
        try {
            await apiClient.post(API_CONFIG.ENDPOINTS.USERS.BULK_DELETE, { ids });
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Export users to CSV
     */
    async exportUsers(params: UserListParams = {}): Promise<Blob> {
        try {
            const response = await apiClient.get(
                API_CONFIG.ENDPOINTS.USERS.EXPORT,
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
