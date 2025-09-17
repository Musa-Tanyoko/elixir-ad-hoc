import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { WizardData } from '../types/wizard';

export interface SubmissionResult {
    success: boolean;
    projectId?: string;
    error?: string;
    userStoryCount?: number;
}

export class WizardService {
    private static readonly COLLECTION = 'projects';

    static async createProject(wizardData: WizardData): Promise<SubmissionResult> {
        try {
            // Create project document
            const projectRef = await addDoc(collection(db, this.COLLECTION), {
                name: wizardData.projectName,
                description: wizardData.projectDescription,
                status: 'Submitted',
                userStories: wizardData.userStories,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
                owner: {
                    name: 'Current User', // This could be enhanced with actual user data
                    role: 'Project Owner'
                },
                development: {
                    startDate: new Date().toISOString().split('T')[0],
                    endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 90 days from now
                    progress: 0,
                    stack: ['Wizard Generated']
                },
                timelines: [
                    {
                        date: new Date().toISOString().split('T')[0],
                        event: 'Project Submitted',
                        status: 'completed'
                    }
                ]
            });

            return {
                success: true,
                projectId: projectRef.id,
                userStoryCount: wizardData.userStories.length
            };
        } catch (error) {
            console.error('Error creating project:', error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Failed to create project'
            };
        }
    }
}
