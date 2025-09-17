// @ts-nocheck
import { useEffect, useState } from 'react';
import { useProjects } from '../../hooks/useProjects';
import { useFeedback } from '../../hooks/useFeedback';
import { useFeatures } from '../../hooks/useFeatures';
import { useContactSubmissions } from '../../hooks/useContactSubmissions';
import { LoadingSpinner } from '../../components/ui/loading-spinner';
import { Badge } from '../../components/ui/badge';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { ProjectService } from '../../services/projects';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from 'recharts';

export default function Analytics() {
    const { projects, loading: projectsLoading } = useProjects();
    const { feedback, loading: feedbackLoading } = useFeedback();
    const { features, loading: featuresLoading } = useFeatures();
    const { submissions, loading: submissionsLoading } = useContactSubmissions();

    const [projectStats, setProjectStats] = useState({
        total: 0,
        pending: 0,
        approved: 0,
        denied: 0,
        completed: 0
    });

    const [featureStats, setFeatureStats] = useState({
        total: 0,
        pending: 0,
        in_review: 0,
        approved: 0,
        changes_requested: 0
    });

    const [feedbackStats, setFeedbackStats] = useState({
        total: 0,
        pending: 0,
        in_progress: 0,
        resolved: 0,
        design: 0,
        dev: 0
    });

    const [contactStats, setContactStats] = useState({
        total: 0,
        new: 0,
        in_progress: 0,
        resolved: 0
    });

    useEffect(() => {
        // Calculate project statistics
        setProjectStats({
            total: projects.length,
            pending: projects.filter(p => p.status === 'pending_approval').length,
            approved: projects.filter(p => p.status === 'development').length,
            denied: projects.filter(p => p.status === 'denied').length,
            completed: projects.filter(p => p.status === 'completed').length
        });

        // Calculate feature statistics
        setFeatureStats({
            total: features.length,
            pending: features.filter(f => f.status === 'pending').length,
            in_review: features.filter(f => f.status === 'in_review').length,
            approved: features.filter(f => f.status === 'approved').length,
            changes_requested: features.filter(f => f.status === 'changes_requested').length
        });

        // Calculate feedback statistics
        setFeedbackStats({
            total: feedback.length,
            pending: feedback.filter(f => f.status === 'pending').length,
            in_progress: feedback.filter(f => f.status === 'in_progress').length,
            resolved: feedback.filter(f => f.status === 'resolved').length,
            design: feedback.filter(f => f.type === 'design').length,
            dev: feedback.filter(f => f.type === 'dev').length
        });

        // Calculate contact statistics
        setContactStats({
            total: submissions.length,
            new: submissions.filter(s => s.status === 'new').length,
            in_progress: submissions.filter(s => s.status === 'in_progress').length,
            resolved: submissions.filter(s => s.status === 'resolved').length
        });
    }, [projects, features, feedback, submissions]);

    if (projectsLoading || featuresLoading || feedbackLoading || submissionsLoading) {
        return (
            <div className="flex justify-center items-center min-h-[400px]">
                <LoadingSpinner />
            </div>
        );
    }

    // Get active projects (in development)
    const activeProjects = projects.filter(p => p.status === 'development');

    return (
        <div className="p-6">
            {/* Header */}
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-6 mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Analytics Dashboard</h1>
                <p className="text-white/70">Real-time statistics and insights</p>
            </div>

            {/* Active Projects Section */}
            <div className="mb-8">
                <h2 className="text-xl font-semibold text-white mb-4">Active Projects</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {activeProjects.length === 0 ? (
                        <div className="col-span-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6 text-center">
                            <p className="text-white/50">No active projects</p>
                        </div>
                    ) : (
                        activeProjects.map(project => (
                            <Link
                                key={project.id}
                                to={`/admin/projects/${project.id}`}
                                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all duration-300"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="text-lg font-semibold text-white">{project.name || 'Untitled Project'}</h3>
                                    <Badge className={ProjectService.getStatusColor(project.status)}>
                                        {ProjectService.getStatusLabel(project.status)}
                                    </Badge>
                                </div>

                                <div className="space-y-2 text-sm text-white/70">
                                    <p>Client: {project.clientName}</p>
                                    {project.developmentProgress && (
                                        <div className="flex items-center gap-2">
                                            <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-purple-500/50"
                                                    style={{
                                                        width: `${(project.developmentProgress.completedFeatures /
                                                            project.developmentProgress.totalFeatures) * 100}%`
                                                    }}
                                                />
                                            </div>
                                            <span className="text-white/50">
                                                {project.developmentProgress.completedFeatures}/
                                                {project.developmentProgress.totalFeatures} features
                                            </span>
                                        </div>
                                    )}
                                    {project.developmentProgress?.lastActivity && (
                                        <p className="text-white/50">
                                            Last activity: {format(project.developmentProgress.lastActivity.toDate(), 'PPp')}
                                        </p>
                                    )}
                                </div>

                                {/* Team */}
                                {(project.assignedTeam?.length > 0 || project.assignedDesigner) && (
                                    <div className="mt-4 pt-4 border-t border-white/10">
                                        <p className="text-sm font-medium text-white/70 mb-2">Team</p>
                                        <div className="flex flex-wrap gap-2">
                                            {project.assignedDesigner && (
                                                <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30">
                                                    Designer
                                                </Badge>
                                            )}
                                            {project.assignedTeam && (
                                                <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30">
                                                    {project.assignedTeam.length} Developers
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </Link>
                        ))
                    )}
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-white mb-2">Projects</h3>
                    <p className="text-3xl font-bold text-white mb-4">{projectStats.total}</p>
                    <div className="flex flex-wrap gap-2">
                        <Badge className="bg-yellow-500/20 text-yellow-300">
                            {projectStats.pending} Pending
                        </Badge>
                        <Badge className="bg-emerald-500/20 text-emerald-300">
                            {projectStats.approved} Active
                        </Badge>
                    </div>
                </div>

                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-white mb-2">Features</h3>
                    <p className="text-3xl font-bold text-white mb-4">{featureStats.total}</p>
                    <div className="flex flex-wrap gap-2">
                        <Badge className="bg-blue-500/20 text-blue-300">
                            {featureStats.in_review} In Review
                        </Badge>
                        <Badge className="bg-emerald-500/20 text-emerald-300">
                            {featureStats.approved} Approved
                        </Badge>
                    </div>
                </div>

                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-white mb-2">Feedback</h3>
                    <p className="text-3xl font-bold text-white mb-4">{feedbackStats.total}</p>
                    <div className="flex flex-wrap gap-2">
                        <Badge className="bg-purple-500/20 text-purple-300">
                            {feedbackStats.design} Design
                        </Badge>
                        <Badge className="bg-blue-500/20 text-blue-300">
                            {feedbackStats.dev} Development
                        </Badge>
                    </div>
                </div>

                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-white mb-2">Contact</h3>
                    <p className="text-3xl font-bold text-white mb-4">{contactStats.total}</p>
                    <div className="flex flex-wrap gap-2">
                        <Badge className="bg-yellow-500/20 text-yellow-300">
                            {contactStats.new} New
                        </Badge>
                        <Badge className="bg-emerald-500/20 text-emerald-300">
                            {contactStats.resolved} Resolved
                        </Badge>
                    </div>
                </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Project Status Distribution */}
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-white mb-4">Project Status Distribution</h3>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={[
                                        { name: 'Pending', value: projectStats.pending },
                                        { name: 'Active', value: projectStats.approved },
                                        { name: 'Denied', value: projectStats.denied },
                                        { name: 'Completed', value: projectStats.completed }
                                    ]}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                    label={({ name, percent }) =>
                                        `${name} ${(percent * 100).toFixed(0)}%`
                                    }
                                >
                                    {[
                                        { name: 'Pending', color: 'yellow' },
                                        { name: 'Active', color: 'emerald' },
                                        { name: 'Denied', color: 'rose' },
                                        { name: 'Completed', color: 'purple' }
                                    ].map((entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={`rgb(var(--${entry.color}-500) / 0.2)`}
                                            stroke={`rgb(var(--${entry.color}-500) / 0.3)`}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'rgba(23, 23, 23, 0.9)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        borderRadius: '0.5rem',
                                        color: 'white'
                                    }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Feature Progress */}
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-white mb-4">Feature Progress</h3>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={[
                                    { name: 'Pending', value: featureStats.pending },
                                    { name: 'In Review', value: featureStats.in_review },
                                    { name: 'Approved', value: featureStats.approved },
                                    { name: 'Changes', value: featureStats.changes_requested }
                                ]}
                            >
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                                <XAxis
                                    dataKey="name"
                                    stroke="rgba(255,255,255,0.5)"
                                />
                                <YAxis stroke="rgba(255,255,255,0.5)" />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'rgba(23, 23, 23, 0.9)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        borderRadius: '0.5rem',
                                        color: 'white'
                                    }}
                                />
                                <Bar dataKey="value">
                                    {[
                                        { name: 'Pending', color: 'yellow' },
                                        { name: 'In Review', color: 'blue' },
                                        { name: 'Approved', color: 'emerald' },
                                        { name: 'Changes', color: 'rose' }
                                    ].map((entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={`rgb(var(--${entry.color}-500) / 0.2)`}
                                            stroke={`rgb(var(--${entry.color}-500) / 0.3)`}
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}