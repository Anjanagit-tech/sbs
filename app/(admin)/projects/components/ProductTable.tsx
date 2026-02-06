import React from 'react';
import { Edit, ChevronDown, ChevronUp, Eye } from 'lucide-react';
import { UIProject } from './types';

interface ProductTableProps {
    projects: UIProject[];
    expandedProject: string | null;
    onExpand: (id: string | null) => void;
    onEdit: (project: UIProject) => void;
    onView: (project: UIProject) => void;
}

export const ProductTable: React.FC<ProductTableProps> = ({
    projects,
    expandedProject,
    onExpand,
    onEdit,
    onView,
}) => {
    return (
        <div className="space-y-4">
            {projects.map((project) => (
                <div key={project.id} className="bg-white rounded-lg border-2 border-gray-200">
                    {/* Project Header */}
                    <div className="p-4 flex items-center justify-between gap-4">
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-5 gap-4 text-black">
                            <div>
                                <p className="text-xs text-gray-500">Project Number</p>
                                <p className="font-medium text-gray-900">{project.projectNumber}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">Project Name</p>
                                <p className="font-medium text-gray-900">{project.projectName}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">Client</p>
                                <p className="text-sm text-gray-900">{project.client}</p>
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
                            {/* <div>
                                <p className="text-xs text-gray-500">Drawings Uploaded</p>
                                <span className={`inline-block px-2 py-1 rounded text-xs ${project.drawingsUploaded === 'Yes'
                                    ? 'bg-blue-100 text-blue-800'
                                    : 'bg-orange-100 text-orange-800'
                                    }`}>
                                    {project.drawingsUploaded}
                                </span>
                            </div> */}
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => onEdit(project)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                                title="Edit Project"
                            >
                                <Edit className="w-5 h-5" />
                            </button>
                            <button
                                onClick={() => onExpand(expandedProject === project.id ? null : project.id)}

                                className="p-2 hover:bg-gray-100 rounded text-gray-700"

                            >
                                {expandedProject === project.id ? (
                                    <ChevronUp className="w-5 h-5" />
                                ) : (
                                    <ChevronDown className="w-5 h-5" />
                                )}
                            </button>
                            <button
                                onClick={() => onView(project)}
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
                            {project.subjobs?.length > 0 && (
                                <div className="mt-4">
                                    <h4 className="font-medium mb-2 text-black">Sub Jobs</h4>
                                    <div className="bg-white rounded-lg border border-gray-300 overflow-hidden text-black">
                                        <table className="w-full">
                                            <thead className="bg-gray-100 custom-input-style">
                                                <tr>
                                                    <th className="px-3 py-2 text-left text-xs font-medium">Sub Job Number</th>
                                                    <th className="px-3 py-2 text-left text-xs font-medium">Description</th>
                                                    <th className="px-3 py-2 text-left text-xs font-medium">Drawings Uploaded</th>
                                                    <th className="px-3 py-2 text-left text-xs font-medium">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-200">
                                                {project.subjobs.map((subJob) => (
                                                    <tr key={subJob.id}>
                                                        <td className="px-3 py-2 text-sm">{subJob.subJobNumber}</td>
                                                        <td className="px-3 py-2 text-sm">{subJob.description}</td>
                                                        <td className="px-3 py-2 text-sm">
                                                            <span className={`px-2 py-1 rounded text-xs ${subJob.drawingsUploaded === 'Yes'
                                                                ? 'bg-blue-100 text-blue-800'
                                                                : 'bg-orange-100 text-orange-800'
                                                                }`}>
                                                                {subJob.drawingsUploaded}
                                                            </span>
                                                        </td>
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
                            )}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};
