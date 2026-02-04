"use client";

import { useState, useEffect } from 'react';
import { RefreshCw, CheckSquare, Download } from 'lucide-react';
import { toast } from 'sonner';
import { projectService, Project, UpdateProjectRequest } from '@/lib/services/project.service';
import { UIProject } from './types';
import { ProductFilter } from './ProductFilter';
import { ProductTable } from './ProductTable';
import { ProductView } from './ProductView';
import { ProductEdit } from './ProductEdit';
import PaginationFooter from './PaginationFooter';

// Convert backend Project to UI Project
function convertToUIProject(project: any): UIProject {
    return {
        id: project.id,
        projectNumber: project.ProjectCode,
        projectName: project.ProjectName,
        status: project.ProjectStatus === 'Open' ? 'Live' : 'Closed',
        drawingsUploaded: project.CADDrawingsUploaded ? 'Yes' : 'No',
        client: project.ClientID,
        location: project.ProjectLocationCoordinates,
        address: project.ProjectAddress,
        siteInstaller: project.SiteAgentUserID,
        subJobs: ((project.subjobs || project.SubJobs || project.subJobs || []) as any[]).map((sj, index) => {
            if (index === 0) console.log('Raw SubJob:', sj); // Debug log
            return {
                id: sj.id || sj.Id,
                subJobNumber: sj.ProductCode || sj.productCode || sj.SubJobNumber || sj.subJobNumber || sj.sub_job_number || sj.Number || sj.number || sj.Code || sj.code || '',
                description: sj.SubJobDescription || sj.subJobDescription || sj.description || sj.Description || '',
                status: sj.SubJobStatus || sj.subJobStatus || sj.status || sj.Status || 'Open'
            };
        }),
        lastSynced: new Date(project.updated_at).toLocaleString()
    };
}

import { useAppDispatch, useAppSelector } from '@/lib/store/hooks';
import {
    setLoading,
    setProjects,
    setError,
    setSelectedProjects,
    toggleSelectProject,
    setSearchTerm,
    setFilterStatus,
    setFilterDrawings,
    setCurrentPage,
    setItemsPerPage,
} from '@/lib/store/features/project/projectSlice';

// ... (keep convertToUIProject)

export default function ProjectManagementPage() {
    const dispatch = useAppDispatch();
    const {
        projects,
        isLoading: loading,
        filters,
        pagination,
        selectedProjects,
    } = useAppSelector((state) => state.project);

    const { searchTerm, filterStatus, filterDrawings } = filters;
    const { currentPage, itemsPerPage } = pagination;

    // Local UI state (modals etc can stay local)
    const [showModal, setShowModal] = useState(false);
    const [showBulkUpdate, setShowBulkUpdate] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [viewingProject, setViewingProject] = useState<UIProject | null>(null);
    const [editingProject, setEditingProject] = useState<UIProject | null>(null);
    const [expandedProject, setExpandedProject] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        status: 'Live' as 'Live' | 'Closed',
        drawingsUploaded: 'No' as 'Yes' | 'No',
        client: '',
    });

    // Fetch projects on component mount
    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            dispatch(setLoading(true));
            const backendProjects = await projectService.getProjects();
            console.log('backendProjects:', backendProjects);
            const uiProjects = backendProjects.data.map(convertToUIProject);
            dispatch(setProjects(uiProjects));
        } catch (error) {
            console.error('Error fetching projects:', error);
            toast.error('Failed to load projects');
            dispatch(setError('Failed to load projects'));
        }
    };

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

    // Reset page when filters change - handled in slice or here?
    // Slice has reducers designed to reset page.
    // So we don't need dedicated useEffect for page reset, the dispatchers do it.

    // Calculate pagination
    const paginatedProjects = filteredProjects.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const handleSync = async () => {
        try {
            const toastId = toast.loading('Syncing with Smartsheet...');
            // Placeholder for global sync
            await new Promise(resolve => setTimeout(resolve, 1000));
            await fetchProjects();
            toast.success('Successfully synced projects', { id: toastId });
        } catch (error) {
            console.error('Sync error:', error);
            toast.error('Failed to sync with Smartsheet');
        }
    };

    const handleOpenModal = (project: UIProject) => {
        setEditingProject(project);
        setFormData({
            status: project.status,
            drawingsUploaded: project.drawingsUploaded,
            client: project.client || '',
        });
        setShowModal(true);
    };

    const handleSaveProject = async () => {
        if (!editingProject) return;

        try {
            const updateData: UpdateProjectRequest = {
                ProjectStatus: formData.status === 'Live' ? 'Open' : 'Closed',
                CADDrawingsUploaded: formData.drawingsUploaded === 'Yes',
                ClientID: formData.client,
            };

            await projectService.updateProject(editingProject.id, updateData);

            // Update local state
            dispatch(setProjects(projects.map(p => p.id === editingProject.id
                ? {
                    ...p,
                    status: formData.status,
                    drawingsUploaded: formData.drawingsUploaded,
                    client: formData.client
                }
                : p
            )));

            setShowModal(false);
            toast.success('Project updated successfully');
        } catch (error) {
            console.error('Update error:', error);
            toast.error('Failed to update project');
        }
    };

    const handleToggleProject = (projectId: string) => {
        dispatch(toggleSelectProject(projectId));
    };

    const handleBulkUpdate = async () => {
        try {
            // Update each selected project
            await Promise.all(
                selectedProjects.map(id =>
                    projectService.updateProject(id, { CADDrawingsUploaded: true })
                )
            );

            // Update local state
            dispatch(setProjects(projects.map(p =>
                selectedProjects.includes(p.id)
                    ? { ...p, drawingsUploaded: 'Yes' }
                    : p
            )));

            dispatch(setSelectedProjects([]));
            setShowBulkUpdate(false);
            toast.success(`Updated ${selectedProjects.length} project(s)`);
        } catch (error) {
            console.error('Bulk update error:', error);
            toast.error('Failed to update projects');
        }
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

    const handleViewProject = (project: UIProject) => {
        setViewingProject(project);
        setShowViewModal(true);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading projects...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl mb-2">Project / Job Master</h1>
                    <p className="text-gray-600">Manage projects synced from Smartsheet</p>
                </div>
                <div className="flex gap-2">
                    {/* <button
                        onClick={() => setShowBulkUpdate(true)}
                        className="flex items-center gap-2 px-4 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        <CheckSquare className="w-5 h-5" />
                        Bulk Update
                    </button> */}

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

            {/* Filters */}
            {/* Filters */}
            <ProductFilter
                searchTerm={searchTerm}
                onSearchChange={(value) => dispatch(setSearchTerm(value))}
                filterStatus={filterStatus}
                onFilterStatusChange={(value) => dispatch(setFilterStatus(value))}
                filterDrawings={filterDrawings}
                onFilterDrawingsChange={(value) => dispatch(setFilterDrawings(value))}
            />

            {/* Projects List */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-lg">
                <ProductTable
                    projects={paginatedProjects}
                    expandedProject={expandedProject}
                    onExpand={setExpandedProject}
                    onEdit={handleOpenModal}
                    onView={handleViewProject}
                />
                <PaginationFooter
                    currentPage={currentPage}
                    itemsPerPage={itemsPerPage}
                    totalItems={filteredProjects.length}
                    onPageChange={(page) => dispatch(setCurrentPage(page))}
                    onItemsPerPageChange={(limit) => dispatch(setItemsPerPage(limit))}
                />
            </div>

            {/* Edit Modal */}
            {showModal && editingProject && (
                <ProductEdit
                    project={editingProject}
                    formData={formData}
                    onFormDataChange={setFormData}
                    onSave={handleSaveProject}
                    onCancel={() => setShowModal(false)}
                />
            )}

            {/* Bulk Update Modal (Keeping inline for now as it's specific, or could be extracted too but sticking to plan) */}
            {/* User asked for productfilter, productview, producttable. I did those + ProductEdit. 
                I will leave BulkUpdate inline or nice to have? 
                The plan didn't explicitly say "ProductBulkUpdate". I'll leave it inline for simplicity to match request strictly unless I want to be proactive.
                Actually, the user said "like that please do taht". 
                I'll leave it inline to not over-engineer right now, as it wasn't explicitly requested and I'm already adding Edit/Types.
            */}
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
                                    dispatch(setSelectedProjects([]));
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
                <ProductView
                    project={viewingProject}
                    onClose={() => setShowViewModal(false)}
                />
            )}
        </div>
    );
}