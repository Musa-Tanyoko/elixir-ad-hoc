export interface DevelopmentSetting {
    id: string;
    name: string;
    description: string;
    value: string | boolean | number;
    category: 'general' | 'notifications' | 'security' | 'integrations';
    type: 'text' | 'boolean' | 'number' | 'select';
    options?: string[];
    isEditable: boolean;
}

export const mockDevelopmentSettings: DevelopmentSetting[] = [
    {
        id: 'dev-1',
        name: 'Development Environment',
        description: 'Select the active development environment',
        value: 'staging',
        category: 'general',
        type: 'select',
        options: ['development', 'staging', 'production'],
        isEditable: true
    },
    {
        id: 'dev-2',
        name: 'Debug Mode',
        description: 'Enable detailed logging and debugging features',
        value: true,
        category: 'general',
        type: 'boolean',
        isEditable: true
    },
    {
        id: 'dev-3',
        name: 'API Base URL',
        description: 'Base URL for API endpoints',
        value: 'https://api.staging.example.com',
        category: 'general',
        type: 'text',
        isEditable: true
    },
    {
        id: 'dev-4',
        name: 'Cache Duration',
        description: 'Duration (in minutes) to cache API responses',
        value: 15,
        category: 'general',
        type: 'number',
        isEditable: true
    },
    {
        id: 'dev-5',
        name: 'Email Notifications',
        description: 'Receive email notifications for development updates',
        value: true,
        category: 'notifications',
        type: 'boolean',
        isEditable: true
    },
    {
        id: 'dev-6',
        name: 'Slack Integration',
        description: 'Post development updates to Slack',
        value: true,
        category: 'notifications',
        type: 'boolean',
        isEditable: true
    },
    {
        id: 'dev-7',
        name: 'Slack Channel',
        description: 'Channel for development notifications',
        value: '#dev-updates',
        category: 'notifications',
        type: 'text',
        isEditable: true
    },
    {
        id: 'dev-8',
        name: 'Two-Factor Authentication',
        description: 'Require 2FA for development environment access',
        value: true,
        category: 'security',
        type: 'boolean',
        isEditable: false
    },
    {
        id: 'dev-9',
        name: 'IP Whitelist',
        description: 'Comma-separated list of allowed IP addresses',
        value: '10.0.0.0/24,192.168.1.0/24',
        category: 'security',
        type: 'text',
        isEditable: true
    },
    {
        id: 'dev-10',
        name: 'GitHub Integration',
        description: 'Connect with GitHub for version control',
        value: true,
        category: 'integrations',
        type: 'boolean',
        isEditable: true
    },
    {
        id: 'dev-11',
        name: 'GitHub Repository',
        description: 'GitHub repository URL',
        value: 'https://github.com/org/repo',
        category: 'integrations',
        type: 'text',
        isEditable: true
    },
    {
        id: 'dev-12',
        name: 'CI/CD Pipeline',
        description: 'Select CI/CD pipeline configuration',
        value: 'github-actions',
        category: 'integrations',
        type: 'select',
        options: ['github-actions', 'jenkins', 'gitlab-ci', 'circle-ci'],
        isEditable: true
    }
];
