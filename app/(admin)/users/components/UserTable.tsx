"use client";

import { Edit, Ban, CheckCircle, Trash2, ChevronUp, ChevronDown, Eye } from 'lucide-react';
import { UserRole } from '@/context/auth-context';
import { getRoleLabel } from '@/lib/utils/role-mapper';
import { formatDate } from '@/lib/utils/date-utils';

export interface User {
    id: string;
    fullName: string;
    email: string;
    phno: string | null;
    role: UserRole;
    status: 'ACTIVE' | 'INACTIVE' | 'PENDING';
    lastLoginAt: string;
    createdDate: string;
}

export type SortField = 'fullName' | 'email' | 'role' | 'status' | 'lastLoginAt' | 'createdDate';
export type SortOrder = 'asc' | 'desc';

interface UserTableProps {
    users: User[];
    selectedUsers: string[];
    onSelectUser: (id: string) => void;
    onSelectAll: () => void;
    onSort: (field: SortField) => void;
    sortField: SortField;
    sortOrder: SortOrder;
    onView: (user: User) => void;
    onEdit: (user: User) => void;
    onToggleStatus: (id: string) => void;
    onDelete: (id: string) => void;
}

export const getStatusBadge = (status: string) => {
    switch (status) {
        case 'ACTIVE':
            return <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs border border-green-300">Active</span>;
        case 'INACTIVE':
            return <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs border border-red-300">Inactive</span>;
        case 'PENDING':
            return <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-xs border border-orange-300">Pending</span>;
        default:
            return <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-xs border border-gray-300">{status}</span>;
    }
};

export const getRoleBadge = (role: string) => {
    const roleKey = role || 'User';
    const label = getRoleLabel(roleKey);
    const colors: Record<string, string> = {
        'Admin': 'bg-purple-100 text-purple-800 border-purple-300',
        'Manager': 'bg-blue-100 text-blue-800 border-blue-300',
        'User': 'bg-green-100 text-green-800 border-green-300',
        'Read-only': 'bg-gray-100 text-gray-800 border-gray-300',
        'Site Team': 'bg-indigo-100 text-indigo-800 border-indigo-300',
        'Project Manager': 'bg-blue-100 text-blue-800 border-blue-300',
    };

    // Default to gray if role label not found for styling
    const style = colors[label] || colors[roleKey] || 'bg-gray-100 text-gray-800 border-gray-300';

    return <span className={`px-3 py-1 rounded-full text-xs border ${style}`}>{label}</span>;
};

export default function UserTable({
    users,
    selectedUsers,
    onSelectUser,
    onSelectAll,
    onSort,
    sortField,
    sortOrder,
    onView,
    onEdit,
    onToggleStatus,
    onDelete
}: UserTableProps) {
    const SortIcon = ({ field }: { field: SortField }) => {
        if (sortField !== field) return null;
        return sortOrder === 'asc' ? <ChevronUp className="w-4 h-4 inline ml-1" /> : <ChevronDown className="w-4 h-4 inline ml-1" />;
    };

    return (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-lg">
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-200">
                        <tr>
                            <th className="px-6 py-4 text-left">
                                <input
                                    type="checkbox"
                                    checked={selectedUsers.length === users.length && users.length > 0}
                                    onChange={onSelectAll}
                                    className="w-5 h-5 cursor-pointer"
                                />
                            </th>
                            <th
                                className="px-6 py-4 text-left text-sm font-bold text-gray-700 cursor-pointer hover:bg-gray-200 transition-colors"
                                onClick={() => onSort('fullName')}
                            >
                                Name <SortIcon field="fullName" />
                            </th>
                            <th
                                className="px-6 py-4 text-left text-sm font-bold text-gray-700 cursor-pointer hover:bg-gray-200 transition-colors"
                                onClick={() => onSort('email')}
                            >
                                Email <SortIcon field="email" />
                            </th>
                            <th
                                className="px-6 py-4 text-left text-sm font-bold text-gray-700 cursor-pointer hover:bg-gray-200 transition-colors"
                                onClick={() => onSort('role')}
                            >
                                Role <SortIcon field="role" />
                            </th>
                            <th
                                className="px-6 py-4 text-left text-sm font-bold text-gray-700 cursor-pointer hover:bg-gray-200 transition-colors"
                                onClick={() => onSort('status')}
                            >
                                Status <SortIcon field="status" />
                            </th>
                            <th
                                className="px-6 py-4 text-left text-sm font-bold text-gray-700 cursor-pointer hover:bg-gray-200 transition-colors"
                                onClick={() => onSort('lastLoginAt')}
                            >
                                Last Login <SortIcon field="lastLoginAt" />
                            </th>
                            <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {users.map((user) => (
                            <tr key={user.id} className="hover:bg-blue-50 transition-colors">
                                <td className="px-6 py-4">
                                    <input
                                        type="checkbox"
                                        checked={selectedUsers.includes(user.id)}
                                        onChange={() => onSelectUser(user.id)}
                                        className="w-5 h-5 cursor-pointer"
                                    />
                                </td>
                                <td className="px-6 py-4 text-sm font-medium text-gray-900">{user.fullName}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{user.email}</td>
                                <td className="px-6 py-4 text-sm">{getRoleBadge(user.role)}</td>
                                <td className="px-6 py-4 text-sm">{getStatusBadge(user.status)}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{formatDate(user.lastLoginAt)}</td>
                                <td className="px-6 py-4 text-sm">
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => onView(user)}
                                            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                            title="View Details"
                                        >
                                            <Eye className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => onEdit(user)}
                                            className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                                            title="Edit User"
                                        >
                                            <Edit className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => onToggleStatus(user.id)}
                                            className={`p-2 rounded-lg transition-colors ${user.status === 'ACTIVE'
                                                ? 'text-orange-600 hover:bg-orange-100'
                                                : 'text-green-600 hover:bg-green-100'
                                                }`}
                                            title={user.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                                        >
                                            {user.status === 'ACTIVE' ? <Ban className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
                                        </button>
                                        {/* <button
                                            onClick={() => onDelete(user.id)}
                                            className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                                            title="Delete User"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button> */}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
