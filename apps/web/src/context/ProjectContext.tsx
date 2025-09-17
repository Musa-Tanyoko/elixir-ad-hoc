import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { trpc, trpcClient } from '../lib/trpc';
// Local type definition for Deliverable since it's not exported from shared package
interface Deliverable {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: 'pending' | 'approved' | 'changes_requested';
  version: number;
  demoLink?: {
    url: string;
    description: string;
  };
  feedback: Array<{
    id: string;
    content: string;
    createdAt: Date;
    updatedAt: Date;
  }>;
  changeHistory: Array<{
    id: string;
    description: string;
    createdAt: Date;
  }>;
  dueDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface Timeline {
    date: string;
    event: string;
    status: 'completed' | 'in-progress' | 'upcoming';
}

export interface Project {
    id: number;
    projectId?: string; // Backend project ID from Firestore
    name: string; // Changed from 'title' to 'name' to match backend schema
    description: string;
    status: string;
    statusColor: string;
    image: string;
    deliverables: Deliverable[];
    owner?: {
        name: string;
        role: string;
        avatar?: string;
    };
    development?: {
        startDate: string;
        endDate: string;
        progress: number;
        stack: string[];
    };
    timelines?: Timeline[];
}

interface ProjectContextType {
    projects: Project[];
    projectGoal: number;
    goalDate: string;
    hasGoal: boolean;
    setProjectGoal: (goal: number) => void;
    setGoalDate: (date: string) => void;
    setProjects: (projects: Project[]) => void;
    setHasGoal: (hasGoal: boolean) => void;
    addWizardProject: (wizardProject: Omit<Project, 'id'>) => void;
    deleteProject: (projectId: string) => Promise<void>;
    // Deliverable operations
    getDeliverables: (projectId: string) => Promise<Deliverable[]>;
    createDeliverable: (input: { projectId: string; title: string; description: string; dueDate: Date; demoLink?: { url: string; description: string } }) => Promise<Deliverable>;
    updateDeliverable: (input: { id: string; title?: string; description?: string; status?: 'pending' | 'approved' | 'changes_requested'; demoLink?: { url: string; description: string }; dueDate?: Date }) => Promise<Deliverable>;
    addFeedback: (deliverableId: string, content: string) => Promise<Deliverable>;
    deleteDeliverable: (deliverableId: string) => Promise<void>;
}

export const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export function useProjectContext() {
    const context = useContext(ProjectContext);
    if (context === undefined) {
        throw new Error('useProjectContext must be used within a ProjectProvider');
    }
    return context;
}

interface ProjectProviderProps {
    children: ReactNode;
}

export function ProjectProvider({ children }: ProjectProviderProps) {
    const [projectGoal, setProjectGoal] = useState(100);
    const [goalDate, setGoalDate] = useState('2024-12-31');
    const [hasGoal, setHasGoal] = useState(false);
    const [projects, setProjects] = useState<Project[]>([]);

    // Fetch projects at the provider level so they're available to all components
    // @ts-ignore
    const { data: existingProjects, isLoading: projectsLoading } = trpc.project.list.useQuery({
        limit: 50 // Fetch up to 50 projects
    });

    // Helper function to map backend status to frontend display status
    const mapStatusToDisplay = (status: string) => {
        switch (status) {
            case 'submitted': return 'Waiting For Approval';
            case 'in_development': return 'Development';
            case 'completed': return 'Launched';
            default: return status;
        }
    };

    // Helper function to get status color
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'submitted': return 'bg-orange-500/20 text-orange-300 border-orange-500/30';
            case 'in_development': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
            case 'completed': return 'bg-green-500/20 text-green-300 border-green-500/30';
            default: return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
        }
    };

    // Update projects when existing projects are fetched
    useEffect(() => {
        if (existingProjects && existingProjects.length > 0) {
            // Transform the backend project data to match the frontend Project interface
            const transformedProjects: Project[] = existingProjects.map((backendProject: any, index: any) => ({
                id: index + 1, // Use index as ID for now
                projectId: backendProject.id, // Include backend project ID (changed from projectId to id)
                name: backendProject.name || 'Untitled Project', // Use 'name' to match backend schema
                description: backendProject.description || 'No description',
                status: mapStatusToDisplay(backendProject.status || 'submitted'),
                statusColor: getStatusColor(backendProject.status),
                image: '🚀',
                deliverables: [],
                owner: {
                    name: 'Current User',
                    role: 'Project Owner'
                },
                development: {
                    startDate: backendProject.createdAt ? new Date(backendProject.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
                    endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    progress: 0,
                    stack: ['Wizard Generated']
                },
                timelines: [
                    {
                        date: backendProject.createdAt ? new Date(backendProject.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
                        event: 'Project Submitted',
                        status: 'completed'
                    }
                ]
            }));
            setProjects(transformedProjects);
            console.log('ProjectProvider - Projects loaded:', transformedProjects.length, transformedProjects.map(p => ({ name: p.name, status: p.status })));
        }
    }, [existingProjects]);

    // tRPC mutations for deliverable operations
    // @ts-ignore
    const createDeliverableMutation = trpc.deliverable.create.useMutation();
    // @ts-ignore
    const updateDeliverableMutation = trpc.deliverable.update.useMutation();
    // @ts-ignore
    const addFeedbackMutation = trpc.deliverable.addFeedback.useMutation();
    // @ts-ignore
    const deleteDeliverableMutation = trpc.deliverable.delete.useMutation();

    const value = {
        projects,
        projectGoal,
        goalDate,
        hasGoal,
        setProjectGoal,
        setGoalDate,
        setProjects,
        setHasGoal,
        addWizardProject: (wizardProject: Omit<Project, 'id'>) => {
            const newProject: Project = {
                id: projects.length + 1, // Simple ID generation
                ...wizardProject,
                deliverables: [] // Initialize with empty deliverables
            };
            setProjects(prevProjects => [...prevProjects, newProject]);
        },
        deleteProject: async (projectId: string) => {
            // This is a placeholder for the backend deletion logic.
            // In a real application, you would call an API to delete the project.
            console.log(`Deleting project with ID: ${projectId}`);
            // Example: await deleteProjectFromBackend(projectId);
            // After successful deletion, you might want to update the state
            // by filtering out the deleted project.
            setProjects(prevProjects => prevProjects.filter(project => project.projectId !== projectId));
        },
        // Deliverable operations using tRPC
        getDeliverables: async (projectId: string): Promise<Deliverable[]> => {
            try {
                // For now, return empty array until we can properly integrate with tRPC
                // This will be handled by the component using useQuery directly
                console.log(`Get deliverables called for project: ${projectId}`);
                return [];
            } catch (error) {
                console.error('Failed to fetch deliverables:', error);
                throw error;
            }
        },
        createDeliverable: async (input: { projectId: string; title: string; description: string; dueDate: Date; demoLink?: { url: string; description: string } }): Promise<Deliverable> => {
            try {
                const result = await createDeliverableMutation.mutateAsync(input);
                // Convert string dates to Date objects
                return {
                    ...result.deliverable,
                    createdAt: new Date(result.deliverable.createdAt),
                    updatedAt: new Date(result.deliverable.updatedAt),
                    dueDate: new Date(result.deliverable.dueDate),
                    feedback: result.deliverable.feedback.map((fb: any) => ({
                        ...fb,
                        createdAt: new Date(fb.createdAt),
                        updatedAt: new Date(fb.updatedAt)
                    })),
                    changeHistory: result.deliverable.changeHistory.map((ch: any) => ({
                        ...ch,
                        timestamp: new Date(ch.timestamp)
                    }))
                };
            } catch (error) {
                console.error('Failed to create deliverable:', error);
                throw error;
            }
        },
        updateDeliverable: async (input: { id: string; title?: string; description?: string; status?: 'pending' | 'approved' | 'changes_requested'; demoLink?: { url: string; description: string }; dueDate?: Date }): Promise<Deliverable> => {
            try {
                const result = await updateDeliverableMutation.mutateAsync(input);
                // Convert string dates to Date objects
                return {
                    ...result,
                    createdAt: new Date(result.createdAt),
                    updatedAt: new Date(result.updatedAt),
                    dueDate: new Date(result.dueDate),
                    feedback: result.feedback.map((fb: any) => ({
                        ...fb,
                        createdAt: new Date(fb.createdAt),
                        updatedAt: new Date(fb.updatedAt)
                    })),
                    changeHistory: result.changeHistory.map((ch: any) => ({
                        ...ch,
                        timestamp: new Date(ch.timestamp)
                    }))
                };
            } catch (error) {
                console.error('Failed to update deliverable:', error);
                throw error;
            }
        },
        addFeedback: async (deliverableId: string, content: string): Promise<Deliverable> => {
            try {
                const result = await addFeedbackMutation.mutateAsync({ deliverableId, content });
                // Convert string dates to Date objects
                return {
                    ...result,
                    createdAt: new Date(result.createdAt),
                    updatedAt: new Date(result.updatedAt),
                    dueDate: new Date(result.dueDate),
                    feedback: result.feedback.map((fb: any) => ({
                        ...fb,
                        createdAt: new Date(fb.createdAt),
                        updatedAt: new Date(fb.updatedAt)
                    })),
                    changeHistory: result.changeHistory.map((ch: any) => ({
                        ...ch,
                        timestamp: new Date(ch.timestamp)
                    }))
                };
            } catch (error) {
                console.error('Failed to add feedback:', error);
                throw error;
            }
        },
        deleteDeliverable: async (deliverableId: string): Promise<void> => {
            try {
                await deleteDeliverableMutation.mutateAsync({ deliverableId });
            } catch (error) {
                console.error('Failed to delete deliverable:', error);
                throw error;
            }
        }
    };

    return (
        <ProjectContext.Provider value={value}>
            {children}
        </ProjectContext.Provider>
    );
} 