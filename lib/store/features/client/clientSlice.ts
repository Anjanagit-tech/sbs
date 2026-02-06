import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Client, SortField, SortOrder } from '@/app/(admin)/clients/components/types';

interface ClientFilters {
    searchTerm: string;
    filterType: string;
    filterStatus: string;
}

interface ClientPagination {
    currentPage: number;
    itemsPerPage: number;
}

interface ClientSorting {
    sortField: SortField;
    sortOrder: SortOrder;
}

interface ClientState {
    clients: Client[];
    totalClients: number;
    isLoading: boolean;
    error: string | null;
    selectedClients: string[];
    filters: ClientFilters;
    pagination: ClientPagination;
    sorting: ClientSorting;
}

const initialState: ClientState = {
    clients: [],
    totalClients: 0,
    isLoading: false,
    error: null,
    selectedClients: [],
    filters: {
        searchTerm: '',
        filterType: 'all',
        filterStatus: 'all',
    },
    pagination: {
        currentPage: 1,
        itemsPerPage: 6,
    },
    sorting: {
        sortField: 'name',
        sortOrder: 'asc',
    },
};

const clientSlice = createSlice({
    name: 'client',
    initialState,
    reducers: {
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.isLoading = action.payload;
        },
        setClients: (state, action: PayloadAction<{ clients: Client[]; total: number }>) => {
            state.clients = action.payload.clients;
            state.totalClients = action.payload.total;
            state.isLoading = false;
            state.error = null;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
            state.isLoading = false;
        },
        setSelectedClients: (state, action: PayloadAction<string[]>) => {
            state.selectedClients = action.payload;
        },
        toggleSelectClient: (state, action: PayloadAction<string>) => {
            const id = action.payload;
            if (state.selectedClients.includes(id)) {
                state.selectedClients = state.selectedClients.filter(cid => cid !== id);
            } else {
                state.selectedClients.push(id);
            }
        },
        selectAllClients: (state) => {
            if (state.selectedClients.length === state.clients.length && state.clients.length > 0) {
                state.selectedClients = [];
            } else {
                state.selectedClients = state.clients.map(c => c.id);
            }
        },
        setSearchTerm: (state, action: PayloadAction<string>) => {
            state.filters.searchTerm = action.payload;
            state.pagination.currentPage = 1;
        },
        setFilterType: (state, action: PayloadAction<string>) => {
            state.filters.filterType = action.payload;
            state.pagination.currentPage = 1;
        },
        setFilterStatus: (state, action: PayloadAction<string>) => {
            state.filters.filterStatus = action.payload;
            state.pagination.currentPage = 1;
        },
        setCurrentPage: (state, action: PayloadAction<number>) => {
            state.pagination.currentPage = action.payload;
        },
        setItemsPerPage: (state, action: PayloadAction<number>) => {
            state.pagination.itemsPerPage = action.payload;
            state.pagination.currentPage = 1;
        },
        setSorting: (state, action: PayloadAction<{ field: SortField; order: SortOrder }>) => {
            state.sorting.sortField = action.payload.field;
            state.sorting.sortOrder = action.payload.order;
        },
        toggleSort: (state, action: PayloadAction<SortField>) => {
            const field = action.payload;
            if (state.sorting.sortField === field) {
                state.sorting.sortOrder = state.sorting.sortOrder === 'asc' ? 'desc' : 'asc';
            } else {
                state.sorting.sortField = field;
                state.sorting.sortOrder = 'asc';
            }
        },
    },
});

export const {
    setLoading,
    setClients,
    setError,
    setSelectedClients,
    toggleSelectClient,
    selectAllClients,
    setSearchTerm,
    setFilterType,
    setFilterStatus,
    setCurrentPage,
    setItemsPerPage,
    setSorting,
    toggleSort,
} = clientSlice.actions;

export default clientSlice.reducer;
