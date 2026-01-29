"use client";

import { Search, Download } from 'lucide-react';

interface UserFiltersProps {
    searchTerm: string;
    onSearchChange: (value: string) => void;
    filterRole: string;
    onRoleChange: (value: string) => void;
    filterStatus: string;
    onStatusChange: (value: string) => void;
    onExportAll: () => void;
}

export default function UserFilters({
    searchTerm,
    onSearchChange,
    filterRole,
    onRoleChange,
    filterStatus,
    onStatusChange,
    onExportAll
}: UserFiltersProps) {
    return (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-lg">
            <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search users by name or email..."
                        className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                    />
                </div>
                <select
                    value={filterRole}
                    onChange={(e) => onRoleChange(e.target.value)}
                    className="px-6 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all font-medium"
                >
                    <option value="all">All Roles</option>
                    <option value="Site Team">Site Team</option>
                    <option value="Project Manager">Project Manager</option>
                    <option value="Subcontractor">Subcontractor</option>
                    <option value="Fabrication">Fabrication</option>
                    <option value="QS">QS</option>
                    <option value="Delivery Driver">Delivery Driver</option>
                    <option value="Designer">Designer</option>
                    <option value="Management">Management</option>
                    <option value="Admin">Admin</option>
                    <option value="Manager">Manager</option>
                    <option value="User">User</option>
                    <option value="Read-only">Read-only</option>
                </select>
                <select
                    value={filterStatus}
                    onChange={(e) => onStatusChange(e.target.value)}
                    className="px-6 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all font-medium"
                >
                    <option value="all">All Status</option>
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                    <option value="PENDING">Pending</option>
                </select>
                <button
                    onClick={onExportAll}
                    className="flex items-center gap-2 px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 transition-all font-semibold"
                >
                    <Download className="w-5 h-5" />
                    Export All
                </button>
            </div>
        </div>
    );
}
