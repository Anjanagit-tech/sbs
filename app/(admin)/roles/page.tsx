"use client";

import { useState } from 'react';
import { Save } from 'lucide-react';
import { toast } from 'sonner';

type Role = 'Management' | 'PM' | 'Designer' | 'Fabrication' | 'QS' | 'Site Team' | 'Delivery';

interface Permission {
    module: string;
    view: boolean;
    edit: boolean;
    approve: boolean;
    delete: boolean;
}

type RolePermissions = {
    [key in Role]: Permission[];
};

export default function RolePermissionsPage() {
    const [selectedRole, setSelectedRole] = useState<Role>('Management');

    const modules = [
        'Dashboard',
        'Projects',
        'Sub Jobs',
        'Clients',
        'CAD Drawings',
        'RAMS',
        'FAB Photos',
        'Delivery',
        'Installation',
        'Installation Sign-Off',
        'FAB Issues',
        'Day Work',
        'Snag Items',
        'Reports',
        'User Management',
    ];

    const [permissions, setPermissions] = useState<RolePermissions>({
        'Management': modules.map(module => ({
            module,
            view: true,
            edit: true,
            approve: true,
            delete: true,
        })),
        'PM': modules.map(module => ({
            module,
            view: true,
            edit: module !== 'User Management',
            approve: module !== 'User Management',
            delete: false,
        })),
        'Designer': modules.map(module => ({
            module,
            view: ['Dashboard', 'Projects', 'Sub Jobs', 'CAD Drawings', 'RAMS'].includes(module),
            edit: ['CAD Drawings', 'RAMS'].includes(module),
            approve: false,
            delete: false,
        })),
        'Fabrication': modules.map(module => ({
            module,
            view: ['Dashboard', 'Projects', 'Sub Jobs', 'FAB Photos', 'FAB Issues', 'Day Work'].includes(module),
            edit: ['FAB Photos', 'FAB Issues', 'Day Work'].includes(module),
            approve: false,
            delete: false,
        })),
        'QS': modules.map(module => ({
            module,
            view: true,
            edit: ['Projects', 'Sub Jobs', 'Installation Sign-Off', 'Reports'].includes(module),
            approve: ['Installation Sign-Off'].includes(module),
            delete: false,
        })),
        'Site Team': modules.map(module => ({
            module,
            view: ['Dashboard', 'Projects', 'Sub Jobs', 'Installation', 'Installation Sign-Off', 'Snag Items'].includes(module),
            edit: ['Installation', 'Installation Sign-Off', 'Snag Items'].includes(module),
            approve: false,
            delete: false,
        })),
        'Delivery': modules.map(module => ({
            module,
            view: ['Dashboard', 'Projects', 'Sub Jobs', 'Delivery'].includes(module),
            edit: ['Delivery'].includes(module),
            approve: false,
            delete: false,
        })),
    });

    const handlePermissionChange = (moduleIndex: number, permissionType: keyof Omit<Permission, 'module'>) => {
        setPermissions(prev => ({
            ...prev,
            [selectedRole]: prev[selectedRole].map((perm, idx) =>
                idx === moduleIndex
                    ? { ...perm, [permissionType]: !perm[permissionType] }
                    : perm
            ),
        }));
    };

    const handleSave = () => {
        toast.success('Role permissions saved successfully!');
        console.log('Saved permissions:', permissions);
    };

    const roles: Role[] = ['Management', 'PM', 'Designer', 'Fabrication', 'QS', 'Site Team', 'Delivery'];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl mb-2 text-gray-900">Role Permissions Management</h1>
                    <p className="text-gray-600">Configure access permissions for each role</p>
                </div>
                <button
                    onClick={handleSave}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                    <Save className="w-5 h-5" />
                    Save Changes
                </button>
            </div>

            {/* Role Selector */}
            <div className="bg-white rounded-lg border-2 border-gray-200 p-4">
                <label className="block text-sm mb-3 font-medium text-gray-700">Select Role</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2">
                    {roles.map((role) => (
                        <button
                            key={role}
                            onClick={() => setSelectedRole(role)}
                            className={`px-4 py-2 rounded-lg border-2 transition-colors ${selectedRole === role
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                }`}
                        >
                            {role}
                        </button>
                    ))}
                </div>
            </div>

            {/* Permissions Table */}
            <div className="bg-white rounded-lg border-2 border-gray-200 overflow-hidden">
                <div className="p-4 bg-gray-50 border-b-2 border-gray-200">
                    <h2 className="text-lg font-medium text-gray-900">Permissions for: {selectedRole}</h2>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b-2 border-gray-200 custom-input-style">
                            <tr>
                                <th className="px-4 py-3 text-left text-sm font-medium">Module</th>
                                <th className="px-4 py-3 text-center text-sm font-medium">View</th>
                                <th className="px-4 py-3 text-center text-sm font-medium">Edit</th>
                                <th className="px-4 py-3 text-center text-sm font-medium">Approve</th>
                                <th className="px-4 py-3 text-center text-sm font-medium">Delete</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {permissions[selectedRole].map((permission, index) => (
                                <tr key={index} className="hover:bg-gray-50 custom-input-style">
                                    <td className="px-4 py-3 text-sm font-medium">{permission.module}</td>
                                    <td className="px-4 py-3 text-center">
                                        <input
                                            type="checkbox"
                                            checked={permission.view}
                                            onChange={() => handlePermissionChange(index, 'view')}
                                            className="w-5 h-5 cursor-pointer"
                                        />
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <input
                                            type="checkbox"
                                            checked={permission.edit}
                                            onChange={() => handlePermissionChange(index, 'edit')}
                                            disabled={!permission.view}
                                            className="w-5 h-5 cursor-pointer disabled:opacity-30"
                                        />
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <input
                                            type="checkbox"
                                            checked={permission.approve}
                                            onChange={() => handlePermissionChange(index, 'approve')}
                                            disabled={!permission.view}
                                            className="w-5 h-5 cursor-pointer disabled:opacity-30"
                                        />
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <input
                                            type="checkbox"
                                            checked={permission.delete}
                                            onChange={() => handlePermissionChange(index, 'delete')}
                                            disabled={!permission.view}
                                            className="w-5 h-5 cursor-pointer disabled:opacity-30"
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Info Box */}
            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                    <strong>Note:</strong> Permissions are hierarchical. Users must have "View" permission to access a module.
                    Edit, Approve, and Delete permissions require View permission to be enabled.
                </p>
            </div>
        </div>
    );
}
