import { useState, useEffect } from 'react';
import { FeedbackService, Feedback } from '../../services/feedback';
import { ProjectService } from '../../services/projects';
import { LoadingSpinner } from '../../components/ui/loading-spinner';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Checkbox } from '../../components/ui/checkbox';
import { format } from 'date-fns';

type FeedbackCategory = 'dev' | 'design' | 'all';

export default function FeedbackHub() {
    const [feedback, setFeedback] = useState<Feedback[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedCategory, setSelectedCategory] = useState<FeedbackCategory>('all');

    useEffect(() => {
        console.log('FeedbackHub: Setting up feedback subscription');
        const unsubscribe = FeedbackService.subscribeToFeedback(
            'all', // Get all feedback, not project-specific
            (updatedFeedback) => {
                console.log('FeedbackHub: Received feedback update:', updatedFeedback.length);
                setFeedback(updatedFeedback);
                setLoading(false);
            },
            (error) => {
                console.error('FeedbackHub: Error subscribing to feedback:', error);
                setError(error.message);
                setLoading(false);
            }
        );

        return () => {
            console.log('FeedbackHub: Cleaning up subscription');
            unsubscribe();
        };
    }, []);

    const handleStatusUpdate = async (feedbackId: string, isResolved: boolean) => {
        try {
            await FeedbackService.updateFeedbackStatus(feedbackId, isResolved);
        } catch (error) {
            console.error('Error updating feedback status:', error);
            setError('Failed to update feedback status');
        }
    };

    const handleScheduleMeeting = async (feedbackId: string) => {
        // Implement meeting scheduling logic
        console.log('Schedule meeting for feedback:', feedbackId);
    };

    const filteredFeedback = feedback.filter(item => {
        if (selectedCategory === 'all') return true;
        return item.category === selectedCategory;
    });

    const feedbackStats = {
        total: feedback.length,
        dev: feedback.filter(f => f.category === 'dev').length,
        design: feedback.filter(f => f.category === 'design').length,
        resolved: feedback.filter(f => f.resolved).length,
        pending: feedback.filter(f => !f.resolved).length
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
                    <p className="font-bold">Error Loading Feedback</p>
                    <p className="text-sm">{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6">
            {/* Header */}
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-6 mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Feedback Hub</h1>
                <p className="text-white/70">Manage and respond to project feedback</p>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                    <h3 className="text-lg font-semibold text-white mb-1">Total Feedback</h3>
                    <p className="text-3xl font-bold text-white">{feedbackStats.total}</p>
                </div>
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                    <h3 className="text-lg font-semibold text-white mb-1">Dev Feedback</h3>
                    <p className="text-3xl font-bold text-blue-300">{feedbackStats.dev}</p>
                </div>
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                    <h3 className="text-lg font-semibold text-white mb-1">Design Feedback</h3>
                    <p className="text-3xl font-bold text-purple-300">{feedbackStats.design}</p>
                </div>
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                    <h3 className="text-lg font-semibold text-white mb-1">Resolved</h3>
                    <p className="text-3xl font-bold text-emerald-300">{feedbackStats.resolved}</p>
                </div>
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                    <h3 className="text-lg font-semibold text-white mb-1">Pending</h3>
                    <p className="text-3xl font-bold text-yellow-300">{feedbackStats.pending}</p>
                </div>
            </div>

            {/* Category Filters */}
            <div className="flex space-x-2 mb-6">
                {(['all', 'dev', 'design'] as const).map((category) => (
                    <Button
                        key={category}
                        onClick={() => setSelectedCategory(category)}
                        className={`${selectedCategory === category
                            ? 'bg-white/20 text-white'
                            : 'bg-white/5 text-white/70 hover:bg-white/10'
                            }`}
                    >
                        {category === 'all' ? 'All Feedback' : `${category.charAt(0).toUpperCase() + category.slice(1)} Feedback`}
                    </Button>
                ))}
            </div>

            {/* Feedback List */}
            <div className="space-y-4">
                {filteredFeedback.length === 0 ? (
                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6 text-center">
                        <p className="text-white/50">No feedback found</p>
                    </div>
                ) : (
                    filteredFeedback.map((item) => (
                        <div
                            key={item.id}
                            className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div>
                                    <h3 className="text-xl font-semibold text-white mb-1">
                                        {item.projectTitle}
                                    </h3>
                                    <p className="text-white/70">{item.content}</p>
                                </div>
                                <Badge
                                    className={item.category === 'dev'
                                        ? 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                                        : 'bg-purple-500/20 text-purple-300 border-purple-500/30'}
                                >
                                    {item.category === 'dev' ? 'Development' : 'Design'}
                                </Badge>
                            </div>

                            <div className="flex items-center justify-between text-sm text-white/50">
                                <div className="space-y-1">
                                    <p>From: {item.clientName}</p>
                                    <p>Submitted: {format(item.createdAt, 'PPP')}</p>
                                    {item.updatedAt && (
                                        <p>Last updated: {format(item.updatedAt, 'PPP')}</p>
                                    )}
                                </div>

                                <div className="flex items-center space-x-4">
                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id={`resolved-${item.id}`}
                                            checked={item.resolved}
                                            onCheckedChange={(checked) => {
                                                handleStatusUpdate(item.id, checked as boolean);
                                            }}
                                        />
                                        <label
                                            htmlFor={`resolved-${item.id}`}
                                            className="text-sm text-white cursor-pointer"
                                        >
                                            Resolved
                                        </label>
                                    </div>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleScheduleMeeting(item.id)}
                                    >
                                        Schedule Meeting
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}