"use client";

import { useState } from 'react';
import { Search, RefreshCw, Edit, ChevronDown, ChevronUp, CheckSquare, Download, Eye } from 'lucide-react';
import { toast } from 'sonner';

interface SubJob {
    id: string;
    subJobNumber: string;
    description: string;
    status: 'Open' | 'Closed';
}

interface Project {
    id: string;
    projectNumber: string;
    projectName: string;
    status: 'Live' | 'Closed';
    drawingsUploaded: 'Yes' | 'No';
    client: string;
    location: string;
    address: string;
    siteInstaller: string;
    subJobs: SubJob[];
    lastSynced: string;
}

export default function ProjectManagementPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [showBulkUpdate, setShowBulkUpdate] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [viewingProject, setViewingProject] = useState<Project | null>(null);
    const [editingProject, setEditingProject] = useState<Project | null>(null);
    const [expandedProject, setExpandedProject] = useState<string | null>(null);
    const [selectedProjects, setSelectedProjects] = useState<string[]>([]);
    const [filterStatus, setFilterStatus] = useState<string>('all');
    const [filterDrawings, setFilterDrawings] = useState<string>('all');

    const [projects, setProjects] = useState<Project[]>([
        {
            id: '1',
            projectNumber: 'PRJ-2024-089',
            projectName: 'Office Renovation',
            status: 'Live',
            drawingsUploaded: 'Yes',
            client: 'ABC Construction Ltd.',
            location: '51.5074,-0.1278',
            address: '123 Building St, London, UK',
            siteInstaller: 'John Smith',
            lastSynced: '2026-01-11 09:00',
            subJobs: [
                { id: 's1', subJobNumber: 'PRJ-2024-089-001', description: 'Ground Floor Partition', status: 'Open' },
                { id: 's2', subJobNumber: 'PRJ-2024-089-002', description: 'First Floor Ceiling', status: 'Open' },
                { id: 's3', subJobNumber: 'PRJ-2024-089-003', description: 'Reception Area', status: 'Closed' },
            ]
        },
        {
            id: '2',
            projectNumber: 'PRJ-2024-087',
            projectName: 'Warehouse Extension',
            status: 'Live',
            drawingsUploaded: 'No',
            client: 'XYZ Properties',
            location: '53.4808,-2.2426',
            address: '456 Estate Road, Manchester, UK',
            siteInstaller: 'Sarah Johnson',
            lastSynced: '2026-01-10 14:30',
            subJobs: [
                { id: 's4', subJobNumber: 'PRJ-2024-087-001', description: 'Storage Area A', status: 'Open' },
                { id: 's5', subJobNumber: 'PRJ-2024-087-002', description: 'Loading Bay', status: 'Open' },
            ]
        },
        {
            id: '3',
            projectNumber: 'PRJ-2024-065',
            projectName: 'Retail Store Fit-out',
            status: 'Closed',
            drawingsUploaded: 'Yes',
            client: 'Green Building Solutions',
            location: '52.4862,-1.8904',
            address: '789 Shopping Centre, Birmingham, UK',
            siteInstaller: 'Mike Wilson',
            lastSynced: '2026-01-09 11:15',
            subJobs: [
                { id: 's6', subJobNumber: 'PRJ-2024-065-001', description: 'Sales Floor', status: 'Closed' },
                { id: 's7', subJobNumber: 'PRJ-2024-065-002', description: 'Stock Room', status: 'Closed' },
            ]
        },
    ]);

    const [formData, setFormData] = useState({
        status: 'Live' as 'Live' | 'Closed',
        drawingsUploaded: 'No' as 'Yes' | 'No',
        client: '',
    });

    const filteredProjects = projects.filter(project =>
        project.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.projectNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.client.toLowerCase().includes(searchTerm.toLowerCase())
    ).filter(project => {
        if (filterStatus === 'all') return true;
        return project.status === filterStatus;
    }).filter(project => {
        if (filterDrawings === 'all') return true;
        return project.drawingsUploaded === filterDrawings;
    });

    const handleSync = () => {
        toast.promise(
            new Promise((resolve) => setTimeout(resolve, 1500)),
            {
                loading: 'Syncing with Smartsheet...',
                success: 'Successfully synced 3 projects from Smartsheet',
                error: 'Failed to sync with Smartsheet',
            }
        );
    };

    const handleOpenModal = (project: Project) => {
        setEditingProject(project);
        setFormData({
            status: project.status,
            drawingsUploaded: project.drawingsUploaded,
            client: project.client,
        });
        setShowModal(true);
    };

    const handleSaveProject = () => {
        if (editingProject) {
            setProjects(projects.map(p => p.id === editingProject.id
                ? { ...p, ...formData }
                : p
            ));
        }
        setShowModal(false);
    };

    const handleToggleProject = (projectId: string) => {
        if (selectedProjects.includes(projectId)) {
            setSelectedProjects(selectedProjects.filter(id => id !== projectId));
        } else {
            setSelectedProjects([...selectedProjects, projectId]);
        }
    };

    const handleBulkUpdate = () => {
        setProjects(projects.map(p =>
            selectedProjects.includes(p.id)
                ? { ...p, drawingsUploaded: 'Yes' }
                : p
        ));
        setSelectedProjects([]);
        setShowBulkUpdate(false);
        toast.success(`Updated ${selectedProjects.length} project(s)`);
    };

    const handleExport = () => {
        const csv = [
            ['Project Number', 'Project Name', 'Client', 'Status', 'Drawings Uploaded', 'Address', 'Site Installer', 'Last Synced'],
            ...projects.map(project => [
                project.projectNumber,
                project.projectName,
                project.client,
                project.status,
                project.drawingsUploaded,
                project.address,
                project.siteInstaller,
                project.lastSynced
            ])
        ].map(row => row.join(',')).join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `projects-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        toast.success('Projects exported successfully');
    };

    const handleViewProject = (project: Project) => {
        setViewingProject(project);
        setShowViewModal(true);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl mb-2">Project / Job Master</h1>
                    <p className="text-gray-600">Manage projects synced from Smartsheet</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setShowBulkUpdate(true)}
                        className="flex items-center gap-2 px-4 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        <CheckSquare className="w-5 h-5" />
                        Bulk Update
                    </button>
                    <button
                        onClick={handleSync}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <RefreshCw className="w-5 h-5" />
                        Sync Smartsheet
                    </button>
                    <button
                        onClick={handleExport}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                        <Download className="w-5 h-5" />
                        Export Projects
                    </button>
                </div>
            </div>

            {/* Search */}
            <div className="bg-white rounded-lg border-2 border-gray-200 p-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search projects by name, number, or client..."
                        className="w-full pl-10 pr-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-lg border-2 border-gray-200 p-4">
                <div className="flex items-center gap-4">
                    <div>
                        <label className="block text-sm mb-2">Status</label>
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                        >
                            <option value="all">All</option>
                            <option value="Live">Live</option>
                            <option value="Closed">Closed</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm mb-2">Drawings Uploaded</label>
                        <select
                            value={filterDrawings}
                            onChange={(e) => setFilterDrawings(e.target.value)}
                            className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                        >
                            <option value="all">All</option>
                            <option value="Yes">Yes</option>
                            <option value="No">No</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Projects List */}
            <div className="space-y-4">
                {filteredProjects.map((project) => (
                    <div key={project.id} className="bg-white rounded-lg border-2 border-gray-200">
                        {/* Project Header */}
                        <div className="p-4 flex items-center justify-between gap-4">
                            <div className="flex-1 grid grid-cols-1 md:grid-cols-5 gap-4">
                                <div>
                                    <p className="text-xs text-gray-500">Project Number</p>
                                    <p className="font-medium">{project.projectNumber}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Project Name</p>
                                    <p className="font-medium">{project.projectName}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Client</p>
                                    <p className="text-sm">{project.client}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Status</p>
                                    <span className={`inline-block px-2 py-1 rounded text-xs ${project.status === 'Live'
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-gray-100 text-gray-800'
                                        }`}>
                                        {project.status}
                                    </span>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Drawings Uploaded</p>
                                    <span className={`inline-block px-2 py-1 rounded text-xs ${project.drawingsUploaded === 'Yes'
                                            ? 'bg-blue-100 text-blue-800'
                                            : 'bg-orange-100 text-orange-800'
                                        }`}>
                                        {project.drawingsUploaded}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => handleOpenModal(project)}
                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                                    title="Edit Project"
                                >
                                    <Edit className="w-5 h-5" />
                                </button>
                                <button
                                    onClick={() => setExpandedProject(expandedProject === project.id ? null : project.id)}
                                    className="p-2 hover:bg-gray-100 rounded"
                                >
                                    {expandedProject === project.id ? (
                                        <ChevronUp className="w-5 h-5" />
                                    ) : (
                                        <ChevronDown className="w-5 h-5" />
                                    )}
                                </button>
                                <button
                                    onClick={() => handleViewProject(project)}
                                    className="p-2 text-gray-600 hover:bg-gray-50 rounded"
                                    title="View Project"
                                >
                                    <Eye className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        {/* Expanded Details */}
                        {expandedProject === project.id && (
                            <div className="border-t-2 border-gray-200 p-4 bg-gray-50">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                    <div>
                                        <p className="text-xs text-gray-500">Address</p>
                                        <p className="text-sm">{project.address}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Site Installer</p>
                                        <p className="text-sm">{project.siteInstaller}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Location Coordinates</p>
                                        <p className="text-sm font-mono">{project.location}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Last Synced</p>
                                        <p className="text-sm">{project.lastSynced}</p>
                                    </div>
                                </div>

                                {/* Sub Jobs Table */}
                                <div className="mt-4">
                                    <h4 className="font-medium mb-2">Sub Jobs</h4>
                                    <div className="bg-white rounded-lg border border-gray-300 overflow-hidden">
                                        <table className="w-full">
                                            <thead className="bg-gray-100">
                                                <tr>
                                                    <th className="px-3 py-2 text-left text-xs font-medium">Sub Job Number</th>
                                                    <th className="px-3 py-2 text-left text-xs font-medium">Description</th>
                                                    <th className="px-3 py-2 text-left text-xs font-medium">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-200">
                                                {project.subJobs.map((subJob) => (
                                                    <tr key={subJob.id}>
                                                        <td className="px-3 py-2 text-sm">{subJob.subJobNumber}</td>
                                                        <td className="px-3 py-2 text-sm">{subJob.description}</td>
                                                        <td className="px-3 py-2 text-sm">
                                                            <span className={`px-2 py-1 rounded text-xs ${subJob.status === 'Open'
                                                                    ? 'bg-green-100 text-green-800'
                                                                    : 'bg-gray-100 text-gray-800'
                                                                }`}>
                                                                {subJob.status}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Edit Modal */}
            {showModal && editingProject && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-md w-full p-6">
                        <h2 className="text-xl mb-4">Edit Project</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm mb-2">Project Number (Read-only)</label>
                                <input
                                    type="text"
                                    value={editingProject.projectNumber}
                                    disabled
                                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-gray-100"
                                />
                            </div>
                            <div>
                                <label className="block text-sm mb-2">Project Name (Read-only)</label>
                                <input
                                    type="text"
                                    value={editingProject.projectName}
                                    disabled
                                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-gray-100"
                                />
                            </div>
                            <div>
                                <label className="block text-sm mb-2">Project Status</label>
                                <select
                                    value={formData.status}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value as 'Live' | 'Closed' })}
                                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                                >
                                    <option value="Live">Live</option>
                                    <option value="Closed">Closed</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm mb-2">Drawings Uploaded</label>
                                <select
                                    value={formData.drawingsUploaded}
                                    onChange={(e) => setFormData({ ...formData, drawingsUploaded: e.target.value as 'Yes' | 'No' })}
                                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                                >
                                    <option value="Yes">Yes</option>
                                    <option value="No">No</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm mb-2">Associate Client</label>
                                <select
                                    value={formData.client}
                                    onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                                >
                                    <option value="ABC Construction Ltd.">ABC Construction Ltd.</option>
                                    <option value="XYZ Properties">XYZ Properties</option>
                                    <option value="Green Building Solutions">Green Building Solutions</option>
                                    <option value="David Thompson">David Thompson</option>
                                </select>
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={handleSaveProject}
                                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    Update Project
                                </button>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Bulk Update Modal */}
            {showBulkUpdate && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-2xl w-full p-6">
                        <h2 className="text-xl mb-4">Bulk Update: Drawings Uploaded</h2>
                        <p className="text-sm text-gray-600 mb-4">Select projects to mark as "Drawings Uploaded: Yes"</p>

                        <div className="space-y-2 max-h-96 overflow-y-auto mb-4">
                            {projects.map((project) => (
                                <label key={project.id} className="flex items-center gap-3 p-3 border-2 border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={selectedProjects.includes(project.id)}
                                        onChange={() => handleToggleProject(project.id)}
                                        className="w-5 h-5"
                                    />
                                    <div className="flex-1">
                                        <p className="font-medium">{project.projectNumber}</p>
                                        <p className="text-sm text-gray-600">{project.projectName}</p>
                                    </div>
                                    <span className={`px-2 py-1 rounded text-xs ${project.drawingsUploaded === 'Yes'
                                            ? 'bg-blue-100 text-blue-800'
                                            : 'bg-orange-100 text-orange-800'
                                        }`}>
                                        {project.drawingsUploaded}
                                    </span>
                                </label>
                            ))}
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={handleBulkUpdate}
                                disabled={selectedProjects.length === 0}
                                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400"
                            >
                                Update {selectedProjects.length} Project(s)
                            </button>
                            <button
                                onClick={() => {
                                    setShowBulkUpdate(false);
                                    setSelectedProjects([]);
                                }}
                                className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* View Modal */}
            {showViewModal && viewingProject && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-2xl w-full p-6">
                        <h2 className="text-xl mb-4">Project Details</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm mb-2">Project Number (Read-only)</label>
                                <input
                                    type="text"
                                    value={viewingProject.projectNumber}
                                    disabled
                                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-gray-100"
                                />
                            </div>
                            <div>
                                <label className="block text-sm mb-2">Project Name (Read-only)</label>
                                <input
                                    type="text"
                                    value={viewingProject.projectName}
                                    disabled
                                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-gray-100"
                                />
                            </div>
                            <div>
                                <label className="block text-sm mb-2">Project Status</label>
                                <input
                                    type="text"
                                    value={viewingProject.status}
                                    disabled
                                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-gray-100"
                                />
                            </div>
                            <div>
                                <label className="block text-sm mb-2">Drawings Uploaded</label>
                                <input
                                    type="text"
                                    value={viewingProject.drawingsUploaded}
                                    disabled
                                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-gray-100"
                                />
                            </div>
                            <div>
                                <label className="block text-sm mb-2">Associate Client</label>
                                <input
                                    type="text"
                                    value={viewingProject.client}
                                    disabled
                                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-gray-100"
                                />
                            </div>
                            <div>
                                <label className="block text-sm mb-2">Address</label>
                                <input
                                    type="text"
                                    value={viewingProject.address}
                                    disabled
                                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-gray-100"
                                />
                            </div>
                            <div>
                                <label className="block text-sm mb-2">Site Installer</label>
                                <input
                                    type="text"
                                    value={viewingProject.siteInstaller}
                                    disabled
                                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-gray-100"
                                />
                            </div>
                            <div>
                                <label className="block text-sm mb-2">Location Coordinates</label>
                                <input
                                    type="text"
                                    value={viewingProject.location}
                                    disabled
                                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-gray-100"
                                />
                            </div>
                            <div>
                                <label className="block text-sm mb-2">Last Synced</label>
                                <input
                                    type="text"
                                    value={viewingProject.lastSynced}
                                    disabled
                                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-gray-100"
                                />
                            </div>
                            <div>
                                <label className="block text-sm mb-2">Sub Jobs</label>
                                <div className="bg-white rounded-lg border border-gray-300 overflow-hidden">
                                    <table className="w-full">
                                        <thead className="bg-gray-100">
                                            <tr>
                                                <th className="px-3 py-2 text-left text-xs font-medium">Sub Job Number</th>
                                                <th className="px-3 py-2 text-left text-xs font-medium">Description</th>
                                                <th className="px-3 py-2 text-left text-xs font-medium">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200">
                                            {viewingProject.subJobs.map((subJob) => (
                                                <tr key={subJob.id}>
                                                    <td className="px-3 py-2 text-sm">{subJob.subJobNumber}</td>
                                                    <td className="px-3 py-2 text-sm">{subJob.description}</td>
                                                    <td className="px-3 py-2 text-sm">
                                                        <span className={`px-2 py-1 rounded text-xs ${subJob.status === 'Open'
                                                                ? 'bg-green-100 text-green-800'
                                                                : 'bg-gray-100 text-gray-800'
                                                            }`}>
                                                            {subJob.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={() => setShowViewModal(false)}
                                    className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
