export interface NavItem {
    id: string;
    title: string;
    path: string;
    icon?: React.ComponentType<{ className?: string }>;
    description?: string;
}

export const navigationItems: NavItem[] = [
    {
        id: 'wizard',
        title: 'Project Wizard',
        path: '/wizard',
        description: 'Create new projects with our step-by-step wizard'
    }
];

export const bottomNavItem: NavItem = {
    id: 'profile',
    title: 'Profile',
    path: '/profile',
    description: 'View and edit your profile'
};
