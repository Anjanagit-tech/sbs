"use client";

import { useState } from 'react';
import { Plus, Search, Edit, Ban, Trash2, Download, ChevronUp, ChevronDown, Eye, MapPin, Phone, Mail, User } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmationDialog } from '@/lib/ui/confirmation-dialog';

interface Client {
    id: string;
    name: string;
    type: 'Individual' | 'Company';
    address: string;
    contactPerson: string;
    mobile: string;
    email: string;
    status: 'Active' | 'Inactive';
    createdDate: string;
}

type SortField = 'name' | 'type' | 'contactPerson' | 'status' | 'createdDate';
type SortOrder = 'asc' | 'desc';

export default function ClientManagementPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [viewingClient, setViewingClient] = useState<Client | null>(null);
    const [editingClient, setEditingClient] = useState<Client | null>(null);
    const [filterType, setFilterType] = useState<string>('all');
    const [filterStatus, setFilterStatus] = useState<string>('all');
    const [selectedClients, setSelectedClients] = useState<string[]>([]);
    const [sortField, setSortField] = useState<SortField>('name');
    const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(6);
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

    const [clients, setClients] = useState<Client[]>([
        {
            id: '1',
            name: 'ABC Construction Ltd.',
            type: 'Company',
            address: '123 Building St, London, UK',
            contactPerson: 'James Wilson',
            mobile: '+44 7700 900123',
            email: 'james@abcconstruction.com',
            status: 'Active',
            createdDate: '2024-02-15'
        },
        {
            id: '2',
            name: 'XYZ Properties',
            type: 'Company',
            address: '456 Estate Road, Manchester, UK',
            contactPerson: 'Emily Brown',
            mobile: '+44 7700 900456',
            email: 'emily@xyzproperties.com',
            status: 'Active',
            createdDate: '2024-04-22'
        },
        {
            id: '3',
            name: 'David Thompson',
            type: 'Individual',
            address: '789 Park Avenue, Birmingham, UK',
            contactPerson: 'David Thompson',
            mobile: '+44 7700 900789',
            email: 'david.t@email.com',
            status: 'Active',
            createdDate: '2024-06-10'
        },
        {
            id: '4',
            name: 'Green Building Solutions',
            type: 'Company',
            address: '321 Eco Street, Leeds, UK',
            contactPerson: 'Sarah Green',
            mobile: '+44 7700 900321',
            email: 'sarah@greenbuilding.com',
            status: 'Inactive',
            createdDate: '2023-11-05'
        },
        {
            id: '5',
            name: 'Tech Innovations Ltd.',
            type: 'Company',
            address: '567 Innovation Drive, Bristol, UK',
            contactPerson: 'Michael Chen',
            mobile: '+44 7700 900567',
            email: 'michael@techinnovations.com',
            status: 'Active',
            createdDate: '2024-08-15'
        },
        {
            id: '6',
            name: 'Rachel Martinez',
            type: 'Individual',
            address: '890 Residential Lane, Liverpool, UK',
            contactPerson: 'Rachel Martinez',
            mobile: '+44 7700 900890',
            email: 'rachel.m@email.com',
            status: 'Active',
            createdDate: '2024-09-20'
        },
        {
            id: '7',
            name: 'Premier Estates',
            type: 'Company',
            address: '234 Commercial Road, Glasgow, UK',
            contactPerson: 'Thomas Anderson',
            mobile: '+44 7700 900234',
            email: 'thomas@premierestates.com',
            status: 'Active',
            createdDate: '2024-01-10'
        },
    ]);

    const [formData, setFormData] = useState({
        name: '',
        type: 'Company' as 'Individual' | 'Company',
        address: '',
        contactPerson: '',
        mobile: '',
        email: '',
        status: 'Active' as 'Active' | 'Inactive',
    });

    const [formErrors, setFormErrors] = useState({
        name: '',
        address: '',
        contactPerson: '',
        mobile: '',
        email: '',
    });

    const validateForm = () => {
        const errors = {
            name: '',
            address: '',
            contactPerson: '',
            mobile: '',
            email: '',
        };
        let isValid = true;

        if (!formData.name.trim()) {
            errors.name = 'Client name is required';
            isValid = false;
        }

        if (!formData.address.trim()) {
            errors.address = 'Address is required';
            isValid = false;
        }

        if (!formData.contactPerson.trim()) {
            errors.contactPerson = 'Contact person is required';
            isValid = false;
        }

        if (!formData.mobile.trim()) {
            errors.mobile = 'Mobile number is required';
            isValid = false;
        } else if (!/^\+?[\d\s-]{10,}$/.test(formData.mobile)) {
            errors.mobile = 'Invalid mobile number format';
            isValid = false;
        }

        if (!formData.email.trim()) {
            errors.email = 'Email is required';
            isValid = false;
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            errors.email = 'Invalid email format';
            isValid = false;
        }

        setFormErrors(errors);
        return isValid;
    };

    // Filtering
    const filteredClients = clients.filter(client => {
        const matchesSearch = client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            client.contactPerson.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = filterType === 'all' || client.type === filterType;
        const matchesStatus = filterStatus === 'all' || client.status === filterStatus;
        return matchesSearch && matchesType && matchesStatus;
    });

    // Sorting
    const sortedClients = [...filteredClients].sort((a, b) => {
        const aValue = a[sortField];
        const bValue = b[sortField];

        if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
        return 0;
    });

    // Pagination
    const totalPages = Math.ceil(sortedClients.length / itemsPerPage);
    const paginatedClients = sortedClients.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const handleSort = (field: SortField) => {
        if (sortField === field) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortOrder('asc');
        }
    };

    const handleOpenModal = (client?: Client) => {
        if (client) {
            setEditingClient(client);
            setFormData({
                name: client.name,
                type: client.type,
                address: client.address,
                contactPerson: client.contactPerson,
                mobile: client.mobile,
                email: client.email,
                status: client.status,
            });
        } else {
            setEditingClient(null);
            setFormData({
                name: '',
                type: 'Company',
                address: '',
                contactPerson: '',
                mobile: '',
                email: '',
                status: 'Active',
            });
        }
        setFormErrors({
            name: '',
            address: '',
            contactPerson: '',
            mobile: '',
            email: '',
        });
        setShowModal(true);
    };

    const handleViewClient = (client: Client) => {
        setViewingClient(client);
        setShowViewModal(true);
    };

    const handleSaveClient = () => {
        if (!validateForm()) {
            toast.error('Please fix the form errors');
            return;
        }

        if (editingClient) {
            setClients(clients.map(c => c.id === editingClient.id
                ? { ...c, ...formData }
                : c
            ));
            toast.success('Client updated successfully');
        } else {
            const newClient: Client = {
                id: String(Date.now()),
                ...formData,
                createdDate: new Date().toISOString().split('T')[0],
            };
            setClients([...clients, newClient]);
            toast.success('Client created successfully');
        }
        setShowModal(false);
    };

    const handleToggleStatus = (clientId: string) => {
        setClients(clients.map(c =>
            c.id === clientId
                ? { ...c, status: c.status === 'Active' ? 'Inactive' : 'Active' as 'Active' | 'Inactive' }
                : c
        ));
        const client = clients.find(c => c.id === clientId);
        toast.success(`Client ${client?.status === 'Active' ? 'deactivated' : 'activated'}`);
    };

    const handleDeleteClient = (clientId: string) => {
        const client = clients.find(c => c.id === clientId);
        setConfirmDialog({
            isOpen: true,
            title: 'Delete Client',
            message: `Are you sure you want to delete "${client?.name}"? This action cannot be undone.`,
            onConfirm: () => {
                setClients(clients.filter(c => c.id !== clientId));
                toast.success('Client deleted successfully');
                setConfirmDialog({ ...confirmDialog, isOpen: false });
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
            onConfirm: () => {
                setClients(clients.filter(c => !selectedClients.includes(c.id)));
                toast.success(`${selectedClients.length} client(s) deleted successfully`);
                setSelectedClients([]);
                setConfirmDialog({ ...confirmDialog, isOpen: false });
            },
        });
    };

    const handleBulkExport = () => {
        const clientsToExport = selectedClients.length > 0
            ? clients.filter(c => selectedClients.includes(c.id))
            : sortedClients;

        const csv = [
            ['Name', 'Type', 'Address', 'Contact Person', 'Mobile', 'Email', 'Status', 'Created Date'],
            ...clientsToExport.map(client => [
                client.name,
                client.type,
                client.address,
                client.contactPerson,
                client.mobile,
                client.email,
                client.status,
                client.createdDate
            ])
        ].map(row => row.join(',')).join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `clients-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        toast.success('Clients exported successfully');
    };

    const handleSelectAll = () => {
        if (selectedClients.length === paginatedClients.length) {
            setSelectedClients([]);
        } else {
            setSelectedClients(paginatedClients.map(c => c.id));
        }
    };

    const SortIcon = ({ field }: { field: SortField }) => {
        if (sortField !== field) return null;
        return sortOrder === 'asc' ? <ChevronUp className="w-4 h-4 inline ml-1" /> : <ChevronDown className="w-4 h-4 inline ml-1" />;
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent mb-2">Client Master</h1>
                    <p className="text-gray-600">Manage client information and contacts</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:shadow-xl hover:scale-105 transition-all duration-300"
                >
                    <Plus className="w-5 h-5" />
                    Add New Client
                </button>
            </div>

            {/* Bulk Actions */}
            {selectedClients.length > 0 && (
                <div className="bg-green-50 border-2 border-green-300 rounded-2xl p-4 flex items-center justify-between">
                    <span className="text-green-900 font-semibold">{selectedClients.length} client(s) selected</span>
                    <div className="flex gap-2">
                        <button
                            onClick={handleBulkExport}
                            className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-green-300 text-green-700 rounded-xl hover:bg-green-50 transition-all font-semibold"
                        >
                            <Download className="w-4 h-4" />
                            Export Selected
                        </button>
                        <button
                            onClick={handleBulkDelete}
                            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all font-semibold"
                        >
                            <Trash2 className="w-4 h-4" />
                            Delete Selected
                        </button>
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-lg">
                <div className="flex flex-col lg:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setCurrentPage(1);
                            }}
                            placeholder="Search clients by name, email, or contact person..."
                            className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all custom-input-style"
                        />
                    </div>
                    <select
                        value={filterType}
                        onChange={(e) => {
                            setFilterType(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="px-6 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all font-medium custom-input-style"
                    >
                        <option value="all">All Types</option>
                        <option value="Company">Company</option>
                        <option value="Individual">Individual</option>
                    </select>
                    <select
                        value={filterStatus}
                        onChange={(e) => {
                            setFilterStatus(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="px-6 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all font-medium custom-input-style"
                    >
                        <option value="all">All Status</option>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                    </select>
                    <button
                        onClick={handleBulkExport}
                        className="flex items-center gap-2 px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 transition-all font-semibold custom-input-style"
                    >
                        <Download className="w-5 h-5" />
                        Export All
                    </button>
                </div>

                {/* Sort Options */}
                <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-200">
                    <span className="text-sm text-gray-600 font-semibold">Sort by:</span>
                    <button
                        onClick={() => handleSort('name')}
                        className={`text-sm px-3 py-1 rounded-lg transition-all ${sortField === 'name'
                            ? 'bg-green-100 text-green-800 border border-green-300'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                    >
                        Name <SortIcon field="name" />
                    </button>
                    <button
                        onClick={() => handleSort('type')}
                        className={`text-sm px-3 py-1 rounded-lg transition-all ${sortField === 'type'
                            ? 'bg-green-100 text-green-800 border border-green-300'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                    >
                        Type <SortIcon field="type" />
                    </button>
                    <button
                        onClick={() => handleSort('contactPerson')}
                        className={`text-sm px-3 py-1 rounded-lg transition-all ${sortField === 'contactPerson'
                            ? 'bg-green-100 text-green-800 border border-green-300'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                    >
                        Contact Person <SortIcon field="contactPerson" />
                    </button>
                    <button
                        onClick={() => handleSort('createdDate')}
                        className={`text-sm px-3 py-1 rounded-lg transition-all ${sortField === 'createdDate'
                            ? 'bg-green-100 text-green-800 border border-green-300'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                    >
                        Created Date <SortIcon field="createdDate" />
                    </button>
                </div>
            </div>

            {/* Clients Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {paginatedClients.map((client) => (
                    <div key={client.id} className="bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-xl hover:scale-[1.02] transition-all duration-300 relative">
                        {/* Selection Checkbox */}
                        <div className="absolute top-4 left-4">
                            <input
                                type="checkbox"
                                checked={selectedClients.includes(client.id)}
                                onChange={() => {
                                    if (selectedClients.includes(client.id)) {
                                        setSelectedClients(selectedClients.filter(id => id !== client.id));
                                    } else {
                                        setSelectedClients([...selectedClients, client.id]);
                                    }
                                }}
                                className="w-5 h-5 cursor-pointer"
                            />
                        </div>

                        <div className="flex items-start justify-between mb-4 pl-8">
                            <div>
                                <h3 className="font-bold text-lg text-gray-900">{client.name}</h3>
                                <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mt-2 ${client.type === 'Company'
                                    ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                    : 'bg-purple-100 text-purple-800 border border-purple-200'
                                    }`}>
                                    {client.type}
                                </span>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold border-2 ${client.status === 'Active'
                                ? 'bg-green-50 text-green-700 border-green-300'
                                : 'bg-red-50 text-red-700 border-red-300'
                                }`}>
                                {client.status}
                            </span>
                        </div>

                        <div className="space-y-2 text-sm mb-6 bg-gray-50 rounded-xl p-4">
                            <div className="flex items-start gap-2">
                                <MapPin className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
                                <p className="text-gray-700">{client.address}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <User className="w-4 h-4 text-gray-500 flex-shrink-0" />
                                <p className="text-gray-700">{client.contactPerson}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Phone className="w-4 h-4 text-gray-500 flex-shrink-0" />
                                <p className="text-gray-700">{client.mobile}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Mail className="w-4 h-4 text-gray-500 flex-shrink-0" />
                                <p className="text-gray-700 break-all">{client.email}</p>
                            </div>
                            <p className="text-gray-400 text-xs pt-2 border-t border-gray-200">Created: {client.createdDate}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => handleViewClient(client)}
                                className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-50 text-gray-600 rounded-xl hover:bg-gray-100 transition-all font-semibold border border-gray-200"
                            >
                                <Eye className="w-4 h-4" />
                                View
                            </button>
                            <button
                                onClick={() => handleOpenModal(client)}
                                className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-all font-semibold border border-blue-200"
                            >
                                <Edit className="w-4 h-4" />
                                Edit
                            </button>
                            <button
                                onClick={() => handleToggleStatus(client.id)}
                                className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl transition-all font-semibold ${client.status === 'Active'
                                    ? 'bg-orange-50 text-orange-600 hover:bg-orange-100 border border-orange-200'
                                    : 'bg-green-50 text-green-600 hover:bg-green-100 border border-green-200'
                                    }`}
                            >
                                <Ban className="w-4 h-4" />
                                {client.status === 'Active' ? 'Deactivate' : 'Activate'}
                            </button>
                            <button
                                onClick={() => handleDeleteClient(client.id)}
                                className="flex items-center justify-center gap-2 px-4 py-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all font-semibold border border-red-200"
                            >
                                <Trash2 className="w-4 h-4" />
                                Delete
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Pagination */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-lg">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">Items per page:</span>
                        <select
                            value={itemsPerPage}
                            onChange={(e) => {
                                setItemsPerPage(Number(e.target.value));
                                setCurrentPage(1);
                            }}
                            className="px-3 py-1 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-green-500 text-gray-700"
                        >
                            <option value={6}>6</option>
                            <option value={12}>12</option>
                            <option value={24}>24</option>
                            <option value={48}>48</option>
                        </select>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">
                            Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, sortedClients.length)} of {sortedClients.length} clients
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                            disabled={currentPage === 1}
                            className="px-4 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-gray-700"
                        >
                            Previous
                        </button>
                        <span className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold">
                            {currentPage}
                        </span>
                        <button
                            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                            disabled={currentPage === totalPages}
                            className="px-4 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-gray-700"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>

            {/* Create/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto backdrop-blur-sm">
                    <div className="bg-white rounded-2xl max-w-2xl w-full p-8 my-8 shadow-2xl">
                        <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent">
                            {editingClient ? 'Edit Client' : 'Add New Client'}
                        </h2>
                        <div className="space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-semibold mb-2 text-gray-700">Client Name *</label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => {
                                            setFormData({ ...formData, name: e.target.value });
                                            setFormErrors({ ...formErrors, name: '' });
                                        }}
                                        className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all text-gray-700 ${formErrors.name
                                            ? 'border-red-500 focus:border-red-500 focus:ring-red-100'
                                            : 'border-gray-200 focus:border-green-500 focus:ring-green-100'
                                            }`}
                                    />
                                    {formErrors.name && <p className="text-red-600 text-xs mt-1">{formErrors.name}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold mb-2 text-gray-700">Client Type *</label>
                                    <select
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value as 'Individual' | 'Company' })}
                                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all text-gray-700"
                                    >
                                        <option value="Company">Company</option>
                                        <option value="Individual">Individual</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold mb-2 text-gray-700">Address *</label>
                                <textarea
                                    value={formData.address}
                                    onChange={(e) => {
                                        setFormData({ ...formData, address: e.target.value });
                                        setFormErrors({ ...formErrors, address: '' });
                                    }}
                                    rows={2}
                                    className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all text-gray-700 ${formErrors.address
                                        ? 'border-red-500 focus:border-red-500 focus:ring-red-100'
                                        : 'border-gray-200 focus:border-green-500 focus:ring-green-100'
                                        }`}
                                />
                                {formErrors.address && <p className="text-red-600 text-xs mt-1">{formErrors.address}</p>}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-semibold mb-2 text-gray-700">Contact Person *</label>
                                    <input
                                        type="text"
                                        value={formData.contactPerson}
                                        onChange={(e) => {
                                            setFormData({ ...formData, contactPerson: e.target.value });
                                            setFormErrors({ ...formErrors, contactPerson: '' });
                                        }}
                                        className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all text-gray-700 ${formErrors.contactPerson
                                            ? 'border-red-500 focus:border-red-500 focus:ring-red-100'
                                            : 'border-gray-200 focus:border-green-500 focus:ring-green-100'
                                            }`}
                                    />
                                    {formErrors.contactPerson && <p className="text-red-600 text-xs mt-1">{formErrors.contactPerson}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold mb-2 text-gray-700">Mobile *</label>
                                    <input
                                        type="tel"
                                        value={formData.mobile}
                                        onChange={(e) => {
                                            setFormData({ ...formData, mobile: e.target.value });
                                            setFormErrors({ ...formErrors, mobile: '' });
                                        }}
                                        className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all text-gray-700 ${formErrors.mobile
                                            ? 'border-red-500 focus:border-red-500 focus:ring-red-100'
                                            : 'border-gray-200 focus:border-green-500 focus:ring-green-100'
                                            }`}
                                    />
                                    {formErrors.mobile && <p className="text-red-600 text-xs mt-1">{formErrors.mobile}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-semibold mb-2 text-gray-700">Email *</label>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => {
                                            setFormData({ ...formData, email: e.target.value });
                                            setFormErrors({ ...formErrors, email: '' });
                                        }}
                                        className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all text-gray-700 ${formErrors.email
                                            ? 'border-red-500 focus:border-red-500 focus:ring-red-100'
                                            : 'border-gray-200 focus:border-green-500 focus:ring-green-100'
                                            }`}
                                    />
                                    {formErrors.email && <p className="text-red-600 text-xs mt-1">{formErrors.email}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold mb-2 text-gray-700">Status</label>
                                    <select
                                        value={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value as 'Active' | 'Inactive' })}
                                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all text-gray-700"
                                    >
                                        <option value="Active">Active</option>
                                        <option value="Inactive">Inactive</option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={handleSaveClient}
                                    className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 font-semibold"
                                >
                                    {editingClient ? 'Update Client' : 'Create Client'}
                                </button>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 transition-all font-semibold text-gray-700"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* View Details Modal */}
            {showViewModal && viewingClient && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl max-w-lg w-full p-8 shadow-2xl transform transition-all">
                        <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent">
                            Client Details
                        </h2>
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="border-b border-gray-100 pb-2">
                                    <p className="text-xs text-gray-500 mb-1">Client Name</p>
                                    <p className="text-sm font-semibold text-gray-900">{viewingClient.name}</p>
                                </div>
                                <div className="border-b border-gray-100 pb-2">
                                    <p className="text-xs text-gray-500 mb-1">Type</p>
                                    <p className="text-sm font-semibold text-gray-900">{viewingClient.type}</p>
                                </div>
                                <div className="border-b border-gray-100 pb-2">
                                    <p className="text-xs text-gray-500 mb-1">Contact Person</p>
                                    <p className="text-sm font-semibold text-gray-900">{viewingClient.contactPerson}</p>
                                </div>
                                <div className="border-b border-gray-100 pb-2">
                                    <p className="text-xs text-gray-500 mb-1">Status</p>
                                    <p className="text-sm font-semibold text-gray-900">{viewingClient.status}</p>
                                </div>
                            </div>
                            <div className="border-b border-gray-100 pb-2">
                                <p className="text-xs text-gray-500 mb-1">Address</p>
                                <p className="text-sm text-gray-900">{viewingClient.address}</p>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="border-b border-gray-100 pb-2">
                                    <p className="text-xs text-gray-500 mb-1">Mobile</p>
                                    <p className="text-sm text-gray-900">{viewingClient.mobile}</p>
                                </div>
                                <div className="border-b border-gray-100 pb-2">
                                    <p className="text-xs text-gray-500 mb-1">Email</p>
                                    <p className="text-sm text-gray-900 break-all">{viewingClient.email}</p>
                                </div>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 mb-1">Created Date</p>
                                <p className="text-sm text-gray-900">{viewingClient.createdDate}</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setShowViewModal(false)}
                            className="w-full mt-6 px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 font-semibold"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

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
