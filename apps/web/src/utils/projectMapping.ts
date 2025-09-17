import { Timestamp } from 'firebase/firestore';
import { WizardData } from '../types/wizard';
import { Project } from '../services/projects';

export const DEFAULT_VALUES = {
    title: 'Untitled Project',
    description: 'No description provided',
    clientName: 'Anonymous Client',
    userStory: 'No user stories provided',
    priority: 'medium' as const,
    estimatedStart: new Date(),
    estimatedEnd: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days from now
};

export function mapWizardToProject(wizardData: WizardData, userId: string): Partial<Project> {
    return {
        name: wizardData.name?.trim() || DEFAULT_VALUES.title,
        description: wizardData.projectDescription?.trim() || DEFAULT_VALUES.description,
        clientName: userId || DEFAULT_VALUES.clientName,
        status: 'pending',
        clientId: userId,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        requirements: wizardData.requirements || [],
        userStory: wizardData.userStories.map(us => us.content).join('\n') || DEFAULT_VALUES.userStory,
        priority: wizardData.priority || DEFAULT_VALUES.priority,
        timeline: {
            startDate: Timestamp.fromDate(wizardData.estimatedStart || DEFAULT_VALUES.estimatedStart),
            endDate: Timestamp.fromDate(wizardData.estimatedEnd || DEFAULT_VALUES.estimatedEnd),
        },
        developmentProgress: {
            totalFeatures: 0,
            completedFeatures: 0,
            lastActivity: Timestamp.now(),
            lastActivityBy: userId
        }
    };
}

export function validateProjectData(data: Partial<Project>): { isValid: boolean; missingFields: string[] } {
    const requiredFields = ['title', 'description', 'clientName', 'clientId', 'requirements', 'userStory'];
    const missingFields = requiredFields.filter(field => !(field in data));

    return {
        isValid: missingFields.length === 0,
        missingFields
    };
}

export function ensureRequiredFields(data: Partial<Project>): Partial<Project> {
    return {
        ...data,
        name: data.name || DEFAULT_VALUES.title,
        description: data.description || DEFAULT_VALUES.description,
        clientName: data.clientName || DEFAULT_VALUES.clientName,
        userStory: data.userStory || DEFAULT_VALUES.userStory,
        priority: data.priority || DEFAULT_VALUES.priority,
        requirements: data.requirements || [],
        timeline: {
            startDate: data.timeline?.startDate || Timestamp.fromDate(DEFAULT_VALUES.estimatedStart),
            endDate: data.timeline?.endDate || Timestamp.fromDate(DEFAULT_VALUES.estimatedEnd)
        }
    };
}
