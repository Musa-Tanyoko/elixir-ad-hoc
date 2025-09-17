import { useState, useEffect } from 'react';
import { DesignService, DesignTask } from '../services/design';
import { useAuth } from '../context/AuthContext';

interface UseDesignTasksReturn {
    tasks: DesignTask[];
    loading: boolean;
    error: string | null;
}

interface UseDesignTasksOptions {
    projectId?: string;
    status?: DesignTask['status'];
}

export function useDesignTasks(options: UseDesignTasksOptions = {}): UseDesignTasksReturn {
    const [tasks, setTasks] = useState<DesignTask[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { user } = useAuth();

    useEffect(() => {
        if (!user) {
            setLoading(false);
            return;
        }

        console.log('useDesignTasks: Setting up subscription');

        const unsubscribe = DesignService.subscribeToTasks(
            user.uid,
            (updatedTasks) => {
                console.log('useDesignTasks: Received update:', updatedTasks.length);
                setTasks(updatedTasks);
                setLoading(false);
            },
            (error) => {
                console.error('useDesignTasks: Error:', error);
                setError('Failed to load design tasks');
                setLoading(false);
            }
        );

        return () => {
            console.log('useDesignTasks: Cleaning up subscription');
            unsubscribe();
        };
    }, [user, options.projectId, options.status]);

    return { tasks, loading, error };
}