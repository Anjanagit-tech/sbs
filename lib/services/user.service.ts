import axios from 'axios';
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
            // Map frontend params to API expected format
            const sortMapping: Record<string, string> = {
                'fullName': 'Name',
                'email': 'Email',
                'role': 'Role',
                'status': 'Status',
                'lastLoginAt': 'LastLoginAt',
                'createdDate': 'CreatedDate'
            };

            const apiParams = {
                page: params.page,
                limit: params.limit,
                search: params.search,
                status: params.status,
                role: params.role,
                sort_by: params.sortBy ? (sortMapping[params.sortBy] || params.sortBy) : undefined,
                sort_order: params.sortOrder
            };

            const response = await apiClient.get<any>(
                API_CONFIG.ENDPOINTS.USERS.BASE,
                { params: apiParams }
            );

            // Handle potential variations in API response structure
            // Use optional chaining to safely handle missing data or non-standard responses
            const responseData = response?.data;
            const userData = responseData?.data || (Array.isArray(responseData) ? responseData : []);

            // Map API response to frontend User model
            const mappedUsers = userData.map((user: any) => ({
                ...user,
                // Map role from roles array or userType (supporting various casing)
                role: user.roles?.[0]?.name || user.Roles?.[0]?.name || user.userType || user.UserType || user.role || 'User',
                // Ensure lastLoginAt is mapped to what the table expects or kept as is
                lastLoginAt: user.lastLoginAt || user.lastLogin || user.last_login_at || user.last_login || user.LastLoginAt || '-',
                createdDate: user.createdDate || user.created_at || user.CreatedAt || new Date().toISOString()
            }));

            return {
                data: mappedUsers,
                total: responseData?.total_record || responseData?.total || 0,
                page: responseData?.page || 1,
                limit: responseData?.limit || 10,
                totalPages: responseData?.total_page || responseData?.totalPages || 1
            };
        } catch (error) {
            // Silently handle 403 Forbidden - useful for optional background checks
            if (axios.isAxiosError(error) && error.response?.status === 403) {
                console.warn("Handling 403 Forbidden in getUsers: Returning empty result.");
                return {
                    data: [],
                    total: 0,
                    page: 1,
                    limit: 10,
                    totalPages: 1
                };
            }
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
            // Swagger expects 'role' as a string (ID or Name depending on backend implementation)
            const payload = {
                fullName: data.fullName,
                email: data.email,
                password: data.password,
                phno: data.phno,
                role: data.role,
                status: data.status
            };

            const response = await apiClient.post<User>(
                API_CONFIG.ENDPOINTS.USERS.BASE,
                payload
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

            // Map frontend camelCase to backend keys (confirmed camelCase in Swagger)
            const payload: any = {};
            if (updateData.fullName) payload.fullName = updateData.fullName;
            if (updateData.phno !== undefined) {
                payload.phno = updateData.phno;
            }
            if (updateData.role) payload.role = updateData.role;
            if (updateData.status) payload.status = updateData.status;

            const response = await apiClient.put<User>(
                API_CONFIG.ENDPOINTS.USERS.BY_ID(id),
                payload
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
