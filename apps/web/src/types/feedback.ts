export interface Feedback {
    id: string;
    content: string;
    category: 'dev' | 'design';
    resolved: boolean;
    clientName: string;
    createdAt: Date;
    updatedAt: Date;
    projectTitle?: string;
    status?: 'pending' | 'in_progress' | 'resolved';
    type?: 'dev' | 'design';
}
