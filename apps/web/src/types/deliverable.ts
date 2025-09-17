export type DeliverableStatus = 'pending' | 'approved' | 'changes_requested';

export interface ChangeHistoryItem {
    id: string;
    description: string;
    createdAt: Date;
}

export interface Feedback {
    id: string;
    content: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface DemoLink {
    url: string;
    description: string;
}

export interface Deliverable {
    id: string;
    title: string;
    description: string;
    status: DeliverableStatus;
    version: number;
    demoLink?: DemoLink;
    feedback?: Feedback[];
    changeHistory?: ChangeHistoryItem[];
    dueDate: Date;
    createdAt: Date;
    updatedAt: Date;
} 