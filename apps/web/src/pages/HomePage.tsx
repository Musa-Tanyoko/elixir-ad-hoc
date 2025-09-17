import { useAuth } from '../context/AuthContext';
import { useProjectContext } from '../context/ProjectContext';
import { useMemo } from 'react';

export default function HomePage() {
    const { user } = useAuth();
    const { projects } = useProjectContext();
    
    console.log('HomePage - Projects loaded:', projects.length, projects.map(p => ({ name: p.name, status: p.status })));
    
    // Determine if the user is new based on Firebase metadata
    const welcomeMessage = useMemo(() => {
        if (user?.metadata?.creationTime && user?.metadata?.lastSignInTime) {
            const creationTime = new Date(user.metadata.creationTime).getTime();
            const lastSignInTime = new Date(user.metadata.lastSignInTime).getTime();

            // If the last sign-in is within 10 seconds of creation, treat as a new user
            if (lastSignInTime - creationTime < 10000) {
                return 'Welcome';
            }
        }
        // Default to "Welcome back" for returning users or if data is unavailable
        return 'Welcome back';
    }, [user]);

    const stats = useMemo(() => {
        // Count all projects that are not "Launched" as active projects
        const activeProjects = projects.filter(p => p.status !== 'Launched').length;
        const completedTasks = projects.reduce((acc, project) =>
            acc + project.deliverables.filter(d => d.status === 'approved').length, 0
        );
        const uniqueTeamMembers = new Set(
            projects.map(p => p.owner?.name).filter(Boolean)
        ).size;

        return {
            activeProjects,
            completedTasks,
            teamMembers: uniqueTeamMembers
        };
    }, [projects]);

    const recentActivity = useMemo(() => {
        const activities: Array<{
            title: string;
            description: string;
            time: string;
            type: 'update' | 'complete' | 'new';
        }> = [];

        // Get recent deliverable updates
        projects.forEach(project => {
            project.deliverables.forEach(deliverable => {
                const updatedAt = new Date(deliverable.updatedAt);
                const now = new Date();
                const hoursDiff = Math.floor((now.getTime() - updatedAt.getTime()) / (1000 * 60 * 60));

                if (hoursDiff < 48) { // Show activities from last 48 hours
                    activities.push({
                        title: deliverable.status === 'approved' ? 'Task Completed' : 'Task Updated',
                        description: `${deliverable.title} - ${project.name}`,
                        time: hoursDiff <= 1 ? 'Just now' :
                            hoursDiff < 24 ? `${hoursDiff} hours ago` :
                                '1 day ago',
                        type: deliverable.status === 'approved' ? 'complete' : 'update'
                    });
                }
            });
        });

        // Sort by most recent
        activities.sort((a, b) => {
            const timeA = a.time === 'Just now' ? 0 : parseInt(a.time.split(' ')[0]);
            const timeB = b.time === 'Just now' ? 0 : parseInt(b.time.split(' ')[0]);
            return timeA - timeB;
        });

        return activities.slice(0, 3); // Return only the 3 most recent activities
    }, [projects]);

    return (
        <div className="p-8">
            <div className="max-w-7xl mx-auto">
                {/* Welcome Section */}
                <div className="bg-white/10 backdrop-blur-md backdrop-filter border border-white/20 rounded-xl p-8 mb-8">
                    <div>
                        <h1 className="text-4xl font-bold text-white mb-2">
                            {welcomeMessage}, {user?.displayName || 'User'}
                        </h1>
                        <p className="text-white/70">
                            Here's what's happening with your projects today
                        </p>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    {[
                        { label: 'Active Projects', value: stats.activeProjects.toString() },
                        { label: 'Completed Tasks', value: stats.completedTasks.toString() },
                        { label: 'Team Members', value: stats.teamMembers.toString() },
                    ].map((stat, index) => (
                        <div
                            key={index}
                            className="bg-white/10 backdrop-blur-md backdrop-filter border border-white/20 rounded-xl p-6"
                        >
                            <h3 className="text-lg font-medium text-white/70 mb-2">{stat.label}</h3>
                            <p className="text-3xl font-bold text-white">{stat.value}</p>
                        </div>
                    ))}
                </div>

                {/* Recent Activity */}
                <div className="bg-white/10 backdrop-blur-md backdrop-filter border border-white/20 rounded-xl p-8">
                    <h2 className="text-2xl font-bold text-white mb-6">Recent Activity</h2>
                    <div className="space-y-4">
                        {recentActivity.length > 0 ? (
                            recentActivity.map((activity, index) => (
                                <div
                                    key={index}
                                    className="flex items-center space-x-4 p-4 bg-white/5 rounded-lg border border-white/10"
                                >
                                    <div className="flex-1">
                                        <h3 className="text-white font-medium">{activity.title}</h3>
                                        <p className="text-white/70 text-sm">{activity.description}</p>
                                    </div>
                                    <span className="text-white/50 text-sm">{activity.time}</span>
                                </div>
                            ))
                        ) : (
                            <div className="text-center text-white/50 py-8">
                                No recent activity to display
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}