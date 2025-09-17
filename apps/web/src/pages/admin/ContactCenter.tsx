import { useState } from 'react';
import { ContactService } from '../../services/contact';
import { LoadingSpinner } from '../../components/ui/loading-spinner';
import { Button } from '../../components/ui/button';
import { Textarea } from '../../components/ui/textarea';
import { Badge } from '../../components/ui/badge';
import { format } from 'date-fns';
import { MessageSquare, CheckCircle } from 'lucide-react';
import { useContactSubmissions } from '../../hooks/useContactSubmissions';

export default function ContactCenter() {
    const [selectedSubmission, setSelectedSubmission] = useState<string | null>(null);
    const [response, setResponse] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { submissions, loading, error } = useContactSubmissions();

    const handleSubmitResponse = async (submissionId: string) => {
        if (!response.trim()) return;
        setIsSubmitting(true);

        try {
            await ContactService.respondToSubmission(submissionId, response);
            setResponse('');
            setSelectedSubmission(null);
        } catch (error) {
            console.error('Error submitting response:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleMarkResolved = async (submissionId: string) => {
        try {
            await ContactService.updateSubmissionStatus(submissionId, 'resolved');
        } catch (error) {
            console.error('Error marking submission as resolved:', error);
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
                <p className="font-bold">Error Loading Submissions</p>
                <p className="text-sm">{error}</p>
            </div>
        );
    }

    return (
        <div className="p-6">
            {/* Header */}
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-6 mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Contact Center</h1>
                <p className="text-white/70">Manage client inquiries and messages</p>
            </div>

            {/* Submissions List */}
            <div className="space-y-6">
                {submissions.map((submission) => (
                    <div
                        key={submission.id}
                        className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all duration-300"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="text-lg font-semibold text-white mb-1">{submission.subject}</h3>
                                <div className="flex items-center gap-2">
                                    <Badge className={getStatusColor(submission.status)}>
                                        {submission.status}
                                    </Badge>
                                    <p className="text-sm text-white/50">
                                        From: {submission.name} ({submission.email})
                                    </p>
                                </div>
                            </div>
                            <p className="text-sm text-white/50">
                                {format(submission.timestamp.toDate(), 'MMM d, yyyy')}
                            </p>
                        </div>

                        <p className="text-white/70 mb-4">{submission.message}</p>

                        {/* Responses */}
                        {submission.responses && submission.responses.length > 0 && (
                            <div className="border-t border-white/10 pt-4 mb-4">
                                <p className="text-sm text-white/50 mb-2">Responses</p>
                                <div className="space-y-3">
                                    {submission.responses.map((response, index) => (
                                        <div
                                            key={index}
                                            className="bg-white/5 rounded-lg p-3"
                                        >
                                            <div className="flex justify-between items-start mb-1">
                                                <p className="text-sm text-white/50">{response.respondedBy}</p>
                                                <p className="text-xs text-white/30">
                                                    {format(response.timestamp.toDate(), 'MMM d, HH:mm')}
                                                </p>
                                            </div>
                                            <p className="text-sm text-white/70">{response.message}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex items-center justify-between">
                            <div className="flex gap-2">
                                <Button
                                    onClick={() => handleMarkResolved(submission.id)}
                                    className="bg-white/10 text-white hover:bg-white/20"
                                    disabled={submission.status === 'resolved'}
                                >
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    Mark Resolved
                                </Button>
                                <Button
                                    onClick={() => setSelectedSubmission(submission.id)}
                                    className="bg-white/10 text-white hover:bg-white/20"
                                >
                                    <MessageSquare className="w-4 h-4 mr-2" />
                                    Respond
                                </Button>
                            </div>
                        </div>

                        {selectedSubmission === submission.id && (
                            <div className="mt-4 space-y-3">
                                <Textarea
                                    value={response}
                                    onChange={(e) => setResponse(e.target.value)}
                                    placeholder="Type your response..."
                                    className="bg-white/5 border-white/10 text-white"
                                    disabled={isSubmitting}
                                />
                                <div className="flex justify-end gap-2">
                                    <Button
                                        variant="ghost"
                                        onClick={() => {
                                            setSelectedSubmission(null);
                                            setResponse('');
                                        }}
                                        className="text-white/70 hover:text-white hover:bg-white/10"
                                        disabled={isSubmitting}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={() => handleSubmitResponse(submission.id)}
                                        disabled={!response.trim() || isSubmitting}
                                        className="bg-white/10 text-white hover:bg-white/20"
                                    >
                                        {isSubmitting ? 'Sending...' : 'Send Response'}
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

function getStatusColor(status: string) {
    const colors = {
        new: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
        in_progress: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
        resolved: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
    } as const;
    return colors[status as keyof typeof colors] || colors.new;
}