import { useState, useEffect, useCallback } from 'react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { Project } from '../types/project';
import { ProjectService } from '../services/projects';

interface AdminData {
    projects: Project[];
    loading: boolean;
    error: string | null;
}

export const useAdminData = (): AdminData => {
    const { isAdmin, isAuthReady, user, loading: authLoading } = useAdminAuth();
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let unsubscribe: (() => void) | undefined;

        const setupSubscription = async () => {
            console.log('useAdminData: Setting up subscription with state:', {
                isAuthReady,
                isAdmin,
                userEmail: user?.email,
                authLoading
            });

            // Wait for auth to be ready and not loading
            if (!isAuthReady || authLoading) {
                console.log('useAdminData: Auth not ready or still loading');
                return;
            }

            // If not admin, clear data and return
            if (!isAdmin) {
                console.log('useAdminData: User is not admin');
                setLoading(false);
                setProjects([]);
                return;
            }

            try {
                setLoading(true);
                setError(null);

                console.log('useAdminData: Setting up projects subscription');
                unsubscribe = ProjectService.subscribeToProjects(
                    (updatedProjects) => {
                        console.log('useAdminData: Projects update received:', updatedProjects.length);
                        setProjects(updatedProjects);
                        setLoading(false);
                    },
                    (error) => {
                        console.error('useAdminData: Subscription error:', error);
                        setError(error.message);
                        setLoading(false);
                    }
                );
            } catch (err) {
                console.error('useAdminData: Error setting up subscription:', err);
                setError(err instanceof Error ? err.message : 'Failed to load projects');
                setLoading(false);
            }
        };

        setupSubscription();

        return () => {
            console.log('useAdminData: Cleaning up subscription');
            if (unsubscribe) {
                unsubscribe();
            }
        };
    }, [isAdmin, isAuthReady, user, authLoading]);

    return { projects, loading, error };
};