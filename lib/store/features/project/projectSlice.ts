import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { UIProject } from '@/app/(admin)/projects/components/types';

interface ProjectFilters {
    searchTerm: string;
    filterStatus: string;
    filterDrawings: string;
}

interface ProjectPagination {
    currentPage: number;
    itemsPerPage: number;
}

interface ProjectState {
    projects: UIProject[];
    totalProjects: number;
    isLoading: boolean;
    error: string | null;
    selectedProjects: string[];
    filters: ProjectFilters;
    pagination: ProjectPagination;
}

const initialState: ProjectState = {
    projects: [],
    totalProjects: 0,
    isLoading: false,
    error: null,
    selectedProjects: [],
    filters: {
        searchTerm: '',
        filterStatus: 'all',
        filterDrawings: 'all',
    },
    pagination: {
        currentPage: 1,
        itemsPerPage: 10,
    },
};

const projectSlice = createSlice({
    name: 'project',
    initialState,
    reducers: {
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.isLoading = action.payload;
        },
        setProjects: (state, action: PayloadAction<UIProject[]>) => {
            state.projects = action.payload;
            state.totalProjects = action.payload.length; // Assuming full list for now, or update if paginated from server
            state.isLoading = false;
            state.error = null;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
            state.isLoading = false;
        },
        setSelectedProjects: (state, action: PayloadAction<string[]>) => {
            state.selectedProjects = action.payload;
        },
        toggleSelectProject: (state, action: PayloadAction<string>) => {
            const id = action.payload;
            if (state.selectedProjects.includes(id)) {
                state.selectedProjects = state.selectedProjects.filter(pid => pid !== id);
            } else {
                state.selectedProjects.push(id);
            }
        },
        setSearchTerm: (state, action: PayloadAction<string>) => {
            state.filters.searchTerm = action.payload;
            state.pagination.currentPage = 1;
        },
        setFilterStatus: (state, action: PayloadAction<string>) => {
            state.filters.filterStatus = action.payload;
            state.pagination.currentPage = 1;
        },
        setFilterDrawings: (state, action: PayloadAction<string>) => {
            state.filters.filterDrawings = action.payload;
            state.pagination.currentPage = 1;
        },
        setCurrentPage: (state, action: PayloadAction<number>) => {
            state.pagination.currentPage = action.payload;
        },
        setItemsPerPage: (state, action: PayloadAction<number>) => {
            state.pagination.itemsPerPage = action.payload;
            state.pagination.currentPage = 1;
        },
    },
});

export const {
    setLoading,
    setProjects,
    setError,
    setSelectedProjects,
    toggleSelectProject,
    setSearchTerm,
    setFilterStatus,
    setFilterDrawings,
    setCurrentPage,
    setItemsPerPage,
} = projectSlice.actions;

export default projectSlice.reducer;
