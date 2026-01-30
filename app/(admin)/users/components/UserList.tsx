"use client";

import { useState, useEffect, useCallback } from 'react';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmationDialog } from '@/lib/ui/confirmation-dialog';
import { userService } from '@/lib/services/user.service';
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks';
import {
    setUsers,
    setLoading,
    toggleSelectUser,
    selectAllUsers,
    setSearchTerm,
    setFilterRole,
    setFilterStatus,
    setCurrentPage,
    setItemsPerPage,
    toggleSort,
    setSelectedUsers,
} from '@/lib/store/features/user/userSlice';

import UserTable, { User, SortField, SortOrder } from './UserTable';
import UserFilters from './UserFilters';
import UserAdd from './UserAdd';
import UserEdit from './UserEdit';
import UserView from './UserView';
import PaginationFooter from './PaginationFooter';
import SelectionActionsBar from './SelectionActionsBar';

export default function UserList() {
    const dispatch = useAppDispatch();
    const {
        users,
        totalUsers,
        isLoading,
        selectedUsers,
        filters,
        pagination,
        sorting
    } = useAppSelector((state) => state.user);

    const { searchTerm, filterRole, filterStatus } = filters;
    const { currentPage, itemsPerPage } = pagination;
    const { sortField, sortOrder } = sorting;

    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [viewingUser, setViewingUser] = useState<User | null>(null);
    const [editingUser, setEditingUser] = useState<User | null>(null);

    const [confirmDialog, setConfirmDialog] = useState<{
        isOpen: boolean;
        title: string;
        message: string;
        onConfirm: () => void;
    }>({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: () => { },
    });

    const fetchUsers = useCallback(async () => {
        dispatch(setLoading(true));
        try {
            const response = await userService.getUsers({
                page: currentPage,
                limit: itemsPerPage,
                search: searchTerm,
                status: filterStatus === 'all' ? undefined : filterStatus as any,
                role: filterRole === 'all' ? undefined : filterRole,
                sortBy: sortField,
                sortOrder: sortOrder,
            });

            // Handle both array and object response structures
            if (Array.isArray(response)) {
                dispatch(setUsers({ users: response, total: response.length }));
            } else if (response && response.data) {
                dispatch(setUsers({ users: response.data, total: response.total || response.data.length }));
            } else {
                console.warn('Unexpected API response structure:', response);
                dispatch(setUsers({ users: [], total: 0 }));
            }
        } catch (error) {
            console.error('Fetch users error:', error);
            toast.error('Failed to fetch users');
            dispatch(setLoading(false));
        }
    }, [dispatch, currentPage, itemsPerPage, searchTerm, filterStatus, filterRole, sortField, sortOrder]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleSort = (field: SortField) => {
        dispatch(toggleSort(field));
    };

    const handleToggleStatus = async (userId: string) => {
        const user = users.find(u => u.id === userId);
        if (!user) return;

        const newStatus = user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
        try {
            await userService.updateUser({ id: userId, status: newStatus });
            toast.success(`User ${newStatus === 'ACTIVE' ? 'activated' : 'deactivated'}`);
            fetchUsers();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const handleDeleteUser = (userId: string) => {
        const user = users.find(u => u.id === userId);
        setConfirmDialog({
            isOpen: true,
            title: 'Delete User',
            message: `Are you sure you want to delete "${user?.fullName}"? This action cannot be undone.`,
            onConfirm: async () => {
                try {
                    await userService.deleteUser(userId);
                    toast.success('User deleted successfully');
                    fetchUsers();
                } catch (error) {
                    toast.error('Failed to delete user');
                }
                setConfirmDialog({ ...confirmDialog, isOpen: false });
            },
        });
    };

    const handleBulkDelete = () => {
        if (selectedUsers.length === 0) {
            toast.error('No users selected');
            return;
        }

        setConfirmDialog({
            isOpen: true,
            title: 'Delete Multiple Users',
            message: `Are you sure you want to delete ${selectedUsers.length} user(s)? This action cannot be undone.`,
            onConfirm: async () => {
                try {
                    await userService.bulkDeleteUsers(selectedUsers);
                    toast.success(`${selectedUsers.length} user(s) deleted successfully`);
                    dispatch(setSelectedUsers([]));
                    fetchUsers();
                } catch (error) {
                    toast.error('Failed to delete users');
                }
                setConfirmDialog({ ...confirmDialog, isOpen: false });
            },
        });
    };

    const handleBulkExport = (usersToExport?: User[]) => {
        const list = usersToExport || (selectedUsers.length > 0
            ? users.filter(u => selectedUsers.includes(u.id))
            : users);

        const csv = [
            ['Name', 'Email', 'Role', 'Status', 'Last Login', 'Created Date'],
            ...list.map(user => [
                user.fullName,
                user.email,
                user.role,
                user.status,
                user.lastLoginAt,
                user.createdDate
            ])
        ].map(row => row.join(',')).join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `users-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        toast.success('Users exported successfully');
    };

    const handleSelectAll = () => {
        dispatch(selectAllUsers());
    };

    const handleSelectUser = (id: string) => {
        dispatch(toggleSelectUser(id));
    };

    const handleSaveNewUser = async (formData: any) => {
        try {
            await userService.createUser(formData);
            toast.success('User created successfully');
            setShowAddModal(false);
            fetchUsers();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to create user');
        }
    };

    const handleUpdateUser = async (formData: any) => {
        try {
            await userService.updateUser(formData);
            toast.success('User updated successfully');
            setShowEditModal(false);
            fetchUsers();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to update user');
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent mb-2">User Management</h1>
                    <p className="text-gray-600">Create, edit, and manage system users</p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:shadow-xl hover:scale-105 transition-all duration-300"
                >
                    <Plus className="w-5 h-5" />
                    Add New User
                </button>
            </div>

            <SelectionActionsBar
                selectedCount={selectedUsers.length}
                onExportSelected={() => handleBulkExport()}
                onDeleteSelected={handleBulkDelete}
            />

            <UserFilters
                searchTerm={searchTerm}
                onSearchChange={(val) => dispatch(setSearchTerm(val))}
                filterRole={filterRole}
                onRoleChange={(val) => dispatch(setFilterRole(val))}
                filterStatus={filterStatus}
                onStatusChange={(val) => dispatch(setFilterStatus(val))}
                onExportAll={() => handleBulkExport(users)}
            />

            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-lg">
                <UserTable
                    users={users}
                    selectedUsers={selectedUsers}
                    onSelectUser={handleSelectUser}
                    onSelectAll={handleSelectAll}
                    onSort={handleSort}
                    sortField={sortField}
                    sortOrder={sortOrder}
                    onView={(user) => { setViewingUser(user); setShowViewModal(true); }}
                    onEdit={(user) => { setEditingUser(user); setShowEditModal(true); }}
                    onToggleStatus={handleToggleStatus}
                    onDelete={handleDeleteUser}
                />

                <PaginationFooter
                    currentPage={currentPage}
                    itemsPerPage={itemsPerPage}
                    totalUsers={totalUsers}
                    onPageChange={(page) => dispatch(setCurrentPage(page))}
                    onItemsPerPageChange={(val) => dispatch(setItemsPerPage(val))}
                />
            </div>

            <UserAdd
                isOpen={showAddModal}
                onClose={() => setShowAddModal(false)}
                onSave={handleSaveNewUser}
            />

            <UserEdit
                isOpen={showEditModal}
                onClose={() => setShowEditModal(false)}
                user={editingUser}
                onSave={handleUpdateUser}
            />

            <UserView
                isOpen={showViewModal}
                onClose={() => setShowViewModal(false)}
                user={viewingUser}
            />

            <ConfirmationDialog
                isOpen={confirmDialog.isOpen}
                onClose={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
                onConfirm={confirmDialog.onConfirm}
                title={confirmDialog.title}
                message={confirmDialog.message}
                confirmText="Delete"
                confirmVariant="danger"
            />
        </div>
    );
}
