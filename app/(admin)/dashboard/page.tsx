"use client";

import { Users, Building2, FolderKanban, Activity, TrendingUp, AlertCircle, FileText } from 'lucide-react';

export default function DashboardPage() {
    const stats = [
        { label: 'Total Users', value: '48', icon: Users, color: 'bg-blue-500', change: '+12%' },
        { label: 'Active Clients', value: '32', icon: Building2, color: 'bg-green-500', change: '+8%' },
        { label: 'Live Projects', value: '124', icon: FolderKanban, color: 'bg-purple-500', change: '+15%' },
        { label: 'Pending Approvals', value: '7', icon: AlertCircle, color: 'bg-orange-500', change: '-3%' },
    ];

    const recentActivity = [
        { user: 'John Smith', action: 'Created new project', project: 'Office Renovation - PRJ-2024-089', time: '5 minutes ago' },
        { user: 'Sarah Johnson', action: 'Updated client details', project: 'ABC Construction Ltd.', time: '12 minutes ago' },
        { user: 'Mike Wilson', action: 'Uploaded drawings', project: 'Warehouse Extension - PRJ-2024-087', time: '1 hour ago' },
        { user: 'Admin User', action: 'Approved new user', project: 'tom.brown@sbs.com', time: '2 hours ago' },
        { user: 'Lisa Anderson', action: 'Marked project as complete', project: 'Retail Store Fit-out - PRJ-2024-065', time: '3 hours ago' },
    ];

    const projectStats = [
        { status: 'Live', count: 124, percentage: 65 },
        { status: 'Pending Drawings', count: 28, percentage: 15 },
        { status: 'Completed', count: 38, percentage: 20 },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 md:p-8 text-white shadow-xl">
                <h1 className="text-3xl md:text-4xl mb-2">Admin Dashboard</h1>
                <p className="text-blue-100">Welcome back! Here's what's happening with your platform today.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {stats.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <div key={index} className="bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                            <div className="flex items-center justify-between mb-4">
                                <div className={`${stat.color} p-3 rounded-xl shadow-lg`}>
                                    <Icon className="w-6 h-6 text-white" />
                                </div>
                                <span className={`text-sm font-semibold px-3 py-1 rounded-full ${stat.change.startsWith('+') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                    {stat.change}
                                </span>
                            </div>
                            <div>
                                <p className="text-gray-500 text-sm mb-1">{stat.label}</p>
                                <p className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">{stat.value}</p>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Project Status Overview */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 md:p-8 shadow-lg hover:shadow-xl transition-shadow duration-300">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-blue-100 rounded-lg">
                        <FolderKanban className="w-6 h-6 text-blue-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-500">Project Status Overview</h2>
                </div>
                <div className="space-y-5">
                    {projectStats.map((item, index) => (
                        <div key={index}>
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-semibold text-gray-700">{item.status}</span>
                                <span className="text-sm font-medium text-gray-500">{item.count} projects ({item.percentage}%)</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden shadow-inner">
                                <div
                                    className="bg-gradient-to-r from-blue-500 to-blue-600 h-4 rounded-full transition-all duration-500 shadow-md"
                                    style={{ width: `${item.percentage}%` }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 md:p-8 shadow-lg hover:shadow-xl transition-shadow duration-300">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-purple-100 rounded-lg">
                        <Activity className="w-6 h-6 text-purple-600" />
                    </div>
                    <h2 className="text-2xl font-bold">Recent Activity</h2>
                </div>
                <div className="space-y-4">
                    {recentActivity.map((activity, index) => (
                        <div key={index} className="flex items-start gap-4 pb-4 border-b border-gray-100 last:border-0 hover:bg-gray-50 -mx-2 px-2 py-2 rounded-lg transition-colors">
                            <div className="w-3 h-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full mt-1.5 shadow-md flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                                <p className="text-sm">
                                    <span className="font-semibold text-gray-900">{activity.user}</span> <span className="text-gray-600">{activity.action}</span>
                                </p>
                                <p className="text-sm text-gray-700 font-medium mt-0.5">{activity.project}</p>
                                <p className="text-xs text-gray-400 mt-1">{activity.time}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                <button className="bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200 rounded-2xl p-6 hover:shadow-xl hover:scale-105 transition-all duration-300 text-left group">
                    <div className="bg-white p-3 rounded-xl shadow-md inline-block mb-4 group-hover:shadow-lg transition-shadow">
                        <TrendingUp className="w-8 h-8 text-blue-600" />
                    </div>
                    <h3 className="font-bold text-lg mb-1 text-gray-900">Sync Smartsheet</h3>
                    <p className="text-sm text-gray-600">Pull latest project data</p>
                </button>
                <button className="bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-200 rounded-2xl p-6 hover:shadow-xl hover:scale-105 transition-all duration-300 text-left group">
                    <div className="bg-white p-3 rounded-xl shadow-md inline-block mb-4 group-hover:shadow-lg transition-shadow">
                        <Users className="w-8 h-8 text-green-600" />
                    </div>
                    <h3 className="font-bold text-lg mb-1 text-gray-900">Pending Approvals</h3>
                    <p className="text-sm text-gray-600">7 users awaiting activation</p>
                </button>
                <button className="bg-gradient-to-br from-purple-50 to-purple-100 border-2 border-purple-200 rounded-2xl p-6 hover:shadow-xl hover:scale-105 transition-all duration-300 text-left group">
                    <div className="bg-white p-3 rounded-xl shadow-md inline-block mb-4 group-hover:shadow-lg transition-shadow">
                        <FileText className="w-8 h-8 text-purple-600" />
                    </div>
                    <h3 className="font-bold text-lg mb-1 text-gray-900">View Audit Trail</h3>
                    <p className="text-sm text-gray-600">System activity logs</p>
                </button>
            </div>
        </div>
    );
}
