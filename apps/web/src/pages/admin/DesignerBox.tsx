import { useState, useEffect } from 'react';
import { DesignService, DesignTask, DesignTaskStatus } from '../../services/design';
import { ProjectService } from '../../services/projects';
import { LoadingSpinner } from '../../components/ui/loading-spinner';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { format } from 'date-fns';
import { useAuth } from '../../context/AuthContext';
import { FirestoreError } from 'firebase/firestore';

export default function DesignerBox() {
    const { user } = useAuth();
    const [tasks, setTasks] = useState<DesignTask[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedTask, setSelectedTask] = useState<DesignTask | null>(null);
    const [uploadingMockup, setUploadingMockup] = useState(false);

    useEffect(() => {
        if (!user) {
            console.log('DesignerBox: No user found');
            return;
        }

        console.log('DesignerBox: Setting up tasks subscription for user:', {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName
        });
        
        // Subscribe to tasks for the current user
        // We'll try both the user UID and any team member IDs that might match
        const unsubscribe = DesignService.subscribeToTasksForUser(
            user.uid,
            (updatedTasks: DesignTask[]) => {
                console.log('DesignerBox: Received tasks update:', {
                    count: updatedTasks.length,
                    tasks: updatedTasks.map(t => ({ id: t.id, projectTitle: t.projectTitle, designerId: t.designerId }))
                });
                setTasks(updatedTasks);
                setLoading(false);
            },
            (error: FirestoreError) => {
                console.error('DesignerBox: Error subscribing to tasks:', error);
                setError(error.message);
                setLoading(false);
            }
        );

        return () => {
            console.log('DesignerBox: Cleaning up subscription');
            unsubscribe();
        };
    }, [user]);

    const handleMockupUpload = async (taskId: string, file: File) => {
        if (!user) return;

        setUploadingMockup(true);
        try {
            await DesignService.uploadMockup(taskId, file);
        } catch (error) {
            console.error('Error uploading mockup:', error);
            setError('Failed to upload mockup');
        } finally {
            setUploadingMockup(false);
        }
    };

    const handleStatusUpdate = async (taskId: string, newStatus: DesignTaskStatus) => {
        try {
            await DesignService.updateTaskStatus(taskId, newStatus);
        } catch (error) {
            console.error('Error updating task status:', error);
            setError('Failed to update task status');
        }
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
            <div className="p-6">
                <div className="bg-rose-500/20 backdrop-blur-md border border-rose-500/30 text-rose-300 px-6 py-4 rounded-xl">
                    <p className="font-bold">Error Loading Design Tasks</p>
                    <p className="text-sm">{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6">
            {/* Header */}
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-6 mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Designer Box</h1>
                <p className="text-white/70">Manage design tasks and upload mockups</p>
            </div>

            {/* Tasks Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tasks.length === 0 ? (
                    <div className="col-span-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
                        <div className="text-center mb-6">
                            <p className="text-white/50">No design tasks found</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-white/10 rounded-xl p-6">
                                <h3 className="text-xl font-semibold text-white mb-4">Project Status</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-white/70">In Development</span>
                                        <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30">
                                            {tasks.filter(t => t.projectStatus === 'development').length}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-white/70">Approved</span>
                                        <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30">
                                            {tasks.filter(t => t.projectStatus === 'approved').length}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-white/70">Completed</span>
                                        <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30">
                                            {tasks.filter(t => t.status === 'completed').length}
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white/10 rounded-xl p-6">
                                <h3 className="text-xl font-semibold text-white mb-4">Quick Actions</h3>
                                <div className="space-y-4">
                                    <Button
                                        className="w-full bg-indigo-500/20 text-indigo-200 hover:bg-indigo-500/30"
                                        onClick={() => window.location.href = '/admin/projects'}
                                    >
                                        View All Projects
                                    </Button>
                                    <Button
                                        className="w-full bg-purple-500/20 text-purple-200 hover:bg-purple-500/30"
                                        onClick={() => window.location.href = '/admin/feedback'}
                                    >
                                        View Feedback
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    tasks.map((task) => (
                        <div
                            key={task.id}
                            className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-xl font-semibold text-white">
                                    {task.projectTitle}
                                </h3>
                                <Badge className={DesignService.getStatusColor(task.status)}>
                                    {DesignService.getStatusLabel(task.status)}
                                </Badge>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <h4 className="font-medium text-white mb-2">Requirements</h4>
                                    <p className="text-white/70">{task.requirements}</p>
                                </div>

                                {task.mockups && task.mockups.length > 0 && (
                                    <div>
                                        <h4 className="font-medium text-white mb-2">Uploaded Mockups</h4>
                                        <div className="space-y-2">
                                            {task.mockups.map((mockup, index) => (
                                                <a
                                                    key={index}
                                                    href={mockup.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="block bg-white/10 rounded-lg p-3 hover:bg-white/20 transition-colors"
                                                >
                                                    <p className="text-white/70 text-sm">
                                                        Version {mockup.version} - {format(mockup.uploadedAt.toDate(), 'PPp')}
                                                    </p>
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {task.feedback && (
                                    <div>
                                        <h4 className="font-medium text-white mb-2">Client Feedback</h4>
                                        <div className="bg-white/10 rounded-lg p-3">
                                            <p className="text-white/70">{task.feedback}</p>
                                            {task.feedbackDate && (
                                                <p className="text-sm text-white/50 mt-2">
                                                    Received: {format(task.feedbackDate.toDate(), 'PPp')}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )}

                                <div className="pt-4 border-t border-white/10">
                                    <div className="flex items-center justify-between">
                                        <Input
                                            type="file"
                                            accept="image/*,.pdf"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                if (file) {
                                                    handleMockupUpload(task.id, file);
                                                }
                                            }}
                                            disabled={uploadingMockup}
                                            className="flex-1 mr-2"
                                        />
                                        <Button
                                            onClick={() => handleStatusUpdate(task.id, 'completed')}
                                            disabled={task.status === 'completed'}
                                            className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/30"
                                        >
                                            Mark Complete
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}