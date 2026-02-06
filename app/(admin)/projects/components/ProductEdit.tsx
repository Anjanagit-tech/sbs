import React from 'react';
import { UIProject } from './types';

interface ProductEditProps {
    project: UIProject;
    formData: {
        status: 'Live' | 'Closed';
        drawingsUploaded: 'Yes' | 'No';
        client: string;
    };
    onFormDataChange: (data: any) => void;
    onSave: () => void;
    onCancel: () => void;
}

export const ProductEdit: React.FC<ProductEditProps> = ({
    project,
    formData,
    onFormDataChange,
    onSave,
    onCancel,
}) => {
    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
                <h2 className="text-xl mb-4 text-black">Edit Project</h2>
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
                        <select
                            value={formData.status}
                            onChange={(e) => onFormDataChange({ ...formData, status: e.target.value as 'Live' | 'Closed' })}
                            className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                        >
                            <option value="Live">Live</option>
                            <option value="Closed">Closed</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm mb-2 text-black">Drawings Uploaded</label>
                        <select
                            value={formData.drawingsUploaded}
                            onChange={(e) => onFormDataChange({ ...formData, drawingsUploaded: e.target.value as 'Yes' | 'No' })}
                            className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                        >
                            <option value="Yes">Yes</option>
                            <option value="No">No</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm mb-2 text-black">Associate Client</label>
                        <input
                            type="text"
                            value={formData.client || ''}
                            onChange={(e) => onFormDataChange({ ...formData, client: e.target.value })}
                            className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                        />
                    </div>
                    <div className="flex gap-3 pt-4">
                        <button
                            onClick={onSave}
                            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            Update Project
                        </button>
                        <button
                            onClick={onCancel}
                            className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
