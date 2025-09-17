import MainContent from '../components/MainContent';
import RightSidebar from '../components/RightSidebar';
import ProjectListView from '../components/ProjectListView';
import { useEffect, useState } from 'react';
import { ProjectContext, useProjectContext } from '../context/ProjectContext';
import type { Project } from '../context/ProjectContext';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { trpc } from '../lib/trpc';

export function ClientDashboard() {
    const { onToggleSidebar } = useOutletContext<{ onToggleSidebar: () => void }>();
    const navigate = useNavigate();
    const [isNavExpanded, setIsNavExpanded] = useState(false);
    const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(false);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const { projects } = useProjectContext();
    const [projectGoal, setProjectGoal] = useState(100); // Default goal
    const [goalDate, setGoalDate] = useState('2024-12-31'); // Default goal date in YYYY-MM-DD format
    const [hasGoal, setHasGoal] = useState(false); // Track if user has a goal set - starts with no goal
    
    // Projects are now fetched at the ProjectProvider level

    // Project fetching and transformation is now handled at the ProjectProvider level

    useEffect(() => {
        // Load Inter font from Google Fonts
        const fontLink = document.createElement('link');
        fontLink.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap';
        fontLink.rel = 'stylesheet';
        fontLink.crossOrigin = 'anonymous';

        // Check if font link already exists
        const existingFontLink = document.querySelector('link[href*="fonts.googleapis.com"]');
        if (!existingFontLink) {
            document.head.appendChild(fontLink);
        }

        // Cleanup function
        return () => {
            // Only remove elements we added
            const fontLinks = document.querySelectorAll('link[href*="fonts.googleapis.com"]');
            fontLinks.forEach(link => {
                if (link.getAttribute('href')?.includes('Inter')) {
                    document.head.removeChild(link);
                }
            });
        };
    }, []);

    return (
        <div className="h-full">
            {/* Main Layout */}
            <div className="flex">
                {/* Main Content Area */}
                <div className={`
                    flex-1 transition-all duration-500 ease-out
                    ${isRightSidebarOpen ? 'mr-80' : 'mr-0'}
                `}>
                    <ProjectContext.Provider value={{ 
                        projects, 
                        projectGoal, 
                        goalDate, 
                        hasGoal, 
                        setProjectGoal, 
                        setGoalDate, 
                        setProjects: () => {}, // Placeholder - projects are managed at provider level
                        setHasGoal,
                        addWizardProject: (wizardProject: Omit<Project, 'id'>) => {
                            // This will be handled by the ProjectProvider
                            console.log('Add wizard project called:', wizardProject);
                        },
                        deleteProject: async (projectId: string) => {
                            // This will be handled by the MainContent component using tRPC
                            console.log(`Delete project called with ID: ${projectId}`);
                        },
                        // Deliverable operations - placeholder implementations
                        getDeliverables: async (projectId: string) => {
                            console.log(`Get deliverables called for project: ${projectId}`);
                            return [];
                        },
                        createDeliverable: async (input) => {
                            console.log('Create deliverable called:', input);
                            throw new Error('Not implemented in ClientDashboard');
                        },
                        updateDeliverable: async (input) => {
                            console.log('Update deliverable called:', input);
                            throw new Error('Not implemented in ClientDashboard');
                        },
                        addFeedback: async (deliverableId: string, content: string) => {
                            console.log('Add feedback called:', deliverableId, content);
                            throw new Error('Not implemented in ClientDashboard');
                        },
                        deleteDeliverable: async (deliverableId: string) => {
                            console.log('Delete deliverable called:', deliverableId);
                        }
                    }}>
                        <MainContent
                            isNavExpanded={isNavExpanded}
                            onOpenRightSidebar={() => setIsRightSidebarOpen(true)}
                            viewMode={viewMode}
                            onViewModeChange={setViewMode}
                        />
                    </ProjectContext.Provider>
                </div>

                {/* Right Sidebar */}
                <RightSidebar
                    isOpen={isRightSidebarOpen}
                    onClose={() => setIsRightSidebarOpen(false)}
                    onSubmitProject={() => {
                        console.log('Opening new project form...');
                        setIsRightSidebarOpen(false);
                    }}
                    onToggleDraft={(draftId: string, isActive: boolean) => {
                        console.log('Toggling draft:', draftId, 'to:', isActive);
                        setIsRightSidebarOpen(false);
                    }}
                />
            </div>
        </div>
    );
}