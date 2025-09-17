import { Timestamp } from 'firebase/firestore';

export interface DemoLink {
    url: string;
    description?: string;
}

export interface Feedback {
    id: string;
    content: string;
    createdAt: Timestamp;
    updatedAt: Timestamp;
    userId: string;
}

export interface ChangeHistory {
    id: string;
    timestamp: Timestamp;
    type: 'status_change' | 'content_update' | 'demo_link_added' | 'feedback_added';
    description: string;
    userId: string;
}

export interface Deliverable {
    id: string;
    title: string;
    description: string;
    status: 'pending' | 'approved' | 'changes_requested';
    dueDate: Timestamp;
    createdAt: Timestamp;
    updatedAt: Timestamp;
    projectId: string;
    assignedTo?: string;
    demoLink?: DemoLink;
    feedback: Feedback[];
    changeHistory: ChangeHistory[];
}