"use client";

import { Search, Download } from 'lucide-react';

interface ClientFilterProps {
    searchTerm: string;
    onSearchChange: (value: string) => void;
    filterType: string;
    onTypeChange: (value: string) => void;
    filterStatus: string;
    onStatusChange: (value: string) => void;
    onExportAll: () => void;
}

export default function ClientFilter({
    searchTerm,
    onSearchChange,
    filterType,
    onTypeChange,
    filterStatus,
    onStatusChange,
    onExportAll
}: ClientFilterProps) {
    return (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-lg">
            <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search clients by name, email, or contact person..."
                        className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all custom-input-style"
                    />
                </div>
                <select
                    value={filterType}
                    onChange={(e) => onTypeChange(e.target.value)}
                    className="px-6 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all font-medium custom-input-style"
                >
                    <option value="all">All Types</option>
                    <option value="Company">Company</option>
                    <option value="Individual">Individual</option>
                </select>
                <select
                    value={filterStatus}
                    onChange={(e) => onStatusChange(e.target.value)}
                    className="px-6 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all font-medium custom-input-style"
                >
                    <option value="all">All Status</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                </select>
                <button
                    onClick={onExportAll}
                    className="flex items-center gap-2 px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 transition-all font-semibold custom-input-style"
                >
                    <Download className="w-5 h-5" />
                    Export All
                </button>
            </div>
        </div>
    );
}
