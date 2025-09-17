import { Timestamp } from 'firebase/firestore';
import { Deliverable } from './deliverable';

export type ProjectStatus = 'pending' | 'development' | 'completed' | 'denied';
export type ProjectPriority = 'low' | 'medium' | 'high';

export interface DemoLink {
    url: string;
    title: string;
    description?: string;
}

export interface Feature {
    id: string;
    title: string;
    description: string;
    status: 'pending' | 'in_progress' | 'under_review' | 'approved' | 'rejected' | 'completed';
    approvedBy?: string;
    estimate?: string;
    rejectionReason?: string;
    progress: number;
    createdAt?: Timestamp;
    demoUrl?: string;
    feedback?: string;
}

export interface Project {
    id: string;
    name: string; // Project name from wizard or admin
    description: string;
    status: ProjectStatus;
    clientId: string;
    clientName: string;
    createdAt: Timestamp;
    updatedAt: Timestamp;
    timeline?: {
        startDate: Timestamp;
        endDate: Timestamp;
    };
    requirements: string[];
    feedback?: string;
    approvedBy?: string;
    approvedAt?: Timestamp;
    deniedBy?: string;
    deniedAt?: Timestamp;
    tags?: string[];
    priority?: ProjectPriority;
    features?: Feature[];
    demoLinks?: DemoLink[];
    developmentProgress?: {
        completedFeatures: number;
        totalFeatures: number;
        lastActivity: Timestamp;
        lastActivityBy?: string;
    } | null;
    assignedTeam?: string[];
    assignedDesigner?: string;
    deliverables?: Deliverable[];
}