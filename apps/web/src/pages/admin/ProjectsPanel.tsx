import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProjectService, Project, ProjectStatus } from '../../services/projects';
import { LoadingSpinner } from '../../components/ui/loading-spinner';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { format } from 'date-fns';
import { Timestamp } from 'firebase/firestore';
import { ProjectApprovalDialog } from '../../components/admin/ProjectApprovalDialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../../components/ui/dialog';
import { Textarea } from '../../components/ui/textarea';
import { useAuth } from '../../context/AuthContext';

export default function ProjectsPanel() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedStatus, setSelectedStatus] = useState<ProjectStatus | 'all'>('all');
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [showApprovalDialog, setShowApprovalDialog] = useState(false);
    const [showDenyDialog, setShowDenyDialog] = useState(false);
    const [denialReason, setDenialReason] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();
    const { user } = useAuth();

    useEffect(() => {
        console.log('ProjectsPanel: Setting up subscription');
        const unsubscribe = ProjectService.subscribeToProjects(
            (updatedProjects) => {
                console.log('ProjectsPanel: Received projects update:', updatedProjects.length);
                setProjects(updatedProjects);
                setLoading(false);
            },
            (error) => {
                console.error('ProjectsPanel: Error subscribing to projects:', error);
                setError(error.message);
                setLoading(false);
            }
        );

        return () => {
            console.log('ProjectsPanel: Cleaning up subscription');
            unsubscribe();
        };
    }, []);

    const handleProjectClick = (project: Project) => {
        navigate(`/admin/projects/${project.id}`);
    };

    const handleApprove = (project: Project) => {
        setSelectedProject(project);
        setShowApprovalDialog(true);
    };

    const handleDeny = (project: Project) => {
        setSelectedProject(project);
        setShowDenyDialog(true);
    };

    const handleDenyConfirm = async () => {
        if (!selectedProject || !user) return;

        setIsSubmitting(true);
        try {
            await ProjectService.denyProject(selectedProject.id, {
                denierId: user.uid,
                reason: denialReason
            });
            setShowDenyDialog(false);
            setSelectedProject(null);
            setDenialReason('');
        } catch (error) {
            console.error('Error denying project:', error);
            setError('Failed to deny project. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    // Filter out projects without valid status
    const validProjects = projects.filter(p => p.status && ['pending', 'development', 'completed', 'denied'].includes(p.status));

    // Filter projects based on selected status
    const filteredProjects = selectedStatus === 'all'
        ? validProjects
        : validProjects.filter(project => project.status === selectedStatus);

    // Calculate project statistics
    const projectStats = {
        total: validProjects.length,
        pending: validProjects.filter(p => p.status === 'pending').length,
        development: validProjects.filter(p => p.status === 'development').length,
        completed: validProjects.filter(p => p.status === 'completed').length,
        denied: validProjects.filter(p => p.status === 'denied').length
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[400px]">
                <LoadingSpinner />
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-3 sm:p-4 md:p-6">
                <div className="bg-rose-500/20 backdrop-blur-md border border-rose-500/30 text-rose-300 px-6 py-4 rounded-xl">
                    <p className="font-bold">Error Loading Projects</p>
                    <p className="text-sm">{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6">
            {/* Header */}
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-6 mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Project Management</h1>
                <p className="text-white/70">View and manage all projects</p>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                    <h3 className="text-lg font-semibold text-white mb-1">Total Projects</h3>
                    <p className="text-3xl font-bold text-white">{projectStats.total}</p>
                </div>
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                    <h3 className="text-lg font-semibold text-white mb-1">Pending Review</h3>
                    <p className="text-3xl font-bold text-yellow-300">{projectStats.pending}</p>
                </div>
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                    <h3 className="text-lg font-semibold text-white mb-1">In Development</h3>
                    <p className="text-3xl font-bold text-purple-300">{projectStats.development}</p>
                </div>
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                    <h3 className="text-lg font-semibold text-white mb-1">Completed</h3>
                    <p className="text-3xl font-bold text-emerald-300">{projectStats.completed}</p>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2 mb-4 sm:mb-6">
                {['all', 'pending', 'development', 'completed', 'denied'].map((status) => (
                    <Button
                        key={status}
                        onClick={() => setSelectedStatus(status as ProjectStatus | 'all')}
                        className={`${selectedStatus === status
                            ? 'bg-white/20 text-white'
                            : 'bg-white/5 text-white/70 hover:bg-white/10'
                            }`}
                    >
                        {status === 'all' ? 'All Projects' : ProjectService.getStatusLabel(status as ProjectStatus)}
                    </Button>
                ))}
            </div>

            {/* Projects Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
                {filteredProjects.length === 0 ? (
                    <div className="col-span-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
                        <div className="text-center mb-6">
                            <p className="text-white/50">No {selectedStatus === 'all' ? '' : selectedStatus} projects found</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-white/10 rounded-xl p-6">
                                <h3 className="text-xl font-semibold text-white mb-4">Project Status Overview</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-white/70">Pending Review</span>
                                        <Badge className="bg-yellow-500/20 text-yellow-300 border-yellow-500/30">
                                            {projectStats.pending}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-white/70">In Development</span>
                                        <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30">
                                            {projectStats.development}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-white/70">Completed</span>
                                        <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30">
                                            {projectStats.completed}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-white/70">Denied</span>
                                        <Badge className="bg-rose-500/20 text-rose-300 border-rose-500/30">
                                            {projectStats.denied}
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white/10 rounded-xl p-6">
                                <h3 className="text-xl font-semibold text-white mb-4">Quick Actions</h3>
                                <div className="space-y-4">
                                    <Button
                                        className="w-full bg-white/20 backdrop-blur-sm text-white hover:bg-white/30"
                                        onClick={() => setSelectedStatus('all')}
                                    >
                                        View All Projects
                                    </Button>
                                    <Button
                                        className="w-full bg-yellow-500/20 backdrop-blur-sm text-yellow-200 hover:bg-yellow-500/30"
                                        onClick={() => setSelectedStatus('pending')}
                                    >
                                        View Pending Projects
                                    </Button>
                                    <Button
                                        className="w-full bg-purple-500/20 backdrop-blur-sm text-purple-200 hover:bg-purple-500/30"
                                        onClick={() => setSelectedStatus('development')}
                                    >
                                        View Active Projects
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    filteredProjects.map((project) => {
                        // Skip projects without a valid status
                        if (!project.status || !['pending', 'development', 'completed', 'denied'].includes(project.status)) {
                            return null;
                        }

                        // Ensure all required fields have default values
                        const normalizedProject = {
                            ...project,
                            title: project.name || 'Untitled Project', // Use 'name' field from backend
                            description: project.description || 'No description provided',
                            clientName: project.clientName || 'Unknown Client',
                            createdAt: project.createdAt || Timestamp.now(),
                            updatedAt: project.updatedAt || null,
                            developmentProgress: project.developmentProgress,
                            assignedTeam: project.assignedTeam || [],
                            assignedDesigner: project.assignedDesigner,
                            demoLinks: project.demoLinks || [],
                            extendedDescription: project.extendedDescription || '',
                            attachments: project.attachments || []
                        };

                        return (
                            <div
                                key={normalizedProject.id}
                                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4 sm:p-6 hover:bg-white/10 transition-all duration-300"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <h3
                                        className="text-lg sm:text-xl font-semibold text-white hover:text-white/80 cursor-pointer line-clamp-2"
                                        onClick={() => handleProjectClick(normalizedProject)}
                                    >
                                        {normalizedProject.title}
                                    </h3>
                                    <Badge className={ProjectService.getStatusColor(normalizedProject.status)}>
                                        {ProjectService.getStatusLabel(normalizedProject.status)}
                                    </Badge>
                                </div>

                                <p className="text-white/70 mb-4 line-clamp-2">{normalizedProject.description}</p>

                                <div className="space-y-2 text-sm text-white/50">
                                    <p>Client: {normalizedProject.clientName}</p>
                                    <p>Created: {format(normalizedProject.createdAt.toDate(), 'PPP')}</p>
                                    {normalizedProject.updatedAt && (
                                        <p>Last updated: {format(normalizedProject.updatedAt.toDate(), 'PPP')}</p>
                                    )}
                                </div>


                                {/* Status and Team */}
                                <div className="mt-4 pt-4 border-t border-white/10">
                                    <div className="flex flex-col gap-4">
                                        {/* Status */}
                                        <div>
                                            <p className="text-sm font-medium text-white/70 mb-2">Status</p>
                                            <Badge className={ProjectService.getStatusColor(normalizedProject.status)}>
                                                {ProjectService.getStatusLabel(normalizedProject.status)}
                                            </Badge>
                                        </div>

                                        {/* Team */}
                                        <div>
                                            <p className="text-sm font-medium text-white/70 mb-2">Team</p>
                                            <div className="flex flex-wrap gap-2">
                                                {normalizedProject.assignedDesigner ? (
                                                    <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30">
                                                        Designer Assigned
                                                    </Badge>
                                                ) : (
                                                    <Badge className="bg-white/10 text-white/50 border-white/20">
                                                        Unassigned Designer
                                                    </Badge>
                                                )}
                                                {normalizedProject.assignedTeam.length > 0 ? (
                                                    <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30">
                                                        {normalizedProject.assignedTeam.length} Developer{normalizedProject.assignedTeam.length > 1 ? 's' : ''} Assigned
                                                    </Badge>
                                                ) : (
                                                    <Badge className="bg-white/10 text-white/50 border-white/20">
                                                        Unassigned Developers
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>

                                        {/* Development Progress */}
                                        {normalizedProject.status === 'development' && normalizedProject.developmentProgress && (
                                            <div>
                                                <p className="text-sm font-medium text-white/70 mb-2">Development Progress</p>
                                                <div className="flex items-center gap-2 mb-2">
                                                    <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-purple-500/50"
                                                            style={{
                                                                width: `${(normalizedProject.developmentProgress.completedFeatures /
                                                                    normalizedProject.developmentProgress.totalFeatures) * 100}%`
                                                            }}
                                                        />
                                                    </div>
                                                    <span className="text-white/50">
                                                        {normalizedProject.developmentProgress.completedFeatures}/
                                                        {normalizedProject.developmentProgress.totalFeatures} features
                                                    </span>
                                                </div>
                                                {normalizedProject.developmentProgress.lastActivity && (
                                                    <p className="text-sm text-white/50">
                                                        Last activity: {format(normalizedProject.developmentProgress.lastActivity.toDate(), 'PPp')}
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="mt-4 pt-4 border-t border-white/10 flex flex-col sm:flex-row gap-2">
                                    {normalizedProject.status === 'pending' ? (
                                        <>
                                            <Button
                                                onClick={() => handleApprove(normalizedProject)}
                                                className="flex-1 bg-emerald-500/20 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/30"
                                            >
                                                Approve
                                            </Button>
                                            <Button
                                                onClick={() => handleDeny(normalizedProject)}
                                                className="flex-1 bg-rose-500/20 text-rose-300 border-rose-500/30 hover:bg-rose-500/30"
                                            >
                                                Deny
                                            </Button>
                                        </>
                                    ) : (
                                        <>
                                            <Button
                                                onClick={() => handleProjectClick(normalizedProject)}
                                                className="flex-1 bg-white/20 text-white hover:bg-white/30"
                                            >
                                                View Details
                                            </Button>
                                            {normalizedProject.status === 'development' && (
                                                <Button
                                                    onClick={() => handleProjectClick(normalizedProject)}
                                                    className="flex-1 bg-purple-500/20 text-purple-300 border-purple-500/30 hover:bg-purple-500/30"
                                                >
                                                    View Progress
                                                </Button>
                                            )}
                                        </>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Approval Dialog */}
            {selectedProject && (
                <ProjectApprovalDialog
                    project={selectedProject}
                    isOpen={showApprovalDialog}
                    onClose={() => {
                        setShowApprovalDialog(false);
                        setSelectedProject(null);
                    }}
                />
            )}

            {/* Deny Dialog */}
            <Dialog open={showDenyDialog} onOpenChange={setShowDenyDialog}>
                <DialogContent className="bg-gradient-to-br from-bg-start/90 to-bg-end/90 backdrop-blur-xl border-white/10 text-white shadow-xl">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-bold text-white">Deny Project</DialogTitle>
                        <DialogDescription className="text-white/70">
                            Please provide a reason for denying this project. This will be visible to the client.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <label htmlFor="denialReason" className="text-sm font-medium text-white/70 mb-2 block">
                            Denial Reason
                        </label>
                        <Textarea
                            id="denialReason"
                            value={denialReason}
                            onChange={(e) => setDenialReason(e.target.value)}
                            placeholder="Enter reason for denial..."
                            className="min-h-[100px] bg-bg-start/20 backdrop-blur-sm border-white/10 text-white placeholder:text-white/30 focus:border-bg-end/50 focus:ring-bg-end/20"
                        />
                    </div>
                    <DialogFooter className="border-t border-white/10 pt-4">
                        <Button
                            variant="ghost"
                            onClick={() => {
                                setShowDenyDialog(false);
                                setSelectedProject(null);
                                setDenialReason('');
                            }}
                            className="text-white/70 hover:text-white hover:bg-white/10"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleDenyConfirm}
                            className="bg-rose-500/20 backdrop-blur-sm text-rose-200 hover:bg-rose-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={!denialReason.trim() || isSubmitting}
                        >
                            {isSubmitting ? 'Denying...' : 'Deny Project'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}