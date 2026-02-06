import React from 'react';
import { Edit, ChevronDown, ChevronUp, Eye, Building2, MapPin, Calendar, Layers } from 'lucide-react';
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
                <div key={project.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden group">
                    {/* Project Header */}
                    <div className="p-6">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Project Code</p>
                                    <p className="font-bold text-gray-900">{project.projectNumber}</p>
                                </div>
                                <div className="lg:col-span-1">
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Project Name</p>
                                    <p className="font-semibold text-gray-900 line-clamp-1" title={project.projectName}>{project.projectName}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Client</p>
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <Building2 className="w-3.5 h-3.5 text-gray-400" />
                                        <span className="text-sm font-medium truncate">{project.client || 'N/A'}</span>
                                    </div>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Status</p>
                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${project.status === 'Live'
                                        ? 'bg-green-100 text-green-700 border border-green-200'
                                        : 'bg-gray-100 text-gray-600 border border-gray-200'
                                        }`}>
                                        <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${project.status === 'Live' ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                                        {project.status}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 border-gray-100">
                                <button
                                    onClick={() => onView(project)}
                                    className="p-2.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                                    title="View Project"
                                >
                                    <Eye className="w-5 h-5" />
                                </button>
                                <button
                                    onClick={() => onEdit(project)}
                                    className="p-2.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                                    title="Edit Project"
                                >
                                    <Edit className="w-5 h-5" />
                                </button>
                                <button
                                    onClick={() => onExpand(expandedProject === project.id ? null : project.id)}
                                    className={`p-2.5 rounded-xl transition-all ${expandedProject === project.id
                                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                                        : 'text-gray-500 hover:bg-gray-100'
                                        }`}
                                >
                                    {expandedProject === project.id ? (
                                        <ChevronUp className="w-5 h-5" />
                                    ) : (
                                        <ChevronDown className="w-5 h-5" />
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Expanded Details */}
                    {expandedProject === project.id && (
                        <div className="border-t border-gray-100 bg-gray-50/50 p-6 animate-in slide-in-from-top-2 duration-300">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                                <div className="space-y-4">
                                    <div className="flex items-start gap-3">
                                        <div className="p-2 bg-white rounded-lg shadow-sm border border-gray-100">
                                            <MapPin className="w-4 h-4 text-blue-500" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Site Address</p>
                                            <p className="text-sm text-gray-700 leading-relaxed">{project.address || 'No address provided'}</p>
                                            <p className="text-[10px] font-mono text-gray-400 mt-1">{project.location}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div className="flex items-start gap-3">
                                        <div className="p-2 bg-white rounded-lg shadow-sm border border-gray-100">
                                            <Calendar className="w-4 h-4 text-blue-500" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Last Synced</p>
                                            <p className="text-sm text-gray-700 font-medium">{project.lastSynced}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div className="flex items-start gap-3">
                                        <div className="p-2 bg-white rounded-lg shadow-sm border border-gray-100">
                                            <Layers className="w-4 h-4 text-blue-500" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Site Agent</p>
                                            <p className="text-sm text-gray-700 font-medium">{project.siteInstaller || 'Not Assigned'}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Sub Jobs Table */}
                            {project.subjobs?.length > 0 ? (
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
                                            <Layers className="w-4 h-4 text-blue-500" />
                                            Sub Jobs ({project.subjobs.length})
                                        </h4>
                                    </div>
                                    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                                        <table className="w-full text-left">
                                            <thead className="bg-gray-50 border-b border-gray-200">
                                                <tr>
                                                    <th className="px-4 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Code</th>
                                                    <th className="px-4 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Description</th>
                                                    <th className="px-4 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest text-center">Drawings</th>
                                                    <th className="px-4 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest text-right">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100">
                                                {project.subjobs.map((subJob) => (
                                                    <tr key={subJob.id} className="hover:bg-gray-50 transition-colors">
                                                        <td className="px-4 py-3 text-sm font-bold text-gray-900">{subJob.subJobNumber}</td>
                                                        <td className="px-4 py-3 text-sm text-gray-600">{subJob.description}</td>
                                                        <td className="px-4 py-3 text-center">
                                                            <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${subJob.drawingsUploaded === 'Yes'
                                                                ? 'bg-blue-100 text-blue-700'
                                                                : 'bg-orange-100 text-orange-700'
                                                                }`}>
                                                                {subJob.drawingsUploaded}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3 text-right">
                                                            <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${subJob.status === 'Open'
                                                                ? 'bg-green-100 text-green-700'
                                                                : 'bg-gray-100 text-gray-600'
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
                            ) : (
                                <div className="text-center py-6 bg-white rounded-xl border border-dashed border-gray-300">
                                    <p className="text-sm text-gray-500">No sub jobs found for this project</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};
