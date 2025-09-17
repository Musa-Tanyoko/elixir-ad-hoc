export interface Draft {
    id: string;
    title: string;
    isActive: boolean;
}

export interface UserProfile {
    name: string;
    role: string;
    avatar?: string;
    stats: {
        totalProjects: number;
        goalProjects: number;
        completedProjects: number;
    };
    drafts: Draft[];
}

export const mockUserProfile: UserProfile = {
    name: "John Doe",
    role: "Administrator",
    stats: {
        totalProjects: 23,
        goalProjects: 100,
        completedProjects: 23
    },
    drafts: [
        { id: "draft-1", title: "Mobile App Design", isActive: true },
        { id: "draft-2", title: "Website Redesign", isActive: false },
        { id: "draft-3", title: "API Integration", isActive: true }
    ]
}; 