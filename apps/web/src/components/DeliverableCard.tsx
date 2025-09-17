import React, { useState } from 'react';
import { timestampToDate } from '../utils/date';
import { Calendar, ExternalLink, CheckCircle, MessageSquare, RotateCcw, Clock } from 'lucide-react';
import type { Deliverable } from '../types/deliverable';

interface DeliverableCardProps {
    deliverable: Deliverable;
    onApprove: (id: string) => void;
    onRequestChanges: (id: string, feedback: string) => void;
    onRevert: (id: string) => void;
}

export function DeliverableCard({ deliverable, onApprove, onRequestChanges, onRevert }: DeliverableCardProps) {
    const [showFeedbackInput, setShowFeedbackInput] = useState(false);
    const [feedback, setFeedback] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showRevertConfirm, setShowRevertConfirm] = useState(false);

    const handleRequestChanges = async () => {
        if (feedback.trim()) {
            setIsSubmitting(true);
            await new Promise(resolve => setTimeout(resolve, 500));
            onRequestChanges(deliverable.id, feedback);
            setFeedback('');
            setShowFeedbackInput(false);
            setIsSubmitting(false);
        }
    };

    const handleRevert = () => {
        setShowRevertConfirm(true);
    };

    const confirmRevert = () => {
        onRevert(deliverable.id);
        setShowRevertConfirm(false);
    };

    const getStatusConfig = () => {
        switch (deliverable.status) {
            case 'pending':
                return {
                    color: 'bg-amber-400',
                    lightColor: 'bg-amber-400/10',
                    textColor: 'text-amber-400',
                    icon: Clock,
                    label: 'Pending Review'
                };
            case 'approved':
                return {
                    color: 'bg-teal-400',
                    lightColor: 'bg-teal-400/10',
                    textColor: 'text-teal-400',
                    icon: CheckCircle,
                    label: 'Approved'
                };
            case 'changes_requested':
                return {
                    color: 'bg-white',
                    lightColor: 'bg-white',
                    textColor: 'text-black',
                    icon: MessageSquare,
                    label: 'Changes Requested'
                };
            default:
                return {
                    color: 'bg-gray-100',
                    lightColor: 'bg-white/10',
                    textColor: 'text-gray-700',
                    icon: Clock,
                    label: 'Unknown Status'
                };
        }
    };

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const status = getStatusConfig();
    const StatusIcon = status.icon;
    const canRevert = deliverable.status === 'approved' || deliverable.status === 'changes_requested';

    return (
        <div className="relative">
            <div className="bg-white/5 border border-white/10 rounded-xl shadow-lg backdrop-blur-sm">
                {/* Status Bar */}
                <div className={`h-1 ${status.color} rounded-t-xl`} />

                <div className="p-6">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            {/* Status Badge */}
                            <div className="flex items-center gap-2 mb-4">
                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${status.lightColor} ${status.textColor}`}>
                                    <StatusIcon className="w-4 h-4 mr-1" />
                                    {status.label}
                                </span>
                                {canRevert && (
                                    <button
                                        onClick={handleRevert}
                                        className="inline-flex items-center px-2 py-1 rounded-md bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors text-sm gap-1"
                                        title="Revert to Pending"
                                    >
                                        <RotateCcw className="w-3.5 h-3.5" />
                                        Revert
                                    </button>
                                )}
                            </div>

                            <h3 className="text-xl font-bold text-white mb-3">
                                {deliverable.title}
                            </h3>
                            <p className="text-white/60 mb-4">{deliverable.description}</p>

                            {/* Metadata */}
                            <div className="flex items-center gap-4 text-sm text-white/60">
                                <div className="flex items-center">
                                    <Calendar className="w-4 h-4 mr-1" />
                                    Due {formatDate(timestampToDate(deliverable.dueDate))}
                                </div>
                                {deliverable.demoLink && (
                                    <a
                                        href={deliverable.demoLink.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center text-teal-400 hover:text-teal-300"
                                    >
                                        <ExternalLink className="w-4 h-4 mr-1" />
                                        View Demo
                                    </a>
                                )}
                            </div>
                        </div>

                        {/* Action Buttons */}
                        {deliverable.status === 'pending' && (
                            <div className="flex flex-col gap-2">
                                <button
                                    onClick={() => onApprove(deliverable.id)}
                                    className="inline-flex items-center px-4 py-2 rounded-md text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500"
                                >
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    Approve
                                </button>
                                <button
                                    onClick={() => setShowFeedbackInput(true)}
                                    className="inline-flex items-center px-4 py-2 rounded-md text-sm font-medium text-black bg-white hover:bg-white/90 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500"
                                >
                                    <MessageSquare className="w-4 h-4 mr-2" />
                                    Request Changes
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Feedback Input */}
                    {showFeedbackInput && (
                        <div className="mt-4">
                            <textarea
                                value={feedback}
                                onChange={(e) => setFeedback(e.target.value)}
                                placeholder="Enter your feedback..."
                                className="w-full p-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-teal-500"
                                rows={3}
                            />
                            <div className="mt-2 flex justify-end gap-2">
                                <button
                                    onClick={() => setShowFeedbackInput(false)}
                                    className="px-4 py-2 text-sm font-medium text-white/60 hover:text-white transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleRequestChanges}
                                    disabled={!feedback.trim() || isSubmitting}
                                    className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50"
                                >
                                    {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Revert Confirmation Dialog */}
            {showRevertConfirm && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-background-start/95 border border-white/10 rounded-2xl backdrop-blur-xl p-6 max-w-sm mx-4">
                        <h3 className="text-lg font-medium text-white mb-2">Revert Status?</h3>
                        <p className="text-white/60 mb-4">
                            This will revert the deliverable back to "Pending Review" status. Are you sure?
                        </p>
                        <div className="flex justify-end gap-2">
                            <button
                                onClick={() => setShowRevertConfirm(false)}
                                className="px-4 py-2 text-sm font-medium text-white/60 hover:text-white transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmRevert}
                                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
                            >
                                Yes, Revert
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
} 