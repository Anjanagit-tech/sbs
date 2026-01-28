"use client";

import { useState } from 'react';
import { Save, TestTube, CheckCircle, XCircle, RefreshCw, Upload, Link } from 'lucide-react';
import { toast } from 'sonner';

interface ConnectionStatus {
    connected: boolean;
    lastSync?: string;
    status: 'success' | 'error' | 'warning' | 'idle';
}

export default function IntegrationSettingsPage() {
    const [smartsheetConfig, setSmartsheetConfig] = useState({
        apiToken: '**********************************',
        workspaceId: 'WS-12345',
        sheetId: 'SS-67890',
        autoSync: true,
        syncInterval: '30',
    });

    const [excelConfig, setExcelConfig] = useState({
        clientId: '**********************************',
        clientSecret: '**********************************',
        redirectUri: 'https://yourapp.com/oauth/callback',
        tenantId: '**********************************',
        autoImport: false,
    });

    const [oneDriveConfig, setOneDriveConfig] = useState({
        clientId: '**********************************',
        clientSecret: '**********************************',
        redirectUri: 'https://yourapp.com/oauth/callback',
        tenantId: '**********************************',
        folderPath: '/SBS Documents',
        autoBackup: true,
        backupInterval: '24',
    });

    const [smartsheetStatus, setSmartsheetStatus] = useState<ConnectionStatus>({
        connected: true,
        lastSync: '2026-01-11 09:00',
        status: 'success',
    });

    const [excelStatus, setExcelStatus] = useState<ConnectionStatus>({
        connected: false,
        status: 'idle',
    });

    const [oneDriveStatus, setOneDriveStatus] = useState<ConnectionStatus>({
        connected: true,
        lastSync: '2026-01-11 08:00',
        status: 'success',
    });

    const handleTestConnection = (service: 'smartsheet' | 'excel' | 'onedrive') => {
        const serviceName = service === 'smartsheet' ? 'Smartsheet' : service === 'excel' ? 'Excel Online' : 'OneDrive';

        toast.promise(
            new Promise((resolve, reject) => {
                setTimeout(() => {
                    const success = Math.random() > 0.3;
                    if (success) {
                        resolve(true);
                        if (service === 'smartsheet') {
                            setSmartsheetStatus({ connected: true, lastSync: new Date().toISOString(), status: 'success' });
                        } else if (service === 'excel') {
                            setExcelStatus({ connected: true, lastSync: new Date().toISOString(), status: 'success' });
                        } else {
                            setOneDriveStatus({ connected: true, lastSync: new Date().toISOString(), status: 'success' });
                        }
                    } else {
                        reject(new Error('Connection failed'));
                        if (service === 'smartsheet') {
                            setSmartsheetStatus({ connected: false, status: 'error' });
                        } else if (service === 'excel') {
                            setExcelStatus({ connected: false, status: 'error' });
                        } else {
                            setOneDriveStatus({ connected: false, status: 'error' });
                        }
                    }
                }, 2000);
            }),
            {
                loading: `Testing ${serviceName} connection...`,
                success: `${serviceName} connection successful!`,
                error: `${serviceName} connection failed`,
            }
        );
    };

    const handleSyncNow = (service: 'smartsheet' | 'onedrive') => {
        const serviceName = service === 'smartsheet' ? 'Smartsheet' : 'OneDrive';

        toast.promise(
            new Promise((resolve) => {
                setTimeout(() => {
                    resolve(true);
                    if (service === 'smartsheet') {
                        setSmartsheetStatus({
                            ...smartsheetStatus,
                            lastSync: new Date().toISOString(),
                            status: 'success'
                        });
                    } else {
                        setOneDriveStatus({
                            ...oneDriveStatus,
                            lastSync: new Date().toISOString(),
                            status: 'success'
                        });
                    }
                }, 2000);
            }),
            {
                loading: `Syncing with ${serviceName}...`,
                success: `${serviceName} sync completed successfully!`,
                error: `${serviceName} sync failed`,
            }
        );
    };

    const handleSave = () => {
        toast.success('Integration settings saved successfully!');
    };

    const StatusBadge = ({ status }: { status: ConnectionStatus }) => {
        if (status.connected) {
            return (
                <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <div>
                        <span className="text-sm font-semibold text-green-700">Connected</span>
                        {status.lastSync && (
                            <p className="text-xs text-gray-500">Last sync: {new Date(status.lastSync).toLocaleString()}</p>
                        )}
                    </div>
                </div>
            );
        }
        return (
            <div className="flex items-center gap-2">
                <XCircle className="w-5 h-5 text-red-600" />
                <span className="text-sm font-semibold text-red-700">Not Connected</span>
            </div>
        );
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-purple-600 to-purple-700 bg-clip-text text-transparent mb-2">
                        Integration Settings
                    </h1>
                    <p className="text-gray-600">Configure external service integrations</p>
                </div>
                <button
                    onClick={handleSave}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl hover:shadow-xl hover:scale-105 transition-all duration-300"
                >
                    <Save className="w-5 h-5" />
                    Save All Settings
                </button>
            </div>

            {/* Smartsheet Integration */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-lg">
                <div className="flex items-start justify-between mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 mb-2">Smartsheet Integration</h2>
                        <p className="text-sm text-gray-600">Sync projects and sub-jobs from Smartsheet</p>
                    </div>
                    <StatusBadge status={smartsheetStatus} />
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-semibold mb-2 text-gray-700">API Token *</label>
                        <input
                            type="password"
                            value={smartsheetConfig.apiToken}
                            onChange={(e) => setSmartsheetConfig({ ...smartsheetConfig, apiToken: e.target.value })}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100 transition-all"
                        />
                        <p className="text-xs text-gray-500 mt-1">Get your API token from Smartsheet Account &gt; Apps & Integrations</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-700">Workspace ID *</label>
                            <input
                                type="text"
                                value={smartsheetConfig.workspaceId}
                                onChange={(e) => setSmartsheetConfig({ ...smartsheetConfig, workspaceId: e.target.value })}
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100 transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-700">Sheet ID *</label>
                            <input
                                type="text"
                                value={smartsheetConfig.sheetId}
                                onChange={(e) => setSmartsheetConfig({ ...smartsheetConfig, sheetId: e.target.value })}
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100 transition-all"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-xl border border-purple-200">
                        <input
                            type="checkbox"
                            checked={smartsheetConfig.autoSync}
                            onChange={(e) => setSmartsheetConfig({ ...smartsheetConfig, autoSync: e.target.checked })}
                            className="w-5 h-5"
                        />
                        <div className="flex-1">
                            <span className="text-sm font-semibold text-gray-900">Enable Auto-Sync</span>
                            <p className="text-xs text-gray-600">Automatically sync data at specified intervals</p>
                        </div>
                        {smartsheetConfig.autoSync && (
                            <select
                                value={smartsheetConfig.syncInterval}
                                onChange={(e) => setSmartsheetConfig({ ...smartsheetConfig, syncInterval: e.target.value })}
                                className="px-3 py-2 border-2 border-purple-300 rounded-lg focus:outline-none focus:border-purple-500"
                            >
                                <option value="15">Every 15 min</option>
                                <option value="30">Every 30 min</option>
                                <option value="60">Every hour</option>
                                <option value="180">Every 3 hours</option>
                            </select>
                        )}
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button
                            onClick={() => handleTestConnection('smartsheet')}
                            className="flex items-center gap-2 px-4 py-3 border-2 border-purple-300 text-purple-700 rounded-xl hover:bg-purple-50 transition-all font-semibold"
                        >
                            <TestTube className="w-5 h-5" />
                            Test Connection
                        </button>
                        <button
                            onClick={() => handleSyncNow('smartsheet')}
                            className="flex items-center gap-2 px-4 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-all font-semibold"
                        >
                            <RefreshCw className="w-5 h-5" />
                            Sync Now
                        </button>
                    </div>
                </div>
            </div>

            {/* Excel Online Integration */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-lg">
                <div className="flex items-start justify-between mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 mb-2">Excel Online Integration</h2>
                        <p className="text-sm text-gray-600">Import and export data to Microsoft Excel Online</p>
                    </div>
                    <StatusBadge status={excelStatus} />
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-semibold mb-2 text-gray-700">Client ID *</label>
                        <input
                            type="text"
                            value={excelConfig.clientId}
                            onChange={(e) => setExcelConfig({ ...excelConfig, clientId: e.target.value })}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                        />
                        <p className="text-xs text-gray-500 mt-1">Get from Azure AD App Registration</p>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold mb-2 text-gray-700">Client Secret *</label>
                        <input
                            type="password"
                            value={excelConfig.clientSecret}
                            onChange={(e) => setExcelConfig({ ...excelConfig, clientSecret: e.target.value })}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-700">Tenant ID *</label>
                            <input
                                type="text"
                                value={excelConfig.tenantId}
                                onChange={(e) => setExcelConfig({ ...excelConfig, tenantId: e.target.value })}
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-700">Redirect URI *</label>
                            <input
                                type="text"
                                value={excelConfig.redirectUri}
                                onChange={(e) => setExcelConfig({ ...excelConfig, redirectUri: e.target.value })}
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl border border-blue-200">
                        <input
                            type="checkbox"
                            checked={excelConfig.autoImport}
                            onChange={(e) => setExcelConfig({ ...excelConfig, autoImport: e.target.checked })}
                            className="w-5 h-5"
                        />
                        <div>
                            <span className="text-sm font-semibold text-gray-900">Enable Auto-Import</span>
                            <p className="text-xs text-gray-600">Automatically import data from shared Excel files</p>
                        </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button
                            onClick={() => handleTestConnection('excel')}
                            className="flex items-center gap-2 px-4 py-3 border-2 border-blue-300 text-blue-700 rounded-xl hover:bg-blue-50 transition-all font-semibold"
                        >
                            <TestTube className="w-5 h-5" />
                            Test Connection
                        </button>
                        <button
                            className="flex items-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all font-semibold"
                        >
                            <Link className="w-5 h-5" />
                            Authorize Excel
                        </button>
                    </div>
                </div>
            </div>

            {/* OneDrive Integration */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-lg">
                <div className="flex items-start justify-between mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 mb-2">OneDrive Integration</h2>
                        <p className="text-sm text-gray-600">Backup and sync files to OneDrive</p>
                    </div>
                    <StatusBadge status={oneDriveStatus} />
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-semibold mb-2 text-gray-700">Client ID *</label>
                        <input
                            type="text"
                            value={oneDriveConfig.clientId}
                            onChange={(e) => setOneDriveConfig({ ...oneDriveConfig, clientId: e.target.value })}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold mb-2 text-gray-700">Client Secret *</label>
                        <input
                            type="password"
                            value={oneDriveConfig.clientSecret}
                            onChange={(e) => setOneDriveConfig({ ...oneDriveConfig, clientSecret: e.target.value })}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-700">Tenant ID *</label>
                            <input
                                type="text"
                                value={oneDriveConfig.tenantId}
                                onChange={(e) => setOneDriveConfig({ ...oneDriveConfig, tenantId: e.target.value })}
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-700">Folder Path *</label>
                            <input
                                type="text"
                                value={oneDriveConfig.folderPath}
                                onChange={(e) => setOneDriveConfig({ ...oneDriveConfig, folderPath: e.target.value })}
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-3 p-4 bg-green-50 rounded-xl border border-green-200">
                        <input
                            type="checkbox"
                            checked={oneDriveConfig.autoBackup}
                            onChange={(e) => setOneDriveConfig({ ...oneDriveConfig, autoBackup: e.target.checked })}
                            className="w-5 h-5"
                        />
                        <div className="flex-1">
                            <span className="text-sm font-semibold text-gray-900">Enable Auto-Backup</span>
                            <p className="text-xs text-gray-600">Automatically backup files at specified intervals</p>
                        </div>
                        {oneDriveConfig.autoBackup && (
                            <select
                                value={oneDriveConfig.backupInterval}
                                onChange={(e) => setOneDriveConfig({ ...oneDriveConfig, backupInterval: e.target.value })}
                                className="px-3 py-2 border-2 border-green-300 rounded-lg focus:outline-none focus:border-green-500"
                            >
                                <option value="6">Every 6 hours</option>
                                <option value="12">Every 12 hours</option>
                                <option value="24">Daily</option>
                                <option value="168">Weekly</option>
                            </select>
                        )}
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button
                            onClick={() => handleTestConnection('onedrive')}
                            className="flex items-center gap-2 px-4 py-3 border-2 border-green-300 text-green-700 rounded-xl hover:bg-green-50 transition-all font-semibold"
                        >
                            <TestTube className="w-5 h-5" />
                            Test Connection
                        </button>
                        <button
                            onClick={() => handleSyncNow('onedrive')}
                            className="flex items-center gap-2 px-4 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-all font-semibold"
                        >
                            <Upload className="w-5 h-5" />
                            Backup Now
                        </button>
                    </div>
                </div>
            </div>

            {/* API Permissions Info */}
            <div className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-6">
                <h3 className="font-bold text-yellow-900 mb-2">Required API Permissions</h3>
                <div className="space-y-2 text-sm text-yellow-800">
                    <p><strong>Smartsheet:</strong> Read/Write access to sheets, workspaces</p>
                    <p><strong>Excel Online:</strong> Files.ReadWrite.All, offline_access</p>
                    <p><strong>OneDrive:</strong> Files.ReadWrite.All, User.Read, offline_access</p>
                </div>
            </div>
        </div>
    );
}
