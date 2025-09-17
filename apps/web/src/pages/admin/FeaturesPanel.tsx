import { useState } from 'react';
import { useFeatures } from '../../hooks/useFeatures';
import { FeatureService } from '../../services/features';
import { LoadingSpinner } from '../../components/ui/loading-spinner';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { format } from 'date-fns';
import { Link, ExternalLink, MessageSquare, CheckCircle, XCircle } from 'lucide-react';

export default function FeaturesPanel() {
    const { features, loading, error } = useFeatures();
    const [selectedFeature, setSelectedFeature] = useState<string | null>(null);
    const [isAddingDemo, setIsAddingDemo] = useState(false);
    const [demoData, setDemoData] = useState({
        url: '',
        description: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleAddDemo = async (featureId: string) => {
        if (!demoData.url.trim()) return;

        try {
            setIsSubmitting(true);
            await FeatureService.addDemoLink(featureId, {
                url: demoData.url,
                description: demoData.description
            });

            setDemoData({ url: '', description: '' });
            setIsAddingDemo(false);
        } catch (error) {
            console.error('Error adding demo link:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleUpdateStatus = async (featureId: string, newStatus: 'pending' | 'in_review' | 'approved' | 'changes_requested') => {
        try {
            await FeatureService.updateStatus(featureId, newStatus);
        } catch (error) {
            console.error('Error updating feature status:', error);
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
            <div className="bg-rose-500/20 backdrop-blur-md border border-rose-500/30 text-rose-300 px-6 py-4 rounded-xl">
                <p className="font-bold">Error Loading Features</p>
                <p className="text-sm">{error}</p>
            </div>
        );
    }

    // Group features by project
    const featuresByProject = features.reduce((acc, f) => {
        if (!acc[f.projectId]) {
            acc[f.projectId] = [];
        }
        acc[f.projectId].push(f);
        return acc;
    }, {} as Record<string, typeof features>);

    return (
        <div className="p-6">
            {/* Header */}
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-6 mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Features Panel</h1>
                <p className="text-white/70">Manage feature demos and client feedback</p>
            </div>

            {/* Features List */}
            <div className="space-y-8">
                {Object.entries(featuresByProject).length === 0 ? (
                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6 text-center">
                        <p className="text-white/50">No features available</p>
                    </div>
                ) : (
                    Object.entries(featuresByProject).map(([projectId, projectFeatures]) => (
                        <div key={projectId} className="space-y-4">
                            <h2 className="text-xl font-semibold text-white">
                                {projectFeatures[0].projectTitle}
                            </h2>

                            <div className="space-y-4">
                                {projectFeatures.map((feature) => (
                                    <div
                                        key={feature.id}
                                        className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all duration-300"
                                    >
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <h3 className="text-lg font-semibold text-white mb-1">
                                                    {feature.title}
                                                </h3>
                                                <div className="flex items-center gap-2">
                                                    <Badge className={getStatusColor(feature.status)}>
                                                        {feature.status.replace('_', ' ')}
                                                    </Badge>
                                                    {feature.priority && (
                                                        <Badge className={getPriorityColor(feature.priority)}>
                                                            {feature.priority} priority
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>
                                            <p className="text-sm text-white/50">
                                                {format(feature.createdAt.toDate(), 'MMM d, yyyy')}
                                            </p>
                                        </div>

                                        <p className="text-white/70 mb-4">{feature.description}</p>

                                        {/* Demo Links */}
                                        {feature.demoLinks && feature.demoLinks.length > 0 && (
                                            <div className="mb-4">
                                                <h4 className="text-sm font-medium text-white/70 mb-2">Demo Links</h4>
                                                <div className="space-y-2">
                                                    {feature.demoLinks.map((demo, index) => (
                                                        <div
                                                            key={index}
                                                            className="bg-white/5 rounded-lg p-3 flex items-center justify-between"
                                                        >
                                                            <div>
                                                                <a
                                                                    href={demo.url}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="text-blue-400 hover:text-blue-300 flex items-center"
                                                                >
                                                                    <ExternalLink className="w-4 h-4 mr-2" />
                                                                    Demo {index + 1}
                                                                </a>
                                                                {demo.description && (
                                                                    <p className="text-sm text-white/50 mt-1">
                                                                        {demo.description}
                                                                    </p>
                                                                )}
                                                            </div>
                                                            <p className="text-xs text-white/50">
                                                                {format(demo.addedAt.toDate(), 'PP')}
                                                            </p>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Feedback */}
                                        {feature.feedback && (
                                            <div className="mb-4">
                                                <h4 className="text-sm font-medium text-white/70 mb-2">Client Feedback</h4>
                                                <div className="bg-white/5 rounded-lg p-3 text-sm text-white/70">
                                                    {feature.feedback}
                                                </div>
                                            </div>
                                        )}

                                        {/* Actions */}
                                        <div className="flex items-center justify-between">
                                            <div className="flex gap-2">
                                                <Button
                                                    onClick={() => setIsAddingDemo(true)}
                                                    className="bg-white/10 text-white hover:bg-white/20"
                                                >
                                                    <Link className="w-4 h-4 mr-2" />
                                                    Add Demo Link
                                                </Button>
                                            </div>
                                            <div className="flex gap-2">
                                                {feature.status === 'in_review' && (
                                                    <>
                                                        <Button
                                                            onClick={() => handleUpdateStatus(feature.id, 'approved')}
                                                            className="bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                                                        >
                                                            <CheckCircle className="w-4 h-4 mr-2" />
                                                            Approve
                                                        </Button>
                                                        <Button
                                                            onClick={() => handleUpdateStatus(feature.id, 'changes_requested')}
                                                            className="bg-rose-500/20 text-rose-300 hover:bg-rose-500/30"
                                                        >
                                                            <XCircle className="w-4 h-4 mr-2" />
                                                            Request Changes
                                                        </Button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Add Demo Dialog */}
            <Dialog open={isAddingDemo} onOpenChange={setIsAddingDemo}>
                <DialogContent className="bg-[#0F0B1E]/95 backdrop-blur-xl border-white/10 text-white">
                    <DialogHeader>
                        <DialogTitle>Add Demo Link</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-white/70 mb-2">
                                Demo URL
                            </label>
                            <Input
                                value={demoData.url}
                                onChange={(e) => setDemoData(prev => ({ ...prev, url: e.target.value }))}
                                placeholder="https://..."
                                className="bg-white/5 border-white/10 text-white"
                                disabled={isSubmitting}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-white/70 mb-2">
                                Description (optional)
                            </label>
                            <Textarea
                                value={demoData.description}
                                onChange={(e) => setDemoData(prev => ({ ...prev, description: e.target.value }))}
                                placeholder="Add any notes about this demo..."
                                className="bg-white/5 border-white/10 text-white"
                                disabled={isSubmitting}
                            />
                        </div>

                        <div className="flex justify-end space-x-2 pt-4">
                            <Button
                                variant="ghost"
                                onClick={() => setIsAddingDemo(false)}
                                className="text-white/70 hover:text-white hover:bg-white/10"
                                disabled={isSubmitting}
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={() => selectedFeature && handleAddDemo(selectedFeature)}
                                disabled={!demoData.url.trim() || isSubmitting}
                                className="bg-white/10 text-white hover:bg-white/20"
                            >
                                {isSubmitting ? 'Adding...' : 'Add Demo Link'}
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}

function getStatusColor(status: string) {
    const colors = {
        pending: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
        in_review: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
        approved: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
        changes_requested: 'bg-rose-500/20 text-rose-300 border-rose-500/30'
    } as const;
    return colors[status as keyof typeof colors] || colors.pending;
}

function getPriorityColor(priority: string) {
    const colors = {
        low: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
        medium: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
        high: 'bg-rose-500/20 text-rose-300 border-rose-500/30'
    } as const;
    return colors[priority as keyof typeof colors] || colors.medium;
}

