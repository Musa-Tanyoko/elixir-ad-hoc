// @ts-nocheck
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ProjectService, Project } from '../../services/projects';
import { TeamService, TeamMember } from '../../services/team';
import { LoadingSpinner } from '../../components/ui/loading-spinner';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { format } from 'date-fns';
import { useAuth } from '../../context/AuthContext';

export default function ProjectDetailPage() {
    const { projectId } = useParams();
    const [project, setProject] = useState<Project | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState({
        title: '',
        description: '',
        estimate: '',
        demoUrl: ''
    });
    const { user } = useAuth();

    useEffect(() => {
        if (!projectId) return;

        const unsubscribeProject = ProjectService.subscribeToProject(
            projectId,
            (project) => {
                setProject(project);
                setLoading(false);
            },
            (error) => {
                console.error('Error fetching project:', error);
                setError('Failed to load project details');
                setLoading(false);
            }
        );

        const unsubscribeTeam = TeamService.subscribeToTeamMembers(
            (members) => setTeamMembers(members),
            (error) => console.error('Error fetching team members:', error)
        );

        return () => {
            unsubscribeProject();
            unsubscribeTeam();
        };
    }, [projectId]);

    const handleAddFeature = async () => {
        if (!projectId || !user) return;

        try {
            await ProjectService.addFeature(projectId, {
                title: editData.title,
                description: editData.description,
                approvedBy: user.email || user.uid,
                estimate: editData.estimate,
                demoUrl: editData.demoUrl
            });

            setEditData({ title: '', description: '', estimate: '', demoUrl: '' });
            setIsEditing(false);
        } catch (error) {
            console.error('Error adding feature:', error);
            setError(error instanceof Error ? error.message : 'Failed to add feature');
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[400px]">
                <LoadingSpinner />
            </div>
        );
    }

    if (error || !project) {
        return (
            <div className="p-6">
                <div className="bg-rose-500/20 backdrop-blur-md border border-rose-500/30 text-rose-300 px-6 py-4 rounded-xl">
                    <p className="font-bold">Error Loading Project</p>
                    <p className="text-sm">{error || 'Project not found'}</p>
                </div>
            </div>
        );
    }

    const getTeamMemberName = (id: string) => {
        const member = teamMembers.find(m => m.id === id);
        return member ? member.name : 'Unknown Member';
    };

    return (
        <div className="p-6">
            {/* Header */}
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-6 mb-8">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold text-white mb-2">{project.name || 'Untitled Project'}</h1>
                        <p className="text-white/70">{project.description}</p>
                    </div>
                    <Badge className={ProjectService.getStatusColor(project.status)}>
                        {ProjectService.getStatusLabel(project.status)}
                    </Badge>
                </div>
            </div>

            {/* Project Details */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Project Info */}
                <div className="space-y-6">
                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
                        <h2 className="text-xl font-semibold text-white mb-4">Project Information</h2>
                        <div className="space-y-3">
                            <p><span className="text-white/50">Client:</span> <span className="text-white">{project.clientName}</span></p>
                            <p><span className="text-white/50">Created:</span> <span className="text-white">{format(project.createdAt.toDate(), 'PPP')}</span></p>
                            {project.updatedAt && (
                                <p><span className="text-white/50">Last Updated:</span> <span className="text-white">{format(project.updatedAt.toDate(), 'PPP')}</span></p>
                            )}
                        </div>
                    </div>

                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
                        <h2 className="text-xl font-semibold text-white mb-4">Team</h2>
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-sm font-medium text-white/70 mb-2">Designer</h3>
                                {project.assignedDesigner ? (
                                    <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30">
                                        {getTeamMemberName(project.assignedDesigner)}
                                    </Badge>
                                ) : (
                                    <Badge className="bg-white/10 text-white/50 border-white/20">
                                        No Designer Assigned
                                    </Badge>
                                )}
                            </div>
                            <div>
                                <h3 className="text-sm font-medium text-white/70 mb-2">Developers</h3>
                                <div className="flex flex-wrap gap-2">
                                    {project.assignedTeam?.length > 0 ? (
                                        project.assignedTeam.map((id: string) => (
                                            <Badge key={id} className="bg-blue-500/20 text-blue-300 border-blue-500/30">
                                                {getTeamMemberName(id)}
                                            </Badge>
                                        ))
                                    ) : (
                                        <Badge className="bg-white/10 text-white/50 border-white/20">
                                            No Developers Assigned
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {project.status === 'denied' && (
                        <div className="bg-rose-500/10 backdrop-blur-xl border border-rose-500/20 rounded-xl p-6">
                            <h2 className="text-xl font-semibold text-rose-200 mb-4">Denial Reason</h2>
                            <p className="text-rose-100/80">{project.denialReason}</p>
                        </div>
                    )}
                </div>

                {/* Right Column - Features */}
                {project.status !== 'denied' && (
                    <div className="lg:col-span-2">
                        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-semibold text-white">Features & Progress</h2>
                                {(project.status === 'development' || project.status === 'approved') && (
                                    <Button
                                        onClick={() => setIsEditing(true)}
                                        className="bg-white/20 text-white hover:bg-white/30"
                                    >
                                        Add Feature
                                    </Button>
                                )}
                            </div>

                            {isEditing && (
                                <div className="mb-6 bg-white/5 rounded-xl p-4 space-y-4">
                                    <div>
                                        <label className="text-sm font-medium text-white/70 mb-2 block">
                                            Feature Title
                                        </label>
                                        <Input
                                            value={editData.title}
                                            onChange={(e) => setEditData(prev => ({ ...prev, title: e.target.value }))}
                                            className="!bg-[#000000]/70 !text-white !placeholder-white/60 backdrop-blur-sm border-white/20 focus:border-white/40 focus:ring-white/40"
                                            placeholder="Enter feature title"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-white/70 mb-2 block">
                                            Description
                                        </label>
                                        <Textarea
                                            value={editData.description}
                                            onChange={(e) => setEditData(prev => ({ ...prev, description: e.target.value }))}
                                            className="!bg-[#000000]/70 !text-white !placeholder-white/60 backdrop-blur-sm border-white/20 focus:border-white/40 focus:ring-white/40"
                                            placeholder="Describe the feature"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-white/70 mb-2 block">
                                            Estimated Time
                                        </label>
                                        <Input
                                            value={editData.estimate}
                                            onChange={(e) => setEditData(prev => ({ ...prev, estimate: e.target.value }))}
                                            className="!bg-[#000000]/70 !text-white !placeholder-white/60 backdrop-blur-sm border-white/20 focus:border-white/40 focus:ring-white/40"
                                            placeholder="e.g., 2 weeks"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-white/70 mb-2 block">
                                            Demo URL (Optional)
                                        </label>
                                        <Input
                                            type="url"
                                            value={editData.demoUrl}
                                            onChange={(e) => setEditData(prev => ({ ...prev, demoUrl: e.target.value }))}
                                            className="!bg-[#000000]/70 !text-white !placeholder-white/60 backdrop-blur-sm border-white/20 focus:border-white/40 focus:ring-white/40"
                                            placeholder="https://example.com/demo"
                                        />
                                    </div>
                                    <div className="flex justify-end gap-2">
                                        <Button
                                            variant="ghost"
                                            onClick={() => {
                                                setIsEditing(false);
                                                setEditData({ title: '', description: '', estimate: '', demoUrl: '' });
                                            }}
                                            className="text-white/70 hover:text-white hover:bg-white/10"
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            onClick={handleAddFeature}
                                            className="bg-white/20 text-white hover:bg-white/30"
                                            disabled={!editData.title || !editData.description}
                                        >
                                            Add Feature
                                        </Button>
                                    </div>
                                </div>
                            )}

                            <div className="space-y-6">
                                {project.features?.length > 0 ? (
                                    <>
                                        {/* Overall Progress */}
                                        <div className="bg-white/5 rounded-xl p-4 space-y-3">
                                            <div className="flex items-center justify-between mb-2">
                                                <h3 className="font-medium text-white">Overall Progress</h3>
                                                <span className="text-white/70">
                                                    {project.features.filter(f => f.status === 'completed').length} / {project.features.length} Features
                                                </span>
                                            </div>
                                            <div className="w-full bg-black/20 rounded-full h-3">
                                                <div
                                                    className="h-3 rounded-full bg-emerald-500 transition-all duration-300"
                                                    style={{
                                                        width: `${(project.features.filter(f => f.status === 'completed').length / project.features.length) * 100}%`
                                                    }}
                                                />
                                            </div>
                                        </div>

                                        {/* Features List */}
                                        {project.features.map((feature) => (
                                            <div key={feature.id} className="bg-white/5 rounded-xl p-4 space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <h3 className="font-medium text-white">{feature.title}</h3>
                                                    <Badge className={`${feature.status === 'completed' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' :
                                                        feature.status === 'in-progress' ? 'bg-blue-500/20 text-blue-300 border-blue-500/30' :
                                                            'bg-yellow-500/20 text-yellow-300 border-yellow-500/30'
                                                        }`}>
                                                        {feature.status.charAt(0).toUpperCase() + feature.status.slice(1)}
                                                    </Badge>
                                                </div>
                                                <p className="text-white/70">{feature.description}</p>
                                                <div className="flex flex-wrap gap-4 text-sm">
                                                    {feature.approvedBy && (
                                                        <span className="text-white/50">
                                                            Approved by: <span className="text-white">{feature.approvedBy}</span>
                                                        </span>
                                                    )}
                                                    {feature.estimate && (
                                                        <span className="text-white/50">
                                                            Estimate: <span className="text-white">{feature.estimate}</span>
                                                        </span>
                                                    )}
                                                </div>
                                                {feature.rejectionReason && (
                                                    <div className="mt-2 p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg">
                                                        <p className="text-rose-200 text-sm">
                                                            Rejection reason: {feature.rejectionReason}
                                                        </p>
                                                    </div>
                                                )}
                                                <div className="w-full bg-black/20 rounded-full h-2">
                                                    <div
                                                        className={`h-2 rounded-full transition-all duration-300 ${feature.status === 'completed' ? 'bg-emerald-500' :
                                                            feature.status === 'in-progress' ? 'bg-blue-500' :
                                                                'bg-yellow-500'
                                                            }`}
                                                        style={{ width: `${feature.progress}%` }}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </>
                                ) : (
                                    <div className="text-center py-8">
                                        <p className="text-white/50">No features added yet</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
