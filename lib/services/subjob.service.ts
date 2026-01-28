import apiClient, { handleApiError } from '../api-client';
// Service for managing sub-jobs
import { API_CONFIG } from '../api-config';

export interface SubJob {
    id: string;
    name: string;
    projectId: string;
    projectName: string;
    status: 'Not Started' | 'In Progress' | 'Under Review' | 'Completed' | 'Blocked';
    assignedTo: string;
    startDate: string;
    dueDate: string;
    priority: 'Low' | 'Medium' | 'High' | 'Critical';
    progress: number;
    createdDate: string;
}

export interface CreateSubJobRequest {
    name: string;
    projectId: string;
    status: 'Not Started' | 'In Progress' | 'Under Review' | 'Completed' | 'Blocked';
    assignedTo: string;
    startDate: string;
    dueDate: string;
    priority: 'Low' | 'Medium' | 'High' | 'Critical';
    progress: number;
}

export interface UpdateSubJobRequest extends Partial<CreateSubJobRequest> {
    id: string;
}

export interface SubJobListParams {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    priority?: string;
    projectId?: string;
    assignedTo?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

export interface SubJobListResponse {
    subjobs: SubJob[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export const subJobService = {
    /**
     * Get list of sub-jobs with pagination and filters
     */
    async getSubJobs(params: SubJobListParams = {}): Promise<SubJobListResponse> {
        try {
            const response = await apiClient.get<SubJobListResponse>(
                API_CONFIG.ENDPOINTS.SUBJOBS.BASE,
                { params }
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Get sub-jobs by project ID
     */
    async getSubJobsByProject(projectId: string, params: SubJobListParams = {}): Promise<SubJobListResponse> {
        try {
            const response = await apiClient.get<SubJobListResponse>(
                API_CONFIG.ENDPOINTS.SUBJOBS.BY_PROJECT(projectId),
                { params }
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Get a single sub-job by ID
     */
    async getSubJobById(id: string): Promise<SubJob> {
        try {
            const response = await apiClient.get<SubJob>(
                API_CONFIG.ENDPOINTS.SUBJOBS.BY_ID(id)
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Create a new sub-job
     */
    async createSubJob(data: CreateSubJobRequest): Promise<SubJob> {
        try {
            const response = await apiClient.post<SubJob>(
                API_CONFIG.ENDPOINTS.SUBJOBS.BASE,
                data
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Update an existing sub-job
     */
    async updateSubJob(data: UpdateSubJobRequest): Promise<SubJob> {
        try {
            const { id, ...updateData } = data;
            const response = await apiClient.put<SubJob>(
                API_CONFIG.ENDPOINTS.SUBJOBS.BY_ID(id),
                updateData
            );
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Delete a sub-job
     */
    async deleteSubJob(id: string): Promise<void> {
        try {
            await apiClient.delete(API_CONFIG.ENDPOINTS.SUBJOBS.BY_ID(id));
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Bulk delete sub-jobs
     */
    async bulkDeleteSubJobs(ids: string[]): Promise<void> {
        try {
            await apiClient.post(API_CONFIG.ENDPOINTS.SUBJOBS.BULK_DELETE, { ids });
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Export sub-jobs to CSV
     */
    async exportSubJobs(params: SubJobListParams = {}): Promise<Blob> {
        try {
            const response = await apiClient.get(
                API_CONFIG.ENDPOINTS.SUBJOBS.EXPORT,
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
