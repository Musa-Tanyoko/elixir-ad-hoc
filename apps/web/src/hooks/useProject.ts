import { useState, useEffect } from 'react';
import { ProjectService, Project } from '../services/projects';

interface UseProjectReturn {
    project: Project | null;
    loading: boolean;
    error: string | null;
}

export function useProject(projectId: string | undefined): UseProjectReturn {
    const [project, setProject] = useState<Project | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!projectId) {
            setLoading(false);
            return;
        }

        console.log('useProject: Setting up subscription');

        const unsubscribe = ProjectService.subscribeToProjects(
            (projects) => {
                console.log('useProject: Received update');
                const foundProject = projects.find(p => p.id === projectId);
                setProject(foundProject || null);
                setLoading(false);
            },
            (error) => {
                console.error('useProject: Error:', error);
                setError('Failed to load project');
                setLoading(false);
            },
            { clientId: projectId }
        );

        return () => {
            console.log('useProject: Cleaning up subscription');
            unsubscribe();
        };
    }, [projectId]);

    return { project, loading, error };
}

