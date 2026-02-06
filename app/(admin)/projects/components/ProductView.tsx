import React from 'react';
import { UIProject } from './types';

interface ProductViewProps {
    project: UIProject;
    onClose: () => void;
}

export const ProductView: React.FC<ProductViewProps> = ({ project, onClose }) => {
    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
                <h2 className="text-xl mb-4 text-black">Project Details</h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm mb-2 text-black">Project Number (Read-only)</label>
                        <input
                            type="text"
                            value={project.projectNumber}
                            disabled
                            className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-gray-100 text-gray-700"
                        />
                    </div>
                    <div>
                        <label className="block text-sm mb-2 text-black">Project Name (Read-only)</label>
                        <input
                            type="text"
                            value={project.projectName}
                            disabled
                            className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-gray-100 text-gray-700"
                        />
                    </div>
                    <div>
                        <label className="block text-sm mb-2 text-black">Project Status</label>
                        <input
                            type="text"
                            value={project.status}
                            disabled
                            className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-gray-100 text-gray-700"
                        />
                    </div>
                    <div>
                        <label className="block text-sm mb-2 text-black">Drawings Uploaded</label>
                        <input
                            type="text"
                            value={project.drawingsUploaded}
                            disabled
                            className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-gray-100 text-gray-700"
                        />
                    </div>
                    <div>
                        <label className="block text-sm mb-2 text-black">Associate Client</label>
                        <input
                            type="text"
                            value={project.client}
                            disabled
                            className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-gray-100 text-gray-700"
                        />
                    </div>
                    <div>
                        <label className="block text-sm mb-2 text-black">Address</label>
                        <input
                            type="text"
                            value={project.address}
                            disabled
                            className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-gray-100 text-gray-700"
                        />
                    </div>
                    <div>
                        <label className="block text-sm mb-2 text-black">Site Installer</label>
                        <input
                            type="text"
                            value={project.siteInstaller}
                            disabled
                            className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-gray-100 text-gray-700"
                        />
                    </div>
                    <div>
                        <label className="block text-sm mb-2 text-black">Location Coordinates</label>
                        <input
                            type="text"
                            value={project.location}
                            disabled
                            className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-gray-100 text-gray-700"
                        />
                    </div>
                    <div>
                        <label className="block text-sm mb-2 text-black">Last Synced</label>
                        <input
                            type="text"
                            value={project.lastSynced}
                            disabled
                            className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-gray-100 text-gray-700"
                        />
                    </div>
                    {project.subjobs.length > 0 && (
                        <div>
                            <label className="block text-sm mb-2 text-black">Sub Jobs</label>
                            <div className="bg-white rounded-lg border border-gray-300 overflow-hidden">
                                <table className="w-full">
                                    <thead className="bg-gray-100 text-black">
                                        <tr>
                                            <th className="px-3 py-2 text-left text-xs font-medium">Sub Job Number</th>
                                            <th className="px-3 py-2 text-left text-xs font-medium">Description</th>
                                            <th className="px-3 py-2 text-left text-xs font-medium">Drawings Uploaded</th>
                                            <th className="px-3 py-2 text-left text-xs font-medium">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 text-black">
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
                    <div className="flex gap-3 pt-4">
                        <button
                            onClick={onClose}
                            className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
