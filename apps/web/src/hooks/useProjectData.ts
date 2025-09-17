import { useState, useEffect } from 'react';
import { ProjectService } from '../services/projects';
import { Project } from '../types/project';
import { DesignService, type DesignTask } from '../services/designTasks';
import { FeedbackService, type Feedback } from '../services/feedback';

interface ProjectData {
    project: Project | null;
    designTasks: DesignTask[];
    feedback: Feedback[];
    loading: boolean;
    error: string | null;
}

export function useProjectData(projectId: string | undefined): ProjectData {
    const [project, setProject] = useState<Project | null>(null);
    const [designTasks, setDesignTasks] = useState<DesignTask[]>([]);
    const [feedback, setFeedback] = useState<Feedback[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let unsubscribeProject: (() => void) | undefined;
        let unsubscribeDesignTasks: (() => void) | undefined;
        let unsubscribeFeedback: (() => void) | undefined;

        const loadProjectData = async () => {
            if (!projectId) {
                setError('Project ID is required');
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError(null);

                // Subscribe to project updates
                unsubscribeProject = ProjectService.subscribeToProject(
                    projectId,
                    (updatedProject) => {
                        console.log('useProjectData: Project update received', updatedProject);
                        setProject(updatedProject);
                    },
                    (error) => {
                        console.error('useProjectData: Project subscription error:', error);
                        setError(`Failed to load project: ${error.message}`);
                    }
                );

                // Subscribe to design tasks
                unsubscribeDesignTasks = DesignService.subscribeToDesignTasks(
                    projectId,
                    (tasks) => {
                        console.log('useProjectData: Design tasks update received', tasks);
                        setDesignTasks(tasks);
                    },
                    (error) => {
                        console.error('useProjectData: Design tasks subscription error:', error);
                        // Don't set error state here to avoid overwriting project errors
                    }
                );

                // Subscribe to feedback
                unsubscribeFeedback = FeedbackService.subscribeToFeedback(
                    projectId,
                    (feedbackItems) => {
                        console.log('useProjectData: Feedback update received', feedbackItems);
                        setFeedback(feedbackItems);
                    },
                    (error) => {
                        console.error('useProjectData: Feedback subscription error:', error);
                        // Don't set error state here to avoid overwriting project errors
                    }
                );

                setLoading(false);
            } catch (err) {
                console.error('useProjectData: Error setting up subscriptions:', err);
                setError(err instanceof Error ? err.message : 'Failed to load project data');
                setLoading(false);
            }
        };

        loadProjectData();

        return () => {
            console.log('useProjectData: Cleaning up subscriptions');
            if (unsubscribeProject) unsubscribeProject();
            if (unsubscribeDesignTasks) unsubscribeDesignTasks();
            if (unsubscribeFeedback) unsubscribeFeedback();
        };
    }, [projectId]);

    return { project, designTasks, feedback, loading, error };
}
