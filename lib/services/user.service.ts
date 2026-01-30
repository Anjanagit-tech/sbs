import apiClient, { handleApiError } from '../api-client';
import { API_CONFIG } from '../api-config';
import { UserRole } from '@/context/auth-context';

export interface User {
    id: string;
    fullName: string;
    email: string;
    phno: string | null;
    role: UserRole;
    status: 'ACTIVE' | 'INACTIVE' | 'PENDING';
    lastLoginAt: string;
    createdDate: string;
    // API specific fields
    userType?: string;
    roles?: { id: string; name: string }[];
}

export interface CreateUserRequest {
    fullName: string;
    email: string;
    password?: string;
    phno?: string | null;
    role: UserRole;
    status: 'ACTIVE' | 'INACTIVE' | 'PENDING';
}

export interface UpdateUserRequest extends Partial<Omit<CreateUserRequest, 'password'>> {
    id: string;
}

export interface UserListParams {
    page?: number;
    limit?: number;
    search?: string;
    status?: 'ACTIVE' | 'INACTIVE' | 'PENDING';
    role?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

export interface UserListResponse {
    data: User[];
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
            const response = await apiClient.get<any>(
                API_CONFIG.ENDPOINTS.USERS.BASE,
                { params }
            );

            // Map API response to frontend User model
            const mappedUsers = response.data.data.map((user: any) => ({
                ...user,
                // Map role from roles array or userType
                role: user.roles?.[0]?.name || user.userType || 'User',
                // Ensure lastLoginAt is mapped to what the table expects or kept as is
                lastLoginAt: user.lastLoginAt || '-',
                createdDate: user.createdDate || new Date().toISOString()
            }));

            return {
                data: mappedUsers,
                total: response.data.total_record || 0,
                page: response.data.page || 1,
                limit: response.data.limit || 10,
                totalPages: response.data.total_page || 1
            };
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
