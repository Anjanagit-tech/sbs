"use client";

import { useState } from 'react';
import { Plus, Search, Edit, Ban, CheckCircle, Trash2, Download, ChevronUp, ChevronDown, Eye } from 'lucide-react';
import { useAuth, UserRole } from '@/context/auth-context';
import { toast } from 'sonner';
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';

interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    status: 'Active' | 'Inactive' | 'Pending';
    lastLogin: string;
    createdDate: string;
}

type SortField = 'name' | 'email' | 'role' | 'status' | 'lastLogin' | 'createdDate';
type SortOrder = 'asc' | 'desc';

export default function UserManagementPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [viewingUser, setViewingUser] = useState<User | null>(null);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [filterStatus, setFilterStatus] = useState<string>('all');
    const [filterRole, setFilterRole] = useState<string>('all');
    const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
    const [sortField, setSortField] = useState<SortField>('name');
    const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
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

    const [users, setUsers] = useState<User[]>([
        { id: '1', name: 'Admin User', email: 'admin@sbs.com', role: 'Admin', status: 'Active', lastLogin: '2026-01-11 09:30', createdDate: '2024-01-15' },
        { id: '2', name: 'John Smith', email: 'john.smith@sbs.com', role: 'Manager', status: 'Active', lastLogin: '2026-01-11 08:15', createdDate: '2024-03-20' },
        { id: '3', name: 'Sarah Johnson', email: 'sarah.j@sbs.com', role: 'User', status: 'Active', lastLogin: '2026-01-10 16:45', createdDate: '2024-05-12' },
        { id: '4', name: 'Mike Wilson', email: 'mike.w@sbs.com', role: 'User', status: 'Inactive', lastLogin: '2025-12-20 10:00', createdDate: '2024-07-08' },
        { id: '5', name: 'Tom Brown', email: 'tom.brown@sbs.com', role: 'Read-only', status: 'Pending', lastLogin: 'Never', createdDate: '2026-01-10' },
        { id: '6', name: 'Lisa Anderson', email: 'lisa.a@sbs.com', role: 'Manager', status: 'Active', lastLogin: '2026-01-11 07:00', createdDate: '2024-08-25' },
        { id: '7', name: 'Robert Davis', email: 'robert.d@sbs.com', role: 'User', status: 'Active', lastLogin: '2026-01-09 14:20', createdDate: '2024-09-10' },
        { id: '8', name: 'Jennifer White', email: 'jennifer.w@sbs.com', role: 'Manager', status: 'Inactive', lastLogin: '2025-11-15 10:30', createdDate: '2024-02-18' },
        { id: '9', name: 'Michael Brown', email: 'michael.b@sbs.com', role: 'User', status: 'Active', lastLogin: '2026-01-11 11:45', createdDate: '2024-06-22' },
        { id: '10', name: 'Emily Clark', email: 'emily.c@sbs.com', role: 'Read-only', status: 'Active', lastLogin: '2026-01-10 09:00', createdDate: '2024-10-05' },
        { id: '11', name: 'Daniel Martinez', email: 'daniel.m@sbs.com', role: 'User', status: 'Pending', lastLogin: 'Never', createdDate: '2026-01-11' },
        { id: '12', name: 'Ashley Garcia', email: 'ashley.g@sbs.com', role: 'Manager', status: 'Active', lastLogin: '2026-01-11 13:30', createdDate: '2024-04-12' },
    ]);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        role: 'User' as UserRole,
        status: 'Active' as 'Active' | 'Inactive' | 'Pending',
    });

    const [formErrors, setFormErrors] = useState({
        name: '',
        email: '',
    });

    const validateForm = () => {
        const errors = { name: '', email: '' };
        let isValid = true;

        if (!formData.name.trim()) {
            errors.name = 'Name is required';
            isValid = false;
        } else if (formData.name.trim().length < 2) {
            errors.name = 'Name must be at least 2 characters';
            isValid = false;
        }

        if (!formData.email.trim()) {
            errors.email = 'Email is required';
            isValid = false;
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            errors.email = 'Invalid email format';
            isValid = false;
        } else if (!editingUser && users.some(u => u.email.toLowerCase() === formData.email.toLowerCase())) {
            errors.email = 'Email already exists';
            isValid = false;
        }

        setFormErrors(errors);
        return isValid;
    };

    // Filtering
    const filteredUsers = users.filter(user => {
        const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = filterStatus === 'all' || user.status === filterStatus;
        const matchesRole = filterRole === 'all' || user.role === filterRole;
        return matchesSearch && matchesStatus && matchesRole;
    });

    // Sorting
    const sortedUsers = [...filteredUsers].sort((a, b) => {
        let aValue = a[sortField];
        let bValue = b[sortField];

        if (sortField === 'lastLogin') {
            aValue = aValue === 'Never' ? '' : aValue;
            bValue = bValue === 'Never' ? '' : bValue;
        }

        if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
        return 0;
    });

    // Pagination
    const totalPages = Math.ceil(sortedUsers.length / itemsPerPage);
    const paginatedUsers = sortedUsers.slice(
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

    const handleOpenModal = (user?: User) => {
        if (user) {
            setEditingUser(user);
            setFormData({
                name: user.name,
                email: user.email,
                role: user.role,
                status: user.status,
            });
        } else {
            setEditingUser(null);
            setFormData({
                name: '',
                email: '',
                role: 'User',
                status: 'Active',
            });
        }
        setFormErrors({ name: '', email: '' });
        setShowModal(true);
    };

    const handleViewUser = (user: User) => {
        setViewingUser(user);
        setShowViewModal(true);
    };

    const handleSaveUser = () => {
        if (!validateForm()) {
            toast.error('Please fix the form errors');
            return;
        }

        if (editingUser) {
            setUsers(users.map(u => u.id === editingUser.id
                ? { ...u, ...formData }
                : u
            ));
            toast.success('User updated successfully');
        } else {
            const newUser: User = {
                id: String(Date.now()),
                ...formData,
                lastLogin: 'Never',
                createdDate: new Date().toISOString().split('T')[0],
            };
            setUsers([...users, newUser]);
            toast.success('User created successfully');
        }
        setShowModal(false);
    };

    const handleToggleStatus = (userId: string) => {
        setUsers(users.map(u =>
            u.id === userId
                ? { ...u, status: u.status === 'Active' ? 'Inactive' : 'Active' as 'Active' | 'Inactive' }
                : u
        ));
        const user = users.find(u => u.id === userId);
        toast.success(`User ${user?.status === 'Active' ? 'deactivated' : 'activated'}`);
    };

    const handleDeleteUser = (userId: string) => {
        const user = users.find(u => u.id === userId);
        setConfirmDialog({
            isOpen: true,
            title: 'Delete User',
            message: `Are you sure you want to delete "${user?.name}"? This action cannot be undone.`,
            onConfirm: () => {
                setUsers(users.filter(u => u.id !== userId));
                toast.success('User deleted successfully');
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
            onConfirm: () => {
                setUsers(users.filter(u => !selectedUsers.includes(u.id)));
                toast.success(`${selectedUsers.length} user(s) deleted successfully`);
                setSelectedUsers([]);
                setConfirmDialog({ ...confirmDialog, isOpen: false });
            },
        });
    };

    const handleBulkExport = () => {
        const usersToExport = selectedUsers.length > 0
            ? users.filter(u => selectedUsers.includes(u.id))
            : sortedUsers;

        const csv = [
            ['Name', 'Email', 'Role', 'Status', 'Last Login', 'Created Date'],
            ...usersToExport.map(user => [
                user.name,
                user.email,
                user.role,
                user.status,
                user.lastLogin,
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
        if (selectedUsers.length === paginatedUsers.length) {
            setSelectedUsers([]);
        } else {
            setSelectedUsers(paginatedUsers.map(u => u.id));
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'Active':
                return <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs border border-green-300">Active</span>;
            case 'Inactive':
                return <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs border border-red-300">Inactive</span>;
            case 'Pending':
                return <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-xs border border-orange-300">Pending</span>;
            default:
                return null;
        }
    };

    const getRoleBadge = (role: string) => {
        const colors: Record<string, string> = {
            'Admin': 'bg-purple-100 text-purple-800 border-purple-300',
            'Manager': 'bg-blue-100 text-blue-800 border-blue-300',
            'User': 'bg-green-100 text-green-800 border-green-300',
            'Read-only': 'bg-gray-100 text-gray-800 border-gray-300',
        };
        return <span className={`px-3 py-1 rounded-full text-xs border ${colors[role]}`}>{role}</span>;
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
                    <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent mb-2">User Management</h1>
                    <p className="text-gray-600">Create, edit, and manage system users</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:shadow-xl hover:scale-105 transition-all duration-300"
                >
                    <Plus className="w-5 h-5" />
                    Add New User
                </button>
            </div>

            {/* Bulk Actions */}
            {selectedUsers.length > 0 && (
                <div className="bg-blue-50 border-2 border-blue-300 rounded-2xl p-4 flex items-center justify-between">
                    <span className="text-blue-900 font-semibold">{selectedUsers.length} user(s) selected</span>
                    <div className="flex gap-2">
                        <button
                            onClick={handleBulkExport}
                            className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-blue-300 text-blue-700 rounded-xl hover:bg-blue-50 transition-all font-semibold"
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
                            placeholder="Search users by name or email..."
                            className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                        />
                    </div>
                    <select
                        value={filterRole}
                        onChange={(e) => {
                            setFilterRole(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="px-6 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all font-medium"
                    >
                        <option value="all">All Roles</option>
                        <option value="Admin">Admin</option>
                        <option value="Manager">Manager</option>
                        <option value="User">User</option>
                        <option value="Read-only">Read-only</option>
                    </select>
                    <select
                        value={filterStatus}
                        onChange={(e) => {
                            setFilterStatus(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="px-6 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all font-medium"
                    >
                        <option value="all">All Status</option>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                        <option value="Pending">Pending</option>
                    </select>
                    <button
                        onClick={handleBulkExport}
                        className="flex items-center gap-2 px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 transition-all font-semibold"
                    >
                        <Download className="w-5 h-5" />
                        Export All
                    </button>
                </div>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-lg">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-200">
                            <tr>
                                <th className="px-6 py-4 text-left">
                                    <input
                                        type="checkbox"
                                        checked={selectedUsers.length === paginatedUsers.length && paginatedUsers.length > 0}
                                        onChange={handleSelectAll}
                                        className="w-5 h-5 cursor-pointer"
                                    />
                                </th>
                                <th
                                    className="px-6 py-4 text-left text-sm font-bold text-gray-700 cursor-pointer hover:bg-gray-200 transition-colors"
                                    onClick={() => handleSort('name')}
                                >
                                    Name <SortIcon field="name" />
                                </th>
                                <th
                                    className="px-6 py-4 text-left text-sm font-bold text-gray-700 cursor-pointer hover:bg-gray-200 transition-colors"
                                    onClick={() => handleSort('email')}
                                >
                                    Email <SortIcon field="email" />
                                </th>
                                <th
                                    className="px-6 py-4 text-left text-sm font-bold text-gray-700 cursor-pointer hover:bg-gray-200 transition-colors"
                                    onClick={() => handleSort('role')}
                                >
                                    Role <SortIcon field="role" />
                                </th>
                                <th
                                    className="px-6 py-4 text-left text-sm font-bold text-gray-700 cursor-pointer hover:bg-gray-200 transition-colors"
                                    onClick={() => handleSort('status')}
                                >
                                    Status <SortIcon field="status" />
                                </th>
                                <th
                                    className="px-6 py-4 text-left text-sm font-bold text-gray-700 cursor-pointer hover:bg-gray-200 transition-colors"
                                    onClick={() => handleSort('lastLogin')}
                                >
                                    Last Login <SortIcon field="lastLogin" />
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {paginatedUsers.map((user) => (
                                <tr key={user.id} className="hover:bg-blue-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <input
                                            type="checkbox"
                                            checked={selectedUsers.includes(user.id)}
                                            onChange={() => {
                                                if (selectedUsers.includes(user.id)) {
                                                    setSelectedUsers(selectedUsers.filter(id => id !== user.id));
                                                } else {
                                                    setSelectedUsers([...selectedUsers, user.id]);
                                                }
                                            }}
                                            className="w-5 h-5 cursor-pointer"
                                        />
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{user.name}</td>
                                    <td className="px-6 py-4 text-sm text-gray-600">{user.email}</td>
                                    <td className="px-6 py-4 text-sm">{getRoleBadge(user.role)}</td>
                                    <td className="px-6 py-4 text-sm">{getStatusBadge(user.status)}</td>
                                    <td className="px-6 py-4 text-sm text-gray-600">{user.lastLogin}</td>
                                    <td className="px-6 py-4 text-sm">
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => handleViewUser(user)}
                                                className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                                title="View Details"
                                            >
                                                <Eye className="w-5 h-5" />
                                            </button>
                                            <button
                                                onClick={() => handleOpenModal(user)}
                                                className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                                                title="Edit User"
                                            >
                                                <Edit className="w-5 h-5" />
                                            </button>
                                            <button
                                                onClick={() => handleToggleStatus(user.id)}
                                                className={`p-2 rounded-lg transition-colors ${user.status === 'Active'
                                                        ? 'text-orange-600 hover:bg-orange-100'
                                                        : 'text-green-600 hover:bg-green-100'
                                                    }`}
                                                title={user.status === 'Active' ? 'Deactivate' : 'Activate'}
                                            >
                                                {user.status === 'Active' ? <Ban className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
                                            </button>
                                            <button
                                                onClick={() => handleDeleteUser(user.id)}
                                                className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                                                title="Delete User"
                                            >
                                                <Trash2 className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="border-t-2 border-gray-200 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 bg-gray-50">
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">Rows per page:</span>
                        <select
                            value={itemsPerPage}
                            onChange={(e) => {
                                setItemsPerPage(Number(e.target.value));
                                setCurrentPage(1);
                            }}
                            className="px-3 py-1 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                        >
                            <option value={5}>5</option>
                            <option value={10}>10</option>
                            <option value={25}>25</option>
                            <option value={50}>50</option>
                        </select>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">
                            Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, sortedUsers.length)} of {sortedUsers.length} users
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                            disabled={currentPage === 1}
                            className="px-4 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                        >
                            Previous
                        </button>
                        <span className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold">
                            {currentPage}
                        </span>
                        <button
                            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                            disabled={currentPage === totalPages}
                            className="px-4 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>

            {/* Create/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl transform transition-all">
                        <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                            {editingUser ? 'Edit User' : 'Add New User'}
                        </h2>
                        <div className="space-y-5">
                            <div>
                                <label className="block text-sm font-semibold mb-2 text-gray-700">Full Name *</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => {
                                        setFormData({ ...formData, name: e.target.value });
                                        setFormErrors({ ...formErrors, name: '' });
                                    }}
                                    className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all ${formErrors.name
                                            ? 'border-red-500 focus:border-red-500 focus:ring-red-100'
                                            : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'
                                        }`}
                                />
                                {formErrors.name && <p className="text-red-600 text-xs mt-1">{formErrors.name}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-semibold mb-2 text-gray-700">Email *</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => {
                                        setFormData({ ...formData, email: e.target.value });
                                        setFormErrors({ ...formErrors, email: '' });
                                    }}
                                    className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all ${formErrors.email
                                            ? 'border-red-500 focus:border-red-500 focus:ring-red-100'
                                            : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'
                                        }`}
                                />
                                {formErrors.email && <p className="text-red-600 text-xs mt-1">{formErrors.email}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-semibold mb-2 text-gray-700">Role</label>
                                <select
                                    value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                                >
                                    <option value="Admin">Admin</option>
                                    <option value="Manager">Manager</option>
                                    <option value="User">User</option>
                                    <option value="Read-only">Read-only</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold mb-2 text-gray-700">Status</label>
                                <select
                                    value={formData.status}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value as 'Active' | 'Inactive' | 'Pending' })}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                                >
                                    <option value="Active">Active</option>
                                    <option value="Inactive">Inactive</option>
                                    <option value="Pending">Pending</option>
                                </select>
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={handleSaveUser}
                                    className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 font-semibold"
                                >
                                    {editingUser ? 'Update User' : 'Create User'}
                                </button>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 transition-all font-semibold"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* View Details Modal */}
            {showViewModal && viewingUser && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl transform transition-all">
                        <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                            User Details
                        </h2>
                        <div className="space-y-4">
                            <div className="border-b border-gray-200 pb-3">
                                <p className="text-xs text-gray-500 mb-1">Full Name</p>
                                <p className="text-base font-semibold text-gray-900">{viewingUser.name}</p>
                            </div>
                            <div className="border-b border-gray-200 pb-3">
                                <p className="text-xs text-gray-500 mb-1">Email</p>
                                <p className="text-base text-gray-900">{viewingUser.email}</p>
                            </div>
                            <div className="border-b border-gray-200 pb-3">
                                <p className="text-xs text-gray-500 mb-1">Role</p>
                                <div>{getRoleBadge(viewingUser.role)}</div>
                            </div>
                            <div className="border-b border-gray-200 pb-3">
                                <p className="text-xs text-gray-500 mb-1">Status</p>
                                <div>{getStatusBadge(viewingUser.status)}</div>
                            </div>
                            <div className="border-b border-gray-200 pb-3">
                                <p className="text-xs text-gray-500 mb-1">Last Login</p>
                                <p className="text-base text-gray-900">{viewingUser.lastLogin}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 mb-1">Created Date</p>
                                <p className="text-base text-gray-900">{viewingUser.createdDate}</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setShowViewModal(false)}
                            className="w-full mt-6 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 font-semibold"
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
