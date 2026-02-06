"use client";

import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks';
import {
    setLoading,
    setClients,
    setError,
    toggleSelectClient,
    setSearchTerm,
    setFilterType,
    setFilterStatus,
    setCurrentPage,
    setItemsPerPage,
} from '@/lib/store/features/client/clientSlice';
import { clientService } from '@/lib/services/client.service';
import { ConfirmationDialog } from '@/lib/ui/confirmation-dialog';
import ClientFilter from './components/ClientFilter';
import SelectionActionsBar from './components/SelectionActionsBar';
import ClientTable from './components/ClientTable';
import ClientView from './components/ClientView';
import ClientEdit from './components/ClientEdit';
import PaginationFooter from './components/PaginationFooter';
import { Client } from './components/types';

export default function ClientManagementPage() {
    const dispatch = useAppDispatch();
    const {
        clients,
        totalClients,
        isLoading,
        error,
        selectedClients,
        filters,
        pagination,
    } = useAppSelector((state) => state.client);

    const [showEditModal, setShowEditModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [viewingClient, setViewingClient] = useState<Client | null>(null);
    const [editingClient, setEditingClient] = useState<Client | null>(null);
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

    // Fetch clients on mount and when filters/pagination change
    useEffect(() => {
        fetchClients();
    }, [filters, pagination.currentPage, pagination.itemsPerPage]);

    const fetchClients = async () => {
        try {
            dispatch(setLoading(true));
            const response = await clientService.getClients({
                page: pagination.currentPage,
                limit: pagination.itemsPerPage,
                search: filters.searchTerm,
                status: filters.filterStatus !== 'all' ? filters.filterStatus : undefined,
            });
            dispatch(setClients({ clients: response.data, total: response.total }));
        } catch (err: any) {
            dispatch(setError(err.message || 'Failed to fetch clients'));
            toast.error(err.message || 'Failed to fetch clients');
        }
    };

    // Filter clients locally by type (since API doesn't support it yet)
    const filteredClients = clients.filter(client => {
        const matchesType = filters.filterType === 'all' || client.type === filters.filterType;
        return matchesType;
    });

    const handleOpenEditModal = (client?: Client) => {
        setEditingClient(client || null);
        setShowEditModal(true);
    };

    const handleViewClient = (client: Client) => {
        setViewingClient(client);
        setShowViewModal(true);
    };

    const handleSaveClient = async (formData: Omit<Client, 'id' | 'createdDate'>) => {
        try {
            if (editingClient) {
                await clientService.updateClient({
                    id: editingClient.id,
                    ...formData,
                });
                toast.success('Client updated successfully');
            } else {
                await clientService.createClient(formData);
                toast.success('Client created successfully');
            }
            setShowEditModal(false);
            fetchClients();
        } catch (err: any) {
            toast.error(err.message || 'Failed to save client');
        }
    };

    const handleToggleStatus = async (clientId: string) => {
        try {
            const client = clients.find(c => c.id === clientId);
            if (!client) return;

            await clientService.updateClient({
                id: clientId,
                status: client.status === 'Active' ? 'Inactive' : 'Active',
            });
            toast.success(`Client ${client.status === 'Active' ? 'deactivated' : 'activated'}`);
            fetchClients();
        } catch (err: any) {
            toast.error(err.message || 'Failed to update client status');
        }
    };

    const handleDeleteClient = (clientId: string) => {
        const client = clients.find(c => c.id === clientId);
        setConfirmDialog({
            isOpen: true,
            title: 'Delete Client',
            message: `Are you sure you want to delete "${client?.name}"? This action cannot be undone.`,
            onConfirm: async () => {
                try {
                    await clientService.deleteClient(clientId);
                    toast.success('Client deleted successfully');
                    setConfirmDialog({ ...confirmDialog, isOpen: false });
                    fetchClients();
                } catch (err: any) {
                    toast.error(err.message || 'Failed to delete client');
                }
            },
        });
    };

    const handleBulkDelete = () => {
        if (selectedClients.length === 0) {
            toast.error('No clients selected');
            return;
        }

        setConfirmDialog({
            isOpen: true,
            title: 'Delete Multiple Clients',
            message: `Are you sure you want to delete ${selectedClients.length} client(s)? This action cannot be undone.`,
            onConfirm: async () => {
                try {
                    await clientService.bulkDeleteClients(selectedClients);
                    toast.success(`${selectedClients.length} client(s) deleted successfully`);
                    setConfirmDialog({ ...confirmDialog, isOpen: false });
                    fetchClients();
                } catch (err: any) {
                    toast.error(err.message || 'Failed to delete clients');
                }
            },
        });
    };

    const handleExportAll = async () => {
        try {
            const blob = await clientService.exportClients({
                search: filters.searchTerm,
                status: filters.filterStatus !== 'all' ? filters.filterStatus : undefined,
            });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `clients-${new Date().toISOString().split('T')[0]}.csv`;
            a.click();
            toast.success('Clients exported successfully');
        } catch (err: any) {
            toast.error(err.message || 'Failed to export clients');
        }
    };

    const handleExportSelected = async () => {
        if (selectedClients.length === 0) {
            toast.error('No clients selected');
            return;
        }
        // For now, just export all with filters - could be enhanced to export only selected
        await handleExportAll();
    };

    const totalPages = Math.ceil(totalClients / pagination.itemsPerPage);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent mb-2">Client Master</h1>
                    <p className="text-gray-600">Manage client information and contacts</p>
                </div>
                <button
                    onClick={() => handleOpenEditModal()}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:shadow-xl hover:scale-105 transition-all duration-300"
                >
                    <Plus className="w-5 h-5" />
                    Add New Client
                </button>
            </div>

            {/* Selection Actions Bar */}
            <SelectionActionsBar
                selectedCount={selectedClients.length}
                onExportSelected={handleExportSelected}
                onBulkDelete={handleBulkDelete}
            />

            {/* Filters */}
            <ClientFilter
                searchTerm={filters.searchTerm}
                onSearchChange={(value) => dispatch(setSearchTerm(value))}
                filterType={filters.filterType}
                onTypeChange={(value) => dispatch(setFilterType(value))}
                filterStatus={filters.filterStatus}
                onStatusChange={(value) => dispatch(setFilterStatus(value))}
                onExportAll={handleExportAll}
            />

            {/* Loading State */}
            {isLoading && (
                <div className="text-center py-8">
                    <p className="text-gray-600">Loading clients...</p>
                </div>
            )}

            {/* Error State */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                    <p className="text-red-700">{error}</p>
                </div>
            )}

            {/* Clients Table */}
            {!isLoading && !error && (
                <ClientTable
                    clients={filteredClients}
                    selectedClients={selectedClients}
                    onToggleSelect={(id) => dispatch(toggleSelectClient(id))}
                    onView={handleViewClient}
                    onEdit={handleOpenEditModal}
                    onToggleStatus={handleToggleStatus}
                    onDelete={handleDeleteClient}
                />
            )}

            {/* Pagination */}
            {!isLoading && !error && filteredClients.length > 0 && (
                <PaginationFooter
                    currentPage={pagination.currentPage}
                    totalPages={totalPages}
                    itemsPerPage={pagination.itemsPerPage}
                    totalItems={totalClients}
                    onPageChange={(page) => dispatch(setCurrentPage(page))}
                    onItemsPerPageChange={(items) => dispatch(setItemsPerPage(items))}
                />
            )}

            {/* View Modal */}
            <ClientView
                isOpen={showViewModal}
                onClose={() => setShowViewModal(false)}
                client={viewingClient}
            />

            {/* Edit/Create Modal */}
            <ClientEdit
                isOpen={showEditModal}
                onClose={() => setShowEditModal(false)}
                onSave={handleSaveClient}
                client={editingClient}
            />

            {/* Confirmation Dialog */}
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
