// @ts-nocheck
import { useAdminData } from '../../hooks/useAdminData';
import { LoadingSpinner } from '../../components/ui/loading-spinner';
import { Badge } from '../../components/ui/badge';

export default function AnalyticsPanel() {
    const { projects, loading, error } = useAdminData();

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[400px]">
                <LoadingSpinner />
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6">
                <div className="bg-rose-500/20 backdrop-blur-md border border-rose-500/30 text-rose-300 px-6 py-4 rounded-xl">
                    <p className="font-bold">Error Loading Analytics</p>
                    <p className="text-sm">{error}</p>
                </div>
            </div>
        );
    }

    // Calculate analytics with correct status mapping
    const totalProjects = projects.length;
    const projectsByStatus = projects.reduce((acc, project) => {
        // Map submitted to pending
        const status = project.status === 'submitted' ? 'pending' : project.status;
        acc[status] = (acc[status] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    // Calculate active projects (approved + development)
    const activeProjects = (projectsByStatus.development || 0);

    return (
        <div className="p-6">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-6 mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Analytics Dashboard</h1>
                <p className="text-white/70">Project metrics and insights</p>
            </div>

            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-white mb-2">Total Projects</h3>
                    <p className="text-3xl font-bold text-white">{totalProjects}</p>
                </div>
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-white mb-2">Active Projects</h3>
                    <p className="text-3xl font-bold text-white">{activeProjects}</p>
                </div>
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-white mb-2">Completed Projects</h3>
                    <p className="text-3xl font-bold text-white">{projectsByStatus.completed || 0}</p>
                </div>
            </div>

            {/* Project Status Breakdown */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
                <h2 className="text-xl font-semibold text-white mb-4">Project Status Breakdown</h2>
                <div className="space-y-4">
                    {Object.entries(projectsByStatus).map(([status, count]) => (
                        <div key={status} className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                                <Badge className={getStatusColor(status)}>
                                    {status.replace('_', ' ')}
                                </Badge>
                                <span className="text-white/70">{count} projects</span>
                            </div>
                            <div className="w-1/2 bg-white/10 rounded-full h-2">
                                <div
                                    className={`${getStatusColor(status)} h-2 rounded-full`}
                                    style={{ width: `${(count / totalProjects) * 100}%` }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

function getStatusColor(status: string) {
    const colors = {
        pending: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
        development: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
        completed: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
        denied: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
    } as const;
    return colors[status as keyof typeof colors] || colors.pending;
}
