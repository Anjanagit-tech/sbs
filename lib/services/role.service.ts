import apiClient, { handleApiError } from '../api-client';
import { API_CONFIG } from '../api-config';
import { UserRole } from '@/context/auth-context';

export interface RolePermissions {
    role: UserRole;
    permissions: {
        users: {
            view: boolean;
            create: boolean;
            edit: boolean;
            delete: boolean;
        };
        clients: {
            view: boolean;
            create: boolean;
            edit: boolean;
            delete: boolean;
        };
        projects: {
            view: boolean;
            create: boolean;
            edit: boolean;
            delete: boolean;
        };
        subjobs: {
            view: boolean;
            create: boolean;
            edit: boolean;
            delete: boolean;
        };
        settings: {
            view: boolean;
            edit: boolean;
        };
        audit: {
            view: boolean;
        };
    };
}

export interface UpdateRolePermissionsRequest {
    role: UserRole;
    permissions: RolePermissions['permissions'];
}

export const roleService = {
    /**
     * Get all role permissions
     */
    async getAllRolePermissions(): Promise<RolePermissions[]> {
        try {
            const response = await apiClient.get<RolePermissions[]>(
                API_CONFIG.ENDPOINTS.ROLES.BASE
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Get permissions for a specific role
     */
    async getRolePermissions(role: UserRole): Promise<RolePermissions> {
        try {
            const response = await apiClient.get<RolePermissions>(
                API_CONFIG.ENDPOINTS.ROLES.PERMISSIONS(role)
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Update permissions for a role
     */
    async updateRolePermissions(data: UpdateRolePermissionsRequest): Promise<RolePermissions> {
        try {
            const response = await apiClient.put<RolePermissions>(
                API_CONFIG.ENDPOINTS.ROLES.PERMISSIONS(data.role),
                data.permissions
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },
};
