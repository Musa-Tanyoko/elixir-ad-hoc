import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { useAdminData } from '../../hooks/useAdminData';
import { Project, ProjectStatus, ProjectService } from '../../services/projects';
import { ProjectApprovalDialog } from '../../components/admin/ProjectApprovalDialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../../components/ui/dialog';
import { Textarea } from '../../components/ui/textarea';
import { useAuth } from '../../context/AuthContext';

interface ProjectWithProgress extends Project {
    developmentProgress?: {
        totalFeatures: number;
        completedFeatures: number;
        lastActivity: Timestamp;
        lastActivityBy: string;
    } | null;
}
import { Timestamp } from 'firebase/firestore';
import { Badge } from '../../components/ui/badge';
import { format } from 'date-fns';
import { LoadingSpinner } from '../../components/ui/loading-spinner';

export default function AdminLanding() {
    const { signOut } = useAdminAuth();
    const { projects: rawProjects, loading, error } = useAdminData();
    const projects = rawProjects as unknown as ProjectWithProgress[];
    const navigate = useNavigate();
    const { user } = useAuth();

    // Approval dialog state
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [showApprovalDialog, setShowApprovalDialog] = useState(false);
    const [showDenyDialog, setShowDenyDialog] = useState(false);
    const [denialReason, setDenialReason] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleProjectClick = (projectId: string) => {
        navigate(`/admin/projects/${projectId}`);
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
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen w-full relative">
            <div className="container mx-auto px-4 py-8">
                {/* Header Section */}
                <div className="bg-white/10 backdrop-blur-md backdrop-filter border border-white/20 rounded-xl p-8 mb-8">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-4xl font-bold text-white mb-2">HYTEL Admin Dashboard</h1>
                            <p className="text-white/70">Manage all projects and client requests</p>
                        </div>
                        <div className="flex items-center space-x-4">
                            <Button
                                variant="secondary"
                                onClick={signOut}
                                className="bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30"
                            >
                                Logout
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Stats Overview */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                        <h3 className="text-lg font-semibold text-white mb-1">Total Projects</h3>
                        <p className="text-3xl font-bold text-white">{projects.length}</p>
                    </div>
                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                        <h3 className="text-lg font-semibold text-white mb-1">Pending Review</h3>
                        <p className="text-3xl font-bold text-yellow-300">
                            {projects.filter(p => p.status === 'pending').length}
                        </p>
                    </div>
                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                        <h3 className="text-lg font-semibold text-white mb-1">In Development</h3>
                        <p className="text-3xl font-bold text-purple-300">
                            {projects.filter(p => p.status === 'development').length}
                        </p>
                    </div>
                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                        <h3 className="text-lg font-semibold text-white mb-1">Completed</h3>
                        <p className="text-3xl font-bold text-emerald-300">
                            {projects.filter(p => p.status === 'completed').length}
                        </p>
                    </div>
                </div>

                {/* Content Section */}
                {loading ? (
                    <div className="flex justify-center items-center min-h-[400px]">
                        <LoadingSpinner />
                    </div>
                ) : error ? (
                    <div className="bg-rose-500/20 backdrop-blur-md border border-rose-500/30 text-rose-300 px-6 py-4 rounded-xl" role="alert">
                        <p className="font-bold">Error Loading Projects</p>
                        <p className="text-sm">{error}</p>
                    </div>
                ) : projects.length === 0 ? (
                    <div className="bg-blue-500/20 backdrop-blur-md border border-blue-500/30 text-blue-300 px-6 py-4 rounded-xl">
                        <p className="font-bold">No Projects Found</p>
                        <p className="text-sm">There are currently no projects in the system.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {projects.map((project) => (
                            <div
                                key={project.id}
                                onClick={() => handleProjectClick(project.id)}
                                className="cursor-pointer"
                            >
                                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all duration-300">
                                    <div className="flex justify-between items-start mb-4">
                                        <h3 className="text-xl font-semibold text-white">
                                            {project.name || 'Untitled Project'}
                                        </h3>
                                        <Badge className={ProjectService.getStatusColor(project.status)}>
                                            {ProjectService.getStatusLabel(project.status)}
                                        </Badge>
                                    </div>
                                    <div className="space-y-4">
                                        <div>
                                            <p className="text-white/70">Client: {project.clientName}</p>
                                            <p className="text-sm text-white/50 mt-1">
                                                Created: {format(project.createdAt.toDate(), 'PPP')}
                                            </p>
                                            {project.updatedAt && (
                                                <p className="text-sm text-white/50">
                                                    Last updated: {format(project.updatedAt.toDate(), 'PPP')}
                                                </p>
                                            )}
                                        </div>
                                        <p className="text-white/70 line-clamp-2">{project.description}</p>

                                        {/* Team Info */}
                                        <div>
                                            <p className="text-sm font-medium text-white/70 mb-2">Team</p>
                                            <div className="flex flex-wrap gap-2">
                                                {project.assignedDesigner ? (
                                                    <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30">
                                                        Designer Assigned
                                                    </Badge>
                                                ) : (
                                                    <Badge className="bg-white/10 text-white/50 border-white/20">
                                                        Unassigned Designer
                                                    </Badge>
                                                )}
                                                {(project.assignedTeam?.length || 0) > 0 ? (
                                                    <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30">
                                                        {project.assignedTeam?.length} Developer{(project.assignedTeam?.length || 0) > 1 ? 's' : ''} Assigned
                                                    </Badge>
                                                ) : (
                                                    <Badge className="bg-white/10 text-white/50 border-white/20">
                                                        Unassigned Developers
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>

                                        {/* Development Progress */}
                                        {project.status === 'development' && project.developmentProgress && (
                                            <div className="pt-4 border-t border-white/10">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-purple-500/50"
                                                            style={{
                                                                width: `${(project.developmentProgress.completedFeatures / project.developmentProgress.totalFeatures) * 100}%`
                                                            }}
                                                        />
                                                    </div>
                                                    <span className="text-white/50">
                                                        {project.developmentProgress.completedFeatures}/{project.developmentProgress.totalFeatures} features
                                                    </span>
                                                </div>
                                                {project.developmentProgress.lastActivity && (
                                                    <p className="text-sm text-white/50">
                                                        Last activity: {format(project.developmentProgress.lastActivity.toDate(), 'PPp')}
                                                    </p>
                                                )}
                                            </div>
                                        )}

                                        {/* Denial Reason */}
                                        {project.status === 'denied' && project.denialReason && (
                                            <div className="pt-4 border-t border-white/10">
                                                <p className="text-sm font-medium text-rose-300 mb-1">Denial Reason:</p>
                                                <p className="text-white/70">{project.denialReason}</p>
                                            </div>
                                        )}

                                        {/* Action Buttons */}
                                        <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row gap-2">
                                            {project.status === 'pending' ? (
                                                <>
                                                    <Button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleApprove(project);
                                                        }}
                                                        className="flex-1 bg-emerald-500/20 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/30"
                                                    >
                                                        Approve
                                                    </Button>
                                                    <Button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleDeny(project);
                                                        }}
                                                        className="flex-1 bg-rose-500/20 text-rose-300 border-rose-500/30 hover:bg-rose-500/30"
                                                    >
                                                        Deny
                                                    </Button>
                                                </>
                                            ) : (
                                                <>
                                                    <Button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleProjectClick(project.id);
                                                        }}
                                                        className="flex-1 bg-white/20 text-white hover:bg-white/30"
                                                    >
                                                        View Details
                                                    </Button>
                                                    {project.status === 'development' && (
                                                        <Button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleProjectClick(project.id);
                                                            }}
                                                            className="flex-1 bg-purple-500/20 text-purple-300 border-purple-500/30 hover:bg-purple-500/30"
                                                        >
                                                            View Progress
                                                        </Button>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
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

            {/* Denial Dialog */}
            <Dialog open={showDenyDialog} onOpenChange={setShowDenyDialog}>
                <DialogContent className="!bg-gradient-to-br !from-[#11072a]/95 !to-[#6e0376]/95 backdrop-blur-xl border-white/20 text-white shadow-2xl max-w-md">
                    <DialogHeader>
                        <DialogTitle>Deny Project</DialogTitle>
                        <DialogDescription>
                            Please provide a reason for denying this project.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <Textarea
                            placeholder="Enter reason for denial..."
                            value={denialReason}
                            onChange={(e) => setDenialReason(e.target.value)}
                            className="bg-white/5 text-white border-white/10 focus:border-white/20"
                            rows={4}
                        />
                    </div>

                    <DialogFooter>
                        <Button
                            variant="ghost"
                            onClick={() => {
                                setShowDenyDialog(false);
                                setSelectedProject(null);
                                setDenialReason('');
                            }}
                            className="bg-white/5 text-white/70 hover:text-white hover:bg-white/10"
                            disabled={isSubmitting}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleDenyConfirm}
                            disabled={!denialReason.trim() || isSubmitting}
                            className="bg-rose-500/20 text-rose-300 border-rose-500/30 hover:bg-rose-500/30"
                        >
                            {isSubmitting ? 'Denying...' : 'Deny Project'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}