import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { User, SortField, SortOrder } from '@/app/(admin)/users/components/UserTable';

interface UserFilters {
    searchTerm: string;
    filterRole: string;
    filterStatus: string;
}

interface UserPagination {
    currentPage: number;
    itemsPerPage: number;
}

interface UserSorting {
    sortField: SortField;
    sortOrder: SortOrder;
}

interface UserState {
    users: User[];
    totalUsers: number;
    isLoading: boolean;
    error: string | null;
    selectedUsers: string[];
    filters: UserFilters;
    pagination: UserPagination;
    sorting: UserSorting;
}

const initialState: UserState = {
    users: [],
    totalUsers: 0,
    isLoading: false,
    error: null,
    selectedUsers: [],
    filters: {
        searchTerm: '',
        filterRole: 'all',
        filterStatus: 'all',
    },
    pagination: {
        currentPage: 1,
        itemsPerPage: 10,
    },
    sorting: {
        sortField: 'fullName',
        sortOrder: 'asc',
    },
};

const userSlice = createSlice({
    name: 'user',
    initialState,
    reducers: {
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.isLoading = action.payload;
        },
        setUsers: (state, action: PayloadAction<{ users: User[]; total: number }>) => {
            state.users = action.payload.users;
            state.totalUsers = action.payload.total;
            state.isLoading = false;
            state.error = null;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
            state.isLoading = false;
        },
        setSelectedUsers: (state, action: PayloadAction<string[]>) => {
            state.selectedUsers = action.payload;
        },
        toggleSelectUser: (state, action: PayloadAction<string>) => {
            const id = action.payload;
            if (state.selectedUsers.includes(id)) {
                state.selectedUsers = state.selectedUsers.filter(uid => uid !== id);
            } else {
                state.selectedUsers.push(id);
            }
        },
        selectAllUsers: (state) => {
            if (state.selectedUsers.length === state.users.length && state.users.length > 0) {
                state.selectedUsers = [];
            } else {
                state.selectedUsers = state.users.map(u => u.id);
            }
        },
        setSearchTerm: (state, action: PayloadAction<string>) => {
            state.filters.searchTerm = action.payload;
            state.pagination.currentPage = 1;
        },
        setFilterRole: (state, action: PayloadAction<string>) => {
            state.filters.filterRole = action.payload;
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
    setUsers,
    setError,
    setSelectedUsers,
    toggleSelectUser,
    selectAllUsers,
    setSearchTerm,
    setFilterRole,
    setFilterStatus,
    setCurrentPage,
    setItemsPerPage,
    setSorting,
    toggleSort,
} = userSlice.actions;

export default userSlice.reducer;
