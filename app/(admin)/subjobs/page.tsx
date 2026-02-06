"use client";

import { useState } from 'react';
import { Search, RefreshCw, Download, Filter } from 'lucide-react';
import { toast } from 'sonner';

interface SubJob {
    id: string;
    projectNumber: string;
    projectName: string;
    subJobNumber: string;
    description: string;
    status: 'Open' | 'Closed';
    lastSynced: string;
}

export default function SubJobManagementPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState<string>('all');

    const [subJobs] = useState<SubJob[]>([
        {
            id: '1',
            projectNumber: 'PRJ-2024-089',
            projectName: 'Office Renovation',
            subJobNumber: 'PRJ-2024-089-001',
            description: 'Ground Floor Partition',
            status: 'Open',
            lastSynced: '2026-01-11 09:00'
        },
        {
            id: '2',
            projectNumber: 'PRJ-2024-089',
            projectName: 'Office Renovation',
            subJobNumber: 'PRJ-2024-089-002',
            description: 'First Floor Ceiling',
            status: 'Open',
            lastSynced: '2026-01-11 09:00'
        },
        {
            id: '3',
            projectNumber: 'PRJ-2024-089',
            projectName: 'Office Renovation',
            subJobNumber: 'PRJ-2024-089-003',
            description: 'Reception Area',
            status: 'Closed',
            lastSynced: '2026-01-11 09:00'
        },
        {
            id: '4',
            projectNumber: 'PRJ-2024-087',
            projectName: 'Warehouse Extension',
            subJobNumber: 'PRJ-2024-087-001',
            description: 'Storage Area A',
            status: 'Open',
            lastSynced: '2026-01-10 14:30'
        },
        {
            id: '5',
            projectNumber: 'PRJ-2024-087',
            projectName: 'Warehouse Extension',
            subJobNumber: 'PRJ-2024-087-002',
            description: 'Loading Bay',
            status: 'Open',
            lastSynced: '2026-01-10 14:30'
        },
        {
            id: '6',
            projectNumber: 'PRJ-2024-065',
            projectName: 'Retail Store Fit-out',
            subJobNumber: 'PRJ-2024-065-001',
            description: 'Sales Floor',
            status: 'Closed',
            lastSynced: '2026-01-09 11:15'
        },
        {
            id: '7',
            projectNumber: 'PRJ-2024-065',
            projectName: 'Retail Store Fit-out',
            subJobNumber: 'PRJ-2024-065-002',
            description: 'Stock Room',
            status: 'Closed',
            lastSynced: '2026-01-09 11:15'
        },
    ]);

    const filteredSubJobs = subJobs.filter(subJob =>
        subJob.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        subJob.projectNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        subJob.subJobNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        subJob.description.toLowerCase().includes(searchTerm.toLowerCase())
    ).filter(subJob => {
        if (filterStatus === 'all') return true;
        return subJob.status === filterStatus;
    });

    const handleSync = () => {
        toast.promise(
            new Promise((resolve) => setTimeout(resolve, 1500)),
            {
                loading: 'Syncing sub jobs from Smartsheet...',
                success: 'Successfully synced 7 sub jobs from Smartsheet',
                error: 'Failed to sync with Smartsheet',
            }
        );
    };

    const handleExport = () => {
        const csv = [
            ['Project Number', 'Project Name', 'Sub Job Number', 'Description', 'Status', 'Last Synced'],
            ...filteredSubJobs.map(subJob => [
                subJob.projectNumber,
                subJob.projectName,
                subJob.subJobNumber,
                subJob.description,
                subJob.status,
                subJob.lastSynced
            ])
        ].map(row => row.join(',')).join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `subjobs-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        toast.success('Sub jobs exported successfully');
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl mb-2 text-gray-900">Sub Job Master</h1>
                    <p className="text-gray-600">View sub jobs synced from Smartsheet (Read-only)</p>
                </div>
                <button
                    onClick={handleSync}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                    <RefreshCw className="w-5 h-5" />
                    Sync Smartsheet
                </button>
            </div>

            {/* Search */}
            <div className="bg-white rounded-lg border-2 border-gray-200 p-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search sub jobs by project, number, or description..."
                        className="w-full pl-10 pr-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-800"
                    />
                </div>
            </div>

            {/* Filter */}
            <div className="bg-white rounded-lg border-2 border-gray-200 p-4">
                <div className="relative">
                    <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 custom-input-style"
                    >
                        <option value="all">All Statuses</option>
                        <option value="Open">Open</option>
                        <option value="Closed">Closed</option>
                    </select>
                </div>
            </div>

            {/* Sub Jobs Table */}
            <div className="bg-white rounded-lg border-2 border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b-2 border-gray-200 custom-input-style">
                            <tr>
                                <th className="px-4 py-3 text-left text-sm font-medium">Project Number</th>
                                <th className="px-4 py-3 text-left text-sm font-medium">Project Name</th>
                                <th className="px-4 py-3 text-left text-sm font-medium">Sub Job Number</th>
                                <th className="px-4 py-3 text-left text-sm font-medium">Description</th>
                                <th className="px-4 py-3 text-left text-sm font-medium">Status</th>
                                <th className="px-4 py-3 text-left text-sm font-medium">Last Synced</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredSubJobs.map((subJob) => (
                                <tr key={subJob.id} className="hover:bg-gray-50 custom-input-style">
                                    <td className="px-4 py-3 text-sm font-mono">{subJob.projectNumber}</td>
                                    <td className="px-4 py-3 text-sm">{subJob.projectName}</td>
                                    <td className="px-4 py-3 text-sm font-mono">{subJob.subJobNumber}</td>
                                    <td className="px-4 py-3 text-sm">{subJob.description}</td>
                                    <td className="px-4 py-3 text-sm">
                                        <span className={`px-3 py-1 rounded-full text-xs border ${subJob.status === 'Open'
                                            ? 'bg-green-100 text-green-800 border-green-300'
                                            : 'bg-gray-100 text-gray-800 border-gray-300'
                                            }`}>
                                            {subJob.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-gray-600">{subJob.lastSynced}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Info Box */}
            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                    <strong>Note:</strong> Sub job data is synced from Smartsheet and is read-only.
                    To make changes, update the data in Smartsheet and click the "Sync Smartsheet" button.
                </p>
            </div>

            {/* Export Button */}
            <button
                onClick={handleExport}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
                <Download className="w-5 h-5" />
                Export CSV
            </button>
        </div>
    );
}
