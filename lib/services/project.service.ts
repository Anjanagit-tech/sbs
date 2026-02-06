import apiClient, { handleApiError } from '../api-client';
import { API_CONFIG } from '../api-config';

// Backend API Response Interface
export interface Project {
    id: string;
    ProjectName: string;
    ProjectCode: string;
    ProjectStatus: 'Open' | 'Closed';
    CADDrawingsUploaded: boolean;
    ProjectAddress: string;
    ProjectLocationCoordinates: string;
    ProjectManagerUserID: string;
    SiteAgentUserID: string;
    ClientID: string;
    created_at: string;
    updated_at: string;
    subjobs: SubJob[];
}

export interface SubJob {
    id: string;
    SubJobNumber: string;
    SubJobDescription: string;
    SubJobStatus: 'Open' | 'Closed';
}

export interface UpdateProjectRequest {
    ProjectStatus?: 'Open' | 'Closed';
    CADDrawingsUploaded?: boolean;
    ClientID?: string;
    ProjectAddress?: string;
    ProjectLocationCoordinates?: string;
    ProjectManagerUserID?: string;
    SiteAgentUserID?: string;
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

export interface SmartsheetSyncResponse {
    success: boolean;
    message: string;
    syncedAt: string;
}

export interface ProjectListResponse {
    success: boolean;
    message: string;
    data: Project[];
    page: number;
    limit: number;
    total_record: number;
}


export const projectService = {
    /**
     * Get list of all projects
     */
    async getProjects(
        params: ProjectListParams = {}
    ): Promise<ProjectListResponse> {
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
     * Update an existing project
     */
    async updateProject(id: string, data: UpdateProjectRequest): Promise<Project> {
        try {
<<<<<<< HEAD
            const response = await apiClient.patch<Project>(
=======
            const response = await apiClient.put<Project>(
>>>>>>> 082779d (projectlisting)
                API_CONFIG.ENDPOINTS.PROJECTS.BY_ID(id),
                data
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