"use client";

import { useState, useEffect } from 'react';
import { Search, Download, Filter, Calendar, RefreshCw } from 'lucide-react';

interface AuditLog {
    timestamp: string;
    email: string;
    action: string;
    details?: string;
    ipAddress: string;
}

export default function AuditTrailPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterAction, setFilterAction] = useState('all');
    const [filterUser, setFilterUser] = useState('all');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [autoRefresh, setAutoRefresh] = useState(false);

    useEffect(() => {
        // Load audit logs from localStorage
        const storedLogs = JSON.parse(localStorage.getItem('audit_trail') || '[]');

        // Add some mock logs if none exist
        if (storedLogs.length === 0) {
            const mockLogs: AuditLog[] = [
                {
                    timestamp: '2026-01-11 09:30:15',
                    email: 'admin@sbs.com',
                    action: 'LOGIN_SUCCESS',
                    details: 'Role: Admin',
                    ipAddress: '192.168.1.1'
                },
                {
                    timestamp: '2026-01-11 09:25:42',
                    email: 'john.smith@sbs.com',
                    action: 'PROJECT_UPDATED',
                    details: 'PRJ-2024-089 - Changed status to Live',
                    ipAddress: '192.168.1.15'
                },
                {
                    timestamp: '2026-01-11 09:15:30',
                    email: 'sarah.j@sbs.com',
                    action: 'CLIENT_CREATED',
                    details: 'New client: ABC Construction Ltd.',
                    ipAddress: '192.168.1.22'
                },
                {
                    timestamp: '2026-01-11 08:45:12',
                    email: 'manager@sbs.com',
                    action: 'LOGIN_SUCCESS',
                    details: 'Role: Manager',
                    ipAddress: '192.168.1.8'
                },
                {
                    timestamp: '2026-01-11 08:30:55',
                    email: 'unknown@example.com',
                    action: 'LOGIN_FAILED',
                    details: 'User not found',
                    ipAddress: '192.168.1.99'
                },
                {
                    timestamp: '2026-01-10 16:45:20',
                    email: 'admin@sbs.com',
                    action: 'USER_CREATED',
                    details: 'New user: tom.brown@sbs.com',
                    ipAddress: '192.168.1.1'
                },
                {
                    timestamp: '2026-01-10 14:30:18',
                    email: 'admin@sbs.com',
                    action: 'SMARTSHEET_SYNC',
                    details: 'Synced 15 projects',
                    ipAddress: '192.168.1.1'
                },
                {
                    timestamp: '2026-01-10 11:15:40',
                    email: 'lisa.a@sbs.com',
                    action: 'LOGOUT',
                    details: undefined,
                    ipAddress: '192.168.1.30'
                },
            ];
            setLogs(mockLogs);
            localStorage.setItem('audit_trail', JSON.stringify(mockLogs));
        } else {
            setLogs(storedLogs);
        }
    }, []);

    const filteredLogs = logs.filter(log => {
        const matchesSearch =
            log.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (log.details && log.details.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesFilter = filterAction === 'all' || log.action.includes(filterAction.toUpperCase());

        const matchesUserFilter = filterUser === 'all' || log.email.includes(filterUser);

        const matchesDateRange =
            (!dateFrom || new Date(log.timestamp) >= new Date(dateFrom)) &&
            (!dateTo || new Date(log.timestamp) <= new Date(dateTo));

        return matchesSearch && matchesFilter && matchesUserFilter && matchesDateRange;
    });

    const handleExport = () => {
        const csv = [
            ['Timestamp', 'Email', 'Action', 'Details', 'IP Address'],
            ...filteredLogs.map(log => [
                log.timestamp,
                log.email,
                log.action,
                log.details || '',
                log.ipAddress
            ])
        ].map(row => row.join(',')).join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `audit-trail-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
    };

    const getActionBadge = (action: string) => {
        if (action.includes('SUCCESS')) {
            return <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs border border-green-300">{action}</span>;
        }
        if (action.includes('FAILED')) {
            return <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs border border-red-300">{action}</span>;
        }
        if (action.includes('CREATED') || action.includes('UPDATED')) {
            return <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs border border-blue-300">{action}</span>;
        }
        if (action.includes('LOGOUT')) {
            return <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs border border-gray-300">{action}</span>;
        }
        return <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs border border-purple-300">{action}</span>;
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl mb-2 text-black">Audit Trail</h1>
                    <p className="text-gray-600">Track all user actions and system events</p>
                </div>
                <button
                    onClick={handleExport}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                    <Download className="w-5 h-5" />
                    Export to CSV
                </button>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-lg border-2 border-gray-200 p-4">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search by email, action, or details..."
                            className="w-full pl-10 pr-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <Filter className="w-5 h-5 text-gray-400" />
                        <select
                            value={filterAction}
                            onChange={(e) => setFilterAction(e.target.value)}
                            className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                        >
                            <option value="all">All Actions</option>
                            <option value="LOGIN">Login Events</option>
                            <option value="LOGOUT">Logout Events</option>
                            <option value="CREATED">Create Events</option>
                            <option value="UPDATED">Update Events</option>
                            <option value="SYNC">Sync Events</option>
                        </select>
                    </div>
                    <div className="flex items-center gap-2">
                        <Filter className="w-5 h-5 text-gray-400" />
                        <select
                            value={filterUser}
                            onChange={(e) => setFilterUser(e.target.value)}
                            className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                        >
                            <option value="all">All Users</option>
                            <option value="admin@sbs.com">Admin</option>
                            <option value="john.smith@sbs.com">John Smith</option>
                            <option value="sarah.j@sbs.com">Sarah J</option>
                            <option value="manager@sbs.com">Manager</option>
                            <option value="unknown@example.com">Unknown User</option>
                            <option value="tom.brown@sbs.com">Tom Brown</option>
                            <option value="lisa.a@sbs.com">Lisa A</option>
                        </select>
                    </div>
                    <div className="flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-gray-400" />
                        <input
                            type="date"
                            value={dateFrom}
                            onChange={(e) => setDateFrom(e.target.value)}
                            className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                        />
                        <span className="text-gray-500">to</span>
                        <input
                            type="date"
                            value={dateTo}
                            onChange={(e) => setDateTo(e.target.value)}
                            className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <RefreshCw className="w-5 h-5 text-gray-400" />
                        <label className="text-gray-500">
                            <input
                                type="checkbox"
                                checked={autoRefresh}
                                onChange={(e) => setAutoRefresh(e.target.checked)}
                                className="mr-2"
                            />
                            Auto Refresh
                        </label>
                    </div>
                </div>
            </div>

            {/* Logs Table */}
            <div className="bg-white rounded-lg border-2 border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b-2 border-gray-200 text-black">
                            <tr>
                                <th className="px-4 py-3 text-left text-sm font-medium">Timestamp</th>
                                <th className="px-4 py-3 text-left text-sm font-medium">User Email</th>
                                <th className="px-4 py-3 text-left text-sm font-medium">Action</th>
                                <th className="px-4 py-3 text-left text-sm font-medium">Details</th>
                                <th className="px-4 py-3 text-left text-sm font-medium">IP Address</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredLogs.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                                        No audit logs found
                                    </td>
                                </tr>
                            ) : (
                                filteredLogs.map((log, index) => (
                                    <tr key={index} className="hover:bg-gray-50 text-black">
                                        <td className="px-4 py-3 text-sm font-mono">{log.timestamp}</td>
                                        <td className="px-4 py-3 text-sm">{log.email}</td>
                                        <td className="px-4 py-3 text-sm">{getActionBadge(log.action)}</td>
                                        <td className="px-4 py-3 text-sm text-gray-600">{log.details || '-'}</td>
                                        <td className="px-4 py-3 text-sm font-mono text-gray-600">{log.ipAddress}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-lg border-2 border-gray-200 p-4">
                    <p className="text-sm text-gray-600">Total Events</p>
                    <p className="text-2xl mt-1 text-black">{logs.length}</p>
                </div>
                <div className="bg-white rounded-lg border-2 border-gray-200 p-4">
                    <p className="text-sm text-gray-600">Login Success</p>
                    <p className="text-2xl mt-1 text-green-600">
                        {logs.filter(l => l.action === 'LOGIN_SUCCESS').length}
                    </p>
                </div>
                <div className="bg-white rounded-lg border-2 border-gray-200 p-4">
                    <p className="text-sm text-gray-600">Login Failed</p>
                    <p className="text-2xl mt-1 text-red-600">
                        {logs.filter(l => l.action === 'LOGIN_FAILED').length}
                    </p>
                </div>
                <div className="bg-white rounded-lg border-2 border-gray-200 p-4">
                    <p className="text-sm text-gray-600">Data Changes</p>
                    <p className="text-2xl mt-1 text-blue-600">
                        {logs.filter(l => l.action.includes('CREATED') || l.action.includes('UPDATED')).length}
                    </p>
                </div>
            </div>
        </div>
    );
}
