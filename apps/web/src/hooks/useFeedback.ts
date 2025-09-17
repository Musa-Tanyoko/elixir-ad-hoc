import { useState, useEffect } from 'react';
import { FeedbackService, Feedback } from '../services/feedback';
import { useAuth } from '../context/AuthContext';

interface UseFeedbackReturn {
    feedback: Feedback[];
    loading: boolean;
    error: string | null;
}

interface UseFeedbackOptions {
    projectId?: string;
    type?: Feedback['type'];
    status?: Feedback['status'];
}

export function useFeedback(options: UseFeedbackOptions = {}): UseFeedbackReturn {
    const [feedback, setFeedback] = useState<Feedback[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { user } = useAuth();

    useEffect(() => {
        if (!user) {
            setLoading(false);
            return;
        }

        console.log('useFeedback: Setting up subscription');

        const unsubscribe = FeedbackService.subscribeToFeedback(
            options.projectId || 'all',
            (updatedFeedback) => {
                console.log('useFeedback: Received update:', updatedFeedback.length);
                setFeedback(updatedFeedback);
                setLoading(false);
            },
            (error) => {
                console.error('useFeedback: Error:', error);
                setError('Failed to load feedback');
                setLoading(false);
            }
        );

        return () => {
            console.log('useFeedback: Cleaning up subscription');
            unsubscribe();
        };
    }, [user, options.projectId, options.type, options.status]);

    return { feedback, loading, error };
}