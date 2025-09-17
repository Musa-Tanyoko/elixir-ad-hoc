import { useState, useEffect } from 'react';
import { FeatureService, Feature } from '../services/features';
import { useAuth } from '../context/AuthContext';

interface UseFeaturesReturn {
    features: Feature[];
    loading: boolean;
    error: string | null;
}

interface UseFeaturesOptions {
    projectId?: string;
    status?: Feature['status'];
    assignedTo?: string;
}

export function useFeatures(options: UseFeaturesOptions = {}): UseFeaturesReturn {
    const [features, setFeatures] = useState<Feature[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { user } = useAuth();

    useEffect(() => {
        if (!user) {
            setLoading(false);
            return;
        }

        console.log('useFeatures: Setting up subscription');

        const unsubscribe = FeatureService.subscribeToFeatures(
            (updatedFeatures) => {
                console.log('useFeatures: Received update:', updatedFeatures.length);
                setFeatures(updatedFeatures);
                setLoading(false);
            },
            (error) => {
                console.error('useFeatures: Error:', error);
                setError('Failed to load features');
                setLoading(false);
            },
            options
        );

        return () => {
            console.log('useFeatures: Cleaning up subscription');
            unsubscribe();
        };
    }, [user, options.projectId, options.status, options.assignedTo]);

    return { features, loading, error };
}

