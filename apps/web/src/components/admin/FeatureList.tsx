import { motion, AnimatePresence } from 'framer-motion';
import { Feature } from '../../services/projects';
import {
    CheckCircleIcon,
    XCircleIcon,
    EyeIcon,
    ClockIcon,
    LinkIcon,
    DocumentTextIcon
} from '@heroicons/react/24/outline';

interface FeatureListProps {
    features: Feature[];
    projectTitle: string;
}

export function FeatureList({ features, projectTitle }: FeatureListProps) {
    const getStatusColor = (status: Feature['status']) => {
        switch (status) {
            case 'pending': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
            case 'in_progress': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
            case 'under_review': return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
            case 'approved': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
            case 'rejected': return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
            default: return 'bg-white/20 text-white border-white/30';
        }
    };

    const getStatusIcon = (status: Feature['status']) => {
        switch (status) {
            case 'pending': return ClockIcon;
            case 'in_progress': return DocumentTextIcon;
            case 'under_review': return EyeIcon;
            case 'approved': return CheckCircleIcon;
            case 'rejected': return XCircleIcon;
            default: return DocumentTextIcon;
        }
    };

    return (
        <div className="space-y-4">
            <AnimatePresence mode="popLayout">
                {features.map((feature) => {
                    const StatusIcon = getStatusIcon(feature.status);

                    return (
                        <motion.div
                            key={feature.id}
                            layout
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6 space-y-4"
                        >
                            <div className="flex justify-between items-start">
                                <div className="flex-1">
                                    <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                                    <div className="flex flex-wrap gap-2 mb-4">
                                        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm ${getStatusColor(feature.status)}`}>
                                            <StatusIcon className="w-4 h-4" />
                                            <span>{feature.status.replace('_', ' ').charAt(0).toUpperCase() + feature.status.slice(1)}</span>
                                        </div>
                                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm bg-white/10 text-white/80">
                                            <ClockIcon className="w-4 h-4" />
                                            <span>Added {feature.createdAt?.toDate().toLocaleDateString() || 'Unknown'}</span>
                                        </div>
                                    </div>
                                    <p className="text-white/60 mb-4">{feature.description}</p>
                                    {feature.demoUrl && (
                                        <a
                                            href={feature.demoUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-white/80 hover:text-white transition-colors"
                                        >
                                            <LinkIcon className="w-4 h-4" />
                                            View Demo
                                        </a>
                                    )}
                                </div>
                            </div>

                            {feature.feedback && (
                                <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                                    <h4 className="text-sm font-medium text-white/80 mb-2">Feedback</h4>
                                    <p className="text-white/60 text-sm">{feature.feedback}</p>
                                </div>
                            )}
                        </motion.div>
                    );
                })}
            </AnimatePresence>
        </div>
    );
}
