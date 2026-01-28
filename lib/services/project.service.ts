import apiClient, { handleApiError } from '../api-client';
import { API_CONFIG } from '../api-config';

export interface Project {
    id: string;
    name: string;
    clientId: string;
    clientName: string;
    status: 'Planning' | 'Active' | 'On Hold' | 'Completed' | 'Cancelled';
    priority: 'Low' | 'Medium' | 'High' | 'Critical';
    startDate: string;
    endDate: string;
    budget: number;
    smartsheetId?: string;
    createdDate: string;
    lastSynced?: string;
}

export interface CreateProjectRequest {
    name: string;
    clientId: string;
    status: 'Planning' | 'Active' | 'On Hold' | 'Completed' | 'Cancelled';
    priority: 'Low' | 'Medium' | 'High' | 'Critical';
    startDate: string;
    endDate: string;
    budget: number;
    smartsheetId?: string;
}

export interface UpdateProjectRequest extends Partial<CreateProjectRequest> {
    id: string;
}

export interface ProjectListParams {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    priority?: string;
    clientId?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

export interface ProjectListResponse {
    projects: Project[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export interface SmartsheetSyncResponse {
    success: boolean;
    message: string;
    syncedAt: string;
}

export const projectService = {
    /**
     * Get list of projects with pagination and filters
     */
    async getProjects(params: ProjectListParams = {}): Promise<ProjectListResponse> {
        try {
            const response = await apiClient.get<ProjectListResponse>(
                API_CONFIG.ENDPOINTS.PROJECTS.BASE,
                { params }
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Get a single project by ID
     */
    async getProjectById(id: string): Promise<Project> {
        try {
            const response = await apiClient.get<Project>(
                API_CONFIG.ENDPOINTS.PROJECTS.BY_ID(id)
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Create a new project
     */
    async createProject(data: CreateProjectRequest): Promise<Project> {
        try {
            const response = await apiClient.post<Project>(
                API_CONFIG.ENDPOINTS.PROJECTS.BASE,
                data
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Update an existing project
     */
    async updateProject(data: UpdateProjectRequest): Promise<Project> {
        try {
            const { id, ...updateData } = data;
            const response = await apiClient.put<Project>(
                API_CONFIG.ENDPOINTS.PROJECTS.BY_ID(id),
                updateData
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Delete a project
     */
    async deleteProject(id: string): Promise<void> {
        try {
            await apiClient.delete(API_CONFIG.ENDPOINTS.PROJECTS.BY_ID(id));
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Bulk delete projects
     */
    async bulkDeleteProjects(ids: string[]): Promise<void> {
        try {
            await apiClient.post(API_CONFIG.ENDPOINTS.PROJECTS.BULK_DELETE, { ids });
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Export projects to CSV
     */
    async exportProjects(params: ProjectListParams = {}): Promise<Blob> {
        try {
            const response = await apiClient.get(
                API_CONFIG.ENDPOINTS.PROJECTS.EXPORT,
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

    /**
     * Sync project with Smartsheet
     */
    async syncWithSmartsheet(id: string): Promise<SmartsheetSyncResponse> {
        try {
            const response = await apiClient.post<SmartsheetSyncResponse>(
                API_CONFIG.ENDPOINTS.PROJECTS.SMARTSHEET_SYNC(id)
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },
};
