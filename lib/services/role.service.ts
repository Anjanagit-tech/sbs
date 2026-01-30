import apiClient, { handleApiError } from '../api-client';
import { API_CONFIG } from '../api-config';
import { UserRole } from '@/context/auth-context';

export interface Role {
    id: string;
    name: string;
}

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
     * Get all roles
     */
    async getRoles(): Promise<Role[]> {
        try {
            const response = await apiClient.get<any>(
                API_CONFIG.ENDPOINTS.ROLES.BASE
            );
            // Handle both array directly or wrapped in data
            return Array.isArray(response.data) ? response.data : response.data.data;
        } catch (error: any) {
            // If endpoint doesn't exist (404), return hardcoded roles
            if (error?.response?.status === 404) {
                if (process.env.NODE_ENV === 'development') {
                    console.warn('Roles endpoint not found. Using hardcoded role list.');
                }
                return this.getHardcodedRoles();
            }

            // Log other errors
            console.error('Error fetching roles:', error);
            throw error;
        }
    },

    /**
     * Get hardcoded roles when API is not available
     */
    getHardcodedRoles(): Role[] {
        return [
            { id: '1', name: 'Admin' },
            { id: '2', name: 'Management' },
            { id: '3', name: 'Manager' },
            { id: '4', name: 'Project Manager' },
            { id: '5', name: 'Site Team' },
            { id: '6', name: 'Subcontractor' },
            { id: '7', name: 'Fabrication' },
            { id: '8', name: 'QS' },
            { id: '9', name: 'Delivery Driver' },
            { id: '10', name: 'Designer' },
            { id: '11', name: 'User' },
            { id: '12', name: 'Read-only' },
        ];
    },

    /**
     * Get all role permissions
     */
    async getAllRolePermissions(): Promise<RolePermissions[]> {
        try {
            const response = await apiClient.get<RolePermissions[]>(
                API_CONFIG.ENDPOINTS.ROLES.BASE
            );
            return response.data;
        } catch (error: any) {
            // If endpoint doesn't exist (404), return default permissions for all roles
            if (error?.response?.status === 404) {
                if (process.env.NODE_ENV === 'development') {
                    console.warn('Role permissions endpoint not found. Using default permissions.');
                }
                const roles = this.getHardcodedRoles();
                return roles.map(role => this.getDefaultPermissions(role.name as UserRole));
            }

            // Log other errors
            console.error('Error fetching all role permissions:', error);
            throw error;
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
        } catch (error: any) {
            // If endpoint doesn't exist (404), return default permissions based on role
            if (error?.response?.status === 404) {
                // Only log in development mode to reduce console noise
                if (process.env.NODE_ENV === 'development') {
                    console.warn(`RBAC endpoint not found. Using default permissions for role: ${role}`);
                }
                return this.getDefaultPermissions(role);
            }

            // Log other errors
            console.error('Error fetching role permissions:', error);
            throw error;
        }
    },

    /**
     * Get default permissions when RBAC API is not available
     */
    getDefaultPermissions(role: UserRole): RolePermissions {
        const isAdmin = role === 'Admin' || role === 'Management';
        const isManager = role === 'Manager' || role === 'Project Manager';
        const isReadOnly = role === 'Read-only';

        return {
            role,
            permissions: {
                users: {
                    view: !isReadOnly,
                    create: isAdmin,
                    edit: isAdmin || isManager,
                    delete: isAdmin,
                },
                clients: {
                    view: !isReadOnly,
                    create: isAdmin || isManager,
                    edit: isAdmin || isManager,
                    delete: isAdmin,
                },
                projects: {
                    view: !isReadOnly,
                    create: isAdmin || isManager,
                    edit: isAdmin || isManager,
                    delete: isAdmin,
                },
                subjobs: {
                    view: !isReadOnly,
                    create: isAdmin || isManager,
                    edit: !isReadOnly,
                    delete: isAdmin || isManager,
                },
                settings: {
                    view: isAdmin || isManager,
                    edit: isAdmin,
                },
                audit: {
                    view: isAdmin || isManager,
                },
            },
        };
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
            console.error('Error updating role permissions:', error);
            throw error;
        }
    },
};
